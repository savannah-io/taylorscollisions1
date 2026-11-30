#!/usr/bin/env node
/**
 * Bake a 3D model into a dot figure: the small binary point cloud the hero draws.
 *
 *   node scripts/bake-points.mjs <model.glb | scene.gltf | sketchfab-download.zip> --id <id>
 *        [--out assets-3d/points/<id>.bin] [--count 40000]
 *        [--rotate "x,y,z"]      degrees, applied after the model's own transforms, to stand
 *                                a model up (only for models stored lying down / sideways),
 *                                or steps applied in order, e.g. "y90 x40"
 *        [--exclude "regex"]     skip nodes/meshes whose name matches (ground planes, backdrops)
 *        [--only "regex"]        keep only nodes/meshes whose name matches (one item of a pack)
 *        [--list]                print every mesh with its triangle count and size, bake nothing
 *        [--json]                print the result as one JSON line (used by ops / stockpile-fetch)
 *
 * The same id always gives the same file: the random generator is seeded from the id.
 * Mirrors src/components/stage/modelPoints.js (the old in-browser sampler): every triangle in
 * world space, area-weighted picking, barycentric point + interpolated vertex normal (face
 * normal when the mesh has none). Accessors are read through getElement(), which undoes
 * KHR_mesh_quantization's normalized integers.
 *
 * Output (little-endian), the format the template's loader reads:
 *   "BDP1" · uint32 n · float32 w · float32 h · int16 pos[n*3] · int8 nrm[n*3]
 *   pos: centred on the bounding box, largest side = 3.4, stored as round(v / 2 * 32767)
 *   nrm: unit normals, round(n * 127)
 *   w = 2 × max √(x²+z²) (widest while turning about Y), h = maxY − minY
 *   Points are independent samples, so any prefix is a uniform subsample (phones read 16,000).
 *   The INDEX "view" (rotationY, scale, yOffset) is NOT baked in: the page applies it.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder } from 'meshoptimizer'
import draco3d from 'draco3dgltf'
import { unzipSync } from 'fflate'

export const MAGIC = 'BDP1'
export const FIT = 3.4
export const DEFAULT_COUNT = 40000
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// ---------- deterministic random numbers, seeded from the model id ----------
function seedFrom(str) {
  let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i)
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067); h2 = h3 ^ Math.imul(h2 ^ k, 2869860233)
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213); h4 = h1 ^ Math.imul(h4 ^ k, 2716044179)
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067); h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233)
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213); h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179)
  return [(h1 ^ h2 ^ h3 ^ h4) >>> 0, (h2 ^ h1) >>> 0, (h3 ^ h1) >>> 0, (h4 ^ h1) >>> 0]
}
export function makeRng(id) {
  let [a, b, c, d] = seedFrom(`boro-dots:${id}`)
  const next = () => { // sfc32
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0
    let t = (a + b) | 0
    a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11)
    d = (d + 1) | 0; t = (t + d) | 0; c = (c + t) | 0
    return (t >>> 0) / 4294967296
  }
  for (let i = 0; i < 15; i++) next()
  return next
}

// ---------- small 4x4 / 3x3 matrix helpers (column-major, like glTF) ----------
const mul4 = (a, b) => {
  const o = new Array(16)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
  }
  return o
}
const det3of4 = (m) => m[0] * (m[5] * m[10] - m[9] * m[6]) - m[4] * (m[1] * m[10] - m[9] * m[2]) + m[8] * (m[1] * m[6] - m[5] * m[2])
/** Normal matrix = inverse-transpose of the upper 3x3, returned row-major as 9 numbers. */
function normalMatrix(m) {
  const a = m[0], b = m[4], c = m[8], d = m[1], e = m[5], f = m[9], g = m[2], h = m[6], i = m[10]
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g
  const det = a * A + b * B + c * C
  if (!Number.isFinite(det) || Math.abs(det) < 1e-30) return null
  // inverse (row-major) = adj / det; its transpose's rows are the inverse's columns
  const inv = [A, -(b * i - c * h), b * f - c * e, B, a * i - c * g, -(a * f - c * d), C, -(a * h - b * g), a * e - b * d].map((x) => x / det)
  return [inv[0], inv[3], inv[6], inv[1], inv[4], inv[7], inv[2], inv[5], inv[8]]
}
const trs = (t, q, s) => { // column-major TRS
  const [x, y, z, w] = q, [sx, sy, sz] = s
  return [
    (1 - 2 * (y * y + z * z)) * sx, (2 * (x * y + z * w)) * sx, (2 * (x * z - y * w)) * sx, 0,
    (2 * (x * y - z * w)) * sy, (1 - 2 * (x * x + z * z)) * sy, (2 * (y * z + x * w)) * sy, 0,
    (2 * (x * z + y * w)) * sz, (2 * (y * z - x * w)) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    t[0], t[1], t[2], 1,
  ]
}
function eulerDeg(rx, ry, rz) { // R = Rz · Ry · Rx (x applied first), column-major
  const [cx, sx, cy, sy, cz, sz] = [rx, rx, ry, ry, rz, rz].map((v, k) => (k % 2 ? Math.sin : Math.cos)((v * Math.PI) / 180))
  const X = [1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1]
  const Y = [cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]
  const Z = [cz, sz, 0, 0, -sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
  return mul4(Z, mul4(Y, X))
}

// ---------- reading the model ----------
/** Unpack a Sketchfab download: .glb as-is, .gltf + its files, or a .zip holding either. */
export function loadSource(file) {
  const buf = fs.readFileSync(file)
  const isZip = buf[0] === 0x50 && buf[1] === 0x4b
  const isGlb = buf.toString('latin1', 0, 4) === 'glTF'
  if (isGlb) return { glb: new Uint8Array(buf) }
  if (!isZip) {
    if (!/\.gltf$/i.test(file)) throw new Error('input must be a .glb, a .gltf or a Sketchfab .zip')
    const dir = path.dirname(file)
    const json = JSON.parse(buf.toString('utf8'))
    const resources = {}
    for (const b of json.buffers || []) {
      if (b.uri && !b.uri.startsWith('data:')) resources[b.uri] = new Uint8Array(fs.readFileSync(path.join(dir, decodeURIComponent(b.uri))))
    }
    return { json, resources }
  }
  const files = unzipSync(new Uint8Array(buf), { filter: (f) => !/\.(png|jpe?g|webp|ktx2|basis|tga|bmp|gif|tiff?|exr|hdr)$/i.test(f.name) })
  const names = Object.keys(files).filter((n) => !n.startsWith('__MACOSX/'))
  const glbName = names.find((n) => /\.glb$/i.test(n))
  if (glbName) return { glb: files[glbName] }
  const gltfName = names.filter((n) => /\.gltf$/i.test(n)).sort((a, b) => a.split('/').length - b.split('/').length)[0]
  if (!gltfName) throw new Error('the zip holds no .glb or .gltf file')
  const base = gltfName.includes('/') ? gltfName.slice(0, gltfName.lastIndexOf('/') + 1) : ''
  const json = JSON.parse(Buffer.from(files[gltfName]).toString('utf8'))
  const resources = {}
  for (const b of json.buffers || []) {
    if (!b.uri || b.uri.startsWith('data:')) continue
    const key = path.posix.normalize(base + decodeURIComponent(b.uri))
    if (!files[key]) throw new Error(`the zip is missing ${b.uri}`)
    resources[b.uri] = files[key]
  }
  return { json, resources }
}

/** Geometry is all we need: drop images/materials so huge textures and exotic material extensions never matter. */
function stripToGeometry(json) {
  delete json.images; delete json.textures; delete json.samplers; delete json.materials
  for (const m of json.meshes || []) for (const p of m.primitives || []) delete p.material
  const keep = new Set(['KHR_mesh_quantization', 'EXT_meshopt_compression', 'KHR_meshopt_compression', 'KHR_draco_mesh_compression', 'EXT_mesh_gpu_instancing', 'KHR_node_visibility'])
  if (json.extensionsUsed) json.extensionsUsed = json.extensionsUsed.filter((e) => keep.has(e))
  if (json.extensionsRequired) json.extensionsRequired = json.extensionsRequired.filter((e) => keep.has(e))
  delete json.extensions
  for (const n of json.nodes || []) if (n.extensions) for (const k of Object.keys(n.extensions)) if (!keep.has(k)) delete n.extensions[k]
  return json
}

let ioPromise = null
async function getIO() {
  if (!ioPromise) ioPromise = (async () => {
    await MeshoptDecoder.ready
    return new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
      'meshopt.decoder': MeshoptDecoder,
      'draco3d.decoder': await draco3d.createDecoderModule(),
    })
  })()
  return ioPromise
}

