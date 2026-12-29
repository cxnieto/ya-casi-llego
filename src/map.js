// The world on the table: land, water, road, houses and everything that stands on them. Each map is a shape of worlds.js dressed here.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DataTexture, DoubleSide, Group, LinearFilter, Mesh, MeshStandardMaterial, PlaneGeometry, RedFormat, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three'
import { maps } from '../rules.js'
import { ground } from './ground.js'
import { build, Kit } from './kit.js'
import { copy, Garden } from './library.js'
import { props, vehicles } from './models.js'
import { worlds } from './worlds.js'

const { PI, sin, cos, min, max, abs, floor, hypot, atan2 } = Math
const smooth = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Luck that is always the same, so that every screen has the same trees. */
const lucky = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 }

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

export const TILES = { fiesta: '#ff4fa0', chest: '#c9892b', road: '#fff3d6', home: '#ffcf24', goal: '#2f9bff', light: '#ff5a66', police: '#3d6bff', jail: '#8d6bff', bump: '#ffb52e', zebra: '#ffffff', gas: '#ff7a3d', flood: '#35c8f0', stop: '#4d8dff', cone: '#ff9440', cash: '#46cf6b', place: '#17bfa6' }
const dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
const stroke = (c, d, w = 11, s = '#fff') => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)) }
const fill = (c, d, f = '#fff') => { c.fillStyle = f; c.fill(new Path2D(d)) }
const text = (c, s, x, y, size, f = '#fff', font = 'Baloo') => { c.fillStyle = f; c.font = `800 ${size}px ${font}, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y) }
/** On the road of the gold there were no buses or traffic lights. The square does the same with another drawing. */
const OLD = {
  light: c => { fill(c, 'M34 116V70q0-20 18-26L46 14l16 20 20-6-2 18 22 22-10 18-26-8v38z'); dot(c, 76, 54, 4.500, '#ff5a66') },
  police: c => { dot(c, 64, 52, 34, '#fff'); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(46, 74, 36, 26, 6); c.fill(); dot(c, 51, 54, 10, '#3d6bff'); dot(c, 78, 54, 10, '#3d6bff'); stroke(c, 'M56 86v12M64 86v12M72 86v12', 4, '#3d6bff'); stroke(c, 'M22 30q42-28 84 0', 13, '#2b1c2e') },
  bump: c => { fill(c, 'M12 92q8-26 28-20 6-22 28-14 20-14 28 8 24 0 22 26z'); stroke(c, 'M92 26H42M58 12L40 26l18 14', 10) },
  zebra: c => { for (const [x, y, r] of [[30, 90, 15], [58, 66, 17], [90, 46, 14]]) { c.fillStyle = '#3a3550'; c.beginPath(); c.ellipse(x, y, r, r * 0.72, 0, 0, 7); c.fill() } for (const y of [24, 108]) stroke(c, `M14 ${y}q12.500-12 25 0t25 0 25 0 25 0`, 7, '#7fcfe8') },
  gas: c => { fill(c, 'M44 40h40l10 50H34zM56 12h16v20H56z'); c.fillStyle = '#ffcf24'; c.beginPath(); c.roundRect(50, 50, 28, 32, 8); c.fill(); c.fillStyle = '#fff'; c.fillRect(30, 94, 68, 10) },
  stop: c => { fill(c, 'M10 66q54 26 108 0-10 38-54 38T10 66z'); stroke(c, 'M64 66V16', 7); fill(c, 'M70 18l32 38H70z') },
  cone: c => { c.save(); c.translate(64, 64); c.rotate(-0.35); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-50, -17, 100, 34, 12); c.fill(); dot(c, 40, 0, 15, '#ff9440'); dot(c, 40, 0, 8, '#fff'); c.restore(); stroke(c, 'M44 44L34 22M34 22l-12 2', 8) }
}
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
  fiesta: c => { fill(c, 'M24 108L46 42l40 40z'); stroke(c, 'M44 62l26 26M36 84l12 12', 8, '#ff4fa0'); for (const [x, y, f] of [[66, 26, '#ffcf24'], [88, 20, '#36c5f0'], [104, 44, '#ffcf24'], [98, 70, '#36c5f0'], [80, 44, '#fff']]) dot(c, x, y, 7, f) },
  chest: c => { fill(c, 'M22 56q0-34 42-34t42 34z'); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(22, 62, 84, 42, 6); c.fill(); dot(c, 64, 66, 13, '#c9892b'); dot(c, 64, 66, 6, '#fff') },
  goal: c => { c.fillStyle = '#fff'; c.fillRect(30, 12, 9, 104); for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) { c.fillStyle = (x + y) % 2 ? '#2b1c2e' : '#fff'; c.fillRect(39 + x * 13, 14 + y * 13, 13, 13) } }
}
const drawing = (kind, map) => (map === 'oro' && OLD[kind]) || signs[kind]
export function sign(kind, size = 128, map = 'ciudad') { const e = document.createElement('canvas'); e.width = e.height = size; const c = e.getContext('2d'); c.scale(size / 128, size / 128); c.fillStyle = TILES[kind]; c.beginPath(); c.roundRect(2, 2, 124, 124, 30); c.fill(); drawing(kind, map)?.(c); return e }

function decals(board, cell, map) { // one picture with all the squares
  const N = 10, S = 128, e = document.createElement('canvas'); e.width = e.height = N * S
  const c = e.getContext('2d'), pos = [], uv = [], h = 0.72
  board.forEach((k, i) => {
    const x = i % N, y = floor(i / N); c.save(); c.translate(x * S, y * S)
    if (k === 'road') text(c, i, 64, 68, 66, '#a8844f'); else drawing(k, map)(c)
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

/** Wooden signs with the names of the safe places. */
export function names(world, list) {
  const g = new Group(), at = world.board.flatMap((k, i) => (k === 'place' ? [i] : [])); at.push(world.goal)
  list.forEach((name, n) => {
    const e = document.createElement('canvas'), c = e.getContext('2d'); c.font = '800 56px Shrikhand, sans-serif'; const w = Math.ceil(max(230, c.measureText(name).width + 64)); e.width = w; e.height = 96
    c.fillStyle = '#0c7f74'; c.beginPath(); c.roundRect(2, 2, w - 4, 92, 30); c.fill(); c.fillStyle = '#fff7e0'; c.beginPath(); c.roundRect(10, 10, w - 20, 76, 24); c.fill(); text(c, name, w / 2, 53, 56, '#0c7f74', 'Shrikhand')
    const t = new CanvasTexture(e); t.colorSpace = SRGBColorSpace; t.anisotropy = 8
    const wide = (0.68 * w) / 96, m = new Mesh(new PlaneGeometry(wide, 0.68), new MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, roughness: 0.6, side: DoubleSide })), p = world.cell(at[n]), [nx, nz] = world.side(at[n])
    m.position.set(p.x + nx * (1.25 + abs(nx) * wide * 0.5), p.y + 0.62, p.z + nz * 1.35); m.rotation.x = -0.42; g.add(m)
  })
  return g
}

export function water(night) {
  // How far each point is from the coast, as a picture, so that the foam follows any shape.
  const none = new DataTexture(new Uint8Array([0]), 1, 1, RedFormat); none.needsUpdate = true
  return new Mesh(new PlaneGeometry(560, 560).rotateX(-Math.PI / 2), new ShaderMaterial({
    uniforms: { time: { value: 0 }, near: { value: new Color('#35d6cf') }, far: { value: new Color('#0f86c4') }, sky: night, coast: { value: none }, box: { value: new Vector3() }, corner: { value: new Vector3() } },
    vertexShader: 'varying vec3 p; void main(){ p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: `varying vec3 p; uniform float time; uniform vec3 near, far, sky, box, corner; uniform sampler2D coast;
      float cells(vec2 x){ vec2 n = floor(x), f = fract(x); float a = 1.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j), o = fract(sin(vec2(dot(n+g, vec2(127.1,311.7)), dot(n+g, vec2(269.5,183.3))))*43758.5); o = .5 + .42*sin(time*.8 + 6.28*o); a = min(a, length(g + o - f)); } return a; }
      void main(){ float d = 12. - 16. * texture2D(coast, (p.xz - corner.xy) / box.xy).r, w = sin(p.x*.35 + time) * .35 + sin(p.z*.42 - time*.8) * .35;
        vec3 c = mix(near, far, smoothstep(0., 13., d + w * 1.4)); float n = cells(p.xz * .34);
        c += .16 * smoothstep(.52, .86, n) * (1. - smoothstep(50., 130., length(p.xz)) * .8); float foam = smoothstep(.55, .1, abs(d - .25 - w * .35)) + .55 * smoothstep(.4, .05, abs(d - 2.6 - w - sin(time * .7) * .6));
        c = mix(c, vec3(1.), clamp(foam, 0., 1.) * .8); c = mix(c * mix(vec3(1.), sky * 1.25, .55), sky, smoothstep(90., 230., length(p.xz)));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }))
}

