'use client'
/**
 * The 3D stage behind every mock (inspired by julienmcclanahan.com): one fixed WebGL canvas that
 * sits between the section backgrounds and their content, holding
 *   - a dotted wave field that streams past as you scroll and swells under the pointer, and
 *   - one point cloud that re-forms per section: the business's 3D model in the hero (sampled
 *     from its stockpile GLB), then a ring, lattice, wave sheet, helix, calendar, star, and the
 *     business name in dots over the footer. Between forms it bursts apart on curl noise.
 * Sections opt in with data-stage="<form>" data-tone="dark|light"; a [data-stage-box] inside a
 * section pins the form to that box (hero model slot, footer wordmark). Without WebGL, or with
 * reduced motion, this never mounts and the page keeps its plain backgrounds.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Component, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { cloudVert, cloudFrag, wavesVert, wavesFrag } from './shaders'
import { orb, ring, lattice, sheet, helix, calendar, star, text as textShape, scatter, rnd, reseed } from './shapes'
import { sampleModel, loadPoints } from './modelPoints'
import { intro } from '../tc/intro'

const FORMS = ['hero', 'ring', 'lattice', 'sheet', 'helix', 'calendar', 'star', 'text']
// Nominal size (world units) for fitting each form into a screen box, and how it turns.
const FORM = {
  hero: { w: 3.5, h: 3.5, spin: 0.2, tilt: 0.1, look: 0.35, dot: 1, push: 1.5 },
  ring: { w: 4.0, h: 1.8, spin: 0.3, tilt: 0.42, look: 0.15, dot: 0.85, push: 1.2 },
  lattice: { w: 4.4, h: 4.4, spin: 0.42, tilt: 0.5, look: 0.2, dot: 0.85, push: 1.2 },
  sheet: { w: 5.2, h: 2.8, spin: 0, tilt: 0.55, look: 0.12, dot: 0.8, push: 1.2 },
  helix: { w: 2.4, h: 4.6, spin: 0.65, tilt: 0.12, look: 0.2, dot: 0.85, push: 1.2 },
  calendar: { w: 4.6, h: 3.4, spin: 0, tilt: 0.1, look: 0.08, dot: 0.7, push: 0.8 },
  star: { w: 3.6, h: 3.6, spin: 0.28, tilt: 0, look: 0.2, dot: 0.85, push: 1.2 },
  text: { w: 6.2, h: 1.4, spin: 0, tilt: 0, look: 0.04, dot: 0.6, push: 0.55 },
}
const CAM_Z = 7.4, FOV = 42
const MODES = { radial: 0, swirl: 1, rise: 2, implode: 3, scan: 4 }

/** Screen-space points (px) covering a logo image or a line of text drawn into `rect`. */
async function markPoints(n, { logo, text, font, upper, rect }) {
  const cw = Math.max(64, Math.min(900, Math.round(rect.w * 1.5))), ch = Math.max(16, Math.round((cw * rect.h) / Math.max(1, rect.w)))
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch
  const ctx = cv.getContext('2d')
  if (logo) {
    const img = new Image(); img.src = logo
    await img.decode()
    const k = Math.min(cw / img.naturalWidth, ch / img.naturalHeight)
    const w = img.naturalWidth * k, h = img.naturalHeight * k
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h)
  } else {
    let px = ch * 0.8
    ctx.font = `${font.weight} ${px}px "${font.name}", sans-serif`
    const s = upper ? text.toUpperCase() : text
    const tw = ctx.measureText(s).width
    if (tw > cw * 0.98) { px *= (cw * 0.98) / tw; ctx.font = `${font.weight} ${px}px "${font.name}", sans-serif` }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(s, cw / 2, ch / 2)
  }
  const img = ctx.getImageData(0, 0, cw, ch).data
  const hits = []
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (img[(y * cw + x) * 4 + 3] > 110) hits.push(x, y)
  if (!hits.length) return null
  const out = new Float32Array(n * 2), m = hits.length / 2
  for (let i = 0; i < n; i++) {
    const k = Math.floor(rnd() * m)
    out[i * 2] = rect.x + ((hits[k * 2] + rnd()) / cw) * rect.w
    out[i * 2 + 1] = rect.y + ((hits[k * 2 + 1] + rnd()) / ch) * rect.h
  }
  return out
}
const damp = THREE.MathUtils.damp
const live = { px: 0, py: 0, pointerOn: 0 }
const col = (hex) => new THREE.Color(hex)