export async function readDocument(file) {
  const io = await getIO()
  const src = loadSource(file)
  const jsonDoc = src.glb ? await io.binaryToJSON(src.glb) : { json: src.json, resources: src.resources }
  stripToGeometry(jsonDoc.json)
  return io.readJSON(jsonDoc)
}

/**
 * Every triangle of the default scene in world space: positions (9 doubles) + vertex normals
 * (9 doubles, NaN when the mesh has none) per triangle, plus a per-mesh summary.
 */
export function collectTriangles(doc, { rotate = null, exclude = null, only = null } = {}) {
  const root = doc.getRoot()
  const scene = root.getDefaultScene() || root.listScenes()[0]
  if (!scene) throw new Error('the model has no scene')
  const pre = rotate || null
  const tris = [], nrms = [], flips = [], parts = []
  const pa = [0, 0, 0], pb = [0, 0, 0], pc = [0, 0, 0]
  const exRe = exclude ? new RegExp(exclude, 'i') : null, onlyRe = only ? new RegExp(only, 'i') : null

  const visit = (node, parentWorld, hidden, trail) => {
    const vis = node.getExtension('KHR_node_visibility')
    const isHidden = hidden || (vis && vis.getVisible && vis.getVisible() === false)
    const local = node.getMatrix()
    const world = mul4(parentWorld, local)
    const name = node.getName() || ''
    const here = trail ? `${trail}/${name}` : name
    const mesh = node.getMesh()
    if (mesh && !isHidden) {
      const label = `${here}${mesh.getName() ? ` [${mesh.getName()}]` : ''}`
      const skipByName = (exRe && exRe.test(label)) || (onlyRe && !onlyRe.test(label))
      // Instances (EXT_mesh_gpu_instancing): one world matrix per instance.
      let instanceMats = [null]
      const inst = node.getExtension('EXT_mesh_gpu_instancing')
      if (inst) {
        const T = inst.getAttribute('TRANSLATION'), R = inst.getAttribute('ROTATION'), S = inst.getAttribute('SCALE')
        const cnt = (T || R || S)?.getCount() || 0
        if (cnt) {
          instanceMats = []
          for (let k = 0; k < cnt; k++) instanceMats.push(trs(T ? T.getElement(k, []) : [0, 0, 0], R ? R.getElement(k, []) : [0, 0, 0, 1], S ? S.getElement(k, []) : [1, 1, 1]))
        }
      }
      const skin = node.getSkin()
      for (const prim of mesh.listPrimitives()) {
        const mode = prim.getMode()
        const P = prim.getAttribute('POSITION')
        const part = { name: label, mode, tris: 0, skipped: null, bbox: null }
        parts.push(part)
        if (skipByName) { part.skipped = exRe && exRe.test(label) ? 'excluded' : 'not in --only'; continue }
        if (![4, 5, 6].includes(mode)) { part.skipped = `not triangles (mode ${mode})`; continue }
        if (!P || P.getCount() < 3) { part.skipped = 'no positions'; continue }
        const N = prim.getAttribute('NORMAL')
        const I = prim.getIndices()
        const J = skin ? prim.getAttribute('JOINTS_0') : null, W = skin ? prim.getAttribute('WEIGHTS_0') : null
        const idxCount = I ? I.getCount() : P.getCount()
        const idx = (k) => (I ? I.getScalar(k) : k)
        // triangle index triples for list / strip / fan
        const triples = []
        if (mode === 4) for (let k = 0; k + 2 < idxCount; k += 3) triples.push([idx(k), idx(k + 1), idx(k + 2)])
        else if (mode === 5) for (let k = 0; k + 2 < idxCount; k++) triples.push(k % 2 ? [idx(k + 1), idx(k), idx(k + 2)] : [idx(k), idx(k + 1), idx(k + 2)])
        else for (let k = 1; k + 1 < idxCount; k++) triples.push([idx(0), idx(k), idx(k + 1)])

        // Skinned meshes: pose each vertex at rest (joint world × inverse bind), like a renderer would.
        let jointMats = null
        if (skin && J && W) {
          const ibm = skin.getInverseBindMatrices()
          jointMats = skin.listJoints().map((j, k) => mul4(j.getWorldMatrix(), ibm ? ibm.getElement(k, []) : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]))
          if (pre) jointMats = jointMats.map((m) => mul4(pre, m))
        }
        const bb = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
        for (const im of instanceMats) {
          let M = im ? mul4(world, im) : world
          if (pre) M = mul4(pre, M)
          const nm = normalMatrix(M)
          if (!nm && !jointMats) continue // zero-scale node: invisible
          const flip = det3of4(M) < 0 ? -1 : 1
          const vtx = (v, out, nout) => {
            const p = P.getElement(v, [0, 0, 0])
            let mat = M
            if (jointMats) {
              const j = J.getElement(v, [0, 0, 0, 0]), w = W.getElement(v, [0, 0, 0, 0])
              mat = new Array(16).fill(0)
              for (let q = 0; q < 4; q++) if (w[q]) { const jm = jointMats[j[q]]; if (jm) for (let e = 0; e < 16; e++) mat[e] += w[q] * jm[e] }
            }
            out[0] = mat[0] * p[0] + mat[4] * p[1] + mat[8] * p[2] + mat[12]
            out[1] = mat[1] * p[0] + mat[5] * p[1] + mat[9] * p[2] + mat[13]
            out[2] = mat[2] * p[0] + mat[6] * p[1] + mat[10] * p[2] + mat[14]
            if (N) {
              const n = N.getElement(v, [0, 0, 0])
              const r = jointMats ? normalMatrix(mat) : nm
              if (r) {
                const x = r[0] * n[0] + r[1] * n[1] + r[2] * n[2], y = r[3] * n[0] + r[4] * n[1] + r[5] * n[2], z = r[6] * n[0] + r[7] * n[1] + r[8] * n[2]
                const l = Math.hypot(x, y, z)
                if (l > 1e-12) { nout.push(x / l, y / l, z / l); return }
              }
            }
            nout.push(NaN, NaN, NaN)
          }
          for (const [a, b, c] of triples) {
            const tn = []
            vtx(a, pa, tn); vtx(b, pb, tn); vtx(c, pc, tn)
            if (![...pa, ...pb, ...pc].every(Number.isFinite)) continue
            // degenerate (zero-area) triangles never get picked, but skip them to keep the table small
            const ux = pb[0] - pa[0], uy = pb[1] - pa[1], uz = pb[2] - pa[2], vx = pc[0] - pa[0], vy = pc[1] - pa[1], vz = pc[2] - pa[2]
            const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx
            if (!(cx * cx + cy * cy + cz * cz > 0)) continue
            tris.push(pa[0], pa[1], pa[2], pb[0], pb[1], pb[2], pc[0], pc[1], pc[2])
            if (tn.some(Number.isNaN)) nrms.push(NaN, NaN, NaN, NaN, NaN, NaN, NaN, NaN, NaN)
            else nrms.push(...tn)
            flips.push(flip) // face normals point the other way on mirrored nodes
            for (const q of [pa, pb, pc]) for (let e = 0; e < 3; e++) { bb[e] = Math.min(bb[e], q[e]); bb[e + 3] = Math.max(bb[e + 3], q[e]) }
            part.tris++
          }
        }
        if (part.tris) part.bbox = bb
      }
    }
    for (const child of node.listChildren()) visit(child, world, isHidden, here)
  }
  const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
  for (const n of scene.listChildren()) visit(n, I4, false, '')
  return { tris: Float64Array.from(tris), nrms: Float64Array.from(nrms), flips: Int8Array.from(flips), parts }
}

