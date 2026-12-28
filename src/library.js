// The models. They are made in Blender by the scripts of tools/blender and come in a single file.
import { BufferAttribute, BufferGeometry, Color, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const finish = (roughness, more) => new MeshStandardMaterial({ vertexColors: true, roughness, ...more })
/** How each surface answers to the light. All the models share these five. */
export const finishes = { clay: finish(0.62), gloss: finish(0.26, { envMapIntensity: 1.5 }), glass: finish(0.12, { envMapIntensity: 2.2 }), metal: finish(0.3, { metalness: 0.55, envMapIntensity: 1.8 }), lamp: finish(0.4, { emissive: '#ffffff', emissiveIntensity: 0.12 }) }
const shelf = new Map()

/** Geometry with plain numbers, already where it goes. The file keeps them small and moved. */
function plain(mesh, away) {
  const from = mesh.geometry, out = new BufferGeometry(), v = new Vector3(), n = from.attributes.position.count, at = new Float32Array(n * 3), up = new Float32Array(n * 3), paint = new Float32Array(n * 3), m = mesh.matrixWorld, turn = new Matrix4().extractRotation(m), c = new Color()
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(from.attributes.position, i).applyMatrix4(m).sub(away).toArray(at, i * 3); v.fromBufferAttribute(from.attributes.normal, i).applyMatrix4(turn).normalize().toArray(up, i * 3); c.fromBufferAttribute(from.attributes.color, i).toArray(paint, i * 3) }
  out.setAttribute('position', new BufferAttribute(at, 3)); out.setAttribute('normal', new BufferAttribute(up, 3)); out.setAttribute('color', new BufferAttribute(paint, 3)); out.setIndex(from.index); out.userData.shared = true
  return out
}
export async function load(url) {
  const file = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url); file.scene.updateMatrixWorld(true)
  file.scene.traverse(node => {
    if (!node.isMesh) return
    let owner = node; while (owner && !owner.userData.hinge) owner = owner.parent
    const [name, piece = ''] = owner.name.split('__'), entry = shelf.get(name) ?? shelf.set(name, new Map()).get(name), part = entry.get(piece) ?? entry.set(piece, { at: new Vector3(...owner.userData.hinge), list: [] }).get(piece)
    part.list.push([plain(node, part.at), node.material.name])
  })
}
/** A new copy of a model, with its moving pieces in `parts`. */
export function copy(name) {
  const g = new Group(); g.parts = {}
  for (const [piece, { at, list }] of shelf.get(name)) {
    const meshes = list.map(([geometry, kind]) => { const m = new Mesh(geometry, piece && kind === 'lamp' ? finishes.lamp.clone() : finishes[kind]); m.castShadow = m.receiveShadow = true; return m }), one = piece && meshes.length === 1 ? meshes[0] : new Group().add(...meshes)
    one.position.copy(at); g.add(one); if (piece) g.parts[piece] = one
  }
  return g
}
/** Many copies of the still models at the cost of one: the houses, the trees and the towers. */
export class Garden {
  spots = new Map()
  plant(name, x, y, z, turn = 0, size = 1) { const m = new Matrix4().makeRotationY(turn).scale(Array.isArray(size) ? new Vector3(...size) : new Vector3(size, size, size)).setPosition(x, y, z); (this.spots.get(name) ?? this.spots.set(name, []).get(name)).push(m); return this }
  grow(into) {
    for (const [name, list] of this.spots) for (const { at, list: meshes } of shelf.get(name).values()) for (const [geometry, kind] of meshes) {
      const m = new InstancedMesh(geometry, finishes[kind], list.length), here = new Matrix4().makeTranslation(at); list.forEach((x, i) => m.setMatrixAt(i, x.clone().multiply(here))); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); into.add(m)
    }
  }
}
export const models = () => [...shelf.keys()]
