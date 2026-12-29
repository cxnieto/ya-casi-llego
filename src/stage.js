// The theater of the game: camera, light, actors and effects. It only shows; it never decides anything.
import { AmbientLight, BoxGeometry, CanvasTexture, CircleGeometry, Color, DirectionalLight, DoubleSide, Group, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Quaternion, RingGeometry, Scene, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { forget, names, sign, signs, TILES, water, world as build } from './map.js'
import { load as shelve } from './library.js'
import { act, loadFriends } from './friends.js'
import { COLORS, props, travelers, vehicles } from './models.js'

export { COLORS, sign, signs, TILES }
/** The board needs the first file. Without the second one the friends are the simple ones that come in it. */
export const load = url => Promise.all([shelve(url), loadFriends(name => `friends/${name}.glb`).catch(e => console.info(`Simple friends: ${e.message}`))])
const { PI, sin, cos, min, max, random } = Math, V = (x, y, z) => new Vector3(x, y, z), UP = V(0, 1, 0)
export const ease = {
  line: t => t, in: t => t * t * t, out: t => 1 - (1 - t) ** 3, both: t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, bounce: t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + 0.75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + 0.9375 : n * (t -= 2.625 / d) * t + 0.984 },
  spring: t => (t === 0 || t === 1 ? t : 2 ** (-9 * t) * sin(((t * 10 - 0.75) * 2 * PI) / 3) + 1)
}
// The hour goes with whoever is ahead: they leave at sunrise and the last ones arrive at night.
const HOURS = [[0, '#a5e3ff', '#ffce8f', 2.7, '#b9e8ff', [-26, 26, 22]], [0.35, '#8fdcff', '#fff4dc', 3, '#bfeaff', [-14, 40, 18]], [0.65, '#8ccfff', '#fff0cf', 2.9, '#bfe2ff', [14, 36, 18]], [0.88, '#ffb487', '#ff9a52', 2.7, '#e5a5c8', [30, 20, 16]], [1, '#5f4aa8', '#ff8f7a', 2.1, '#8f7ff0', [32, 16, 14]]].map(([at, sky, sun, power, fill, from]) => ({ at, sky: new Color(sky), sun: new Color(sun), power, fill: new Color(fill), from: V(...from) }))