/** Area-weighted surface sampling → centred, fitted positions + unit normals (Float32). */
export function samplePoints({ tris, nrms, flips }, n, rnd) {
  const T = tris.length / 9
  if (!T) throw new Error('the model has no visible triangles')
  const cum = new Float64Array(T)
  let total = 0
  for (let t = 0; t < T; t++) {
    const o = t * 9
    const ux = tris[o + 3] - tris[o], uy = tris[o + 4] - tris[o + 1], uz = tris[o + 5] - tris[o + 2]
    const vx = tris[o + 6] - tris[o], vy = tris[o + 7] - tris[o + 1], vz = tris[o + 8] - tris[o + 2]
    total += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) * 0.5
    cum[t] = total
  }
  if (!(total > 0)) throw new Error('the model has no surface area')
  const pos = new Float64Array(n * 3), nrm = new Float32Array(n * 3)
  const lo3 = [Infinity, Infinity, Infinity], hi3 = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < n; i++) {
    const r = rnd() * total
    let lo = 0, hi = T - 1
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid }
    const o = lo * 9
    let u = rnd(), w = rnd()
    if (u + w > 1) { u = 1 - u; w = 1 - w }
    for (let e = 0; e < 3; e++) {
      const v = tris[o + e] + (tris[o + 3 + e] - tris[o + e]) * u + (tris[o + 6 + e] - tris[o + e]) * w
      pos[i * 3 + e] = v
      if (v < lo3[e]) lo3[e] = v
      if (v > hi3[e]) hi3[e] = v
    }
    let nx, ny, nz
    if (!Number.isNaN(nrms[o])) {
      const a = 1 - u - w
      nx = nrms[o] * a + nrms[o + 3] * u + nrms[o + 6] * w
      ny = nrms[o + 1] * a + nrms[o + 4] * u + nrms[o + 7] * w
      nz = nrms[o + 2] * a + nrms[o + 5] * u + nrms[o + 8] * w
    }
    let l = nx === undefined ? 0 : Math.hypot(nx, ny, nz)
    if (!(l > 1e-6)) { // no (usable) vertex normals: the face normal
      const ux = tris[o + 3] - tris[o], uy = tris[o + 4] - tris[o + 1], uz = tris[o + 5] - tris[o + 2]
      const vx = tris[o + 6] - tris[o], vy = tris[o + 7] - tris[o + 1], vz = tris[o + 8] - tris[o + 2]
      const s = flips[lo]
      nx = (uy * vz - uz * vy) * s; ny = (uz * vx - ux * vz) * s; nz = (ux * vy - uy * vx) * s
      l = Math.hypot(nx, ny, nz) || 1
    }
    nrm[i * 3] = nx / l; nrm[i * 3 + 1] = ny / l; nrm[i * 3 + 2] = nz / l
  }
  // Centre the bounding box on the origin and fit the largest side to FIT.
  const c = [0, 1, 2].map((e) => (lo3[e] + hi3[e]) / 2)
  const s = FIT / Math.max(hi3[0] - lo3[0], hi3[1] - lo3[1], hi3[2] - lo3[2], 1e-9)
  const out = new Float32Array(n * 3)
  let maxR = 0, y0 = Infinity, y1 = -Infinity
  for (let i = 0; i < n; i++) {
    const x = (pos[i * 3] - c[0]) * s, y = (pos[i * 3 + 1] - c[1]) * s, z = (pos[i * 3 + 2] - c[2]) * s
    out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z
    maxR = Math.max(maxR, Math.hypot(x, z)); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
  }
  return { pos: out, nrm, w: 2 * maxR, h: y1 - y0, area: total, triangles: T }
}

