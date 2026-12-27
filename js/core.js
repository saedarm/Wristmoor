// Core: random numbers, the stipple shader, bloom, sound and input.
'use strict';
const G = window.G = {};
THREE.ColorManagement.enabled = false; // colours below are screen values sampled from the picture
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

// ---------- seeded randomness ----------
G.seed = 1;
function hash(x, y, k = 0) {
  let h = (x | 0) * 374761393 + (y | 0) * 668265263 + (k | 0) * 2147483629 + (G.seed | 0) * 1274126177;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
function rngFrom(s) { let a = (s * 4294967296) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function noise(x, y, k = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
  return lerp(lerp(hash(xi, yi, k), hash(xi + 1, yi, k), fx), lerp(hash(xi, yi + 1, k), hash(xi + 1, yi + 1, k), fx), fy);
}

// ---------- the stipple material: every surface is drawn as dots on black, like the picture ----------
const FOG = new THREE.Color('#142a2c');
const shared = G.shared = {
  uTime: { value: 0 }, uFog: { value: FOG }, uMoonDir: { value: new THREE.Vector3(-.35, .5, .8).normalize() },
  uPx: { value: .0015 }, uLights: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -999, 0, 1)) },
  uLightP: { value: new Float32Array(8) }, uHero: { value: new THREE.Vector3() }, uFogD: { value: .0125 }, uSlate: { value: new THREE.Color(.17, .27, .31) }, uMoonK: { value: 1 }
};
const VERT = `
attribute float heat; varying float vHeat; varying vec3 vP,vN,vW,vWN; varying float vS;
uniform float uTime,uSway;
void main(){
  vec4 p=vec4(position,1.); vec3 n=normal; mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
    m=modelMatrix*instanceMatrix;
  #endif
  vS=length(m[1].xyz);
  if(uSway>0.){ float k=max(0.,p.y)*uSway; float ph=m[3].x*.7+m[3].z*.9; p.x+=sin(uTime*1.7+ph+p.y*2.)*k*.12; p.z+=cos(uTime*1.3+ph+p.y*1.6)*k*.1; }
  vP=position*vS; vN=n; vHeat=heat; vec4 w=m*p; vW=w.xyz; vWN=normalize(mat3(m)*n);
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const FRAG = `
precision highp float;
varying float vHeat; varying vec3 vP,vN,vW,vWN; varying float vS;
uniform float uTime,uPx,uMono,uFlash,uFade,uGlow,uCold,uFogD,uGround,uFine; uniform vec3 uFog,uMoonDir,uHero,uSlate,uDye; uniform float uMoonK;
uniform vec4 uLights[8]; uniform float uLightP[8];
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ float n=h21(p); return vec2(n,h21(p+n+7.1)); }
float dots(vec2 uv,float dens){
  vec2 c=floor(uv), f=fract(uv); vec2 r=h22(c);
  float on=smoothstep(r.x-.06,r.x+.06,dens*1.12-.06);
  float rad=mix(.2,.44,clamp(dens*.7+r.y*.4,0.,1.)); vec2 o=.5+(r-.5)*(1.-2.*rad)*.9;
  return on*(1.-smoothstep(rad*.62,rad,length(f-o)));
}
void main(){
  float d=length(cameraPosition-vW);
  if(uGround<.5&&uMono<.4){ // open a hole in anything between the camera and the player
    vec3 ab=uHero-vec3(0.,.7,0.)-cameraPosition; float q=dot(vW-cameraPosition,ab)/dot(ab,ab);
    if(q>-.1&&q<.84){ float e=length(vW-cameraPosition-ab*q), r=mix(.5,1.35,clamp(q*1.3,0.,1.)); if(h21(floor(gl_FragCoord.xy*.5))>smoothstep(r*.6,r,e)) discard; }
  }
  vec3 a=abs(vN); vec2 uv= a.y>max(a.x,a.z)? vP.xz : (a.x>a.z? vP.zy : vP.xy);
  if(uGround<.5 && a.y<=max(a.x,a.z)) uv.y*=.55;
  float want=uFine/(max(d,1.)*uPx*4.6);
  float l=clamp(log2(want),-1.5,6.); float lf=floor(l), k=smoothstep(.15,.85,l-lf); float s0=exp2(lf);
  vec3 n=normalize(vWN), v=normalize(cameraPosition-vW); if(dot(n,v)<0.) n=-n;
  float moon=max(dot(n,uMoonDir),0.)*uMoonK, rim=pow(1.-max(dot(n,v),0.),3.);
  float hot=0.;
  for(int i=0;i<8;i++){ vec3 q=uLights[i].xyz-vW; float r=length(q); float at=max(0.,1.-r/uLights[i].w); hot+=uLightP[i]*at*at*(.35+.65*max(dot(n,q/max(r,.01)),0.)); }
  float hero=max(0.,1.-length(uHero-vW)/11.); hero*=hero*(.4+.6*max(dot(n,normalize(uHero-vW)),0.));
  float pulse=.88+.12*sin(uTime*2.1+vW.x*.6+vW.y*.8);
  float heat=vHeat*uGlow*pulse;
  float dh=clamp(heat*.8+hot*.75*(1.-uMono)+.05,0.,1.05);
  float dc=clamp(moon*.34*uCold+rim*.3*uCold+hero*.5+uMono*(.34+moon*.5+hot*.2),0.,1.);
  if(uGround>.5){ float st=h21(floor(vW.xz*.7)); dc*=.75+.5*st; }
  float wet=uGround>.5?clamp(-vHeat,0.,1.):0.;
  if(wet>0.){ vec3 up=normalize(vec3(sin(vW.x*1.3+uTime)*.05,1.,sin(vW.z*1.1+uTime*.8)*.05)); float sp=pow(max(dot(reflect(-v,up),uMoonDir),0.),14.); dc=mix(dc,clamp(.1+sp*1.6+hero*.25,0.,1.),wet); dh=mix(dh,hot*.55,wet); }
  float A=mix(dots(uv*s0,dh),dots(uv*s0*2.,dh),k);
  float B=mix(dots(uv*s0+31.7,dc),dots(uv*s0*2.+31.7,dc),k);
  if(uFade>0.){ float r=h21(floor(uv*7.)); if(r<uFade) discard; if(r<uFade+.12) heat+=1.; }
  vec3 deep=vec3(.36,.07,.045), red=vec3(.84,.17,.09), ora=vec3(1.,.38,.15), yel=vec3(1.,.76,.36);
  float t=clamp(heat+hot*.7,0.,2.);
  vec3 ember=t<.5? mix(deep,red,t*2.) : t<1.1? mix(red,ora,(t-.5)/.6) : mix(ora,yel,clamp((t-1.1)/.6,0.,1.));
  vec3 slate=mix(uSlate,vec3(.62,.72,.72)*uDye,uMono);
  vec3 c=vec3(.014,.015,.022)+vec3(.02,.045,.05)*(moon*.6+rim*.8);
  c+=wet*vec3(.004,.03,.03); c+=ember*(heat>.4?min((heat-.4)*.62,.62):0.)+vec3(.12,.02,.01)*min(hot,1.2)*(1.-uMono)+uMono*vec3(.2,.235,.235)*uDye*(.55+moon*.9+hero*.8+rim*1.6);
  c=mix(c,slate*(.75+.5*moon+hero*.5),B*.9);
  c=mix(c,ember*(1.+heat*.25),A);
  c=mix(c,vec3(1.,.86,.66),uFlash);
  float fg=1.-exp(-pow(d*uFogD,1.7)); fg*=mix(1.,.72,clamp(vW.y*.03,0.,1.));
  c=mix(c,uFog*.62,clamp(fg*(1.-min(heat,1.)*.28),0.,1.));
  gl_FragColor=vec4(c,1.);
}`;
G.mat = (o = {}) => new THREE.ShaderMaterial({
  vertexShader: VERT, fragmentShader: FRAG, side: o.double ? THREE.DoubleSide : THREE.FrontSide,
  uniforms: {
    ...shared, uMono: { value: o.mono || 0 }, uFlash: { value: 0 }, uFade: { value: 0 }, uGlow: { value: o.glow ?? 1 },
    uCold: { value: o.cold ?? 1 }, uSway: { value: o.sway || 0 }, uGround: { value: o.ground ? 1 : 0 }, uFine: { value: o.fine || 1 }, uDye: { value: new THREE.Color(1, 1, 1) }
  }
});

// ---------- geometry builder: merges primitives, each vertex carrying its own heat ----------
class Geo {
  constructor() { this.p = []; this.n = []; this.h = []; this.i = []; }
  add(g, m, heat = 0) {
    if (m) g.applyMatrix4(m);
    const b = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      this.p.push(x, y, z); this.n.push(N.getX(i), N.getY(i), N.getZ(i));
      this.h.push(typeof heat === 'function' ? heat(x, y, z) : heat);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(b + g.index.getX(i)); else for (let i = 0; i < P.count; i++) this.i.push(b + i);
    g.dispose(); return this;
  }
  // tapered tube along points; radius and heat are functions of 0..1
  tube(pts, rad, heat, seg = 7, ridge = 0) {
    const b0 = this.p.length / 3, n = pts.length, up = new THREE.Vector3(), t = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3();
    let ref = new THREE.Vector3(.31, .1, .95).normalize();
    for (let i = 0; i < n; i++) {
      t.copy(pts[Math.min(i + 1, n - 1)]).sub(pts[Math.max(i - 1, 0)]).normalize();
      x.crossVectors(ref, t).normalize(); y.crossVectors(t, x);
      const f = i / (n - 1);
      for (let j = 0; j <= seg; j++) {
        const a = j / seg * TAU, r = rad(f) * (1 + ridge * Math.sin(a * 5 + f * 3) + ridge * .6 * Math.sin(a * 9));
        up.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a));
        this.p.push(pts[i].x + up.x * r, pts[i].y + up.y * r, pts[i].z + up.z * r); this.n.push(up.x, up.y, up.z); this.h.push(heat(f, a));
      }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = b0 + i * (seg + 1) + j, c = a + seg + 1; this.i.push(a, a + 1, c, a + 1, c + 1, c); }
    return this;
  }
  done() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('heat', new THREE.Float32BufferAttribute(this.h, 1)); g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}
G.Geo = Geo;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
G.xf = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));

// ---------- glow pass ----------
G.Post = class {
  constructor(r) {
    this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene();
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const M = (f, un) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u;' + f, uniforms: un, depthTest: false, depthWrite: false });
    this.bright = M('uniform sampler2D t;void main(){vec3 c=texture2D(t,u).rgb;float r=max(0.,c.r-.3);gl_FragColor=vec4(c*smoothstep(0.,.45,r),1.);}', { t: { value: null } });
    this.blur = M('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.2;for(int i=1;i<5;i++){float f=float(i);float w=.2-f*.036;c+=(texture2D(t,u+d*f*1.4).rgb+texture2D(t,u-d*f*1.4).rgb)*w;}gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.final = M(`uniform sampler2D t,b;uniform float hurt,grey,time;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      void main(){vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*.85;vec2 q=u-.5;float v=dot(q,q);c*=1.-v*1.05;c+=vec3(.5,.05,.02)*hurt*v*2.4;
      float g=dot(c,vec3(.4,.4,.2));c=mix(c,vec3(g*.8,g*.95,g),grey);c+=(h(u*900.+time)-.5)*.018;
      gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, hurt: { value: 0 }, grey: { value: 0 }, time: { value: 0 } });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.bright); this.q.frustumCulled = false; this.sc.add(this.q);
  }
  size(w, h, aa) {
    [this.a, this.b, this.c].forEach(x => x && x.dispose());
    const o = { type: THREE.HalfFloatType };
    this.a = new THREE.WebGLRenderTarget(w, h, { ...o, samples: aa }); const k = 4;
    this.b = new THREE.WebGLRenderTarget(w / k | 0, h / k | 0, { ...o, depthBuffer: false }); this.c = this.b.clone(); this.w = w / k; this.h = h / k;
  }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); }
  render(scene, cam) {
    this.r.setRenderTarget(this.a); this.r.render(scene, cam);
    this.bright.uniforms.t.value = this.a.texture; this.pass(this.bright, this.b);
    for (const s of [1, 2.2]) {
      this.blur.uniforms.t.value = this.b.texture; this.blur.uniforms.d.value.set(s / this.w, 0); this.pass(this.blur, this.c);
      this.blur.uniforms.t.value = this.c.texture; this.blur.uniforms.d.value.set(0, s / this.h); this.pass(this.blur, this.b);
    }
    this.final.uniforms.t.value = this.a.texture; this.final.uniforms.b.value = this.b.texture; this.pass(this.final, null);
  }
};

