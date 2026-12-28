// The island: ten streets that climb from the houses of the west to the locks, with the bridge over the canal in the middle.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three'
import { board, GOAL } from '../rules.js'
import { build, Kit } from './kit.js'
import { copy, Garden } from './library.js'
import { props, vehicles } from './models.js'

const STEP = 3.1, ROW = 4.1, CANAL = 6.2
export const rowZ = r => 20.5 - r * ROW - (r > 5 ? CANAL : 0), rowY = r => r * 0.34 + (r > 5 ? 0.5 : 0), colX = c => (c - 4.5) * STEP
const col = i => (Math.floor(i / 10) % 2 ? 9 - (i % 10) : i % 10)
export const cell = i => { const r = Math.floor(i / 10); return new Vector3(colX(col(i)), rowY(r) + 0.2, rowZ(r)) }
/** A point of the road, f of the way from square i to the next one. Works backwards too. */
export function along(from, to, f) {
  if (from > to) return along(to, from, 1 - f)
  const a = cell(from), b = cell(to), r = Math.floor(from / 10)
  if (r === Math.floor(to / 10) || to - from > 1) return a.lerp(b, f)
  if (r === 5) { const h = Math.max(0, Math.min(1, (f - 0.13) / 0.74)), up = a.y + (b.y - a.y) * h; a.lerp(b, f); a.y = up + Math.sin(Math.PI * h) ** 0.9 * 2.7; return a } // flat beside both squares, so the bridge does not cover them
  const s = Math.sin(Math.PI * f), side = Math.sign(a.x)
  return new Vector3(a.x + side * s * 2.3, a.y + (b.y - a.y) * Math.max(0, Math.min(1, (f - 0.1) / 0.3)), a.z + ((b.z - a.z) * (1 - Math.cos(Math.PI * f))) / 2)
}
export const HOUSE = new Vector3(colX(0) - 3.4, 0, rowZ(0) + 0.4), LOCK = new Vector3(colX(0) + 1, rowY(9), rowZ(9) - 5.6)

function ribbon(points, half, color, lift, skirt) {
  const pos = [], paint = [], c = new Color(color), dark = new Color(color).multiplyScalar(0.7), L = [], R = [], d = new Vector3()
  points.forEach((p, i) => { d.subVectors(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]).setY(0).normalize(); L.push([p.x + d.z * half, p.y + lift, p.z - d.x * half]); R.push([p.x - d.z * half, p.y + lift, p.z + d.x * half]) })
  const quad = (a, b, e, f, k) => { pos.push(...a, ...b, ...e, ...b, ...f, ...e); for (let i = 0; i < 6; i++) paint.push(k.r, k.g, k.b) }
  for (let i = 1; i < points.length; i++) {
    quad(L[i - 1], R[i - 1], L[i], R[i], c)
    if (skirt) { const down = ([x, y, z]) => [x, y - skirt, z]; quad(R[i - 1], down(R[i - 1]), R[i], down(R[i]), dark); quad(down(L[i - 1]), L[i - 1], down(L[i]), L[i], dark) }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(paint), 3)); g.computeVertexNormals()
  const m = new Mesh(g, new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: DoubleSide })); m.receiveShadow = true; m.castShadow = !!skirt
  return m
}

