import { quad, CHROME } from './gl.js';

// Small pieces of the same metal: buttons, section marks, the scroll dot.
// One hidden WebGL canvas draws them all; each is copied to its own 2D canvas.
const FRAG = `
in vec2 uv; out vec4 o;
uniform vec2 uRes; uniform float uTime,uShape,uSeed,uHover,uDpr;
${CHROME}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float sdf(vec2 p,vec2 b){
  float t=uTime*1.1+uSeed;
  p+=vec2(sin(p.y*.09/uDpr*2.+t),sin(p.x*.05/uDpr*2.-t*.9))*uDpr*(.7+uHover*1.1);
  if(uShape<.5) return box(p,b,min(b.y,12.*uDpr));
  float R=b.y*.92;
  if(uShape<1.5) return box(p,vec2(R*.86),R*.34);
  if(uShape<2.5) return abs(length(p)-R*.62)-R*.27;
  if(uShape<3.5){float d=1e3;for(int i=0;i<5;i++){float a=float(i)*1.2566+t*.25;d=smin(d,length(p-vec2(cos(a),sin(a))*R*.52)-R*.36,R*.22);}return d;}
  if(uShape<4.5){float d=length(p-vec2(-R*.34,-R*.2))-R*.5;d=smin(d,length(p-vec2(R*.42,R*.28))-R*.36,R*.4);return smin(d,length(p-vec2(R*.5,-R*.55))-R*.2,R*.3);}
  vec2 q=p; q.y+=R*.18; float d=length(q)-R*.64; return smin(d,length(q-vec2(R*.1,R*.86))-R*.14,R*.75);
}
void main(){
  vec2 p=(uv-.5)*uRes, b=uRes*.5-2.5*uDpr;
  float d=sdf(p,b), a=1.-smoothstep(-.6,.6,d);
  if(a<.004){o=vec4(0.);return;}
  vec2 g=vec2(0.); int z=int(min(uTime,0.)); for(int i=z;i<z+2;i++){vec2 e=vec2(float(1-i),float(i)); g+=e*(sdf(p+e,b)-d);}
  float bev=uShape<.5?7.*uDpr:b.y*.62;
  float k=clamp(1.+d/bev,0.,1.); k*=k;
  vec3 n=normalize(vec3(g*k*1.5,1.05-k*.85));
  float s=uShape<.5?.012/uDpr:.9/b.y;
  float h=wave(p*s*1.4+uSeed,uTime*uFlow);
  float v=n.y*.62+n.x*.24+h*(uShape<.5?.10:.2)+k*.32+.02+uTime*.02+uHover*.12;
  vec3 c=chrome(v);
  if(uShape<.5) c=mix(mix(vec3(.80,.81,.84),vec3(.93,.935,.95),.5+.5*h*.7),c,smoothstep(.02,.55,k));
  c*=mix(1.,.62,smoothstep(.7,1.,k));
  o=vec4(clamp(c,0.,1.)*a,a);
}`;

const SHAPES = { pill: 0, tile: 1, ring: 2, bloom: 3, trio: 4, drop: 5 };
let q, hidden;
const live = new Set();
const seen = new IntersectionObserver((es) => es.forEach((e) => (e.target._on = e.isIntersecting)), { rootMargin: '60px' });

export function stamp(root = document) {
  if (!q) {
    hidden = document.createElement('canvas');
    q = quad(hidden, FRAG, { preserveDrawingBuffer: true });
    if (!q) return;
    q.set({ uStripes: 2.2, uRainbow: 1, uFlow: 1, uBright: 1 });
  }
  root.querySelectorAll('canvas[data-stamp]').forEach((c) => {
    if (live.has(c)) return;
    c._seed = Math.random() * 50;
    c._h = 0;
    c._ctx = c.getContext('2d');
    c._host = c.closest('a,button') || c;
    c._host.addEventListener('pointerenter', () => (c._t = 1));
    c._host.addEventListener('pointerleave', () => (c._t = 0));
    live.add(c);
    seen.observe(c);
  });
}

let last = 0;
export function drawStamps(t, still) {
  if (!q || t - last < 1 / 32 || !q.ready()) return;
  document.documentElement.classList.add('metal');
  last = t;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  for (const c of live) {
    if (!c.isConnected) { live.delete(c); seen.unobserve(c); continue; }
    if (!c._on || (still && c._drawn)) continue;
    const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
    if (!w || !h) continue;
    c._h += ((c._t || 0) - c._h) * 0.14;
    // Only ever grow the shared canvas: reallocating it for each stamp stalls the GPU.
    if (w > hidden.width || h > hidden.height) q.size(Math.max(w, hidden.width), Math.max(h, hidden.height));
    q.set({ uRes: [w, h], uTime: t, uShape: SHAPES[c.dataset.stamp] ?? 1, uSeed: c._seed, uHover: c._h, uDpr: dpr });
    q.gl.clearColor(0, 0, 0, 0);
    q.gl.clear(q.gl.COLOR_BUFFER_BIT);
    q.draw(w, h);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    c._ctx.clearRect(0, 0, w, h);
    c._ctx.drawImage(hidden, 0, hidden.height - h, w, h, 0, 0, w, h);
    c._drawn = true;
  }
}
