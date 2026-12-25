import * as THREE from 'three';
import { shot } from './data/projects.js';
import { cover, picture } from './carousel.js';

// A wheel of curved screens. Scrolling turns it; each project brings two more of its
// own screens, which swing in at different depths as it reaches the front.
const VERT = `varying vec2 vUv; uniform float uBend; 
void main(){ vUv=uv; vec3 p=position; float a=p.x/uBend; p.x=sin(a)*uBend; p.z+=(cos(a)-1.)*uBend; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
const FRAG = `varying vec2 vUv; uniform sampler2D uMap; uniform float uAlpha,uShift,uReady; uniform vec2 uSize; uniform vec3 uTint;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
  float d=box((vUv-.5)*uSize,uSize*.5,.07); float a=1.-smoothstep(-fwidth(d),0.,d);
  float e=pow(abs(vUv.x-.5)*2.,3.)*.02+uShift;
  vec3 c=vec3(texture2D(uMap,vUv+vec2(e,0.)).r,texture2D(uMap,vUv).g,texture2D(uMap,vUv-vec2(e,0.)).b);
  c=mix(uTint,c,uReady);
  gl_FragColor=vec4(c,a*uAlpha);
}`;

export function showcase(canvas, items) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 60), wheel = new THREE.Group();
  scene.add(wheel);
  const R = 6.2, STEP = (Math.PI * 2) / items.length, all = [], queue = [];
  const add = (parent, w, h, tint, tex, pos) => {
    const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false,
      uniforms: { uMap: { value: null }, uAlpha: { value: 0 }, uShift: { value: 0 }, uReady: { value: 0 }, uSize: { value: new THREE.Vector2(w, h) }, uTint: { value: new THREE.Color(tint) }, uBend: { value: R } } });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 40, 1), m);
    mesh.position.set(...pos);
    (typeof tex === 'string' ? picture(tex, w < 1 ? 480 : 800) : tex).then((img) => {
      const t = new THREE.Texture(img);
      t.flipY = false; t.anisotropy = 4; t.needsUpdate = true;
      queue.push({ t, m });
    });
    parent.add(mesh);
    all.push({ m, mesh });
    return { mesh, m };
  };
  const groups = items.map((p, i) => {
    const g = new THREE.Group();
    g.rotation.y = i * STEP;
    wheel.add(g);
    const side = i % 2 ? -1 : 1, tall = p.portrait;
    const main = add(g, 4.1, 2.56, p.tint, cover(p), [0, 0, R]);
    const a = add(g, tall ? 0.95 : 1.75, tall ? 1.69 : 1.09, p.tint, shot(p, p.shots[1]), [side * 2.25, 0.98, R + 0.75]);
    const b = add(g, p.mobile ? 0.62 : tall ? 0.85 : 1.45, p.mobile ? 1.34 : tall ? 1.51 : 0.91, p.tint, shot(p, p.mobile ? 'm' : p.shots[2] ?? p.shots[1]), [-side * 2.2, -0.62, R + 1.15]);
    a.mesh.renderOrder = 2; b.mesh.renderOrder = 3;
    return { g, main, a, b, side };
  });
  let cur = 0, last = 0, w = 0, h = 0;
  // Hand the GPU one picture at a time, so arriving here never drops frames.
  const feed = setInterval(() => {
    const n = queue.shift();
    if (!n) return;
    renderer.initTexture(n.t);
    n.m.uniforms.uMap.value = n.t;
    n.m.uniforms.uReady.value = 1;
  }, 90);
  let compiled = !renderer.compileAsync;
  renderer.compileAsync?.(scene, cam).then(() => (compiled = true));
  return {
    // progress: 0 → 1 across the pinned section
    tick(progress, dt, pointer) {
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (cw !== w || ch !== h) {
        w = cw; h = ch;
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
      }
      // Rest on each project, then turn quickly to the next.
      const f = progress * (items.length - 1), i = Math.floor(f), r = f - i, e = r < 0.5 ? 8 * r ** 4 : 1 - (-2 * r + 2) ** 4 / 2;
      cur += (i + e - cur) * Math.min(1, dt * 9);
      const vel = (cur - last) / Math.max(dt, 0.001);
      last = cur;
      wheel.rotation.y = -cur * STEP;
      const narrow = Math.min(1, cam.aspect / 1.25);
      cam.position.set(pointer.x * 0.35, pointer.y * 0.22, R + 6.1 / narrow);
      cam.lookAt(0, 0, R);
      groups.forEach((g, k) => {
        const away = Math.abs(k - cur), on = Math.max(0, 1 - away * 1.05), front = Math.max(0, 1 - away * 2.2);
        g.g.visible = away < 1.6;
        g.main.m.uniforms.uAlpha.value = Math.min(1, on * 1.8);
        g.a.m.uniforms.uAlpha.value = g.b.m.uniforms.uAlpha.value = Math.min(1, front * front * 1.7);
        const x = Math.max(0.56, Math.min(1, cam.aspect / 1.9));
        g.a.mesh.position.x = g.side * (2.25 * x + (1 - front) * 1.2);
        g.b.mesh.position.x = -g.side * (2.2 * x + (1 - front) * 1.7);
        g.a.mesh.position.y = 0.8 - (1 - front) * 0.35;
        g.b.mesh.position.y = -0.62 - (1 - front) * 0.08;
      });
      const sh = Math.max(-0.03, Math.min(0.03, vel * 0.012));
      for (const x of all) x.m.uniforms.uShift.value = sh;
      if (compiled) renderer.render(scene, cam);
      return cur;
    },
    destroy() {
      clearInterval(feed);
      for (const { m, mesh } of all) { m.uniforms.uMap.value?.dispose(); m.dispose(); mesh.geometry.dispose(); }
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
