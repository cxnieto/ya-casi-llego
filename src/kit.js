// Shapes are painted by vertex and melted into one piece, so a whole bus costs the graphics card a single draw.
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Euler, Group, LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const clay = new MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 })
export const glow = new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0 })
const tint = new Color()

export class Kit {
  parts = []
  /** at: [x, y, z], turn: [x, y, z] in radians, size: number or [x, y, z] */
  add(geometry, color, at = [0, 0, 0], turn = [0, 0, 0], size = 1) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone(), n = g.attributes.position.count, paint = new Float32Array(n * 3)
    tint.set(color); for (let i = 0; i < n; i++) tint.toArray(paint, i * 3)
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    g.setAttribute('color', new BufferAttribute(paint, 3))
    g.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), Array.isArray(size) ? new Vector3(...size) : new Vector3(size, size, size)))
    this.parts.push(g)
    return this
  }
  box(w, h, d, c, at, turn, r = 0.12) { return this.add(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new BoxGeometry(w, h, d), c, at, turn) }
  tube(top, bottom, h, c, at, turn, sides = 20) { return this.add(new CylinderGeometry(top, bottom, h, sides), c, at, turn) }
  cone(r, h, c, at, turn, sides = 18) { return this.add(new ConeGeometry(r, h, sides), c, at, turn) }
  ball(r, c, at, size, turn) { return this.add(new SphereGeometry(r, 22, 16), c, at, turn, size) }
  ring(r, thick, c, at, turn, arc = Math.PI * 2) { return this.add(new TorusGeometry(r, thick, 8, 24, arc), c, at, turn) }
  /** A turned shape: points are [radius, height] from the bottom up. */
  spin(points, c, at, turn, size) { return this.add(new LatheGeometry(points.map(p => new Vector2(...p)), 24), c, at, turn, size) }
  put(kit, at, turn = 0, size = 1) { const m = new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(0, turn, 0)), new Vector3(size, size, size)); for (const g of kit.parts) this.parts.push(g.clone().applyMatrix4(m)); return this }
  mesh(material = clay) {
    const total = this.parts.reduce((n, g) => n + g.attributes.position.count, 0), out = new BufferGeometry()
    for (const k of ['position', 'normal', 'color']) { const all = new Float32Array(total * 3); let at = 0; for (const g of this.parts) { all.set(g.attributes[k].array, at); at += g.attributes[k].array.length } out.setAttribute(k, new BufferAttribute(all, 3)) }
    const m = new Mesh(out, material); m.castShadow = m.receiveShadow = true
    return m
  }
}
/** A group made of still meshes and named moving parts. */
export function build(body, moving = {}) {
  const g = new Group(); g.add(body.mesh ? body.mesh() : body); g.parts = {}
  for (const [name, [kit, at, material]] of Object.entries(moving)) { const m = kit.mesh(material); m.position.set(...at); g.add(m); g.parts[name] = m }
  return g
}
