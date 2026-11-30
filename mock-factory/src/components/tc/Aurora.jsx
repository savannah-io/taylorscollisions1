'use client'
/**
 * Floating colour behind every section: a slow, domain-warped aurora in three hues of the
 * theme (the brand colour and two neighbours on the colour wheel), drawn by a tiny WebGL
 * canvas (about 1/8 of the screen's resolution, stretched smooth by the browser — very cheap).
 * Soft pastel washes on light grounds, glowing nebulae on dark ones; it leans toward the
 * cursor and drifts with the scroll. Sits with the 3D stage between backgrounds and content.
 */
import { useEffect, useRef } from 'react'

const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'
const FRAG = `
precision mediump float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uScroll; uniform float uDark; uniform float uAlpha;
uniform vec3 uL1; uniform vec3 uL2; uniform vec3 uL3; uniform vec3 uD1; uniform vec3 uD2; uniform vec3 uD3;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a * n(p); p = p * 2.02 + 7.1; a *= 0.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 1.6;
  float t = uTime * 0.035;
  vec2 q = vec2(fbm(p + vec2(0.0, uScroll * 0.35) + t), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 2.2 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + 2.2 * q + vec2(8.3, 2.8) - t * 1.1));
  float f = fbm(p + 2.4 * r + uMouse * 0.35);
  vec2 dm = p - uMouse * vec2(uRes.x / uRes.y, 1.0) * 0.8;
  float glow = exp(-dot(dm, dm) * 2.2);
  vec3 c1 = mix(uL1, uD1, uDark), c2 = mix(uL2, uD2, uDark), c3 = mix(uL3, uD3, uDark);
  vec3 col = mix(c1, c2, smoothstep(0.25, 0.75, f));
  col = mix(col, c3, smoothstep(0.45, 1.05, length(r)) * 0.85);
  float a = smoothstep(0.38, 0.86, f) + glow * 0.28;
  a = clamp(a, 0.0, 1.0) * uAlpha;
  gl_FragColor = vec4(col * a, a);
}`

const hex = (h) => { const v = parseInt(h.slice(1), 16); return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255] }
function rotate(h, deg, light) {
  // hex → HSL, turn the hue, set lightness → rgb [0..1]
  let [r, g, b] = hex(h)
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
  let hh = 0, s = 0
  const l = (mx + mn) / 2
  if (mx !== mn) {
    const d = mx - mn
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
    hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
    hh /= 6
  }
  hh = (hh + deg / 360 + 1) % 1
  const L = light ?? l, S = Math.min(1, s * 1.05)
  const k = (n) => (n + hh * 12) % 12, a = S * Math.min(L, 1 - L)
  const f = (n) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return [f(0), f(8), f(4)]
}

export default function Aurora({ colors, reduce }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const gl = cv && cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
    if (!gl) return
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const pr = gl.createProgram()
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return
    gl.useProgram(pr)
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = (n) => gl.getUniformLocation(pr, n)
    const set3 = (n, v) => gl.uniform3f(U(n), v[0], v[1], v[2])
    // light grounds: airy pastels; dark grounds: deeper glowing tones
    set3('uL1', rotate(colors.p500, 0, 0.82)); set3('uL2', rotate(colors.p500, 38, 0.8)); set3('uL3', rotate(colors.p500, -34, 0.84))
    set3('uD1', rotate(colors.p500, 0, 0.42)); set3('uD2', rotate(colors.p500, 40, 0.36)); set3('uD3', rotate(colors.p500, -36, 0.46))
    const st = { mx: 0, my: 0, tx: 0, ty: 0, dark: 0, raf: 0, last: 0, t: 0 }
    const size = () => {
      const k = window.innerWidth < 760 ? 6 : 8
      cv.width = Math.ceil(window.innerWidth / k); cv.height = Math.ceil(window.innerHeight / k)
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U('uRes'), cv.width, cv.height)
    }
    size()
    const move = (e) => { st.tx = (e.clientX / window.innerWidth) * 2 - 1; st.ty = -((e.clientY / window.innerHeight) * 2 - 1) }
    const frame = (now) => {
      st.raf = requestAnimationFrame(frame)
      if (now - st.last < 33) return // ~30 fps is plenty for a slow drift
      const dt = Math.min(0.1, (now - (st.last || now)) / 1000); st.last = now
      st.t += reduce ? 0 : dt
      st.mx += (st.tx - st.mx) * 0.04; st.my += (st.ty - st.my) * 0.04
      // tone of the section in the middle of the screen
      let dark = st.dark
      for (const s of document.querySelectorAll('[data-stage]')) { const r = s.getBoundingClientRect(); if (r.top <= window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5) { dark = s.dataset.tone === 'dark' ? 1 : 0; break } }
      st.dark += (dark - st.dark) * 0.06
      gl.uniform1f(U('uTime'), st.t + 40); gl.uniform2f(U('uMouse'), st.mx, st.my)
      gl.uniform1f(U('uScroll'), window.scrollY / window.innerHeight); gl.uniform1f(U('uDark'), st.dark)
      gl.uniform1f(U('uAlpha'), 0.5 + st.dark * 0.18)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    st.raf = requestAnimationFrame(frame)
    window.addEventListener('resize', size)
    window.addEventListener('pointermove', move, { passive: true })
    return () => { cancelAnimationFrame(st.raf); window.removeEventListener('resize', size); window.removeEventListener('pointermove', move) }
  }, [colors, reduce])
  return <canvas ref={ref} className="aurora" aria-hidden />
}