export function encodeBin({ pos, nrm, w, h }) {
  const n = pos.length / 3
  const buf = Buffer.alloc(16 + n * 6 + n * 3)
  buf.write(MAGIC, 0, 'ascii')
  buf.writeUInt32LE(n, 4); buf.writeFloatLE(w, 8); buf.writeFloatLE(h, 12)
  const clamp = (v, m) => Math.max(-m, Math.min(m, v))
  for (let k = 0; k < n * 3; k++) buf.writeInt16LE(clamp(Math.round((pos[k] / 2) * 32767), 32767), 16 + k * 2)
  for (let k = 0; k < n * 3; k++) buf.writeInt8(clamp(Math.round(nrm[k] * 127), 127), 16 + n * 6 + k)
  return buf
}

export function decodeBin(buf) {
  if (buf.toString('ascii', 0, 4) !== MAGIC) throw new Error('not a BDP1 dot figure')
  const n = buf.readUInt32LE(4), w = buf.readFloatLE(8), h = buf.readFloatLE(12)
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3)
  for (let k = 0; k < n * 3; k++) pos[k] = (buf.readInt16LE(16 + k * 2) / 32767) * 2
  for (let k = 0; k < n * 3; k++) nrm[k] = buf.readInt8(16 + n * 6 + k) / 127
  return { n, w, h, pos, nrm }
}

