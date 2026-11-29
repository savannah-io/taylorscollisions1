/* GLSL for the stage. Cloud: one point cloud that morphs between 8 forms (position = form 0,
   the hero; aP1..aP7 = the rest), bursting apart on curl noise mid-flight, pushed by the
   pointer, stipple-shaded while it is the 3D model. Waves: a dotted sea above and below
   the content that streams with the scroll and swells under the pointer. */

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
vec3 curl(vec3 p){
  const float e=0.1;
  float n1=snoise(p+vec3(0.0,e,0.0)); float n2=snoise(p-vec3(0.0,e,0.0));
  float n3=snoise(p+vec3(0.0,0.0,e)); float n4=snoise(p-vec3(0.0,0.0,e));
  float n5=snoise(p+vec3(e,0.0,0.0)); float n6=snoise(p-vec3(e,0.0,0.0));
  return normalize(vec3((n1-n2)-(n3-n4),(n3-n4)-(n5-n6),(n5-n6)-(n1-n2))+1e-5);
}
`

export const cloudVert = /* glsl */ `
attribute vec3 aP1; attribute vec3 aP2; attribute vec3 aP3; attribute vec3 aP4;
attribute vec3 aP5; attribute vec3 aP6; attribute vec3 aP7;
attribute vec3 aScatter; attribute float aRand; attribute float aSize; attribute vec3 aNrm; attribute vec3 aStart;
uniform float uFrom; uniform float uTo; uniform float uT;
uniform float uAssemble; uniform float uTime;
uniform float uHoldEnd; uniform float uBlastEnd; uniform float uSpread; uniform float uMode; uniform vec3 uOrigin; uniform float uFlash;
uniform vec3 uPointer; uniform float uPointerOn; uniform float uPushR;
uniform float uPixelRatio; uniform float uScale;
uniform float uShade;      // 1 when form 0 is the sampled 3D model (normals valid)
uniform float uDark;       // 1 on dark grounds
uniform float uDotScale;   // stipple dot size relative to the design size
uniform float uSizeK;      // dot size for the other forms (shrinks with small forms)
varying float vAlpha; varying float vBurst; varying float vRand; varying float vShade; varying float vLit;
${NOISE}
vec3 pick(float f){
  int i = int(f + 0.5);
  if(i <= 0) return position; if(i == 1) return aP1; if(i == 2) return aP2; if(i == 3) return aP3;
  if(i == 4) return aP4; if(i == 5) return aP5; if(i == 6) return aP6; return aP7;
}
void main(){
  // each dot leaves a little early or late, so the swarm streams instead of snapping
  float t2 = clamp((uT - aRand * 0.35) / 0.65, 0.0, 1.0);
  float e = t2 * t2 * (3.0 - 2.0 * t2);
  vec3 p = mix(pick(uFrom), pick(uTo), e);
  float moving = step(0.5, abs(uFrom - uTo));
  float burst = sin(e * 3.14159) * moving;
  p += curl(p * 0.55 + uTime * 0.08 + aRand) * burst * (0.55 + aRand * 0.7);

  // how much this dot is still the shaded model
  float heroW = (uFrom < 0.5 ? 1.0 - e : 0.0) + (uTo < 0.5 ? e : 0.0);
  float shadeW = clamp(heroW, 0.0, 1.0) * uShade;

  // idle breathing (the model holds almost still)
  p += curl(p * 0.9 + uTime * 0.05) * 0.05 * (0.5 + aRand) * (1.0 - shadeW * 0.92);

  // intro: the dots hold the logo's shape, burst (style = uMode), then gather into the form in seven waves
  float ex = smoothstep(uHoldEnd, uBlastEnd, uAssemble); ex = 1.0 - pow(1.0 - ex, 3.0);
  float span = 1.0 - uBlastEnd;
  float wave = floor(aRand * 7.0) / 7.0;
  float ga = clamp((uAssemble - uBlastEnd - wave * span * 0.58) / (span * 0.42), 0.0, 1.0); ga = ga * ga * (3.0 - 2.0 * ga);
  vec3 sc = aScatter * (uSpread / 9.0);
  vec3 blast;
  if (uMode < 0.5) blast = sc;                                                    // radial
  else if (uMode < 1.5) {                                                         // swirl: a slow spiral
    float a = (1.0 - ga) * 2.6 + aRand * 0.8; float cs = cos(a), sn = sin(a);
    blast = vec3(sc.x * cs - sc.z * sn, sc.y * 0.6, sc.x * sn + sc.z * cs);
  }
  else if (uMode < 2.5) blast = vec3(sc.x * 0.9, abs(sc.y) * 0.7 + uSpread * 0.12, sc.z * 0.5);   // rise
  else if (uMode < 3.5) blast = sc * 1.7;                                         // implode: far out, then slam in
  else blast = vec3(sc.x * 1.6, (aRand - 0.5) * 0.3, sc.z * 0.25);              // scan: a horizontal sheet
  vec3 startP = aStart + curl(aStart * 2.0 + uTime * 0.35) * 0.012;
  blast.z *= 0.32; // keep the burst in a shallow band: no blobs flying into the camera
  p = mix(mix(startP, uOrigin + blast, ex), p, ga);

  // pointer: dots get pushed away; on the model they lift off the surface
  vec3 d = p - uPointer;
  float push = smoothstep(uPushR, 0.0, length(d)) * uPointerOn;
  p += normalize(d + 1e-4) * push * uPushR * 0.42 * (1.0 - shadeW * 0.75);
  p += aNrm * push * 0.22 * shadeW;

  // stipple: heavy where the light lands on dark grounds, heavy in shadow on light grounds
  vec3 nv = normalize(normalMatrix * aNrm + 1e-5);
  float diff = max(dot(nv, normalize(vec3(-0.45, 0.6, 0.7))), 0.0);
  float ink = mix(pow(1.0 - diff, 1.3), pow(diff, 1.05), uDark);
  float facing = step(0.02, nv.z);
  vLit = mix(0.36 + 0.64 * ink, 0.18 + 0.82 * ink, uDark) * facing; // light grounds keep a floor so the lit side still reads
  vShade = shadeW * ga;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float ps = min(aSize * uScale * uSizeK * uPixelRatio / max(-mv.z, 0.1), 8.0 * uPixelRatio);
  float sd = (1.15 + aSize * 0.22) * uPixelRatio * uDotScale * (0.75 + 0.5 * ink) * (0.5 + 0.5 * facing);
  gl_PointSize = mix(ps * (1.0 + burst * 0.5 + push * 0.7 + (1.0 - ga) * ex * uFlash * 0.35), sd * (1.0 + push * 0.3), vShade);

  vAlpha = (0.55 + 0.45 * ga) * (1.0 - smoothstep(10.0, 18.0, -mv.z));
  vBurst = max(burst, (1.0 - ga) * ex * (0.5 + 0.5 * uFlash));
  vRand = aRand;
}
`

export const cloudFrag = /* glsl */ `
precision highp float;
uniform vec3 uCA; uniform vec3 uCB; uniform vec3 uAcc; uniform vec3 uShadeCol;
uniform float uDim; uniform float uVis;
varying float vAlpha; varying float vBurst; varying float vRand; varying float vShade; varying float vLit;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if(d > 0.47) discard;
  float soft = smoothstep(0.47, 0.28, d);
  vec3 col = mix(uCA, uCB, vRand);
  col = mix(col, uShadeCol, vShade * 0.85);
  col = mix(col, uAcc, vBurst * 0.6);
  float a = soft * vAlpha * uDim * uVis * mix(0.88, vLit, vShade);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`

export const wavesVert = /* glsl */ `
attribute float aX; attribute float aZ; attribute float aR; attribute float aSide;
uniform float uTime; uniform float uFlow; uniform float uPixelRatio; uniform float uAspect; uniform float uCamZ;
uniform float uAct; uniform vec2 uP1; uniform float uOn; uniform float uStrength;
varying float vA;
void main(){
  float zr = fract(aZ - uFlow * 0.03);
  float depth = mix(1.2, 48.0, pow(zr, 1.5));
  float halfW = depth * 0.3838 * uAspect;
  float x = aX * mix(halfW * 2.2, halfW * 1.25, zr) + uP1.x * depth * 0.05;
  float h = sin(depth * 0.22 - uTime * 0.8 + aSide) * 0.62
          + sin(x * 0.38 + depth * 0.10 + uTime * 0.5) * 0.36
          + sin(x * 1.3 - depth * 0.5 + uTime * 1.3 + aR * 2.0) * 0.09;
  float y = aSide * (1.3 + (aR - 0.5) * 0.10) - aSide * h * (0.6 + 0.4 * uAct) + h * 0.25;
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(x, y, uCamZ - depth, 1.0);
  vec2 ndc = clip.xy / clip.w;
  vec2 ap = (ndc - uP1) * vec2(uAspect, 1.0);
  float g = exp(-dot(ap, ap) * 4.0);
  y -= aSide * g * 0.35 * uAct;
  clip = projectionMatrix * modelViewMatrix * vec4(x, y, uCamZ - depth, 1.0);
  gl_Position = clip;
  gl_PointSize = clamp((1.8 + aR * 1.2) * uPixelRatio * (14.0 / depth), 1.1 * uPixelRatio, 2.6 * uPixelRatio);
  float fog = 1.0 - smoothstep(7.0, 24.0, depth);
  float nearIn = smoothstep(1.2, 3.2, depth);
  float crest = 0.35 + 0.65 * smoothstep(-0.4, 0.7, h);
  float a = 0.55 * fog * nearIn * crest * (0.6 + 0.4 * uAct) + g * 0.15 * uAct;
  a *= 0.8 + 0.2 * sin(uTime * 1.3 + aR * 40.0);
  vA = a * uOn * uStrength;
}
`

export const wavesFrag = /* glsl */ `
precision highp float;
uniform vec3 uCol;
varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if(d > 0.5) discard;
  gl_FragColor = vec4(uCol, smoothstep(0.5, 0.18, d) * vA);
  #include <colorspace_fragment>
}
`