/** The picture of the coast that the water reads. */
function coast(g) {
  const P = 13, [x0, z0, x1, z1] = [g.box[0] - P, g.box[1] - P, g.box[2] + P, g.box[3] + P], nx = Math.ceil((x1 - x0) / 0.5), nz = Math.ceil((z1 - z0) / 0.5), data = new Uint8Array(nx * nz)
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) data[j * nx + i] = max(0, min(255, ((g.shore(x0 + ((i + 0.5) / nx) * (x1 - x0), z0 + ((j + 0.5) / nz) * (z1 - z0)) + 12) / 16) * 255))
  const t = new DataTexture(data, nx, nz, RedFormat); t.unpackAlignment = 1; t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true
  return { t, corner: new Vector3(x0, z0, 0), box: new Vector3(x1 - x0, z1 - z0, 1) }
}
const C = x => new Color(x), GRASS = { ciudad: ['#8ddb62', '#7ccf58'], pais: ['#8ddb62', '#79cd57'], oro: ['#6cc65a', '#57b552'] }
/** What color the ground has. Each part of the country has its own green. */
function painter(id) {
  const [a, b] = GRASS[id].map(C), sand = C('#f8e6ad'), wet = C('#e3cd92'), high = C('#4fae57'), rock = C('#a39a86'), dry = C('#d3d36a'), deep = C('#3fae58'), city = C('#c6d2dc'), out = C('#fff')
  return (x, z, d, h) => {
    out.copy(a).lerp(b, smooth(-0.4, 0.4, sin(x * 0.55 + z * 0.3) * cos(z * 0.47 - x * 0.2)))
    if (id === 'pais') { out.lerp(deep, smooth(28, 40, x) * 0.85); out.lerp(deep, smooth(4, -6, z + x * 0.12) * 0.45); out.lerp(dry, smooth(9, 17, z) * smooth(-24, -15, x) * smooth(12, 3, x) * smooth(27, 22, z) * 0.8) }
    if (id === 'ciudad') out.lerp(city, smooth(0.5, 5, x) * (0.62 + 0.3 * sin(x * 0.7) * cos(z * 0.6)) * smooth(-19, -14, z))
    out.lerp(high, smooth(0.9, 2, h) * 0.7); out.lerp(rock, smooth(2.3, 3, h) * 0.6)
    out.lerp(sand, id === 'oro' ? smooth(0.75, 0.3, d) : smooth(1.25, 0.55, d)); return out.lerp(wet, smooth(0.1, -0.5, d))
  }
}
function terrain(g, id) {
  const P = 3, step = id === 'pais' ? 0.62 : 0.5, [x0, z0] = [g.box[0] - P, g.box[1] - P], nx = Math.ceil((g.box[2] - g.box[0] + P * 2) / step), nz = Math.ceil((g.box[3] - g.box[1] + P * 2) / step), at = new Float32Array((nx + 1) * (nz + 1) * 3), paint = new Float32Array(at.length), low = new Uint8Array((nx + 1) * (nz + 1)), index = [], color = painter(id)
  for (let j = 0, n = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, n++) { const x = x0 + i * step, z = z0 + j * step, d = g.shore(x, z), h = g.height(x, z, d); at.set([x, h, z], n * 3); color(x, z, d, h).toArray(paint, n * 3); low[n] = d < -2.2 ? 1 : 0 }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (!(low[a] && low[b] && low[c] && low[d])) index.push(a, c, b, b, c, d) }
  const geometry = new BufferGeometry(); geometry.setAttribute('position', new BufferAttribute(at, 3)); geometry.setAttribute('color', new BufferAttribute(paint, 3)); geometry.setIndex(index); geometry.computeVertexNormals()
  const m = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); m.receiveShadow = true; m.castShadow = id !== 'pais'
  return m
}