export const ROTATE_RE = /^(-?\d{1,3}(\.\d+)?,-?\d{1,3}(\.\d+)?,-?\d{1,3}(\.\d+)?|[xyz]-?\d{1,3}(\.\d+)?( [xyz]-?\d{1,3}(\.\d+)?){0,5})$/
/**
 * Bake-time rotation -> a 4x4 matrix (or null). Two spellings:
 *   "x,y,z"     Euler degrees, X applied first, then Y, then Z
 *   "y90 x40"   steps applied left to right (here: turn 90 degrees about Y, then tip 40 about X)
 */
export function parseRotate(s) {
  if (s == null || s === '') return null
  const str = String(s).trim()
  if (!ROTATE_RE.test(str)) throw new Error('--rotate must be "x,y,z" degrees (e.g. "-90,0,0") or steps like "y90 x40"')
  if (str.includes(',')) {
    const v = str.split(',').map(Number)
    return v.every((x) => x === 0) ? null : eulerDeg(...v)
  }
  let m = null
  for (const step of str.split(' ')) {
    const deg = Number(step.slice(1))
    const r = eulerDeg(step[0] === 'x' ? deg : 0, step[0] === 'y' ? deg : 0, step[0] === 'z' ? deg : 0)
    m = m ? mul4(r, m) : r
  }
  return m
}

