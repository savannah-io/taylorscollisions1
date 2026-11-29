/**
 * Turns a stockpile GLB into the hero's point cloud: n points spread over the model's surface
 * (area-weighted, so big panels get more dots), with surface normals for stipple shading.
 * Works with the stockpile's meshopt + quantized files: vertices are read through the
 * attribute accessors, which undo the quantization.
 */
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { rnd } from './shapes'

const FIT = 3.4 // the model's largest side, in world units

export async function sampleModel(src, n, view) {
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  const gltf = await loader.loadAsync(src)
  const root = gltf.scene
  root.updateMatrixWorld(true)

  // Every triangle in world space: positions (9 floats) + vertex normals (9 floats).
  const tris = []
  const nrm = []
  const v = new THREE.Vector3(), nm = new THREE.Matrix3()
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.position || o.visible === false) return
    const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, I = g.index
    nm.getNormalMatrix(o.matrixWorld)
    const count = I ? I.count : P.count
    for (let k = 0; k + 2 < count; k += 3) {
      for (let c = 0; c < 3; c++) {
        const idx = I ? I.getX(k + c) : k + c
        v.set(P.getX(idx), P.getY(idx), P.getZ(idx)).applyMatrix4(o.matrixWorld)
        tris.push(v.x, v.y, v.z)
        if (N) { v.set(N.getX(idx), N.getY(idx), N.getZ(idx)).applyMatrix3(nm).normalize(); nrm.push(v.x, v.y, v.z) }
        else nrm.push(NaN, NaN, NaN)
      }
    }
  })
  const T = tris.length / 9
  if (!T) return null

  // Area-weighted triangle picking.
  const cum = new Float64Array(T)
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), ab = new THREE.Vector3(), ac = new THREE.Vector3()
  let total = 0
  for (let t = 0; t < T; t++) {
    a.fromArray(tris, t * 9); b.fromArray(tris, t * 9 + 3); c.fromArray(tris, t * 9 + 6)
    total += ab.subVectors(b, a).cross(ac.subVectors(c, a)).length() * 0.5
    cum[t] = total
  }
  if (!(total > 0)) return null

  const pos = new Float32Array(n * 3), out = new Float32Array(n * 3)
  const box = new THREE.Box3()
  const fn = new THREE.Vector3(), na = new THREE.Vector3(), nb = new THREE.Vector3(), nc = new THREE.Vector3()
  for (let i = 0; i < n; i++) {
    const r = rnd() * total
    let lo = 0, hi = T - 1
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid }
    const t = lo
    a.fromArray(tris, t * 9); b.fromArray(tris, t * 9 + 3); c.fromArray(tris, t * 9 + 6)
    let u = rnd(), w = rnd()
    if (u + w > 1) { u = 1 - u; w = 1 - w }
    const x = a.x + (b.x - a.x) * u + (c.x - a.x) * w
    const y = a.y + (b.y - a.y) * u + (c.y - a.y) * w
    const z = a.z + (b.z - a.z) * u + (c.z - a.z) * w
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z
    box.expandByPoint(v.set(x, y, z))
    na.fromArray(nrm, t * 9)
    if (Number.isNaN(na.x)) {
      fn.subVectors(b, a).cross(ac.subVectors(c, a)).normalize()
    } else {
      nb.fromArray(nrm, t * 9 + 3); nc.fromArray(nrm, t * 9 + 6)
      fn.copy(na).multiplyScalar(1 - u - w).addScaledVector(nb, u).addScaledVector(nc, w).normalize()
    }
    out[i * 3] = fn.x; out[i * 3 + 1] = fn.y; out[i * 3 + 2] = fn.z
  }

  // Centre, fit the largest side to FIT, apply the stockpile view (rotationY, scale, yOffset).
  const size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3())
  const s = (FIT / Math.max(size.x, size.y, size.z, 1e-6)) * (view?.scale ?? 1)
  const rot = new THREE.Matrix4().makeRotationY(((view?.rotationY ?? 0) * Math.PI) / 180)
  const yOff = (view?.yOffset ?? 0) * 0.5
  for (let i = 0; i < n; i++) {
    v.set(pos[i * 3] - centre.x, pos[i * 3 + 1] - centre.y, pos[i * 3 + 2] - centre.z).multiplyScalar(s).applyMatrix4(rot)
    pos[i * 3] = v.x; pos[i * 3 + 1] = v.y + yOff; pos[i * 3 + 2] = v.z
    v.set(out[i * 3], out[i * 3 + 1], out[i * 3 + 2]).applyMatrix4(rot)
    out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z
  }
  // Real proportions for framing: widest it gets while turning, and its height.
  let maxR = 0, y0 = Infinity, y1 = -Infinity
  for (let i = 0; i < n; i++) {
    maxR = Math.max(maxR, Math.hypot(pos[i * 3], pos[i * 3 + 2]))
    y0 = Math.min(y0, pos[i * 3 + 1]); y1 = Math.max(y1, pos[i * 3 + 1])
  }
  return { pos, nrm: out, w: 2 * maxR, h: y1 - y0 }
}