class Boundary extends Component {
  constructor(p) { super(p); this.state = { failed: false } }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { document.documentElement.classList.remove('stage-on'); intro.noStage(true) }
  render() { return this.state.failed ? null : this.props.children }
}

/** Every section that takes part, in page order (refreshed on resize). */
function useSections() {
  const ref = useRef([])
  useEffect(() => {
    const read = () => { ref.current = Array.from(document.querySelectorAll('[data-stage]')).map((el) => ({ el, form: Math.max(0, FORMS.indexOf(el.dataset.stage)), dark: el.dataset.tone === 'dark', side: el.dataset.stageSide || 'right', box: el.querySelector('[data-stage-box]') })) }
    read()
    const t = setTimeout(read, 1500)
    window.addEventListener('resize', read)
    return () => { clearTimeout(t); window.removeEventListener('resize', read) }
  }, [])
  return ref
}

function Cloud({ count, mobile, model, colors, font, upper, name }) {
  const { camera, size } = useThree()
  const grp = useRef()
  const secs = useSections()
  const [ready, setReady] = useState(false)

  const geo = useMemo(() => {
    reseed(1337)
    const forms = [orb(count), ring(count), lattice(count), sheet(count), helix(count), calendar(count), star(count), orb(count, 1.2)]
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(forms[0], 3))
    for (let i = 1; i < 8; i++) g.setAttribute(`aP${i}`, new THREE.BufferAttribute(forms[i], 3))
    g.setAttribute('aScatter', new THREE.BufferAttribute(scatter(count), 3))
    g.setAttribute('aRand', new THREE.BufferAttribute(Float32Array.from({ length: count }, () => rnd()), 1))
    g.setAttribute('aSize', new THREE.BufferAttribute(Float32Array.from({ length: count }, () => 0.6 + Math.pow(rnd(), 3) * 2.2), 1))
    g.setAttribute('aNrm', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('aStart', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 30)
    return g
  }, [count])

  const pal = useMemo(() => ({
    lightA: col(colors.p700), lightB: col(colors.p500), lightAcc: col(colors.p400), lightShade: col(colors.p800),
    darkA: col(colors.p200), darkB: col(colors.p400), darkAcc: col(colors.p300), darkShade: col('#ffffff'),
  }), [colors])

  const uniforms = useMemo(() => ({
    uFrom: { value: 0 }, uTo: { value: 0 }, uT: { value: 0 }, uAssemble: { value: 0 }, uTime: { value: 0 },
    uPointer: { value: new THREE.Vector3(99, 99, 0) }, uPointerOn: { value: 0 }, uPixelRatio: { value: 1 }, uScale: { value: 13 },
    uShade: { value: 0 }, uDark: { value: 1 }, uDotScale: { value: 1 }, uDim: { value: 1 }, uSizeK: { value: 1 }, uPushR: { value: 1.5 },
    uHoldEnd: { value: 0 }, uBlastEnd: { value: 0.1 }, uSpread: { value: 9 }, uMode: { value: 0 }, uOrigin: { value: new THREE.Vector3() }, uFlash: { value: 0.6 }, uVis: { value: 0 },
    uCA: { value: new THREE.Color() }, uCB: { value: new THREE.Color() }, uAcc: { value: new THREE.Color() }, uShadeCol: { value: new THREE.Color() },
  }), [])

  // The hero's 3D model as dots (falls back to the orb), and the business name for the footer.
  useEffect(() => {
    let on = true
    // the baked dot figure (/_points/<id>.bin); a GLB (if one is ever given) is sampled here instead
    const job = model?.points ? loadPoints(model.points, count, model.view) : model?.src ? sampleModel(model.src, count, model.view) : null
    const modelJob = job ? Promise.race([job.catch(() => null), new Promise((r) => setTimeout(() => r(null), 7000))]) : Promise.resolve(null)
    modelJob.then((res) => {
      if (!on) return
      if (res) {
        geo.attributes.position.array.set(res.pos); geo.attributes.position.needsUpdate = true
        geo.attributes.aNrm.array.set(res.nrm); geo.attributes.aNrm.needsUpdate = true
        uniforms.uShade.value = 1
        FORM.hero.w = Math.max(1, res.w * 0.92)
        FORM.hero.h = Math.max(1, res.h * 1.12)
      }
      setReady(true)
      intro.stageReady(true)
    })
    const fontJob = Promise.race([document.fonts.load(`${font.weight} 120px "${font.name}"`).then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 3000))]).catch(() => null)
    fontJob.then(() => {
      if (!on) return
      const t = textShape(count, name, font, upper)
      // Use the sampled text's real height: a 0.6-unit floor made long names height-limited
      // in frame(), shrinking the dot name well inside its footer outline.
      if (t) { geo.attributes.aP7.array.set(t.pos); geo.attributes.aP7.needsUpdate = true; FORM.text.w = t.w; FORM.text.h = Math.max(0.05, t.h); FORM.text.dy = t.dy || 0 }
    })
    return () => { on = false }
  }, [geo, uniforms, model, count, font, upper, name])

  // The intro: wait for the loading screen's "go", redraw its logo in dots at the same spot, then burst.
  const run = useMemo(() => ({ phase: 'wait', t: 0, dur: 1800, dolly: 1, go: null }), [])
  useEffect(() => intro.on((ph, data) => { if (ph === 'go' && data && !run.go) run.go = data }), [run])

  const st = useMemo(() => ({ m: 0, ang: 0, lastY: -1, moved: 0, v: new THREE.Vector3(), ray: new THREE.Ray(), plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), pos: new THREE.Vector3(), inv: new THREE.Matrix4(), first: true }), [])

  useFrame((state, dt) => {
    const d = Math.min(dt, 1 / 30)
    const u = uniforms
    const W = size.width, H = size.height
    u.uTime.value += d
    u.uPixelRatio.value = state.gl.getPixelRatio()
    u.uScale.value = mobile ? 10 : 13
    if (ready && run.phase === 'wait') {
      const g = run.go || (intro.phase() === 'done' ? {} : null)
      if (g && grp.current) {
        run.phase = 'prep'
        const quick = Boolean(g.quick) || !g.rect
        run.dur = quick ? 1900 : g.blastMs || 4600
        run.dolly = quick ? 1 : g.dolly || 1.2
        u.uMode.value = MODES[g.mode] ?? 0
        u.uSpread.value = g.spread || 9
        u.uFlash.value = g.flash ?? 0.6
        u.uHoldEnd.value = g.rect ? Math.min(0.2, 380 / run.dur) : 0
        u.uBlastEnd.value = u.uHoldEnd.value + (quick ? 0.12 : 0.1)
        const start = g.rect
          ? markPoints(count, { logo: g.logo, text: name, font, upper, rect: g.rect }).catch(() => null)
          : Promise.resolve(null)
        start.then((pts) => {
          const a = geo.attributes.aStart.array
          grp.current.updateMatrixWorld(true)
          const visH = 2 * CAM_Z * Math.tan((FOV * Math.PI) / 360), visW = visH * (size.width / size.height)
          const toLocal = (px, py) => st.v.set(((px / size.width) * 2 - 1) * visW / 2, (1 - (py / size.height) * 2) * visH / 2, 0).applyMatrix4(st.inv)
          st.inv.copy(grp.current.matrixWorld).invert()
          if (pts) for (let i = 0; i < count; i++) { toLocal(pts[i * 2], pts[i * 2 + 1]); a[i * 3] = st.v.x; a[i * 3 + 1] = st.v.y; a[i * 3 + 2] = st.v.z }
          if (g.rect) { toLocal(g.rect.x + g.rect.w / 2, g.rect.y + g.rect.h / 2); u.uOrigin.value.copy(st.v) } else u.uOrigin.value.set(0, 0, 0)
          if (!pts) a.fill(0)
          geo.attributes.aStart.needsUpdate = true
          run.phase = 'play'; run.t = 0; u.uVis.value = 1
        })
      }
    }
    if (run.phase === 'play') {
      run.t += d * 1000
      u.uAssemble.value = Math.min(1, run.t / run.dur)
      if (u.uAssemble.value >= 1) run.phase = 'done'
    }
    // cinematic camera: pulls back as the dots burst, then glides in while they gather
    const A0 = u.uAssemble.value, hE = u.uHoldEnd.value, bE = u.uBlastEnd.value
    const pull = THREE.MathUtils.smoothstep(A0, hE, bE) * (1 - THREE.MathUtils.smoothstep(A0, bE, 0.97))
    camera.position.z = CAM_Z * (1 + (run.dolly - 1) * pull)
    const settle = THREE.MathUtils.smoothstep(A0, bE, 1)

    const list = secs.current
    if (!list.length || !grp.current) return
    // Continuous position through the sections: a form hands over while the next
    // section's top travels from 72% to 28% of the screen height.
    let m = 0
    for (let j = 0; j < list.length - 1; j++) {
      const top = list[j + 1].el.getBoundingClientRect().top
      const tj = THREE.MathUtils.clamp((0.72 * H - top) / (0.44 * H), 0, 1)
      m = j + tj
      if (tj < 1) break
    }
    // While scrolling the forms stream and burst; once the page rests they settle into the nearest form.
    const sy = window.scrollY
    if (sy !== st.lastY) { st.lastY = sy; st.moved = state.clock.elapsedTime }
    const idle = state.clock.elapsedTime - st.moved > 0.35
    const target = idle ? Math.round(m) : m
    st.m = st.first ? target : damp(st.m, target, idle ? 2.6 : 5, d)
    const i0 = Math.min(Math.floor(st.m), list.length - 1), i1 = Math.min(i0 + 1, list.length - 1)
    const t = i0 === i1 ? 0 : st.m - i0
    const e = t * t * (3 - 2 * t)
    const A = list[i0], B = list[i1]
    u.uFrom.value = A.form; u.uTo.value = B.form; u.uT.value = t

    // Where each form sits: its section's [data-stage-box], or a side slot.
    const visH = 2 * CAM_Z * Math.tan((FOV * Math.PI) / 360), ppu = H / visH
    const frame = (S) => {
      const F = FORM[FORMS[S.form]]
      let cx, cy, bw, bh, dim
      const r = S.box && S.box.getBoundingClientRect()
      const boxed = r && r.width > 0 && r.height > 0
      if (boxed) {
        cx = r.left + r.width / 2; cy = r.top + r.height / 2 + (S.form === 7 ? r.height * (F.dy || 0) : 0); bw = r.width; bh = r.height; dim = Number(S.box.dataset.stageDim || 1) * (mobile && S.form !== 0 && S.form !== 7 ? 0.6 : 1)
      } else if (mobile) {
        cx = W * (S.side === 'left' ? 0.2 : 0.82); cy = H * 0.17; bw = W * 0.36; bh = H * 0.16; dim = S.dark ? 0.26 : 0.2
      } else {
        cx = W * (S.side === 'left' ? 0.115 : 0.885); cy = H * 0.52; bw = W * 0.26; bh = H * 0.5; dim = S.dark ? 0.62 : 0.38
      }
      // The footer text form must register exactly with its outline box; the 6% inset
      // used for decorative boxed forms makes the dot name visibly narrower than the outline.
      const s = Math.min(bh / ppu / F.h, bw / ppu / F.w) * (boxed && S.form !== 7 ? 0.94 : 1)
      return { x: ((cx / W) * 2 - 1) * (visH * (W / H)) / 2, y: (1 - (cy / H) * 2) * visH / 2, s, dim, bh }
    }
    const fa = frame(A), fb = i0 === i1 ? fa : frame(B)
    st.pos.set(THREE.MathUtils.lerp(fa.x, fb.x, e), THREE.MathUtils.lerp(fa.y, fb.y, e), 0)
    const sc = THREE.MathUtils.lerp(fa.s, fb.s, e)
    if (st.first) { grp.current.position.copy(st.pos); grp.current.scale.setScalar(sc); st.first = false }
    grp.current.position.lerp(st.pos, 1 - Math.exp(-9 * d))
    grp.current.scale.setScalar(damp(grp.current.scale.x, sc, 9, d))
    u.uDim.value = THREE.MathUtils.lerp(fa.dim, fb.dim, e)
    u.uDotScale.value = THREE.MathUtils.clamp((A.form === 0 ? fa.bh : fb.bh) / 420, 0.6, 1.5) * (mobile ? 1.3 : 1)

    // Turn: the model turntables slowly and follows the pointer; flat forms face the camera.
    const FA = FORM[FORMS[A.form]], FB = FORM[FORMS[B.form]]
    st.ang += d * THREE.MathUtils.lerp(FA.spin, FB.spin, e) * settle
    const wrap = ((st.ang + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI
    const spinW = THREE.MathUtils.lerp(FA.spin > 0 ? 1 : 0, FB.spin > 0 ? 1 : 0, e)
    const look = THREE.MathUtils.lerp(FA.look, FB.look, e)
    grp.current.rotation.y = damp(grp.current.rotation.y, (wrap * spinW + live.px * look) * settle, 6, d)
    grp.current.rotation.x = damp(grp.current.rotation.x, (THREE.MathUtils.lerp(FA.tilt, FB.tilt, e) - live.py * look * 0.5) * settle, 6, d)
    u.uSizeK.value = THREE.MathUtils.clamp(grp.current.scale.x, 0.4, 1) * THREE.MathUtils.lerp(FA.dot, FB.dot, e)
    u.uPushR.value = THREE.MathUtils.lerp(FA.push, FB.push, e)

    // Pointer → the cloud's own space, for the push.
    st.v.set(live.px, live.py, 0.5).unproject(camera)
    st.ray.origin.copy(camera.position)
    st.ray.direction.copy(st.v).sub(camera.position).normalize()
    if (st.ray.intersectPlane(st.plane, st.v)) { grp.current.worldToLocal(st.v); u.uPointer.value.lerp(st.v, 1 - Math.exp(-10 * d)) }
    u.uPointerOn.value = damp(u.uPointerOn.value, live.pointerOn, 5, d)

    // Colours follow the ground: ink on light sections, light on dark ones.
    const dark = THREE.MathUtils.lerp(A.dark ? 1 : 0, B.dark ? 1 : 0, e)
    u.uDark.value = damp(u.uDark.value, dark, 6, d)
    const k = u.uDark.value
    u.uCA.value.lerpColors(pal.lightA, pal.darkA, k)
    u.uCB.value.lerpColors(pal.lightB, pal.darkB, k)
    u.uAcc.value.lerpColors(pal.lightAcc, pal.darkAcc, k)
    u.uShadeCol.value.lerpColors(pal.lightShade, pal.darkShade, k)
    stageTone.dark = k
  })

  return (
    <group ref={grp}>
      <points geometry={geo} frustumCulled={false} renderOrder={1}>
        <shaderMaterial vertexShader={cloudVert} fragmentShader={cloudFrag} uniforms={uniforms} transparent depthWrite depthTest blending={THREE.NormalBlending} />
      </points>
    </group>
  )
}

const stageTone = { dark: 1 }

function Waves({ count, mobile, colors }) {
  const { camera, size } = useThree()
  const geo = useMemo(() => {
    reseed(99)
    const C = mobile ? 100 : 220, R = Math.max(8, Math.floor(count / 2 / C))
    const n = 2 * R * C
    const x = new Float32Array(n), z = new Float32Array(n), r = new Float32Array(n), side = new Float32Array(n)
    let i = 0
    for (let sd = -1; sd <= 1; sd += 2) for (let row = 0; row < R; row++) for (let c = 0; c < C; c++) {
      x[i] = ((c + 0.5) / C) * 2 - 1 + ((rnd() - 0.5) * 0.3) / C
      z[i] = (row + (sd > 0 ? 0.5 : 0)) / R
      r[i] = rnd(); side[i] = sd; i++
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    g.setAttribute('aX', new THREE.BufferAttribute(x, 1))
    g.setAttribute('aZ', new THREE.BufferAttribute(z, 1))
    g.setAttribute('aR', new THREE.BufferAttribute(r, 1))
    g.setAttribute('aSide', new THREE.BufferAttribute(side, 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100)
    return g
  }, [count, mobile])
  const light = useMemo(() => col(colors.p600), [colors]), darkC = useMemo(() => col(colors.p300), [colors])
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uFlow: { value: 0 }, uPixelRatio: { value: 1 }, uAspect: { value: 1 }, uCamZ: { value: CAM_Z },
    uAct: { value: 0.3 }, uP1: { value: new THREE.Vector2(-0.3, -0.1) }, uOn: { value: 0 }, uStrength: { value: 1 }, uCol: { value: new THREE.Color() },
  }), [])
  const st = useMemo(() => ({ lastY: 0, lastPx: 0, lastPy: 0, act: 0.3, vel: 0, tgt: new THREE.Vector2() }), [])
  useFrame((state, dt) => {
    const d = Math.min(dt, 1 / 30)
    const u = uniforms
    const t = (u.uTime.value += d)
    const y = window.scrollY
    const sv = Math.abs(y - st.lastY) / Math.max(d, 1e-3)
    st.lastY = y
    st.vel = damp(st.vel, Math.min(sv, 5000), 4, d)
    u.uFlow.value += d * (0.35 + st.vel * 0.004)
    const pv = Math.hypot(live.px - st.lastPx, live.py - st.lastPy) / Math.max(d, 1e-3)
    st.lastPx = live.px; st.lastPy = live.py
    st.act = Math.max(st.act, Math.min(1, pv * 0.9), Math.min(1, sv * 0.0012))
    st.act = damp(st.act, 0.3, 0.45, d)
    u.uAct.value = damp(u.uAct.value, st.act, 4, d)
    if (!mobile && live.pointerOn > 0.5) st.tgt.set(live.px, live.py)
    else st.tgt.set(Math.sin(t * 0.13) * 0.45, Math.cos(t * 0.09) * 0.3 - 0.1)
    u.uP1.value.lerp(st.tgt, 1 - Math.exp(-1.6 * d))
    u.uPixelRatio.value = state.gl.getPixelRatio()
    u.uAspect.value = size.width / size.height
    u.uCamZ.value = camera.position.z
    u.uOn.value = damp(u.uOn.value, intro.phase() === 'loading' ? 0 : 1, 0.9, d)
    const k = stageTone.dark
    u.uCol.value.lerpColors(light, darkC, k)
    u.uStrength.value = THREE.MathUtils.lerp(0.7, 1, k)
  })
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={-1}>
      <shaderMaterial vertexShader={wavesVert} fragmentShader={wavesFrag} uniforms={uniforms} transparent depthWrite={false} depthTest={false} blending={THREE.NormalBlending} />
    </points>
  )
}

