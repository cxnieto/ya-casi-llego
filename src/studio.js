// The photo studio: takes the pictures of the cards and the faces with the same models of the board.
import { AmbientLight, DirectionalLight, Group, HemisphereLight, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene, Vector3, WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { Kit, build } from './kit.js'
import { props, travelers, vehicles } from './models.js'
const gl = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap; gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1
const pm = new PMREMGenerator(gl), room = pm.fromScene(new RoomEnvironment(), 0.04).texture
const put = (g, m, x = 0, y = 0, z = 0, turn = 0, s = 1, tilt = 0, roll = 0) => { m.position.set(x, y, z); m.rotation.set(tilt, turn, roll, 'YXZ'); m.scale.setScalar(s); g.add(m); return m }
const who = i => travelers[i]()
const lines = (g, c, x, dir, n = 4) => { const k = new Kit(); for (let i = 0; i < n; i++) k.box(1.5 - i * 0.22, 0.13, 0.13, c, [x + dir * ((i % 2) * 0.5), 0.5 + i * 0.52, 0.3], [0, 0, 0], 0.06); g.add(k.mesh()) }
const star = (c, r = 1) => { const k = new Kit(); for (let i = 0; i < 9; i++) k.cone(0.34 * r, 1.7 * r, c, [Math.cos((i / 9) * 6.283) * 0.8 * r, Math.sin((i / 9) * 6.283) * 0.8 * r, 0], [0, 0, (i / 9) * 6.283 - Math.PI / 2], 4); return build(k.ball(0.95 * r, c, [0, 0, 0], [1, 1, 0.4])) }
const coins = (g, list) => list.forEach(([x, y, z, a]) => put(g, build(new Kit().tube(0.34, 0.34, 0.12, '#ffcf24', [0, 0, 0]).tube(0.24, 0.24, 0.14, '#ff9f1c', [0, 0, 0])), x, y, z, 0, 1, 1.2, a))
const scenes = {
  pirata: g => { put(g, vehicles.pirata(), 0.1, 0, 0, 0.72, 1.06); put(g, who(2), -1.95, 0, 1.6, 0.35, 0.66) },
  taxi: g => { put(g, vehicles.taxi(), 0, 0, 0, 0.72, 1.24); const p = put(g, who(1), -0.3, 1.9, -0.25, 0.5, 0.78); p.parts.head.rotation.z = 0.15 },
  bus: g => { put(g, vehicles.bus(), 0.2, 0, -0.4, 0.66, 0.94) ; put(g, who(3), -1.9, 0, 1.9, 0.3, 0.62) },
  diablo: g => { put(g, vehicles.diablo(), 0, 0, 0, 0.7, 0.98) },
  metro: g => { put(g, vehicles.metro(), 0.5, 0, 0.6, 0.62, 1.14) },
  soborno: g => { put(g, props.bribe(), 0, 0.1, 0, 0.35, 1.6, 0.12); [[-1.7, 2.5, 0, 0.5], [1.5, 2.9, 0.2, -0.4], [0.2, 3.2, -0.4, 0.2]].forEach(([x, y, z, r]) => put(g, props.bill(), x, y, z, r * 2, 0.85, 1.1, r)) },
  cono: g => { put(g, props.coney(), 0, 0, 0.3, -0.18, 2.1); put(g, props.cone(), -1.9, 0, -1, 0.4, 1.15); put(g, props.cone(), 1.95, 0, -0.9, 0.1, 1.15) },
  protesta: g => { put(g, props.protest(), -0.3, 0, 0, 0, 1.24) },
  gasolina: g => { put(g, props.can(), 0.35, 0.02, 0, -0.42, 1.95, 0, -0.1); coins(g, []); const k = new Kit(); for (const [x, y, r] of [[-1.7, 1.2, 0.3], [-1.95, 2.3, 0.22], [-1.35, 0.4, 0.2]]) k.ball(r, '#ffb020', [x, y, 0.6]).cone(r * 0.92, r * 2, '#ffb020', [x, y + r * 1.05, 0.6]); g.add(k.mesh()) },
  firulais: g => { put(g, props.dog(), 0.1, 0, 0, 0.55, 2.05) },
  choque: g => { put(g, star('#ffcf24', 1.35), 0, 1.7, -1.2); put(g, star('#ff7a1a', 0.86), 0, 1.7, -0.7, 0, 1, 0, 0.3); put(g, vehicles.car('#ff6fa3', '#8c2f59'), 1.55, 0.15, 0.4, -1.15, 0.94, -0.22); put(g, vehicles.car('#36c5f0', '#155f80'), -1.55, 0.15, 0.4, 1.15, 0.94, -0.22) },
  policia: g => { put(g, vehicles.patrol(), 0.55, 0, -0.6, 0.66, 1.08); const o = put(g, props.officer(), -1.35, 0, 1.3, 0.3, 1.02); o.parts.head.rotation.z = -0.08 }
}
export async function shoot(name, size) {
  const face = name.startsWith('face'), scene = new Scene(), g = new Group(), cam = new PerspectiveCamera(24, 1, 0.5, 60)
  scene.environment = room; scene.environmentIntensity = 0.38; scene.add(g, new HemisphereLight('#dff4ff', '#ffc98a', 0.85), new AmbientLight('#fff', 0.15))
  const sun = new DirectionalLight('#fff3dc', 2.6); sun.position.set(-4, 8, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); const rim = new DirectionalLight('#9fdcff', 2); rim.position.set(5, 4, -6); scene.add(sun, rim)
  if (face) { const m = who(Number(name.slice(4))); g.add(m); m.rotation.y = 0.12; cam.fov = 15.5; cam.position.set(0, 1.9, 8.6); cam.lookAt(new Vector3(0, 1.74, 0)) }
  else if (name.startsWith('body')) { const m = who(Number(name.slice(4))); g.add(m); m.rotation.y = 0.25; cam.position.set(0, 2.2, 9); cam.lookAt(new Vector3(0, 1.3, 0)) }
  else { scenes[name](g); cam.position.set(0, 3.9, 13.9); cam.lookAt(new Vector3(0, 1.62, 0)) }
  cam.updateProjectionMatrix(); gl.setSize(size, size, false); gl.setClearColor(0, 0); gl.render(scene, cam)
  return gl.domElement.toDataURL('image/png')
}
export const all = [...Object.keys(scenes), ...[0, 1, 2, 3].flatMap(i => [`face${i}`])]