// ---------- sound: everything is synthesised ----------
const S = G.snd = {
  ctx: null, vol: .7,
  init() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    try {
      const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.out = c.createGain(); this.out.gain.value = this.vol;
      const cp = c.createDynamicsCompressor(); this.out.connect(cp); cp.connect(c.destination);
      const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.nb = n;
      const ir = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate); for (let k = 0; k < 2; k++) { const e = ir.getChannelData(k); for (let i = 0; i < e.length; i++) e[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / e.length, 3); }
      this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .35; this.rev.connect(rg); rg.connect(this.out);
      // the drone under everything
      this.dr = c.createGain(); this.dr.gain.value = .1; this.dr.connect(this.out);
      [41.2, 41.5, 61.7, 82.1].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = i < 2 ? 'sawtooth' : 'sine'; o.frequency.value = f; g.gain.value = i < 2 ? .13 : .3; l.frequency.value = .05 + i * .031; lg.gain.value = .1; l.connect(lg); lg.connect(g.gain); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 170; o.connect(lp); lp.connect(g); g.connect(this.dr); o.start(); l.start(); });
      const w = c.createBufferSource(); w.buffer = n; w.loop = true; const bf = c.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 320; bf.Q.value = .8; const wg = c.createGain(); wg.gain.value = .12; const wl = c.createOscillator(), wlg = c.createGain(); wl.frequency.value = .09; wlg.gain.value = 170; wl.connect(wlg); wlg.connect(bf.frequency); w.connect(bf); bf.connect(wg); wg.connect(this.dr); w.start(); wl.start();
    } catch (e) { this.ctx = null; }
  },
  setVol(v) { this.vol = v; if (this.ctx) this.out.gain.value = v; },
  tone(f, f2, t, g = .3, type = 'sine', when = 0, wet = 0) { const c = this.ctx; if (!c) return; const s = c.currentTime + when, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), s + t); a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + .006); a.gain.exponentialRampToValueAtTime(.0008, s + t); o.connect(a); a.connect(this.out); if (wet) a.connect(this.rev); o.start(s); o.stop(s + t + .05); },
  noise(f, f2, t, g = .3, q = 1, type = 'bandpass', when = 0, wet = 0) { const c = this.ctx; if (!c) return; const s = c.currentTime + when, o = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); o.buffer = this.nb; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, s); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), s + t); a.gain.setValueAtTime(0, s); a.gain.linearRampToValueAtTime(g, s + t * .15); a.gain.exponentialRampToValueAtTime(.0008, s + t); o.connect(b); b.connect(a); a.connect(this.out); if (wet) a.connect(this.rev); o.start(s, Math.random()); o.stop(s + t + .05); },
  play(n, k = 1) {
    if (!this.ctx) return; const r = .92 + Math.random() * .16;
    switch (n) {
      case 'swing': this.noise(500 * r / k, 1700 * r / k, .2 * k, .22, 1.4); break;
      case 'hit': this.noise(2200 * r, 300, .13, .5, .7); this.tone(150 * r, 48, .18, .5, 'triangle'); break;
      case 'crit': this.noise(3000, 200, .3, .6, .6, 'bandpass', 0, 1); this.tone(120, 32, .5, .7, 'triangle', 0, 1); this.tone(700, 180, .25, .16, 'sawtooth', 0, 1); break;
      case 'hurt': this.tone(190 * r, 60, .25, .5, 'sawtooth'); this.noise(900, 200, .2, .4); break;
      case 'block': this.tone(420 * r, 260, .16, .25, 'square'); this.noise(1800, 700, .12, .4); break;
      case 'parry': this.tone(1240, 1180, .7, .28, 'triangle', 0, 1); this.tone(1863, 1800, .5, .16, 'sine', 0, 1); this.noise(5000, 2400, .1, .5); break;
      case 'break': this.tone(300, 60, .5, .5, 'square', 0, 1); this.noise(1400, 100, .4, .5); break;
      case 'roll': this.noise(420 * r, 170, .3, .26, .8); break;
      case 'step': this.noise(210 * r, 110, .09, .1 * k, .8); break;
      case 'drink': [0, .16, .32].forEach(t => this.tone(300, 480, .1, .16, 'sine', t)); this.tone(440, 660, .7, .1, 'sine', .5, 1); break;
      case 'ember': this.tone(620 * r, 990 * r, .35, .07, 'sine', 0, 1); break;
      case 'fire': this.noise(200, 1600, 1.4, .5, .5, 'bandpass', 0, 1);[196, 294, 392, 588].forEach((f, i) => this.tone(f, f, 2.2, .1, 'sine', .1 * i, 1)); break;
      case 'level': [294, 392, 494, 588].forEach((f, i) => this.tone(f, f, .7, .12, 'triangle', .09 * i, 1)); break;
      case 'get': [440, 660].forEach((f, i) => this.tone(f, f, .8, .14, 'triangle', .12 * i, 1)); break;
      case 'quest': [220, 330, 277, 440].forEach((f, i) => this.tone(f, f, 1.3, .12, 'triangle', .16 * i, 1)); break;
      case 'ui': this.tone(520, 500, .05, .07, 'triangle'); break;
      case 'no': this.tone(150, 110, .15, .16, 'square'); break;
      case 'death': this.tone(110, 38, 3, .6, 'sawtooth', 0, 1); this.tone(55, 41, 3.4, .7, 'sine', 0, 1); this.noise(400, 60, 2.4, .4, .5, 'lowpass', 0, 1); break;
      case 'slam': this.tone(90, 24, .8, .95, 'sine', 0, 1); this.noise(700, 60, .6, .8, .4, 'lowpass', 0, 1); break;
      case 'growl': { const f = (70 + Math.random() * 40) / k; this.tone(f, f * .6, .7, .26, 'sawtooth', 0, 1); this.noise(300, 120, .6, .2, 2); break; }
      case 'spit': this.noise(1500, 500, .2, .3, 2); this.tone(480, 180, .2, .15, 'triangle'); break;
      case 'warn': this.tone(880, 860, .22, .1, 'triangle', 0, 1); break;
      case 'boss': this.tone(49, 41, 4, .8, 'sawtooth', 0, 1);[98, 116.5, 147].forEach((f, i) => this.tone(f, f * .98, 3, .2, 'sawtooth', .3 * i, 1)); this.noise(120, 900, 2.5, .5, .5, 'bandpass', 0, 1); break;
      case 'win': [147, 220, 294, 370, 440, 588].forEach((f, i) => this.tone(f, f, 3.4, .14, 'triangle', .2 * i, 1)); break;
    }
  },
  // boss music: a low drum pattern and a sour two-note figure
  beat(dt, on, phase) {
    if (!this.ctx || !on) { this.bt = 0; this.bi = 0; return; }
    this.bt = (this.bt || 0) - dt; if (this.bt > 0) return; const step = phase > 1 ? .2 : .25; this.bt += step; if (this.bt < -1) this.bt = 0; const i = this.bi = ((this.bi || 0) + 1) % 32;
    if ([0, 3, 6, 10, 12].includes(i % 16)) { this.tone(78, 34, .3, .5, 'sine'); this.noise(180, 70, .12, .25, .7, 'lowpass'); }
    if (i % 4 === 2) this.noise(4200, 2600, .05, .05, 1);
    const line = [110, 0, 0, 116.5, 0, 0, 98, 0, 110, 0, 0, 130.8, 0, 116.5, 0, 0]; const f = line[i % 16] * (i > 15 ? 1.5 : 1); if (f) this.tone(f, f, .5, .1, 'sawtooth', 0, 1);
  }
};