export const TILES = { road: '#fff3d6', home: '#ffcf24', goal: '#2f9bff', light: '#ff5a66', police: '#3d6bff', jail: '#8d6bff', bump: '#ffb52e', zebra: '#ffffff', gas: '#ff7a3d', flood: '#35c8f0', stop: '#4d8dff', cone: '#ff9440', cash: '#46cf6b', place: '#17bfa6' }
const dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
const stroke = (c, d, w = 11, s = '#fff') => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)) }
const fill = (c, d, f = '#fff') => { c.fillStyle = f; c.fill(new Path2D(d)) }
const text = (c, s, x, y, size, f = '#fff', font = 'Baloo') => { c.fillStyle = f; c.font = `800 ${size}px ${font}, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y) }
/** The signs painted on the squares, on a 128 by 128 canvas. Also used by the page of rules. */
export const signs = {
  light: c => { c.fillStyle = '#2b1c2e'; c.beginPath(); c.roundRect(42, 14, 44, 100, 20); c.fill(); dot(c, 64, 34, 13, '#ff4d5e'); dot(c, 64, 64, 13, '#ffcf24'); dot(c, 64, 94, 13, '#46cf6b') },
  police: c => { fill(c, 'M64 12l14 32 35 3-27 23 9 35-31-19-31 19 9-35-27-23 35-3z'); dot(c, 64, 62, 13, '#3d6bff') },
  jail: c => { stroke(c, 'M24 24h80v80h-80zM44 24v80M64 24v80M84 24v80', 9) },
  bump: c => { fill(c, 'M10 94q54-62 108 0z'); stroke(c, 'M92 32H40M56 16L38 32l18 16', 11) },
  zebra: c => { for (let i = 0; i < 5; i++) { c.fillStyle = '#3a3550'; c.beginPath(); c.roundRect(12 + i * 22, 16, 13, 96, 4); c.fill() } },
  gas: c => { fill(c, 'M64 10q38 46 38 68a38 38 0 0 1-76 0q0-22 38-68z'); stroke(c, 'M46 82q2 16 18 18', 8, '#ff7a3d') },
  flood: c => { for (const y of [34, 64, 94]) stroke(c, `M14 ${y}q12.500-16 25 0t25 0 25 0 25 0`, 11) },
  stop: c => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(24, 18, 80, 80, 14); c.fill(); c.fillStyle = '#4d8dff'; c.beginPath(); c.roundRect(34, 30, 60, 30, 6); c.fill(); dot(c, 42, 80, 7, '#ff7a1a'); dot(c, 86, 80, 7, '#ff7a1a'); c.fillStyle = '#2b1c2e'; c.fillRect(32, 98, 16, 14); c.fillRect(80, 98, 16, 14) },
  cone: c => { fill(c, 'M56 12h16l26 86H30z'); fill(c, 'M49 38h30l6 20H43zM39 74h50l5 18H34z', '#ff6a14'); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(16, 98, 96, 15, 7); c.fill() },
  cash: c => { dot(c, 64, 64, 48, '#fff'); text(c, '$', 64, 70, 88, '#1f9e48') },
  place: c => { fill(c, 'M64 10l44 17q2 62-44 90-46-28-44-90z'); stroke(c, 'M44 62l15 17 28-33', 12, '#17bfa6') },
  home: c => { fill(c, 'M64 14L12 62h16v48h72V62h16z'); c.fillStyle = '#ff8a3d'; c.beginPath(); c.roundRect(52, 74, 24, 36, 4); c.fill() },
  goal: c => { c.fillStyle = '#fff'; c.fillRect(30, 12, 9, 104); for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) { c.fillStyle = (x + y) % 2 ? '#2b1c2e' : '#fff'; c.fillRect(39 + x * 13, 14 + y * 13, 13, 13) } }
}
export function sign(kind, size = 128) { const e = document.createElement('canvas'); e.width = e.height = size; const c = e.getContext('2d'); c.scale(size / 128, size / 128); c.fillStyle = TILES[kind]; c.beginPath(); c.roundRect(2, 2, 124, 124, 30); c.fill(); signs[kind]?.(c); return e }

function decals() { // one picture with the hundred squares
  const N = 10, S = 128, e = document.createElement('canvas'); e.width = e.height = N * S
  const c = e.getContext('2d'), pos = [], uv = [], h = 0.84
  board.forEach((k, i) => {
    const x = i % N, y = Math.floor(i / N); c.save(); c.translate(x * S, y * S)
    if (k === 'road') text(c, i, 64, 68, 60, '#a8844f'); else { signs[k](c); }
    c.restore()
    const p = cell(i), Y = p.y + 0.115, u = x / N, v = 1 - y / N, d = 1 / N
    pos.push(p.x - h, Y, p.z - h, p.x - h, Y, p.z + h, p.x + h, Y, p.z - h, p.x + h, Y, p.z - h, p.x - h, Y, p.z + h, p.x + h, Y, p.z + h)
    uv.push(u, v, u, v - d, u + d, v, u + d, v, u, v - d, u + d, v - d)
  })
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.computeVertexNormals()
  const t = new CanvasTexture(e); t.colorSpace = SRGBColorSpace; t.anisotropy = 8
  const m = new Mesh(g, new MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true
  return m
}

export function names(list) { // wooden signs with the names of the safe places
  const g = new Group(), at = board.flatMap((k, i) => (k === 'place' ? [i] : []))
  list.forEach((name, n) => {
    const e = document.createElement('canvas'); e.width = 384; e.height = 96; const c = e.getContext('2d')
    c.fillStyle = '#0c7f74'; c.beginPath(); c.roundRect(2, 2, 380, 92, 30); c.fill(); c.fillStyle = '#fff7e0'; c.beginPath(); c.roundRect(10, 10, 364, 76, 24); c.fill(); text(c, name, 192, 53, 56, '#0c7f74', 'Shrikhand')
    const t = new CanvasTexture(e); t.colorSpace = SRGBColorSpace; t.anisotropy = 8
    const m = new Mesh(new PlaneGeometry(2.7, 0.68), new MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, roughness: 0.6, side: DoubleSide })), p = cell(at[n])
    m.position.set(p.x, p.y + 0.62, p.z - 1.3); m.rotation.x = -0.42; g.add(m)
  })
  return g
}

export function water(night) {
  return new Mesh(new PlaneGeometry(420, 420).rotateX(-Math.PI / 2), new ShaderMaterial({
    uniforms: { time: { value: 0 }, near: { value: new Color('#35d6cf') }, far: { value: new Color('#0f86c4') }, sky: night },
    vertexShader: 'varying vec3 p; void main(){ p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: `varying vec3 p; uniform float time; uniform vec3 near, far, sky;
      float box(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
      float cells(vec2 x){ vec2 n = floor(x), f = fract(x); float a = 1.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j), o = fract(sin(vec2(dot(n+g, vec2(127.1,311.7)), dot(n+g, vec2(269.5,183.3))))*43758.5); o = .5 + .42*sin(time*.8 + 6.28*o); a = min(a, length(g + o - f)); } return a; }
      void main(){ float d = box(p.xz - vec2(0., -1.), vec2(24., 28.), 5.), w = sin(p.x*.35 + time) * .35 + sin(p.z*.42 - time*.8) * .35;
        vec3 c = mix(near, far, smoothstep(0., 34., d + w * 2.)); float n = cells(p.xz * .34);
        c += .16 * smoothstep(.52, .86, n) * (1. - smoothstep(20., 90., d)); float foam = smoothstep(.75, .1, abs(d - .7 - w * .7)) + .55 * smoothstep(.4, .05, abs(d - 3. - w - sin(time * .7) * .8));
        c = mix(c, vec3(1.), clamp(foam, 0., 1.) * .8); c = mix(c * mix(vec3(1.), sky * 1.25, .55), sky, smoothstep(50., 170., length(p.xz)));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }))
}

