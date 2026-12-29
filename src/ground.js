// The shape of each world, with numbers only: where the land ends, how high it is and where the road goes.
const { hypot, min, max, floor, ceil, exp, sin, PI, abs, sqrt } = Math
const clamp = (x, a = 0, b = 1) => max(a, min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }

/** A soft line through the points, cut in pieces of the same length. */
export function line(points, step) {
  const fine = []
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b, c, d] = [points[max(0, i - 1)], points[i], points[i + 1], points[min(points.length - 1, i + 2)]]
    // Centripetal, so that close points do not make knots.
    const k = (p, q) => sqrt(hypot(p[0] - q[0], p[1] - q[1])) || 1e-3, t1 = k(a, b), t2 = t1 + k(b, c), t3 = t2 + k(c, d)
    for (let j = 0; j < 24; j++) {
      const t = t1 + ((t2 - t1) * j) / 24, mix = (p, q, ta, tb) => (tb === ta ? p : p.map((v, n) => ((tb - t) * v + (t - ta) * q[n]) / (tb - ta)))
      const A1 = i ? mix(a, b, 0, t1) : b, A2 = mix(b, c, t1, t2), A3 = i + 2 < points.length ? mix(c, d, t2, t3) : c
      fine.push(mix(mix(A1, A2, 0, t2), mix(A2, A3, t1, t3), t1, t2))
    }
  }
  fine.push(points.at(-1))
  const run = [0]; for (let i = 1; i < fine.length; i++) run.push(run[i - 1] + hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]))
  const total = run.at(-1), n = typeof step === 'number' ? ceil(total / step) : step.count, out = []; let j = 0
  for (let i = 0; i <= n; i++) { const s = (total * i) / n; while (j < run.length - 2 && run[j + 1] < s) j++; const f = (s - run[j]) / (run[j + 1] - run[j] || 1); out.push([fine[j][0] + (fine[j + 1][0] - fine[j][0]) * f, fine[j][1] + (fine[j + 1][1] - fine[j][1]) * f]) }
  out.total = total
  return out
}
const toSegment = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)); return hypot(x - a[0] - dx * t, z - a[1] - dz * t) }
/** Tells how far inside the shapes a point is. Negative is out, and further than 15 it is all the same. The sides are kept in boxes, so that a coast with a thousand of them answers at once. */
function coastline(shapes) {
  const B = 3, boxes = new Map(), rows = new Map(), add = (map, key, side) => (map.get(key) ?? map.set(key, []).get(key)).push(side), id = (x, z) => x * 4096 + z
  for (const shape of shapes) shape.forEach((a, i) => {
    const b = shape[(i + 1) % shape.length], side = [a, b]
    for (let x = floor(min(a[0], b[0]) / B); x <= floor(max(a[0], b[0]) / B); x++) for (let z = floor(min(a[1], b[1]) / B); z <= floor(max(a[1], b[1]) / B); z++) add(boxes, id(x, z), side)
    for (let z = floor(min(a[1], b[1])); z <= floor(max(a[1], b[1])); z++) add(rows, z, side)
  })
  return (x, z) => {
    const cx = floor(x / B), cz = floor(z / B); let d = 15, odd = false
    for (let k = 0; k <= 5 && (k - 1) * B < d; k++) for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j += abs(i) === k ? 1 : 2 * k) for (const [a, b] of boxes.get(id(cx + i, cz + j)) ?? []) d = min(d, toSegment(x, z, a, b))
    for (const [a, b] of rows.get(floor(z)) ?? []) if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd
    return odd ? d : -d
  }
}
const PER = 8 // points of the road for each square