/** Builds a map. What it gives back is all that the stage needs to know about it. */
export function world(id) {
  const shape = worlds[id], { board, goal } = maps[id], g = ground(shape), land = new Group(), luck = lucky(7), move = []
  const cell = i => { const [x, y, z] = g.point(max(0, min(goal, i))); return new Vector3(x, y + 0.2, z) }
  const along = (from, to, f) => cell(from + (to - from) * f), high = (x, z) => max(g.height(x, z), -0.35)
  const sides = board.map((_, i) => g.side(i)), side = i => sides[i]
  land.add(terrain(g, id))

  // The road: gravel for the mules, asphalt for the rest.
  const old = id === 'oro', points = []; for (let s = -0.4; s <= goal + 0.4; s += 0.125) { const p = cell(s); if (s < 0 || s > goal) { const q = cell(s < 0 ? 0.3 : goal - 0.3), e = cell(s < 0 ? 0 : goal), k = (s < 0 ? -s : s - goal) / 0.3; p.set(e.x + (e.x - q.x) * k, e.y, e.z + (e.z - q.z) * k) } points.push(p) }
  land.add(ribbon(points, 1.46, old ? '#e8d3a0' : '#fff7e8', -0.17, 0.42), ribbon(points, 1.28, old ? '#c79a62' : '#5b5876', -0.12))
  const k = new Kit()
  if (!old) for (let i = 0; i < goal; i++) { const p = cell(i + 0.5), q = cell(i + 0.55); k.box(0.4, 0.05, 0.12, '#ffcf24', [p.x, p.y - 0.1, p.z], [0, -atan2(q.z - p.z, q.x - p.x), 0], 0) }
  board.forEach((kind, i) => { const p = cell(i), r = kind === 'road' ? 0.94 : 1.1; k.tube(r, r, 0.24, '#ffffff', [p.x, p.y - 0.06, p.z], undefined, 26).tube(r - 0.11, r - 0.11, 0.24, TILES[kind], [p.x, p.y - 0.015, p.z], undefined, 26) })
  land.add(decals(board, cell, id))
  for (const [a, b] of g.bridges) for (let s = a + 0.35; s < b; s += 0.8) { const p = cell(s), q = cell(s + 0.05), l = hypot(q.x - p.x, q.z - p.z) || 1; if (g.shore(p.x, p.z) < 0.2) for (const t of [-1, 1]) k.tube(0.13, 0.15, 3.4, old ? '#8a5a35' : '#e9e2d2', [p.x + ((q.z - p.z) / l) * 1.25 * t, p.y - 1.95, p.z - ((q.x - p.x) / l) * 1.25 * t], undefined, 8) }

  // Nothing grows where something already stands.
  const busy = [], free = (x, z, r) => g.near(x, z)[0] > r + 1.5 && busy.every(([a, b, c]) => hypot(a - x, b - z) > c + r), hold = (x, z, r) => busy.push([x, z, r]), trees = new Garden()
  const [cx, cz] = shape.camp; hold(cx, cz - 0.6, 5.6)
  const put = (name, x, z, { turn = 0, size = 1, r = 1, y } = {}) => { if (r) hold(x, z, r); trees.plant(name, x, y ?? high(x, z) - 0.03, z, turn, size) }
  const live = (name, x, z, { turn = 0, size = 1, r = 1, y } = {}) => { if (r) hold(x, z, r); const m = copy(name); m.position.set(x, y ?? high(x, z) - 0.03, z); m.rotation.y = turn; m.scale.setScalar(size); land.add(m); return m }
  const flag = (x, z, size = 1, y) => { const m = live('flag', x, z, { size, r: 0.8, y }); move.push(t => { m.parts.cloth.rotation.y = sin(t * 2.2 + x) * 0.22 - 0.1; m.parts.cloth.scale.x = 1 + sin(t * 3.1) * 0.03 }) }
  const beside = (i, away, along_ = 0) => { const p = cell(i + along_), [nx, nz] = side(i); return [p.x + nx * away, p.z + nz * away] }

  // What each square has next to it.
  const lights = []
  board.forEach((kind, i) => {
    const add = (m, away, s, dx = 0) => { const [x, z] = beside(i, away); m.position.set(x + dx, high(x + dx, z), z); m.scale.setScalar(s); land.add(m); hold(x + dx, z, 0.8); return m }
    if (kind === 'light') lights.push(add(old ? copy('mule') : props.light(), 1.75, old ? 0.62 : 0.6, 0.3))
    if (kind === 'gas') add(old ? copy('lantern') : props.pump(), 1.95, old ? 0.8 : 0.6)
    if (kind === 'stop') add(old ? copy('canoe') : props.shelter(), 2, old ? 0.5 : 0.53)
    if (kind === 'police') add(old ? copy('raider') : props.booth(), 1.95, old ? 0.72 : 0.6)
    if (kind === 'jail') add(props.jail(), 2.05, 0.44)
    if (kind === 'cone') for (const s of old ? [0] : [-0.7, 0.7]) add(old ? copy('log') : props.cone(), 1.7, old ? 0.62 : 0.6, s)
    if (kind === 'chest') add(copy('chest'), 1.75, 0.62)
    if (kind === 'fiesta') for (const s of [-0.75, 0.75]) add(copy(s > 0 ? 'umbrella0' : 'umbrella1'), 1.9, 0.42, s)
    if (kind === 'place') hold(...beside(i, 1.8), 1.3)
  })
  const finale = dress[id]({ g, k, land, cell, beside, put, live, flag, free, hold, trees, high, move, luck, goal, camp: [cx, cz] })
  land.add(k.mesh()); trees.grow(land)

  const haze = new MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.25 }), back = g.box[1]
  const clouds = [[-34, 11, -24, 2.6], [26, 14, -32, 3], [2, 18, -44, 3.6], [50, 9, -20, 2.2], [-58, 15, -38, 3]].map(([x, y, z, s]) => { const m = copy('cloud'); m.traverse(o => { if (o.isMesh) { o.material = haze; o.castShadow = false } }); m.position.set(x, y, back + z); m.scale.setScalar(s); land.add(m); return m })
  move.push((t, dt) => clouds.forEach((c, i) => { c.position.x += dt * (0.5 + i * 0.12); if (c.position.x > 80) c.position.x = -80 }))
  if (!old) move.push(t => lights.forEach((l, i) => { l.parts.red.material.emissive.set('#ff3048'); l.parts.red.material.emissiveIntensity = sin(t * 0.8 + i * 2) > 0 ? 1.2 : 0.1 }))
  return { id, land, board, goal, cell, along, side, high, box: g.box, coast: coast(g), camp: new Vector3(cx, high(cx, cz) + 0.02, cz), finale, move: (t, dt) => { for (const f of move) f(t, dt) }, traffic: old ? ['mule', 'mule', 'mule', 'mule'].map(n => copy(n)) : ['pink', 'sky', 'lime', 'white'].map(vehicles.car), slow: old ? 0.4 : 1 }
}
export function forget(w) { w.coast.t.dispose(); w.land.traverse(o => { if (!o.isMesh) return; if (!o.geometry.userData.shared) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material.map && !o.isSkinnedMesh) { o.material.map.dispose(); o.material.dispose() } }) }