// ---------- input: keyboard + mouse, gamepad, touch ----------
const I = G.input = { k: {}, hit: {}, mx: 0, my: 0, lookX: 0, lookY: 0, sens: 1, touch: matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches, pad: false, tm: { x: 0, y: 0 } };
const MAP = { KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', Space: 'roll', ShiftLeft: 'run', ShiftRight: 'run', KeyF: 'heavy', KeyR: 'drink', KeyE: 'use', KeyQ: 'lock', KeyG: 'throw', Digit1: 's1', Digit2: 's2', Digit3: 's3', Digit4: 's4', KeyT: 'free', KeyB: 'dig', KeyY: 'power', KeyN: 'crouch', Digit5: 'q1', Digit6: 'q2', KeyV: 'art', KeyZ: 'jump', KeyH: 'ride', Enter: 'skip', KeyC: 'block', KeyX: 'swap', Tab: 'menu', KeyI: 'menu', Escape: 'menu', KeyJ: 'light', KeyK: 'heavy', ArrowLeft: 'tl', ArrowRight: 'tr', ArrowUp: 'tu', ArrowDown: 'td' };
I.MAP = MAP; I.press = a => { if (!I.k[a]) I.hit[a] = true; I.k[a] = true; }; I.release = a => { I.k[a] = false; };
I.take = a => { const v = I.hit[a]; I.hit[a] = false; return v; };
I.init = (el) => {
  const tch = () => { I.touch = true; document.body.classList.add('touch'); }; if (I.touch) tch(); addEventListener('touchstart', tch, { passive: true, capture: true }); addEventListener('mousemove', e => { if (I.touch && e.movementX && matchMedia('(any-pointer:fine)').matches && !e.sourceCapabilities?.firesTouchEvents) { I.touch = false; document.body.classList.remove('touch'); } });
  addEventListener('keydown', e => { const a = MAP[e.code]; if (!a || e.target.matches?.('input')) return; if (G.mode === 'play' || a === 'menu') { if (G.mode !== 'title') e.preventDefault(); if (!e.repeat) I.press(a); } });
  addEventListener('keyup', e => { const a = MAP[e.code]; if (a) I.release(a); });
  addEventListener('blur', () => { I.k = {}; });
  el.addEventListener('mousedown', e => { if (G.mode !== 'play' || I.touch) return; e.preventDefault(); I.lock(); if (e.button === 0) I.press(e.shiftKey ? 'heavy' : 'light'); if (e.button === 2) I.press('block'); if (e.button === 1) I.press('lock'); });
  addEventListener('mouseup', e => { if (e.button === 0) { I.release('light'); I.release('heavy'); } if (e.button === 2) I.release('block'); if (e.button === 1) I.release('lock'); });
  el.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('mousemove', e => { if (G.mode === 'play' && !I.touch) { I.mx += clamp(e.movementX || 0, -150, 150); I.my += clamp(e.movementY || 0, -150, 150); } });
  addEventListener('wheel', e => { if (G.mode === 'play' && !I.wheelT) { I.hit.swap = true; I.wheelT = setTimeout(() => I.wheelT = 0, 250); } }, { passive: true });
  document.addEventListener('pointerlockchange', () => { const on = !!document.pointerLockElement; if (I.was && !on && G.mode === 'play' && !I.letGo) G.ui.menu('pack'); I.was = on; I.letGo = false; });
  // touch: left half steers, right half looks
  const ids = {}; const nub = document.getElementById('nub');
  el.addEventListener('touchstart', e => { I.touch = true; document.body.classList.add('touch'); for (const t of e.changedTouches) { const L = t.clientX < innerWidth * .42; ids[t.identifier] = { L, x: t.clientX, y: t.clientY, px: t.clientX, py: t.clientY }; if (L) { nub.style.cssText = `display:block;left:${t.clientX}px;top:${t.clientY}px`; } } e.preventDefault(); }, { passive: false });
  el.addEventListener('touchmove', e => { for (const t of e.changedTouches) { const o = ids[t.identifier]; if (!o) continue; if (o.L) { let x = (t.clientX - o.x) / 52, y = (t.clientY - o.y) / 52; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } I.tm.x = x; I.tm.y = -y; I.tmRun = m > 1.5; nub.firstElementChild.style.transform = `translate(${x * 30}px,${y * 30}px)`; } else { I.mx += (t.clientX - o.px) * 2.4; I.my += (t.clientY - o.py) * 2.4; o.px = t.clientX; o.py = t.clientY; } } e.preventDefault(); }, { passive: false });
  const end = e => { for (const t of e.changedTouches) { if (ids[t.identifier]?.L) { I.tm.x = I.tm.y = 0; I.tmRun = false; nub.style.display = 'none'; } delete ids[t.identifier]; } };
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  document.querySelectorAll('[data-a]').forEach(b => { const a = b.dataset.a; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); I.press(a); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => I.release(a)); });
};
I.lock = () => { if (I.touch || document.pointerLockElement) return; try { const p = G.canvas.requestPointerLock(); p?.catch?.(() => { }); } catch (e) { } };
I.unlock = () => { if (document.pointerLockElement) { I.letGo = true; document.exitPointerLock(); } };
const PB = ['roll', 'heavy2', 'use', 'drink', 'block', 'light', 'throw', 'heavy', 'free', 'menu', 'run', 'lock', 's1', 's3', 's4', 's2'];
I.poll = dt => {
  let x = (I.k.right ? 1 : 0) - (I.k.left ? 1 : 0) + I.tm.x, y = (I.k.up ? 1 : 0) - (I.k.down ? 1 : 0) + I.tm.y;
  I.lookX = I.mx * .0024 * I.sens + ((I.k.tr ? 1 : 0) - (I.k.tl ? 1 : 0)) * dt * 2.4; I.lookY = I.my * .0021 * I.sens + ((I.k.td ? 1 : 0) - (I.k.tu ? 1 : 0)) * dt * 1.5; I.mx = I.my = 0;
  I.running = I.k.run || I.tmRun;
  let gp = null; try { gp = [...(navigator.getGamepads?.() || [])].find(p => p && p.connected && p.buttons.length > 9); } catch (e) { }
  if (gp) {
    const dz = v => Math.abs(v) < .18 ? 0 : v; x += dz(gp.axes[0]); y -= dz(gp.axes[1]); I.lookX += dz(gp.axes[2]) * dt * 3.1 * I.sens; I.lookY += dz(gp.axes[3]) * dt * 2 * I.sens;
    I.pb = I.pb || []; gp.buttons.forEach((b, i) => { let a = i === 1 ? 'roll' : i === 0 ? 'use' : i === 2 ? 'drink' : i === 3 ? 'swap' : i === 4 ? 'block' : PB[i]; if (i === 10) a = 'jump'; if (i === 5 && I.k.block) a = 'art'; if (i === 3 && I.k.block) a = 'ride'; if (i === 2 && I.k.block) a = 'q1'; if (i === 1 && I.k.block) a = 'q2'; if (i === 6 && I.k.block) a = 'dig'; if (i === 0 && I.k.block) a = 'power'; if (i === 11 && I.k.block) a = 'crouch'; if (!a) return; if (b.pressed && !I.pb[i]) { I.pad = true; I.press(a); } else if (!b.pressed && I.pb[i]) I.release(a); I.pb[i] = b.pressed; });
    if (gp.buttons[1]?.pressed) I.running = true;
  }
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } I.x = x; I.y = y;
};