export function ground(world) {
  const coast = coastline(world.land), rivers = (world.rivers ?? []).map(r => ({ ...r, points: line(r.points, 0.8) })), lakes = world.lakes ?? [], hills = world.hills ?? []
  /** Meters from the coast, inland, with the rivers and the lakes taken out. */
  const shore = (x, z) => { let d = coast(x, z); if (d > -3) for (const r of rivers) for (let i = 1; i < r.points.length; i++) d = min(d, toSegment(x, z, r.points[i - 1], r.points[i]) - r.wide); for (const [lx, lz, a, b] of lakes) d = min(d, (hypot((x - lx) / a, (z - lz) / b) - 1) * min(a, b)); return d }
  const raw = (x, z, d) => { const land = smooth(-1.6, 1.8, d) * 1.75 - 1.75 + smooth(1, 7, d) * 0.45; let up = 0; for (const [hx, hz, h, r] of hills) { const q = hypot(x - hx, z - hz) / r; if (q < 2.4) up += h * exp(-q * q * 1.6) } return land + up * smooth(0.3, 3, d) + (d > 0 ? (sin(x * 0.6 + z * 0.23) * sin(z * 0.5 - x * 0.17)) * 0.12 * smooth(0, 4, d) : 0) }

  const road = line(world.road, { count: world.goal * PER }), N = road.length, far = road.map(([x, z]) => shore(x, z)), y = road.map(([x, z], i) => max(0.06, raw(x, z, max(far[i], 0.4))))
  for (let k = 0; k < 26; k++) for (let i = 1; i < N - 1; i++) y[i] = (y[i - 1] + y[i] * 2 + y[i + 1]) / 4
  // Where there is water below, the road goes over it.
  const bridges = []; for (let i = 0; i < N; i++) if (far[i] < 0.45) { let j = i; while (j + 1 < N && far[j + 1] < 0.45) j++; bridges.push([max(0, i - 2), min(N - 1, j + 2)]); i = j + 1 }
  for (const [a, b] of bridges) { const long = ((b - a) / PER) * (road.total / world.goal), high = world.arch && long > 5 && long < 20 ? 1.7 : min(0.55, long * 0.1); for (let i = a; i <= b; i++) y[i] += sin((PI * (i - a)) / (b - a)) ** 0.8 * high }
  const wet = i => bridges.some(([a, b]) => i >= a && i <= b)
  /** The closest point of the road: how far, and which. */
  const cells = new Map(), C = 4, key = (x, z) => `${floor(x / C)},${floor(z / C)}`; road.forEach(([x, z], i) => { const k = key(x, z); (cells.get(k) ?? cells.set(k, []).get(k)).push(i) })
  function near(x, z) { let d = 1e9, at = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const i of cells.get(key(x + a * C, z + b * C)) ?? []) { const e = hypot(road[i][0] - x, road[i][1] - z); if (e < d) { d = e; at = i } } return [d, at] }
  function height(x, z, d = shore(x, z)) {
    const h = raw(x, z, d), [r, i] = near(x, z)
    if (r > 4.2 || (wet(i) && d < 1.2)) return h
    return y[i] - 0.06 + (h - y[i] + 0.06) * smooth(1.75, 4.2, r) * (d < 0 ? 0 : 1) + (d < 0 ? (h - y[i] + 0.06) * smooth(1.5, 2.4, r) : 0)
  }
  /** A place on the road, in squares and fractions of one. */
  const point = s => { const u = clamp(s * PER, 0, N - 1), i = min(N - 2, floor(u)), f = u - i; return [road[i][0] + (road[i + 1][0] - road[i][0]) * f, y[i] + (y[i + 1] - y[i]) * f, road[i][1] + (road[i + 1][1] - road[i][1]) * f] }
  /** The side of the road that looks away from whoever plays, where the signs and the houses go. */
  function side(i, away = 2) {
    const [ax, , az] = point(max(0, i - 0.4)), [bx, , bz] = point(min(world.goal, i + 0.4)), l = hypot(bx - ax, bz - az) || 1, [x, , z] = point(i), n = [(bz - az) / l, -(bx - ax) / l]
    const score = s => { const p = [x + n[0] * away * s, z + n[1] * away * s]; let d = 9; for (let k = 0; k < N; k += 2) if (abs(k - i * PER) > PER * 1.4) d = min(d, hypot(road[k][0] - p[0], road[k][1] - p[1])); return min(d, 3) * 1.3 - n[1] * s * 1.2 + (shore(...p) > 0.6 ? 1.5 : 0) }
    const s = score(1) >= score(-1) ? 1 : -1
    return [n[0] * s, n[1] * s]
  }
  const all = world.land.flat(), box = [min(...all.map(p => p[0])), min(...all.map(p => p[1])), max(...all.map(p => p[0])), max(...all.map(p => p[1]))]
  return { shore, height, near, point, side, bridges: bridges.map(b => b.map(i => i / PER)), box, step: road.total / world.goal, road, PER }
}