/** Spreads things over the land, more or less evenly, without stepping on anything. */
function spread({ g, free, put, luck }, many, pick) {
  const [x0, z0, x1, z1] = g.box
  for (let n = 0; n < many; n++) { const x = x0 + luck() * (x1 - x0), z = z0 + luck() * (z1 - z0), d = g.shore(x, z); if (d < 0.7) continue; const it = pick(x, z, d, luck()); if (!it) continue; const [name, size, r, turn] = it; if (free(x, z, r)) put(name, x, z, { size: Array.isArray(size) ? size : size * (0.85 + luck() * 0.3), r, turn: turn ?? luck() * 6 }) }
}
/** A boat that goes around by itself. */
function sail({ live, move }, name, size, [cx, cz], [rx, rz], speed, from = 0, y = -1.1) {
  const m = live(name, cx, cz, { size, r: 0 })
  move.push(t => { const a = from + t * speed, x = cx + cos(a) * rx, z = cz + sin(a) * rz; m.position.set(x, y + sin(t * 1.3 + from) * 0.06, z); m.rotation.y = atan2(-sin(a) * rx * Math.sign(speed), cos(a) * rz * Math.sign(speed)); m.rotation.z = sin(t * 0.9 + from) * 0.03 })
  return m
}
/** The boat that takes whoever wins: where they jump to, and which way it leaves. */
const boat = ({ live }, name, size, x, z, turn, top, y = -0.9) => { const m = live(name, x, z, { size, turn, y, r: 1.5 }); return { boat: m, home: m.position.clone(), deck: new Vector3(x, y + top, z), way: new Vector3(sin(turn), 0, cos(turn)), gates: [] } }