export default function Stage({ particles = true, waves = true, model, colors, font, upper, name }) {
  const [mobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  useEffect(() => {
    document.documentElement.classList.add('stage-on')
    const move = (e) => {
      if (e.pointerType === 'touch') return
      live.px = (e.clientX / window.innerWidth) * 2 - 1
      live.py = -(e.clientY / window.innerHeight) * 2 + 1
      live.pointerOn = 1
    }
    const leave = () => { live.pointerOn = 0 }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('mouseleave', leave)
    return () => {
      document.documentElement.classList.remove('stage-on')
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('mouseleave', leave)
    }
  }, [])
  return (
    <div className="stage" aria-hidden="true">
      <Boundary>
        <Canvas
          dpr={[1, mobile ? 1.5 : 1.75]}
          gl={{ antialias: false, alpha: true, powerPreference: 'high-performance', stencil: false }}
          camera={{ position: [0, 0, CAM_Z], fov: FOV, near: 0.1, far: 60 }}
          onCreated={({ gl }) => { gl.setClearColor(0x000000, 0) }}
          fallback={null}
        >
          {waves && <Waves count={mobile ? 8000 : 24000} mobile={mobile} colors={colors} />}
          {particles && <Cloud count={mobile ? 16000 : 40000} mobile={mobile} model={model} colors={colors} font={font} upper={upper} name={name} />}
        </Canvas>
      </Boundary>
    </div>
  )
}