export function island() {
  const g = new Group(), k = new Kit(), land = ['#8ddb62', '#7ed25b', '#97df68', '#86d65f', '#9be36d', '#83d460', '#b9c6d8', '#aebccf', '#bccadb', '#b2c0d3']
  // The ground: one step for each street.
  for (let r = 0; r < 10; r++) { const front = r === 0 ? 5 : 2.05, back = r === 9 ? 9 : 2.05, z = rowZ(r) + (front - back) / 2; k.box(46, 3, front + back + 0.02, land[r], [0, rowY(r) - 1.5, z], [0, 0, 0], 0.3).box(46.6, 1.2, front + back + 0.6, r < 6 ? '#f3dfa6' : '#8b97b5', [0, -1.35, z], [0, 0, 0], 0.4) }
  for (let r = 6; r < 10; r++) for (const [x, w] of [[-20, 5], [20, 5]]) k.box(w, 0.1, 3.4, '#93dc72', [x, rowY(r) + 0.02, rowZ(r)], [0, 0, 0], 0.04)
  // The road, sampled square by square.
  const pts = []; for (let i = 0; i < GOAL; i++) { const n = Math.floor(i / 10) === Math.floor((i + 1) / 10) ? 2 : 18; for (let j = 0; j < n; j++) pts.push(along(i, i + 1, j / n)) } pts.push(cell(GOAL))
  pts.unshift(cell(0).add(new Vector3(-1.5, 0, 0)))
  g.add(ribbon(pts, 1.5, '#fff7e8', -0.17, 0.4), ribbon(pts, 1.32, '#5b5876', -0.12))
  const dash = new Kit(); for (let i = 0; i < GOAL; i++) { const p = along(i, i + 1, 0.5), q = along(i, i + 1, 0.55), same = Math.floor(i / 10) === Math.floor((i + 1) / 10); dash.box(0.44, 0.05, 0.13, '#ffcf24', [p.x, p.y - 0.1, p.z], [0, -Math.atan2(q.z - p.z, q.x - p.x), 0], 0); if (!same) for (const f of [0.25, 0.75]) { const a = along(i, i + 1, f), b = along(i, i + 1, f + 0.03); dash.box(0.44, 0.05, 0.13, '#ffcf24', [a.x, a.y - 0.1, a.z], [0, -Math.atan2(b.z - a.z, b.x - a.x), 0], 0) } }
  g.add(dash.mesh())
  const tiles = new Kit(); board.forEach((kind, i) => { const p = cell(i), big = kind !== 'road'; tiles.box(big ? 2.24 : 1.96, 0.24, big ? 2.24 : 1.96, '#ffffff', [p.x, p.y - 0.06, p.z], [0, 0, 0], 0.1).box(big ? 2.02 : 1.8, 0.24, big ? 2.02 : 1.8, TILES[kind], [p.x, p.y - 0.015, p.z], [0, 0, 0], 0.1) }); g.add(tiles.mesh(), decals())

  // The bridge: a big arch on each side.
  const a = cell(59), b = cell(60), mid = (a.z + b.z) / 2
  for (const s of [-1, 1]) { k.ring(4.4, 0.2, '#8fa3c7', [a.x + s * 1.75, 1.5, mid], [0, Math.PI / 2, 0], Math.PI); for (let i = -3; i <= 3; i++) k.tube(0.07, 0.07, Math.sqrt(19.4 - (i * 1.25) ** 2) * 0.9, '#c9d6ee', [a.x + s * 1.75, 1.6 + Math.sqrt(19.4 - (i * 1.25) ** 2) * 0.45, mid + i * 1.25], undefined, 6); for (const z of [-4.3, 4.3]) k.box(0.9, 4, 0.9, '#e9e2d2', [a.x + s * 1.75, 0.2, mid + z], [0, 0, 0], 0.15) }
  for (const x of [-1.2, 0, 1.2]) k.tube(0.09, 0.09, 3.5, '#8fa3c7', [a.x, 5.88 - Math.abs(x) * 0.12, mid + x], [0, 0, Math.PI / 2], 6)

  // The west: houses, the fair, the mall, the market, the beach and the lookout.
  const trees = new Garden(), put = (what, x, r, dz = -2.05, turn = 0, size = 1) => (typeof what === 'string' ? trees.plant(what, x, rowY(r) - 0.02, rowZ(r) + dz, turn, size) : k.put(what, [x, rowY(r) - 0.02, rowZ(r) + dz], turn, size))
  const taken = (r, x) => board.some((kind, i) => Math.floor(i / 10) === r && ['gas', 'stop', 'police', 'jail', 'place', 'light', 'cone'].includes(kind) && Math.abs(cell(i).x + (kind === 'light' ? 1.2 : kind === 'police' ? 0.5 : 0) - x) < (kind === 'jail' ? 1.9 : 1.75))
  for (let r = 0; r < 5; r++) for (let i = 0; i < 10; i++) { const x = -14 + i * 3.1; if (taken(r, x)) continue; const n = (r * 5 + i * 3) % 7; if (n < 3) put(`house${(r + i * 3) % 4}`, x, r, -2.02, 0, [0.6, 0.6, 0.43]); else if (n === 3) put('palm', x - 0.16, r, -2.05, i * 1.7, 0.31); else if (n === 4) put(i % 2 ? 'tree' : 'mango', x, r, -2.05, i, 0.5); else put('bush', x, r, -2.05, i, 0.95) }
  trees.plant('home', HOUSE.x - 0.9, 0, HOUSE.z - 0.4, 0.35, 1.45)
  put('tree', -21.9, 0, -1.9, 0, 0.9); put('bush', -21, 0, 3.7, 1, 1.3); put('palm', 18.2, 0, 2, 0, 0.85); put('palm', 21.2, 0, -1.3, 2); put('bush', 20.6, 0, 3.6, 2, 1.3); put('mango', 5.4, 0, 3.7, 2, 0.7); put('bush', 9.6, 0, 3.6, 3, 1.2);
  for (const [x, c] of [[17.6, '#ff4256'], [20.6, '#7a4dff']]) { const tent = new Kit(); for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; tent.box(0.56, 1.1, 0.06, i % 2 ? c : '#fff7e0', [Math.sin(t) * 1.05, 0.55, Math.cos(t) * 1.05], [0, t, 0], 0.02) } tent.cone(1.42, 1.1, c, [0, 1.6, 0], undefined, 24).tube(1.42, 1.42, 0.12, '#fff7e0', [0, 1.08, 0], undefined, 24).tube(0.03, 0.03, 0.6, '#ffffff', [0, 2.35, 0], undefined, 6).box(0.4, 0.22, 0.03, '#ffcf24', [0.2, 2.5, 0], [0, 0, 0], 0); put(tent, x, 1, 2.2) }
  const mall = new Kit(); mall.box(5, 2, 3, '#fff7e8', [0, 1, 0], [0, 0, 0], 0.12).box(5.16, 0.42, 3.16, '#e6267a', [0, 1.92, 0], [0, 0, 0], 0.1).box(1.2, 0.8, 1.2, '#36c5f0', [1.4, 2.5, -0.3], [0, 0, 0], 0.12).box(1, 0.6, 1, '#ffcf24', [-1.3, 2.4, -0.3], [0, 0, 0], 0.12); for (const x of [-1.8, -0.9, 0.9, 1.8]) mall.box(0.74, 0.86, 0.08, '#a7e6ff', [x, 0.78, 1.5], [0, 0, 0], 0.03).box(0.86, 0.12, 0.4, x < 0 ? '#ff7a3d' : '#19c3a6', [x, 1.34, 1.62], [0.3, 0, 0], 0.03); mall.box(0.86, 1.2, 0.1, '#5aa6d8', [0, 0.66, 1.5], [0, 0, 0], 0.03).box(1.2, 0.16, 0.6, '#e6267a', [0, 1.4, 1.7], [0, 0, 0], 0.05); put(mall, -20, 1, -0.4, 0.2)
  put('mango', -20.8, 2, 0.6, 0, 0.95); put('palm', -18.7, 2, -1, 0, 0.75)
  for (const i of [0, 1, 2]) put(`stall${i}`, 19.6 + (i === 1 ? 0.7 : 0), 3, 1.6 - i * 1.9, -0.35, 0.86)
  k.box(6.2, 0.12, 7.6, '#ffe9ae', [-20.3, rowY(3) + 0.05, rowZ(3) - 1.3], [0, 0, 0], 0.05); for (const [i, x, z] of [[0, -22, 1.5], [1, -19, -0.8], [2, -22, -2.6]]) trees.plant(`umbrella${i}`, x, rowY(3) + 0.1, rowZ(3) + z, 0, 0.8); put('palm', -18.5, 3, -4.2, 3, 0.75)
  const hill = new Kit(); hill.ball(3.4, '#5cc75a', [0, -0.4, 0], [1, 0.8, 0.9]).tube(0.5, 0.7, 2.6, '#fff7e8', [0, 3.2, 0]).tube(0.56, 0.6, 0.4, '#ff4256', [0, 3.5, 0]).tube(0.95, 0.75, 0.16, '#ffffff', [0, 4.42, 0]).tube(0.72, 0.72, 0.62, '#a7e6ff', [0, 4.8, 0]).cone(1.05, 0.7, '#f0563f', [0, 5.46, 0]).ball(0.1, '#ffcf24', [0, 5.86, 0]); put(hill, 20.4, 5, 1.6, 0, 0.9); put('tree', 17.2, 5, -1, 0, 0.8); put('palm', -20.6, 5, 0.4, 1, 0.85)
  // The city: colored houses of the old quarter, the park, the university and the towers.
  for (let r = 6; r < 9; r++) for (let i = 0; i < 10; i++) { const x = -14 + i * 3.1; if (taken(r, x)) continue; const n = (r * 3 + i * 5) % 6; if (n < 3) put(`colonial${(r + i * 2) % 5}`, x, r, -2.1, 0, [0.94, 0.94, 0.8]); else if (n === 3) put('tree', x, r, -2.05, i, 0.58); else put('bush', x, r, -2.05, i, 0.85) }
  const pond = new Kit(); pond.tube(1.6, 1.7, 0.4, '#fff7e8', [0, 0.2, 0], undefined, 32).tube(1.35, 1.35, 0.42, '#5fdcf5', [0, 0.22, 0], undefined, 32).spin([[0.34, 0.3], [0.16, 0.5], [0.14, 1], [0.72, 1.22], [0.66, 1.3], [0.1, 1.24], [0.08, 1.5], [0.32, 1.62], [0, 1.66]], '#fff7e8'); put(pond, 19.8, 7, 0); for (const [x, z] of [[17.3, 1.3], [22.2, 1.5], [22.2, -1.1], [17.4, -1.1]]) put(x > 20 ? 'mango' : 'tree', x, 7, z, x, 0.72)
  const uni = new Kit(); uni.box(4, 1.7, 2.2, '#fff3d6', [0, 0.85, 0], [0, 0, 0], 0.06).box(4.2, 0.16, 2.4, '#ffffff', [0, 1.72, 0], [0, 0, 0], 0.04).ball(0.9, '#17bfa6', [0, 1.78, 0], [1, 0.9, 1]).ball(0.12, '#ffcf24', [0, 2.66, 0]).box(1.9, 0.18, 0.8, '#ffffff', [0, 1.42, 1.34], [0, 0, 0], 0.04).box(2, 0.12, 0.9, '#e9e2d2', [0, 0.06, 1.4], [0, 0, 0], 0.03).box(0.5, 0.9, 0.06, '#7a4a25', [0, 0.52, 1.1], [0, 0, 0], 0.02); for (const x of [-0.78, -0.27, 0.27, 0.78]) uni.tube(0.09, 0.1, 1.24, '#ffffff', [x, 0.72, 1.56], undefined, 12); for (const x of [-1.6, 1.6]) for (const y of [0.55, 1.2]) uni.box(0.5, 0.4, 0.06, '#8fdcf7', [x, y, 1.1], [0, 0, 0], 0.02); put(uni, -20, 7, 0, 0.25)
  const high = [5, 6.6, 7.6, 5.8, 8.4], tower = (n, h, x, r, dz, w = 1.9) => put(`tower${n}`, x, r, dz, 0, [w / 2, h / high[n], w / 2])
  tower(0, 4.4, 18.2, 6, 0.4); tower(1, 6, 21, 6, -0.6); tower(2, 3.8, -18.4, 6, 0.2); tower(3, 5.4, -21.2, 6, -0.8); tower(4, 7, 18.2, 8, 0); tower(0, 5, 21.2, 8, 0.8); tower(1, 6, -20.4, 8, 0.6, 1.8); tower(2, 8.5, 19.6, 9, -3); tower(3, 6.4, 16.4, 9, -4.4); tower(1, 9, 13.2, 9, -5.6, 2.1); tower(0, 6.8, 10.2, 9, -4.6); tower(2, 7.6, 4.2, 9, -5.8, 1.8); tower(4, 5.6, 1.4, 9, -4.4, 1.7); put('twist', 7.2, 9, -5.8, 0, 0.95)
  g.add(k.mesh()); trees.grow(g)

  // The locks: two walls, water, and two pairs of gates that open for whoever arrives.
  const lock = new Kit(), { x, y, z } = LOCK
  lock.box(17, 1.5, 0.9, '#e9e2d2', [x - 3, y + 0.55, z + 2.15], [0, 0, 0], 0.12).box(17, 1.5, 0.9, '#e9e2d2', [x - 3, y + 0.55, z - 2.15], [0, 0, 0], 0.12).box(17, 0.2, 3.5, '#35c8f0', [x - 3, y + 0.55, z], [0, 0, 0], 0.03)
  for (const px of [-9.8, -6, -2, 2, 5]) lock.box(0.8, 1, 0.8, '#fff7e8', [x + px, y + 1.7, z - 2.2], [0, 0, 0], 0.1).box(1, 0.2, 1, '#ff6b57', [x + px, y + 2.3, z - 2.2], [0, 0, 0], 0.06)
  g.add(lock.mesh()); g.gates = []
  for (const gx of [-7.6, 1.2]) for (const s of [-1, 1]) { const door = build(new Kit().box(0.3, 1.5, 1.85, '#ffcf24', [0, 0, -s * 0.9], [0, 0, 0], 0.08).box(0.36, 0.2, 1.8, '#2b1c2e', [0, 0.3, -s * 0.9], [0, 0, 0], 0.03)); door.position.set(x + gx, y + 1.05, z + s * 1.75); door.rotation.y = s * 0.35; door.home = door.rotation.y; door.side = s; g.add(door); g.gates.push(door) }
  const last = copy('ship'); last.scale.setScalar(0.62); last.rotation.y = -Math.PI / 2; last.position.set(x - 3, y + 0.5, z); g.add(last); g.boat = last

  // What moves on its own.
  const spin = new Group(), legs = new Kit(); for (const s of [-1, 1]) legs.tube(0.1, 0.1, 3.4, '#ffffff', [s * 0.8, 1.5, -0.3], [0, 0, s * 0.48], 8).tube(0.1, 0.1, 3.4, '#ffffff', [s * 0.8, 1.5, 0.3], [0, 0, s * 0.48], 8)
  const wheel = copy('ferris'); wheel.position.y = 3; spin.add(wheel, legs.mesh()); spin.position.set(20.4, rowY(2) - 0.05, rowZ(2) + 0.7); spin.rotation.y = -0.35; g.add(spin); g.wheel = wheel
  const ship = copy('ship'); ship.scale.setScalar(0.66); ship.rotation.y = -Math.PI / 2; ship.position.set(0, -1, (rowZ(5) + rowZ(6)) / 2); g.add(ship); g.ship = ship
  g.lights = board.flatMap((kind, i) => { const p = cell(i), add = (m, dx, dz, s, turn = 0) => { m.position.set(p.x + dx, p.y - 0.2, p.z + dz); m.scale.setScalar(s); m.rotation.y = turn; g.add(m); return m }
    if (kind === 'light') return [add(props.light(), 1.2, -1.5, 0.62)]
    if (kind === 'gas') add(props.pump(), 0, -2.05, 0.62)
    if (kind === 'stop') add(props.shelter(), 0, -2, 0.55)
    if (kind === 'police') add(props.booth(), -0.5, -2.05, 0.62)
    if (kind === 'jail') add(props.jail(), 0, -2.12, 0.46)
    if (kind === 'cone') { add(props.cone(), -0.75, -1.35, 0.62); add(props.cone(), 0.75, -1.35, 0.62) }
    return [] })
  const haze = new MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25 })
  g.clouds = [[-34, 11, -50, 2.6], [26, 14, -58, 3], [2, 18, -70, 3.6], [50, 9, -46, 2.2], [-58, 15, -64, 3]].map(([cx, cy, cz, s]) => { const m = copy('cloud'); m.traverse(x => { if (x.isMesh) { x.material = haze; x.castShadow = false } }); m.position.set(cx, cy, cz); m.scale.setScalar(s); g.add(m); return m })
  return g
}
export const traffic = () => ['pink', 'sky', 'lime', 'white'].map(vehicles.car)