const dress = {
  ciudad(w) {
    const { k, land, cell, beside, put, live, flag, high, move, g } = w
    // Panamá Oeste
    const [hx, hz] = beside(0, 2.9); put('home', hx - 1.2, hz + 0.6, { turn: 0.35, size: 0.85, r: 1.5 })
    const wheel = live('ferris', -25.6, -18.8, { size: 0.62, r: 1.6, y: 2.2 }), legs = new Kit(); for (const s of [-1, 1]) legs.tube(0.07, 0.07, 2.3, '#ffffff', [s * 0.5, 0, -0.2], [0, 0, s * 0.48], 8).tube(0.07, 0.07, 2.3, '#ffffff', [s * 0.5, 0, 0.2], [0, 0, s * 0.48], 8)
    const stand = legs.mesh(); stand.position.set(-25.6, 1.15, -18.8); land.add(stand); move.push(t => { wheel.rotation.z = t * 0.35 })
    for (const [i, x, z] of [[0, -20, 20.8], [1, -14, 20.4], [2, -11.2, 18.6], [0, -27.500, 19]]) put(`umbrella${i}`, x, z, { size: 0.62, r: 0.9 })
    put('stall0', -29.6, 6.2, { size: 0.62, r: 1, turn: 0.4 }); put('stall1', -29.8, 8, { size: 0.62, r: 1, turn: 0.4 }); put('stall2', -29.6, 9.8, { size: 0.62, r: 1, turn: 0.4 })
    // The bridge of the Americas: an arch on each side of the road.
    const a = cell(50.2), b = cell(52.2), m = cell(51.2), long = hypot(b.x - a.x, b.z - a.z) / 2 + 1.5, turn = -atan2(b.z - a.z, b.x - a.x), nx = sin(turn), nz = cos(turn)
    for (const s of [-1, 1]) { const x = m.x + nx * 1.66 * s, z = m.z + nz * 1.66 * s; k.ring(long, 0.15, '#7f96c4', [x, m.y - 1.7, z], [0, turn, 0], PI); for (let i = -4; i <= 4; i++) { const u = i * long * 0.2, h = Math.sqrt(long * long - u * u) - 1.7; if (h > 0.2) k.tube(0.05, 0.05, h, '#c9d6ee', [x + cos(turn) * u, m.y + h / 2, z - sin(turn) * u], undefined, 6) } }
    for (const u of [-0.5, 0, 0.5]) k.tube(0.07, 0.07, 3.32, '#7f96c4', [m.x + cos(turn) * u * long, m.y + long * Math.sqrt(1 - u * u) - 1.7, m.z - sin(turn) * u * long], [PI / 2, 0, -turn], 6)
    // The city
    put('museum', 7.4, 12.500, { size: 0.62, r: 1.4, turn: 0.3 })
    { const [x, z] = beside(58, 2.5, 0.2); live('cathedral', x, z, { size: 0.56, r: 1.1 }) }
    ;[[56, 2.7, 0.2], [57, 2.6, -0.1], [59, 2.7, 0.35], [60, 2.6, 0], [55, 2.7, 0.3], [61, 2.6, 0]].forEach(([i, d, o], n) => { const [x, z] = beside(i, d, o); if (w.free(x, z, 0.5)) put(`colonial${n % 5}`, x, z, { size: 0.84, r: 0.7 }) })
    live('old_tower', 28.6, 6.8, { size: 0.9, r: 1.8 })
    { const x = 17.2, z = -0.2; k.ball(2.6, '#5cc75a', [x, high(x, z) - 1.1, z], [1.2, 1, 0.8]); w.hold(x, z, 2.7); flag(x, z - 0.1, 0.8, high(x, z) + 1.4); put('jungle0', x - 1.7, z + 0.7, { size: 0.8, r: 0, y: high(x, z) + 0.3 }); put('jungle1', x + 1.7, z + 0.5, { size: 0.8, r: 0, y: high(x, z) + 0.3 }); put('jungle0', x + 0.9, z + 1.4, { size: 0.6, r: 0, y: high(x, z) + 0.2 }) }
    const tall = [5, 6.6, 7.6, 5.8, 8.4], tower = (n, h, x, z, t = 0, wide = 1.5) => { if (w.free(x, z, wide * 0.55)) put(`tower${n}`, x, z, { turn: t, size: [wide / 2, h / tall[n], wide / 2], r: wide * 0.6 }) }
    for (const [i, t] of [[1, 6], [4, 7.6], [2, 5.4], [0, 4.6], [3, 6.600], [4, 5.600], [1, 7.400], [2, 8.200]].entries()) { const u = i / 7; tower(t[0], t[1], 11.5 + u * 18, -18.6 + u * u * 3.4 + (i % 2) * 0.9, u * 0.3) }
    for (const [n, h, x, z] of [[3, 4.6, 30.2, -10], [2, 6, 30.300, -6.500], [1, 5.2, 30, -3], [4, 6.4, 29.8, -13], [0, 3.6, 24.500, -13.500], [1, 4.4, 26.500, -12.700], [0, 3.4, 13, 10.700], [2, 4.2, 26.300, 6.900]]) tower(n, h, x, z)
    put('twist', 21.500, -13.800, { size: [0.6, 0.56, 0.6], r: 1.2 })
    spread(w, 1500, (x, z, d, q) => { const [r, i] = g.near(x, z), up = z < g.road[i][1]; if (x < -1) { if (r < 2.9 && r > 2.15 && up && q < 0.5 && d > 1.4) return [`house${(q * 97 | 0) % 4}`, [0.56, 0.56, 0.42], 0.85, 0]; return d < 1.7 ? ['palm', 0.42, 0.5] : r < 2.6 ? ['bush', 0.6, 0.35] : q < 0.3 ? ['jungle0', 0.7, 0.6] : q < 0.5 ? ['mango', 0.55, 0.6] : q < 0.65 ? ['tree', 0.55, 0.6] : q < 0.8 ? ['jungle2', 0.6, 0.55] : ['bush', 0.7, 0.4] } if (r < 2.9 && r > 2.15 && up && q < 0.55 && d > 1.4) return [`colonial${(q * 91 | 0) % 5}`, 0.8, 0.75, 0]; return d < 1.6 ? ['palm', 0.38, 0.45] : q < 0.4 ? ['tree', 0.5, 0.5] : q < 0.75 ? ['bush', 0.65, 0.35] : ['jungle0', 0.55, 0.5] })
    sail(w, 'ship', 0.5, [8, 32], [40, 6], 0.045, 1); sail(w, 'ship', 0.42, [22, 30], [26, 8], 0.05, 3.6); sail(w, 'panga', 0.5, [-37, 4], [3, 14], 0.09)
    // The locks of Miraflores, next to the last square: two walls, water, and gates that open for whoever arrives.
    const e = cell(w.goal), X = -2.5, Z = e.z + 1.6, group = new Group(), lock = new Kit(); group.position.set(X, 0.2, Z); group.rotation.y = PI / 2
    lock.box(14, 1.5, 0.7, '#e9e2d2', [0, 0, 1.95], [0, 0, 0], 0.1).box(14, 1.5, 0.7, '#e9e2d2', [0, 0, -1.95], [0, 0, 0], 0.1).box(14, 0.2, 3.3, '#35c8f0', [0, 0, 0], [0, 0, 0], 0.03)
    group.add(lock.mesh()); const gates = []
    for (const at of [-4.6, 3.4]) for (const s of [-1, 1]) { const door = build(new Kit().box(0.26, 1.3, 1.6, '#ffcf24', [0, 0, -s * 0.8], [0, 0, 0], 0.07).box(0.32, 0.18, 1.56, '#2b1c2e', [0, 0.3, -s * 0.8], [0, 0, 0], 0.03)); door.position.set(at, 0.5, s * 1.6); door.rotation.y = s * 0.3; door.home = door.rotation.y; door.side = s; group.add(door); gates.push(door) }
    land.add(group); put('control', 0.7, Z + 0.6, { size: 0.72, r: 1.2, turn: PI / 2 })
    return { ...boat(w, 'ship', 0.46, X, Z - 0.4, PI, 1.55, 0.15), gates }
  },
  pais(w) {
    const { put, live, flag, beside, g } = w, real = (lon, lat) => [(lon + 80.1) * 19, -(lat - 8.42) * 24.7]
    { const [x, z] = beside(0, 2.5); put('home', x + 0.3, z, { turn: 0.35, size: 0.62, r: 1.2 }) }
    for (const [lon, lat] of [[-82.72, 9.42], [-82.66, 9.3], [-82.7, 9.2]]) for (const d of [0, 1.1]) put('banana', ...real(lon, lat).map((v, i) => v + (i ? 0 : d)), { size: 0.7, r: 0.5 })
    { const [x, z] = real(-82.13, 8.7); live('volcano', x + 2.2, z - 0.4, { size: 1.45, r: 4.6, y: 0.1 }) }
    const at = (i, name, away, size, r = 1.3, along = 0, turn = 0) => { const [x, z] = beside(i, away, along); return live(name, x, z, { size, r, turn }) }
    at(17, 'hut', 3.6, 0.95, 1.5, -0.4); at(17, 'hut', 3.4, 0.7, 1.1, 0.7); at(23, 'normal', 3.9, 0.95, 2.4); at(38, 'chapel', 3.5, 1.15, 1.6); at(43, 'stones', 3.7, 1.1, 2); at(47, 'hat', 3.9, 1.05, 2)
    { const [x, z] = real(-79.52, 8.93); live('cathedral', x + 1.6, z - 0.3, { size: 0.66, r: 1.2 }) }
    for (const [i, [lon, lat, h]] of [[-79.42, 9.06, 3.4], [-79.36, 9.02, 4.2], [-79.3, 9.07, 3]].entries()) put(`tower${i * 2}`, ...real(lon, lat), { size: [0.5, h / 7, 0.5], r: 0.7 })
    at(60, 'customs', 2.6, 0.6, 1.5)
    for (const [lon, lat, s] of [[-78.75, 9.62, 0.8], [-78.5, 9.56, 0.66], [-79.05, 9.72, 0.72], [-78.25, 9.44, 0.7], [-82.05, 9.42, 0.7], [-81.88, 9.24, 0.6]]) live('island', ...real(lon, lat), { size: s, r: 0, y: -1.15 })
    put('hut', ...real(-78.62, 9.36), { size: 0.5, r: 0.8 }); put('hut', ...real(-78.5, 9.31), { size: 0.46, r: 0.8 }); put('stilts', ...real(-77.78, 8.42), { size: 0.62, r: 1 }); put('stilts', ...real(-77.62, 8.38), { size: 0.56, r: 1 }); put('stilts', ...real(-77.9, 8.62), { size: 0.56, r: 1 })
    { const [x, z] = real(-79.62, 8.96); flag(x + 0.2, z - 1.6, 0.5) }
    spread(w, 3200, (x, z, d, q) => { const [r, i] = g.near(x, z), up = z < g.road[i][1], wild = smooth(26, 38, x) + smooth(2, -8, z) * 0.5, dry = z > 9 && x > -24 && x < 8; if (r < 2.7 && r > 2.05 && up && d > 1.3 && q < 0.3 && x < 34) return [`house${(q * 97 | 0) % 4}`, [0.48, 0.48, 0.38], 0.72, 0]; if (d < 1.3) return q < 0.7 ? ['palm', 0.34, 0.45] : null; if (dry) return q < 0.35 ? ['mango', 0.42, 0.5] : q < 0.5 ? ['bush', 0.55, 0.35] : null; if (q < wild * 0.7) return q < 0.12 ? ['ceiba', 0.46, 0.7] : ['jungle1', 0.72, 0.62]; return q < 0.5 ? ['jungle0', 0.62, 0.6] : q < 0.62 ? ['tree', 0.44, 0.5] : q < 0.72 ? ['jungle2', 0.52, 0.5] : ['bush', 0.55, 0.4] })
    sail(w, 'ship', 0.42, [14, 24], [22, 12], 0.05, 1); sail(w, 'ship', 0.42, [-20, -32], [40, 5], -0.04, 2); sail(w, 'panga', 0.6, [34, -34], [12, 5], 0.09); sail(w, 'canoe', 0.5, [30, 30], [8, 5], 0.11)
    // The river of Yaviza, where the road ends and the canoe begins.
    const e = w.cell(w.goal); return boat(w, 'canoe', 0.95, e.x + 0.2, e.z + 3.4, -PI / 2, 0.36, -1.25)
  },
  oro(w) {
    const { put, live, beside, move } = w
    const at = (i, name, away, size, r = 1.3, along = 0, turn = 0) => { const [x, z] = beside(i, away, along); return live(name, x, z, { size, r, turn }) }
    live('old_tower', 17.2, 13.8, { size: 0.8, r: 1.6 }); at(3, 'chapel', 2.9, 0.62, 0.9); at(29, 'hut', 2.8, 0.6, 1, 0.4); at(29, 'hut', 2.8, 0.52, 0.9, -0.5)
    { const p = w.cell(58); live('fort', p.x - 0.4, p.z - 2.9, { size: 0.55, r: 1.7 }) }
    { const p = w.cell(68.500); live('customs', p.x + 0.5, p.z - 2.5, { size: 0.62, r: 1.6 }); live('fort', p.x + 4.2, p.z + 2.6, { size: 0.5, r: 1.6 }) }
    live('stilts', 18, 2, { size: 0.55, r: 0.9 }); live('hut', -18, 15.500, { size: 0.55, r: 0.9 }); live('cannon', -18.500, -5, { size: 0.7, r: 0.5, turn: -2 })
    spread(w, 1700, (x, z, d, q) => { if (d < 1.1) return q < 0.8 ? ['palm', 0.4, 0.45] : null; return q < 0.1 ? ['ceiba', 0.58, 0.75] : q < 0.5 ? ['jungle1', 0.72, 0.6] : q < 0.78 ? ['jungle0', 0.66, 0.55] : q < 0.88 ? ['banana', 0.5, 0.42] : ['jungle2', 0.55, 0.45] })
    sail(w, 'corsair', 0.62, [-4, -21], [22, 3.500], 0.07, 1); sail(w, 'corsair', 0.5, [30, 6], [5, 14], -0.08, 2); sail(w, 'galleon', 0.56, [-32, 12], [6, 14], 0.07)
    const boatman = live('canoe', 3, 2.6, { size: 0.6, r: 0 }), river = [[21, 0.2], [11, 1.75], [5, 2.35], [-2, 2.6], [-7.500, 1.25], [-12.500, 1.85]]
    move.push(t => { const u = (t * 0.06) % 1 * (river.length - 1), i = min(river.length - 2, floor(u)), f = u - i, a = river[i], b = river[i + 1]; boatman.position.set(a[0] + (b[0] - a[0]) * f, -1.35 + 0.3, a[1] + (b[1] - a[1]) * f); boatman.rotation.y = atan2(b[0] - a[0], b[1] - a[1]) })
    const e = w.cell(w.goal); return boat(w, 'galleon', 0.78, e.x - 1.6, e.z - 5.4, PI / 2, 0.85, -0.95)
  }
}