/** Bake one model file → { buf, w, h, ... }. bake = { rotate, exclude, only } (the INDEX "bake" field). */
export async function bakeFile(file, id, { count = DEFAULT_COUNT, bake = {} } = {}) {
  const doc = await readDocument(file)
  const geo = collectTriangles(doc, { rotate: parseRotate(bake.rotate), exclude: bake.exclude, only: bake.only })
  const res = samplePoints(geo, count, makeRng(id))
  return { ...res, buf: encodeBin(res), parts: geo.parts }
}

// ---------- CLI ----------
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const args = process.argv.slice(2)
  const opt = (k) => { const i = args.indexOf(k); return i === -1 ? null : args[i + 1] }
  const VALUED = ['--id', '--out', '--count', '--rotate', '--exclude', '--only']
  const input = args.find((a, i) => !a.startsWith('--') && !VALUED.includes(args[i - 1]))
  const id = opt('--id')
  const json = args.includes('--json')
  try {
    if (!input || !fs.existsSync(input)) throw new Error('Usage: node scripts/bake-points.mjs <model.glb|.gltf|.zip> --id <id> [--out file] [--rotate x,y,z] [--exclude regex] [--only regex] [--list] [--json]')
    const bake = { rotate: opt('--rotate'), exclude: opt('--exclude'), only: opt('--only') }
    if (args.includes('--list')) {
      const doc = await readDocument(input)
      const { parts } = collectTriangles(doc, { rotate: parseRotate(bake.rotate) })
      for (const p of parts) {
        const b = p.bbox ? `size ${[0, 1, 2].map((e) => (p.bbox[e + 3] - p.bbox[e]).toPrecision(3)).join(' x ')} centre ${[0, 1, 2].map((e) => ((p.bbox[e + 3] + p.bbox[e]) / 2).toPrecision(3)).join(',')}` : ''
        console.log(`${String(p.tris).padStart(7)} tris  ${p.skipped ? `(${p.skipped}) ` : ''}${p.name}  ${b}`)
      }
      process.exit(0)
    }
    if (!id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new Error('--id must be a lowercase-hyphen id, e.g. barber-pole (it also seeds the random generator)')
    const count = Number(opt('--count') || DEFAULT_COUNT)
    if (!Number.isInteger(count) || count < 1000 || count > 200000) throw new Error('--count must be a whole number between 1000 and 200000')
    const out = opt('--out') || path.join(ROOT, 'assets-3d', 'points', `${id}.bin`)
    const r = await bakeFile(input, id, { count, bake })
    fs.mkdirSync(path.dirname(out), { recursive: true })
    fs.writeFileSync(out, r.buf)
    const used = r.parts.filter((p) => p.tris).length, skipped = r.parts.filter((p) => p.skipped).length
    const summary = { id, out: path.relative(process.cwd(), out), n: count, w: +r.w.toFixed(4), h: +r.h.toFixed(4), triangles: r.triangles, parts: used, skippedParts: skipped, bytes: r.buf.length }
    console.log(json ? JSON.stringify(summary) : `Baked ${id}: ${count} dots from ${r.triangles} triangles (${used} parts${skipped ? `, ${skipped} skipped` : ''}), w ${summary.w}, h ${summary.h} → ${summary.out} (${Math.round(r.buf.length / 1024)} KB)`)
  } catch (e) {
    console.log(json ? JSON.stringify({ error: e.message }) : `✘ ${e.message}`)
    process.exit(1)
  }
}