export function createStage(canvas, { calm = false, still = false, onframe } = {}) {
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  gl.shadowMap.enabled = !still; gl.shadowMap.type = PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.06; gl.outputColorSpace = SRGBColorSpace
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 1, 700), sky = { value: new Color('#8fdcff') }; scene.background = sky.value
  const pm = new PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.34; pm.dispose()
  const sun = new DirectionalLight('#fff', 3), fill = new HemisphereLight('#bfeaff', '#c8b06a', 1.15); scene.add(sun, sun.target, fill, new AmbientLight('#fff', 0.12))
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; sun.shadow.radius = 3
  const sea = water(sky); sea.position.y = -1.5; scene.add(sea)
  let land = null, boards = null, cars = []
  const cell = i => land.cell(i), along = (a, b, f) => land.along(a, b, f), CAMP = () => land.camp

  // Tweens. The story never waits for them: it waits for a clock, so a hidden tab does not stop an online game.
  let now = 0, clock = performance.now(), shake = 0, tweens = [], hour = 0, hourTo = 0
  const tween = (ms, step, { to = ease.both, after = 0, end } = {}) => { const t = { from: now + after, ms, step, to, end }; tweens.push(t); return t }
  const later = (ms, f) => tween(1, () => {}, { after: ms, end: f })

  // Particles: little boxes and balls that live in two instanced meshes.
  const pool = (geometry, n, material) => { const m = new InstancedMesh(geometry, material, n); m.frustumCulled = false; m.count = n; const list = Array.from({ length: n }, () => ({ life: 0 })), zero = new Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) { m.setMatrixAt(i, zero); m.setColorAt(i, new Color('#fff')) } scene.add(m); return { m, list, next: 0, live: false } }
  const plain = () => new MeshStandardMaterial({ roughness: 0.55, emissive: '#ffffff', emissiveIntensity: 0.0 }), bits = pool(new BoxGeometry(1, 0.12, 0.7), 420, new MeshStandardMaterial({ roughness: 0.4, side: DoubleSide })), balls = pool(new SphereGeometry(0.5, 10, 8), 260, plain())
  const paint = new Color(), M = new Matrix4(), Q = new Quaternion(), S = V(), P = V()
  function puff(kind, at, n, { colors = ['#ffffff'], speed = 4, up = 4, size = 0.3, life = 0.8, fall = 12, spread = 0.2, grow = 0 } = {}) {
    if (still) return
    const k = kind === 'bit' ? bits : balls; k.live = true
    for (let i = 0; i < (calm ? min(n, 6) : n); i++) { const j = k.next++ % k.list.length, a = random() * PI * 2, v = speed * (0.35 + random() * 0.65); k.list[j] = { p: V(at.x + (random() - 0.5) * spread * 2, at.y + random() * spread, at.z + (random() - 0.5) * spread * 2), v: V(cos(a) * v, up * (0.5 + random() * 0.7), sin(a) * v), r: random() * 6, w: (random() - 0.5) * 14, ax: V(random() - 0.5, random() - 0.5, random() - 0.5).normalize(), size: size * (0.6 + random() * 0.7), life, all: life * (0.7 + random() * 0.5), fall, grow }; k.list[j].life = k.list[j].all; k.m.setColorAt(j, paint.set(colors[(random() * colors.length) | 0])) }
    k.m.instanceColor.needsUpdate = true
  }
  const PARTY = ['#ff4d5e', '#ffcf24', '#36c5f0', '#46cf6b', '#7a4dff', '#ff6fa3', '#ffffff']
  function fly(k, dt) {
    if (!k.live) return; k.live = false
    k.list.forEach((b, i) => { if (b.life <= 0) return; b.life -= dt; const f = max(0, b.life / b.all); b.v.y -= b.fall * dt; b.v.multiplyScalar(1 - dt * 0.9); b.p.addScaledVector(b.v, dt); b.r += b.w * dt; const s = b.size * (b.grow ? (1 + (1 - f) * b.grow) * min(1, f * 2) : min(1, f * 3)); M.compose(b.p, Q.setFromAxisAngle(b.ax, b.r), S.setScalar(b.life <= 0 ? 0 : s)); k.m.setMatrixAt(i, M); k.live = true })
    k.m.instanceMatrix.needsUpdate = true
  }
  const rings = Array.from({ length: 10 }, () => { const m = new Mesh(new RingGeometry(0.82, 1, 40).rotateX(-PI / 2), new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); scene.add(m); return m }); let ringAt = 0
  const wave = (at, color, size = 2, ms = 480) => { const r = rings[ringAt++ % rings.length]; r.position.copy(at).setY(at.y + 0.16); r.material.color.set(color); tween(ms, t => { r.scale.setScalar(0.3 + size * t); r.material.opacity = 0.85 * (1 - t) }, { to: ease.out }) }

  // The actors.
  let actors = [], homeCast = false
  const aura = new Mesh(new CircleGeometry(1.5, 40).rotateX(-PI / 2), new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })), arrow = new Mesh(new RoundedBoxGeometry(0.6, 0.6, 0.6, 2, 0.12), new MeshStandardMaterial({ roughness: 0.3 })); aura.renderOrder = 1; scene.add(aura, arrow); arrow.visible = false
  function makeActor(animal) { const root = new Group(), body = travelers[animal](); root.add(body); root.body = body; root.animal = animal; root.mood = random() * 9; root.color = COLORS[animal]; root.pos = 0; scene.add(root); return root }
  const seat = (i, pos, all) => { const here = all.flatMap((p, k) => (p === pos ? [k] : [])), n = here.indexOf(i), p = cell(pos); p.y += 0.1; if (here.length > 1 && n >= 0) { const a = (n / here.length) * PI * 2 + (here.length === 2 ? 0 : PI / 4); p.x += cos(a) * 0.56; p.z += sin(a) * 0.5 } return { p, s: here.length > 1 ? 0.74 : 0.92 } }
  const face = (a, dir) => { if (dir.lengthSq() > 0.01) a.look = Math.atan2(dir.x, dir.z) }
  const squash = (a, much = 0.28, ms = 260) => tween(ms, t => { const k = sin(t * PI * 2.5) * (1 - t) * much; a.body.scale.set(1 + k, 1 - k, 1 + k) }, { to: ease.line })
  const drive = (car, from, to, ms, { after = 0, end, to: e = ease.both, height = 0 } = {}) => { car.visible = true; tween(ms, t => { car.position.lerpVectors(from, to, t); car.position.y = max(car.position.y, land.high(car.position.x, car.position.z) + 0.06) + sin(t * PI) * height; const d = P.subVectors(to, from); car.rotation.y = Math.atan2(d.x, d.z) }, { after, end, to: e }) }
  const loans = new Set(), lend = m => { m.scale.setScalar(0.0001); scene.add(m); loans.add(m); return m }, gone = m => { scene.remove(m); loans.delete(m); m.traverse(x => { if (x.geometry && !x.geometry.userData.shared) x.geometry.dispose() }) }
  const pop = (m, s = 1, ms = 320, after = 0) => tween(ms, t => m.scale.setScalar(max(0.0001, s * t)), { to: ease.back, after }), hide = (m, after, ms = 220) => tween(ms, t => m.scale.multiplyScalar(max(0.01, 1 - t * 0.4)), { after, end: () => gone(m) })
  const garage = {}; const ride = (a, id) => { if (a.car) { gone(a.car) } const make = { pirata: vehicles.pirata, taxi: vehicles.taxi, bus: vehicles.bus, stop: vehicles.bus, diablo: vehicles.diablo, metro: vehicles.metro, patrol: vehicles.patrol, canoe: vehicles.canoe }[id]; a.car = lend(make()); a.car.kind = id; a.car.top = { taxi: 1.55, patrol: 1.6, pirata: 2.1, metro: 1.8, canoe: 0.7 }[id] ?? 2.35 }

  // The camera follows whoever plays, or shows the whole island.
  const eye = { at: V(0, 1, 6), dist: 34, tilt: 0.9, turn: 0 }, want = { at: V(0, 1, 6), dist: 34, tilt: 0.9, turn: 0 }; let mode = 'home', hold = 0, free = { x: 0, z: 0, zoom: 1 }, size = { w: 1, h: 1, top: 0, bottom: 0, left: 0, right: 0 }
  const whole = () => { // On a tall screen a wide country does not fit without becoming a dot: it shows the part where whoever plays is.
    const w = max(200, size.w - size.left - size.right), h = max(200, size.h - size.top - size.bottom), half = Math.tan((camera.fov * PI) / 360) * (h / size.h), wide = Math.tan((camera.fov * PI) / 360) * (w / size.h), narrow = w < h, [x0, z0, x1, z1] = land.view, dx = (x1 - x0) / 2, dz = (z1 - z0) / 2, who = actors[want.who ?? 0], far = max((dz * 0.94) / half, dx / wide + 6), dist = narrow ? min(far, max(dz * 1.5 / half, 118)) : far, room = max(0, dx - dist * wide * 0.92)
    return { at: V(room && who ? max(x0 + dx - room, min(x0 + dx + room, who.position.x)) : x0 + dx, 0, z0 + dz), dist, tilt: narrow ? 1.12 : 1.0, turn: 0 }
  }
  const near = () => (size.w < size.h ? 40 : 30)
  function look(i, { zoom = 1, ms = 0 } = {}) { const a = actors[i]; if (!a) return; if (mode !== 'all') mode = 'follow'; want.who = i; want.zoom = zoom; if (ms) hold = now + ms }
  const thud = n => { if (!calm) shake = min(1.4, shake + n) }

  // The die is thrown on the board, next to whoever plays.
  const faces = [1, 2, 3, 4, 5, 6].map(n => { const e = document.createElement('canvas'); e.width = e.height = 128; const c = e.getContext('2d'); c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 128, 128); for (const [x, y] of { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n]) { c.fillStyle = n === 1 ? '#ff4d5e' : '#2b1c2e'; c.beginPath(); c.arc(32 + x * 32, 32 + y * 32, n === 1 ? 22 : 13, 0, 7); c.fill() } const t = new CanvasTexture(e); t.colorSpace = SRGBColorSpace; return new MeshStandardMaterial({ map: t, roughness: 0.25 }) })
  const die = new Mesh(new RoundedBoxGeometry(1.7, 1.7, 1.7, 4, 0.26), [2, 5, 1, 6, 3, 4].map(n => faces[n - 1])); die.castShadow = true; die.visible = false; scene.add(die)
  // Which way each side has to be turned to end up looking at the sky and at the player.
  const UPWARD = { 1: [0, 0, 0], 6: [PI, 0, 0], 3: [-PI / 2, 0, 0], 4: [PI / 2, 0, 0], 2: [0, 0, PI / 2], 5: [0, 0, -PI / 2] }
  function roll(i, n) {
    const a = actors[i]; if (!a) return 0
    const p = a.position.clone(), to = V(p.x + (p.x > 6 ? -2.7 : 2.7), p.y + 0.9, p.z + 1.5), from = V(to.x + (p.x > 6 ? 7 : -7), to.y + 6, to.z + 12), end = new Quaternion().setFromAxisAngle(V(1, 0, 0), 0.5).multiply(new Quaternion().setFromAxisAngle(UP, 0.22)).multiply(Q.clone().setFromEuler(die.rotation.clone().set(...UPWARD[n]))), axis = V(1, 0.4, 0.7).normalize()
    die.visible = true; die.scale.setScalar(1); let hits = 0
    tween(760, t => { const flat = ease.out(t); die.position.lerpVectors(from, to, flat); const b = t < 0.42 ? 1 - (t / 0.42) ** 2 : t < 0.74 ? 0.36 * sin(((t - 0.42) / 0.32) * PI) : 0.09 * sin(((t - 0.74) / 0.26) * PI); die.position.y = to.y + 6 * b; const left = 1 - ease.out(t); die.quaternion.copy(end).premultiply(Q.setFromAxisAngle(axis, left * 17)); const h = t > 0.74 ? 2 : t > 0.42 ? 1 : 0; if (h > hits) { hits = h; thud(0.16 / h); puff('ball', to.clone().setY(to.y - 0.8), 7, { colors: ['#fff', '#ffe9b8'], speed: 2.6, up: 1.4, size: 0.34, life: 0.45, fall: 2, grow: 1 }); sound('knock', 1 / h) } }, { to: ease.line, end: () => { wave(to.clone().setY(to.y - 0.8), a.color, 2.2); tween(240, t => die.scale.setScalar(1 + sin(t * PI) * 0.22), { to: ease.line }) } })
    tween(260, t => die.scale.setScalar(max(0.001, 1 - t)), { after: 1750, to: ease.in, end: () => { die.visible = false } })
    squash(a, 0.18); look(i)
    return 1000
  }
  let sound = () => {}

  function hop(i, from, to, { high = 1.15, ms = 190, flip = 0, last = false } = {}) {
    const a = actors[i], A = a.position.clone(), mark = a.ticket = (a.ticket ?? 0) + 1
    face(a, P.subVectors(to, A)); a.pos = undefined
    tween(ms, t => { if (a.ticket !== mark) return; a.position.lerpVectors(A, to, t); a.position.y += sin(t * PI) * high; a.body.rotation.x = flip * t * PI * 2; const s = sin(t * PI) * 0.16; a.body.scale.set(1 - s, 1 + s, 1 - s) }, { to: ease.line, end: () => { if (a.ticket !== mark) return; a.body.rotation.x = 0; squash(a, last ? 0.34 : 0.2, last ? 420 : 200); puff('ball', to, last ? 9 : 4, { colors: ['#fff', '#fff0cc'], speed: last ? 3 : 2, up: 1, size: 0.32, life: 0.4, fall: 1.5, grow: 1.2 }); if (last) wave(to, a.color, 1.7) } })
  }
  const stage = {
    pace: 1, gl, root: scene, camera, tween, puff, thud,
    set sound(f) { sound = f },
    size(w, h, room = {}) { size = { w, h, top: 0, bottom: 0, left: 0, right: 0, ...room }; gl.setPixelRatio(still ? 0.4 : min(devicePixelRatio || 1, [2, 1.25, 1, 0.5][level])); gl.setSize(w, h, false); camera.aspect = w / h; camera.setViewOffset(w, h, (size.right - size.left) / 2, (size.bottom - size.top) / 2, w, h); camera.updateProjectionMatrix() },
    /** Changes the map. Building one takes a moment, so it only happens when it is another. */
    world(id, list) {
      if (land?.id !== id) {
        stage.clear(); if (land) { scene.remove(land.land); cars.forEach(c => scene.remove(c)); forget(land) }
        land = build(id); scene.add(land.land); sea.material.uniforms.coast.value = land.coast.t; sea.material.uniforms.corner.value = land.coast.corner; sea.material.uniforms.box.value = land.coast.box
        const [x0, z0, x1, z1] = land.box; land.view = [x0, z0, x1, min(z1, cellsEnd() + 5)]
        cars = land.traffic; cars.forEach(c => { c.visible = false; scene.add(c) }); draw.once = false
      }
      if (boards) scene.remove(boards); boards = names(land, list); scene.add(boards)
      function cellsEnd() { let z = -1e9; for (let i = 0; i <= land.goal; i++) z = max(z, cell(i).z); return z }
    },
    /** The first screen: the four of them at the door, and the island behind. */
    home(pick = 0, room) {
      stage.clear(); mode = 'home'; homeCast = true; hourTo = 0.12; hour = 0.12
      actors = travelers.map((_, i) => makeActor(i)); actors.forEach((a, i) => { a.look = 0 }); stage.pick(pick, true)
    },
    pick(i, quick) { if (!homeCast) return; actors[i].hello = now + 2800; const order = [i, ...actors.map((_, k) => k).filter(k => k !== i)], spots = size.w < size.h ? [[0, 0, 1.7], [-1.9, 0, 0], [1.9, 0, 0], [0, 0, -2], [-1.9, 0, -2.6], [1.9, 0, -2.6], [-0.95, 0, -4.4], [0.95, 0, -4.4]] : [[0, 0, 1.7], [2.7, 0, 0.3], [-2.7, 0, 0.3], [-5, 0, -0.6], [1.35, 0, -2.2], [-1.35, 0, -2.2], [-3.9, 0, -2.9], [3.9, 0, -2.2]]; order.forEach((k, n) => { const [x, , z] = spots[n], to = V(CAMP().x + x, CAMP().y, CAMP().z + z); actors[k].big = n ? 1.12 : 1.5; if (quick) actors[k].position.copy(to); else { hop(k, 0, to, { high: n ? 0.8 : 2, ms: n ? 300 : 460, flip: n ? 0 : 1, last: !n }); actors[k].look = 0 } }) ; if (!quick) later(300, () => actors.forEach(a => { a.look = 0 })) },
    clear() { for (const m of loans) gone(m); actors.forEach(a => { if (a.car) gone(a.car); gone(a) }); actors = []; homeCast = false; cones.forEach(c => gone(c)); cones.clear(); arrow.visible = false; aura.material.opacity = 0; die.visible = false; tweens = []; if (land) { land.finale.gates.forEach(d => { d.rotation.y = d.home }); land.finale.boat.position.copy(land.finale.home) } free = { x: 0, z: 0, zoom: 1 } },
    start(animals, spots) { stage.clear(); homeCast = false; actors = animals.map(makeActor); stage.settle(spots, true); hour = hourTo = max(...spots) / land.goal; mode = 'intro'; const w = whole(); eye.dist = w.dist * 1.25; eye.at.copy(w.at); eye.tilt = 0.8; eye.turn = calm ? 0 : -0.7; later(calm ? 10 : 1300, () => { if (mode === 'intro') mode = 'follow' }) },
    /** Leaves everybody where they are, sharing the square if there are several. */
    settle(spots, quick) { actors.forEach((a, i) => { const { p, s } = seat(i, spots[i], spots); a.pos = spots[i]; a.big = s; if (!a.car) later(500, () => { if (!a.car) a.look = 0 }); if (quick || still) a.position.copy(p); else if (a.position.distanceTo(p) > 0.03 && !a.car) { const A = a.position.clone(); a.ticket = (a.ticket ?? 0) + 1; const k = a.ticket; tween(220, t => { if (a.ticket === k) a.position.lerpVectors(A, p, t) }) } }); hourTo = max(...spots) / land.goal },
    turn(i, mine) { actors.forEach((a, k) => { a.on = k === i }); const a = actors[i]; if (!a) { arrow.visible = false; aura.material.opacity = 0; return } arrow.visible = true; arrow.material.color.set(a.color); aura.material.color.set(a.color); look(i, { zoom: mine ? 1 : 1.12 }) },
    view(all) { mode = all ? 'all' : 'follow'; free = { x: 0, z: 0, zoom: 1 } }, get all() { return mode === 'all' },
    drag(dx, dy) { if (mode === 'home') return; const k = eye.dist / size.h * 0.55; const [x0, z0, x1, z1] = land.view, X = (x1 - x0) * 0.6, Z = (z1 - z0) * 0.6; free.x = max(-X, min(X, free.x - dx * k)); free.z = max(-Z, min(Z, free.z - dy * k * 1.25)); hold = 0 },
    zoom(k) { if (mode !== 'home') free.zoom = max(0.45, min(2.2, free.zoom * k)) },
    /** Where on the screen an actor or a square is. */
    where(i, square) { const p = square === undefined ? actors[i]?.position.clone().add(V(0, 2.9, 0)) : cell(square).add(V(0, 1.4, 0)); if (!p) return null; p.project(camera); return { x: (p.x + 1) / 2 * size.w, y: (1 - p.y) / 2 * size.h } },
    look, roll,
    hop(i, from, to, last) { look(i); hop(i, from, cell(to).add(V(0, 0.1, 0)), { last, ms: 185 }); return 205 },
    vehicle(i, id) { const a = actors[i]; ride(a, id); const car = a.car; look(i, { zoom: 0.9 }); const p = a.position.clone(), side = p.x > 0 ? -1 : 1, from = V(p.x - side * 13, p.y + 0.1, p.z + 0.2); car.scale.setScalar(0.62); drive(car, from, p, 620, { to: ease.out, end: () => { puff('ball', p, 8, { colors: ['#fff', '#d9d2e8'], speed: 3, up: 1.4, size: 0.4, life: 0.5, fall: 1, grow: 1.4 }) } }); later(480, () => { if (a.car !== car) return; const A = a.position.clone(), k = a.ticket = (a.ticket ?? 0) + 1; tween(260, t => { if (a.ticket !== k) return; a.position.lerpVectors(A, P.copy(p).setY(p.y + car.top * 0.62), t); a.position.y += sin(t * PI) * 1.4 }, { to: ease.line, end: () => squash(a) }) }); return 820 },
    /** Rides along the road, or off it if the way is backwards or long. */
    travel(i, from, to) {
      const a = actors[i], car = a.car, n = Math.abs(to - from), ms = min(2100, 420 + n * 130), fly = n > 24; if (!n) { stage.leave(i); return 0 }
      const A = a.position.clone(); let trail = 0; a.ticket = (a.ticket ?? 0) + 1; look(i, { zoom: n > 7 ? 1.25 : 1 })
      tween(ms, t => {
        let p, q
        if (fly) { p = P.lerpVectors(cell(from), cell(to), t).clone(); p.y += sin(t * PI) * 7; q = cell(to).sub(cell(from)).normalize().add(p) }
        else { const at = from + (to - from) * t, s = to > from ? 1 : -1, b = s > 0 ? Math.floor(at) : Math.ceil(at), f = Math.abs(at - b); p = b === to ? cell(to) : along(b, b + s, f); const at2 = s > 0 ? min(to, at + 0.12) : max(to, at - 0.12), b2 = s > 0 ? min(to - 1, Math.floor(at2)) : max(to + 1, Math.ceil(at2)); q = along(b2, b2 + s, Math.abs(at2 - b2)) }
        p.y += 0.1; const turn = Math.atan2(q.x - p.x, q.z - p.z); if (car) { car.position.copy(p); if (t < 0.99) car.rotation.y = turn; car.position.y += Math.abs(sin(t * n * 6)) * 0.06 } a.position.copy(p); a.position.y += car ? car.top * 0.62 : 0; if (t < 0.99) a.look = turn
        if (now - trail > 55) { trail = now; puff('ball', p, 1, { colors: car?.kind === 'diablo' ? ['#ffcf24', '#ff7a1a', '#ff4d5e'] : ['#fff', '#e8e0f2'], speed: 1, up: 1.2, size: 0.5, life: 0.5, fall: -1, grow: 1.2 }) }
      }, { end: () => stage.leave(i, to) })
      return ms + 380
    },
    leave(i, to = actors[i].pos) { const a = actors[i], car = a.car; a.car = null; if (!car) return; const p = cell(to ?? 0).add(V(0, 0.1, 0)), A = a.position.clone(), k = a.ticket = (a.ticket ?? 0) + 1; tween(300, t => { if (a.ticket !== k) return; a.position.lerpVectors(A, p, t); a.position.y += sin(t * PI) * 1.5 }, { to: ease.line, end: () => { squash(a, 0.34); wave(p, a.color, 1.7) } }); drive(car, car.position.clone(), car.position.clone().add(V(sin(car.rotation.y) * 11, 0, cos(car.rotation.y) * 11)), 620, { after: 260, to: ease.in, end: () => gone(car) }); hide(car, 640, 220) },
    get riding() { return i => actors[i]?.car?.kind },
    thrown(i, to) { hop(i, 0, cell(to).add(V(0, 0.1, 0)), { high: 3.4, ms: 560, flip: -1, last: true }); thud(0.3); look(i); puff('ball', actors[i].position, 12, { colors: ['#ffb52e', '#fff'], speed: 4, up: 3, size: 0.3, life: 0.5 }); return 780 },
    /** Small scenes for each thing that can happen. They give back how long they need. */
    scene(name, i, extra = {}) {
      const a = actors[i]; if (!a || still) return 0
      const p = a.position.clone(), old = land.id === 'oro'; look(i, { zoom: 0.78, ms: 900 })
      if (name === 'cash') { const b = lend(props.bill()); b.position.copy(p).y += 2.6; pop(b, 0.9, 200); tween(520, t => { b.position.y = p.y + 2.6 + t * 1.5; b.rotation.y = t * 9 }, { to: ease.out }); hide(b, 430, 140); puff('ball', p.clone().setY(p.y + 2.4), 12, { colors: ['#ffcf24', '#fff3a8', '#46cf6b'], speed: 3.4, up: 4, size: 0.24, life: 0.6 }); return 120 }
      if (name === 'cone') { const c = lend(old ? props.log() : props.coney()); c.position.copy(p).x += 0; c.position.z += 1.5; pop(c, 1.2, 260); hide(c, 900); wave(p, '#ff9440', 2.6); thud(0.35); squash(a, 0.5, 500); return 750 }
      if (name === 'light') { if (old) { const m = lend(props.mule()); m.position.copy(p).add(V(1.7, 0, 0.7)); m.rotation.y = -0.7; pop(m, 0.95, 340); tween(1000, t => { m.rotation.z = sin(t * 26) * 0.05; m.position.y = p.y - max(0, t - 0.4) * 0.3 }, { to: ease.line }); hide(m, 1250); squash(a, 0.4, 500); wave(p, '#ff4d5e', 2.6); return 950 }
        const l = lend(props.light()); l.position.copy(p).add(V(1.5, 0, 0.6)); pop(l, 1.05, 340); tween(900, t => { l.parts.red.material.emissive.set('#ff3048'); l.parts.red.material.emissiveIntensity = sin(t * 28) > 0 ? 1.4 : 0.2 }, { to: ease.line, after: 120 }); hide(l, 1150); squash(a, 0.4, 500); wave(p, '#ff4d5e', 2.6); return 950 }
      if (name === 'police') { ride(a, old ? 'canoe' : 'patrol'); const o = lend(old ? props.raider() : props.officer()); o.position.copy(p).add(V(-1.7, 0, 0.7)); o.rotation.y = 1; pop(o, 0.95, 300); tween(900, t => { o.parts.head.rotation.z = sin(t * 22) * 0.12 }, { to: ease.line }); hide(o, 900); const side = p.x > 0 ? -1 : 1; a.car.scale.setScalar(0.62); drive(a.car, V(p.x - side * 13, p.y, p.z), p, 640, { to: ease.out }); if (!old) siren(a.car, 3600); later(620, () => { if (!a.car) return; const A = a.position.clone(); a.ticket = (a.ticket ?? 0) + 1; const k = a.ticket; tween(260, t => { if (a.ticket !== k) return; a.position.lerpVectors(A, P.copy(p).setY(p.y + (old ? 0.5 : 1)), t); a.position.y += sin(t * PI) * 1.3 }) }); thud(0.25); return 1050 }
      if (name === 'jail') { const c = lend(props.cage()); c.position.copy(p).y += 9; c.scale.setScalar(0.92); tween(460, t => { c.position.y = p.y + 9 * (1 - t) }, { to: ease.bounce, end: () => squash(a, 0.3) }); later(170, () => { thud(0.6); puff('ball', p, 16, { colors: ['#fff', '#cfc6ff'], speed: 5, up: 1.6, size: 0.5, life: 0.5, fall: 1, grow: 1.4 }); sound('clang') }); hide(c, 1250); return 1100 }
      if (name === 'flood') { puff('ball', p, 46, { colors: ['#35c8f0', '#a7ecff', '#ffffff'], speed: 5, up: 8, size: 0.36, life: 1, fall: 15 }); wave(p, '#35c8f0', 3); later(130, () => wave(p, '#a7ecff', 2.4)); const drop = new Mesh(new CircleGeometry(1.7, 30).rotateX(-PI / 2), new MeshBasicMaterial({ color: '#35c8f0', transparent: true, opacity: 0.8, depthWrite: false })); scene.add(drop); drop.position.copy(p).y += 0.06; tween(1300, t => { drop.scale.setScalar(min(1, t * 5)); drop.material.opacity = 0.75 * (1 - t) }, { to: ease.line, end: () => gone(drop) }); squash(a, 0.4, 600); return 850 }
      if (name === 'firulais') { const d = lend(props.dog()), side = p.x > 0 ? -1 : 1; d.scale.setScalar(1.15); look(i, { zoom: 0.66, ms: 1500 }); drive(d, V(p.x + side * 11, p.y, p.z + 1.6), V(p.x + side * 0.4, p.y, p.z + 1.7), 720, { to: ease.out, end: () => { d.rotation.y = 0.2; sound('bark'); squash(a, 0.5, 500); thud(0.2) } }); tween(1700, t => { d.parts.tail.rotation.z = sin(t * 70) * 0.6; d.position.y = p.y + Math.abs(sin(t * 34)) * (t < 0.45 ? 0.45 : 0.1); d.parts.head.rotation.z = t > 0.5 ? 0.25 : 0 }, { to: ease.line }); drive(d, V(p.x + side * 0.4, p.y, p.z + 1.7), V(p.x - side * 12, p.y, p.z + 1.6), 600, { after: 1650, to: ease.in }); hide(d, 2000); later(900, () => puff('bit', p.clone().setY(p.y + 2.6), 10, { colors: ['#ff6fa3', '#ff4d5e'], speed: 2, up: 3, size: 0.26, life: 0.9, fall: 3 })); return 1650 }
      if (name === 'choque') { look(i, { zoom: 0.72, ms: 1400 }); for (const s of [-1, 1]) { const c = lend(s > 0 ? vehicles.car('pink') : vehicles.car('sky')), end = V(p.x + s * 1.3, p.y, p.z + 1.7); c.scale.setScalar(0.62); drive(c, V(p.x + s * 13, p.y, p.z + 1.7), end, 420, { to: ease.in, end: () => { if (s > 0) boom(V(p.x, p.y + 0.6, p.z + 1.7)); const at = end.clone(); tween(640, t => { c.position.set(at.x + s * t * 1.8, p.y + sin(t * PI) * 2.3, at.z + t * 0.6); c.rotation.z = -s * t * PI * 2; }, { to: ease.out }) } }); hide(c, 1200) } later(420, () => squash(a, 0.5, 500)); return 1300 }
      if (name === 'policia') { const c = lend(vehicles.patrol()), side = p.x > 0 ? -1 : 1, o = lend(props.officer()); look(i, { zoom: 0.68, ms: 1500 }); c.scale.setScalar(0.62); drive(c, V(p.x + side * 13, p.y, p.z + 1.9), V(p.x + side * 1.8, p.y, p.z + 1.9), 640, { to: ease.out }); siren(c, 1700); o.position.copy(p).add(V(-1.6 * side, 0, 1)); o.rotation.y = side; pop(o, 0.95, 300, 520); tween(900, t => { o.parts.head.rotation.z = sin(t * 26) * 0.14 }, { after: 700, to: ease.line }); later(900, () => { puff('bit', p.clone().setY(p.y + 2), 16, { colors: ['#46cf6b', '#c4f7bd'], speed: 4, up: 5, size: 0.42, life: 0.9 }) }); hide(o, 1650); hide(c, 1650); thud(0.2); return 1550 }
      if (name === 'protesta') { const k = lend(props.protest()); k.position.copy(p).add(V(0, 0, 1.9)); look(i, { zoom: 0.62 }); pop(k, 1.25, 340); tween(1500, t => { k.position.y = p.y + Math.abs(sin(t * 24)) * 0.4; k.rotation.z = sin(t * 24) * 0.05 }, { to: ease.line }); hide(k, 1450); later(260, () => { puff('bit', p.clone().setY(p.y + 3), 40, { colors: PARTY, speed: 6, up: 7, size: 0.34, life: 1.3, fall: 9 }); thud(0.3) }); return 1450 }
      if (name === 'gasolina') { actors.forEach((b, k) => { const g = lend(props.can()), q = b.position.clone(); g.scale.setScalar(0.8); tween(620, t => { g.position.set(q.x + 0.9, q.y + 9 * (1 - t), q.z + 0.9); g.rotation.z = (1 - t) * 3 }, { to: ease.bounce, after: k * 90 }); hide(g, 1300 + k * 90) }); later(260, () => thud(0.4)); return 900 }
      if (name === 'soborno') { const b = lend(props.bribe()); b.position.copy(p).add(V(0, 2.8, 0.6)); pop(b, 0.8, 300); tween(1000, t => { b.rotation.y = t * 6 }, { to: ease.line }); hide(b, 1000); for (let k = 0; k < 3; k++) later(k * 150, () => puff('bit', p.clone().setY(p.y + 4.4), 16, { colors: ['#46cf6b', '#c4f7bd', '#ffcf24'], speed: 3, up: 3, size: 0.46, life: 1.4, fall: 5 })); wave(p, '#ffcf24', 2.8); return 1000 }
      if (name === 'chest') { const c = lend(props.chest()); c.position.copy(p).add(V(0, 0, 1.6)); pop(c, 1.05, 340); for (let k = 0; k < 3; k++) later(240 + k * 160, () => puff('ball', p.clone().add(V(0, 1.2, 1.4)), 14, { colors: ['#ffcf24', '#ffe27a', '#fff3a8'], speed: 3, up: 7, size: 0.28, life: 0.9, fall: 13 })); wave(p, '#ffcf24', 3); hide(c, 1200); return 950 }
      if (name === 'fiesta') { for (let k = 0; k < 4; k++) later(k * 170, () => { puff('bit', p.clone().add(V((k % 2 ? 1 : -1) * 1.4, 2.6, 0)), 30, { colors: PARTY, speed: 5, up: 7, size: 0.34, life: 1.4, fall: 8 }); sound('knock', 1) }); actors.forEach((b, k) => later(k * 90, () => squash(b, 0.4, 600))); wave(p, '#ff4fa0', 3.4); thud(0.2); return 1100 }
      if (name === 'jam') { for (const s of [-1, 1]) later(s > 0 ? 160 : 0, () => wave(p, '#ff4d5e', 2.2)); tween(420, t => { a.body.rotation.z = sin(t * PI * 6) * 0.16 * (1 - t) }, { to: ease.line }); thud(0.2); return 500 }
      if (name === 'zebra' || name === 'gas') { squash(a, 0.3); wave(p, name === 'gas' ? '#ff7a3d' : '#ffffff', 2.4); return 160 }
      if (name === 'skip' || name === 'dry') { squash(a, 0.4, 600); puff('ball', p.clone().setY(p.y + 2), 7, { colors: ['#b7b0cc', '#ffffff'], speed: 1.4, up: 2, size: 0.4, life: 0.9, fall: -0.6, grow: 1 }); return 420 }
      return 0
      function siren(car, ms) { tween(ms, t => { const on = sin(now / 55) > 0; car.parts.red.scale.setScalar(on ? 1.35 : 0.9); car.parts.blue.scale.setScalar(on ? 0.9 : 1.35) }, { to: ease.line }) }
    },
    cones(list) { for (const [at, c] of cones) if (!list.includes(at)) { cones.delete(at); hide(c, 0) } for (const at of list) if (!cones.has(at)) { const c = props.cone(), p = cell(at); scene.add(c); cones.set(at, c); c.position.set(p.x, p.y + 0.1, p.z); c.scale.setScalar(0.86); if (!still) { tween(520, t => { c.position.y = p.y + 0.1 + 11 * (1 - t) }, { to: ease.bounce }); later(190, () => { thud(0.3); wave(p, '#ff9440', 2); sound('knock', 1) }) } } },
    lookAt(square) { want.square = square; hold = now + 700 },
    win(i) {
      const a = actors[i]; if (!a) return; mode = 'win'; want.who = i; hourTo = 1; const { gates, deck, way, boat } = land.finale; arrow.visible = false; aura.material.opacity = 0; if (still) return
      gates.forEach(d => tween(1300, t => { d.rotation.y = d.home + d.side * t * 1.25 }, { after: 300 })); a.party = true
      later(500, () => { const up = deck.clone(); hop(i, 0, up, { high: 4, ms: 800, flip: 1, last: true }); a.look = 0; later(820, () => { a.look = 0; const from = boat.position.clone(), mark = a.ticket; tween(9000, t => { boat.position.copy(from).addScaledVector(way, t * 2.6); if (a.ticket === mark) a.position.copy(up).addScaledVector(way, t * 2.6) }, { to: ease.both }) }) })
      const color = [0, 1, 2, 3, 4, 5, 6]; for (let k = 0; k < (calm ? 2 : 14); k++) later(300 + k * 420, () => { const at = V(deck.x - 10 + random() * 20, 9 + random() * 6, deck.z - 4 + random() * 6), c = PARTY[(random() * 6) | 0]; puff('ball', at, 34, { colors: [c, '#ffffff', c], speed: 9, up: 5, size: 0.42, life: 1.3, fall: 5, spread: 0.1 }); sound('firework') })
      for (let k = 0; k < 8; k++) later(600 + k * 300, () => puff('bit', V(deck.x + (random() - 0.5) * 8, deck.y + 7, deck.z + 2), 26, { colors: PARTY, speed: 4, up: 1, size: 0.4, life: 2.6, fall: 3.4, spread: 2.4 }))
    },
    frame: draw, ease, get actors() { return actors }, eye, want, set hour(h) { hour = hourTo = h }
  }
  const cones = new Map()
  function boom(at) { sound('crash'); thud(1); puff('ball', at, 40, { colors: ['#ffcf24', '#ff7a1a', '#ff4d5e', '#ffffff'], speed: 8, up: 7, size: 0.6, life: 0.7, fall: 6 }); puff('bit', at, 22, { colors: ['#36c5f0', '#ff6fa3', '#e8ecf5'], speed: 8, up: 9, size: 0.4, life: 1.1, fall: 16 }); wave(at.clone().setY(at.y - 0.5), '#ffcf24', 4.5) }

  function light() {
    let n = 1; while (n < HOURS.length - 1 && HOURS[n].at < hour) n++
    const a = HOURS[n - 1], b = HOURS[n], t = max(0, min(1, (hour - a.at) / (b.at - a.at)))
    sky.value.lerpColors(a.sky, b.sky, t); sun.color.lerpColors(a.sun, b.sun, t); sun.intensity = a.power + (b.power - a.power) * t; fill.color.lerpColors(a.fill, b.fill, t); P.lerpVectors(a.from, b.from, t)
    const c = eye.at, r = min(62, eye.dist * 0.62); sun.target.position.copy(c); sun.position.copy(c).addScaledVector(P, 1.6); const s = sun.shadow.camera; if (Math.abs((s.right ?? 0) - r) > 1) { s.left = s.bottom = -r; s.right = s.top = r; s.near = 10; s.far = 190; s.updateProjectionMatrix() }
  }
  let beat = 0, level = 0, climbs = 0, times = []
  function draw(dt, real = dt * 1000) {
    if (!land) return
    dt *= stage.pace; real *= stage.pace; now += real
    const live = tweens; tweens = []
    const kept = []; for (const t of live) { if (now < t.from) { kept.push(t); continue } const f = min(1, (now - t.from) / t.ms); t.step(t.to(f)); if (f < 1) kept.push(t); else t.end?.() }
    tweens = kept.concat(tweens)
    const T = now / 1000, k = 1 - Math.exp(-dt * 5)
    sea.material.uniforms.time.value = T; land.move(T, dt); hour += (hourTo - hour) * (1 - Math.exp(-dt * 0.8)); light()
    cars.forEach((c, i) => { const span = 9, u = (T * (0.55 + i * 0.09) * land.slow + i * land.goal * 0.27) % land.goal, n = Math.floor(u), f = u - n; if (n >= land.goal - 1) { c.visible = false; return } const p = along(n, n + 1, f), q = f < 0.9 ? along(n, n + 1, f + 0.08) : along(n + 1, n + 2, f - 0.92); let d = 9; for (const a of actors) d = min(d, a.position.distanceTo(p)); c.show = (c.show ?? 0) + ((d < 2.6 || homeCast ? 0 : 1) - (c.show ?? 0)) * k; c.visible = c.show > 0.05; c.scale.setScalar((land.slow < 1 ? 0.5 : 0.36) * c.show + 0.001); const h = Math.atan2(q.x - p.x, q.z - p.z); c.rotation.y = h; c.position.set(p.x - cos(h) * 0.62, p.y + 0.12, p.z + sin(h) * 0.62) })
    actors.forEach((a, i) => { const b = a.body, w = T * (a.on ? 5.5 : 2.4) + a.mood; let turn = (a.look ?? 0) * 0.55 - b.rotation.y; turn = Math.atan2(sin(turn), cos(turn)); b.rotation.y += turn * (1 - Math.exp(-dt * 12)); a.scale.setScalar(a.scale.x + ((a.big ?? 1) - a.scale.x) * k); if (b.bones) { const speed = a.was ? P.copy(a.position).setY(a.was.y).distanceTo(a.was) / max(dt, 0.001) : 0; (a.was ??= V(0, 0, 0)).copy(a.position); act(b, a.car ? 'ride' : a.party ? 'jump' : speed > 1.5 ? 'run' : a.hello > now ? 'wave' : a.on ? 'ready' : 'idle', T, dt, calm); if (a.party && !calm) b.rotation.y += dt * 1.6 } else if (!calm) { b.parts.head.rotation.z = sin(w) * (a.on || homeCast ? 0.1 : 0.05); b.parts.head.rotation.x = sin(w * 0.7) * 0.05; b.position.y = a.party ? Math.abs(sin(T * 7)) * 0.7 : a.on || homeCast ? Math.abs(sin(w * 0.8)) * 0.09 : 0; if (a.party) b.rotation.y += dt * 5 } })
    const on = actors.find(a => a.on); if (on && arrow.visible) { arrow.position.copy(on.position).y += 3.55 * on.scale.x / 0.92 + sin(T * 5) * 0.16; arrow.rotation.set(PI / 4, T * 2.4, 0.615); aura.position.copy(on.position); aura.position.y = min(on.position.y + 0.04, cell(on.pos ?? 0).y + 0.14); aura.material.opacity = 0.34 + sin(T * 5) * 0.12; aura.scale.setScalar(1 + sin(T * 5) * 0.06) }
    fly(bits, dt); fly(balls, dt)
    // Camera
    let to = want
    if (mode === 'home') { const narrow = size.w < size.h; const H = CAMP(); to = { at: V(H.x, H.y + (narrow ? 1.6 : 2.4), H.z - 0.6), dist: narrow ? 21 : 18.5, tilt: narrow ? 0.3 : 0.27, turn: calm ? 0 : sin(T * 0.22) * 0.09 - 0.12 } } else if (mode === 'all' || mode === 'intro') { to = whole(); to.at.x += free.x; to.at.z += free.z; to.dist *= free.zoom }
    else if (mode === 'win') { const a = actors[want.who]; to = { at: V(a.position.x + 1.5, a.position.y + 1, a.position.z), dist: size.w < size.h ? 30 : 23, tilt: 0.5, turn: calm ? 0.2 : 0.25 + sin(T * 0.3) * 0.4 } }
    else { const a = actors[want.who ?? 0], p = want.square !== undefined && now < hold ? cell(want.square) : a?.position ?? V(); const slim = size.w < size.h; const [x0, , x1] = land.view, inset = slim ? 4 : 6; to = { at: V(max(x0 + inset, min(x1 - inset, p.x)) + free.x, p.y * 0.6 + 0.6, p.z - 1.2 + free.z), dist: near() * (now < hold || !hold ? want.zoom ?? 1 : want.zoom ?? 1) * free.zoom, tilt: 0.86, turn: 0 }; if (now > hold) want.square = undefined }
    const c = still || !draw.once ? 1 : 1 - Math.exp(-dt * (mode === 'home' ? 3 : 3.4)); draw.once = true
    eye.at.lerp(to.at, c); eye.dist += (to.dist - eye.dist) * c; eye.tilt += (to.tilt - eye.tilt) * c; eye.turn += (to.turn - eye.turn) * c
    camera.position.set(eye.at.x + sin(eye.turn) * cos(eye.tilt) * eye.dist, eye.at.y + sin(eye.tilt) * eye.dist, eye.at.z + cos(eye.turn) * cos(eye.tilt) * eye.dist)
    if (shake > 0.004) { const s = shake * shake * 0.9; camera.position.x += (random() - 0.5) * s; camera.position.y += (random() - 0.5) * s; shake *= Math.exp(-dt * 6) }
    camera.lookAt(eye.at); gl.shadowMap.needsUpdate = beat++ % (level ? 3 : 2) === 0 || dt > 0.2; gl.render(scene, camera); onframe?.()
  }
  let alive = true
  const tick = () => {
    if (!alive) return; const t = performance.now(), dt = min(0.05, (t - clock) / 1000), real = t - clock; clock = t; draw(dt, real)
    // A machine that cannot keep up gets fewer pixels, and at the end no shadows. The middle frame decides, so a single pause does not count, and quality comes back.
    if (real < 3000) times.push(real)
    if (times.length >= 45 || (times.length >= 6 && times.reduce((x, y) => x + y) > 5000)) {
      const middle = times.sort((x, y) => x - y)[times.length >> 1], was = level; times = []
      if (middle > 30 && level < 3) level = middle > 110 ? 3 : level + 1; else if (middle < 12 && level > 0 && climbs < 4) { level--; climbs++ }
      if (level !== was) { sun.castShadow = level < 3; stage.size(size.w, size.h, size) }
    }
    if (still) setTimeout(tick, 700); else requestAnimationFrame(tick)
  }
  stage.run = () => { clock = performance.now(); tick() }; stage.stop = () => { alive = false }
  return stage
}
