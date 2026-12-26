import gsap from 'gsap';
import { quad } from './metal/gl.js';
import { shot } from './data/projects.js';
import { sfx } from './audio.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = 15; // one texture per project; 16 is the most every device allows
// The whole strip is one shader. The middle of the screen is flat glass; towards the
// sides the glass bends, stretching each project and splitting its colours.
const FRAG = `
in vec2 uv; out vec4 o;
uniform vec2 uRes,uCard; uniform float uPos,uVel,uLod,uCount,uGap,uDir; uniform sampler2D uT[${N}];
vec4 tex(int i,vec2 p){${Array.from({ length: N }, (_, i) => `if(i==${i})return textureLod(uT[${i}],p,uLod);`).join('')}return vec4(1.);}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec4 strip(vec2 p,float k){
  float ax=abs(p.x), over=max(ax-uCard.x*.56,0.)/uCard.x;
  float bend=over*mix(1.,.34,smoothstep(0.,.75,over))*k;
  float sx=sign(p.x)*(min(ax,uCard.x*.56)+bend*uCard.x);
  float pinch=1.+.20*smoothstep(0.,.42,over)-.30*smoothstep(.42,1.1,over);
  float y=p.y*pinch;
  float step_=uCard.x+uGap;
  float gx=sx/step_+uPos;
  float id=floor(gx+.5);
  vec2 l=vec2((gx-id)*step_,y);
  float d=box(l,uCard*.5,uCard.y*.055);
  float a=1.-smoothstep(-.8,.8,d);
  if(a<=0.) return vec4(0.);
  int i=int(mod(id*uDir,uCount));
  return vec4(tex(i,l/uCard+.5).rgb,1.)*a;
}
void main(){
  vec2 p=(uv-.5)*uRes;
  float over=max(abs(p.x)-uCard.x*.56,0.)/uCard.x;
  float ca=.075*smoothstep(0.,.8,over)+abs(uVel)*.02;
  vec4 r=strip(p,1.+ca), g=strip(p,1.), b=strip(p,1.-ca);
  float a=max(r.a,max(g.a,b.a));
  vec3 c=vec3(r.r+(a-r.a),g.g+(a-g.a),b.b+(a-b.a));
  float fade=1.-smoothstep(uRes.x*.36,uRes.x*.505,abs(p.x));
  o=vec4(c,a)*fade;
}`;

const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

// Draws a project cover at one shared size, whatever shape its images are.
export async function cover(p, w = 1200, h = 750) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d');
  x.fillStyle = p.tint;
  x.fillRect(0, 0, w, h);
  if (p.portrait) {
    const imgs = await Promise.all(p.shots.slice(0, 3).map((i) => load(shot(p, i))));
    const ph = h * 0.86, pw = ph * 0.5625, gap = 34, x0 = (w - pw * 3 - gap * 2) / 2;
    imgs.forEach((im, i) => {
      if (!im) return;
      x.save();
      x.beginPath();
      x.roundRect(x0 + i * (pw + gap), (h - ph) / 2, pw, ph, 18);
      x.clip();
      x.drawImage(im, x0 + i * (pw + gap), (h - ph) / 2, pw, ph);
      x.restore();
    });
  } else {
    const im = await load(shot(p, p.shots[0]));
    if (im) { const s = Math.max(w / im.width, h / im.height); x.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s); }
  }
  return bitmap(c);
}
// Decoded and flipped off the main thread, ready to hand to the GPU.
export const bitmap = (src, w) => createImageBitmap(src, { imageOrientation: 'flipY', ...(w ? { resizeWidth: w, resizeQuality: 'high' } : {}) });
export const picture = (src, w) => fetch(src).then((r) => r.blob()).then((b) => bitmap(b, w));

export function carousel(root, items, onChange) {
  const canvas = root.querySelector('canvas.strip'), dot = root.querySelector('.dot');
  const q = quad(canvas, FRAG);
  const s = { pos: 0, shown: -1 };
  let goal = 0, vel = 0, last = 0, drag = null, dirty = true, visible = false, auto = 0, dead = false, tw;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(root);
  if (q) {
    items.forEach((p, i) => {
      const blank = Object.assign(document.createElement('canvas'), { width: 2, height: 2 });
      const bx = blank.getContext('2d');
      bx.fillStyle = p.tint;
      bx.fillRect(0, 0, 2, 2);
      q.texture(blank, i);
      q.sampler(`uT[${i}]`, i);
    });
    // One cover at a time, each on its own frame.
    items.reduce((wait, p, i) => wait.then(() => cover(p)).then((c) => new Promise((ok) => requestAnimationFrame(() => { if (!dead) { q.texture(c, i); dirty = true; } ok(); }))), Promise.resolve());
  }
  const rtl = () => document.documentElement.dir === 'rtl';
  const mod = (i) => ((Math.round(i) % items.length) + items.length) % items.length;
  function to(i, quiet) {
    goal = i;
    auto = 0;
    if (!quiet) sfx.slide();
    tw?.kill();
    tw = gsap.to(s, { pos: goal, duration: calm ? 0.01 : 1.05, ease: 'expo.out' });
  }
  const move = (d) => to(Math.round(goal) + d);
  root.querySelector('[data-next]').addEventListener('click', () => move(1));
  root.querySelector('[data-prev]').addEventListener('click', () => move(-1));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') move(rtl() ? -1 : 1);
    if (e.key === 'ArrowLeft') move(rtl() ? 1 : -1);
  });
  const size = () => { const w = canvas.clientWidth; return [Math.min(w * (w < 700 ? 0.78 : 0.44), 680), 0]; };
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, p: s.pos, moved: 0 }; tw?.kill(); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    drag.v = e.movementX;
    s.pos = drag.p - (dx / size()[0]) * (rtl() ? -1 : 1);
  });
  const drop = (e) => {
    if (!drag) return;
    const { moved, v = 0 } = drag;
    drag = null;
    if (moved < 6) {
      const off = e.clientX - (canvas.getBoundingClientRect().left + canvas.clientWidth / 2);
      if (Math.abs(off) < size()[0] / 2) return root.dispatchEvent(new CustomEvent('open', { detail: items[mod(s.pos)] }));
      return move((off > 0 ? 1 : -1) * (rtl() ? -1 : 1));
    }
    to(Math.round(s.pos - v * 0.03 * (rtl() ? -1 : 1)));
  };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', () => { if (drag) { drag = null; to(Math.round(s.pos), true); } });
  let hover = false;
  root.addEventListener('pointerenter', () => (hover = true));
  root.addEventListener('pointerleave', () => (hover = false));

  return {
    get index() { return mod(s.pos); },
    tick(now, dt) {
      const i = mod(s.pos);
      if (i !== s.shown) { s.shown = i; onChange(items[i], i); }
      if (!visible || !q?.ready()) return;
      if (!calm && !hover && !drag) { auto += dt; if (auto > 5) to(Math.round(goal) + 1, true); }
      dot?.style.setProperty('--p', Math.min(1, auto / 5));
      vel += ((s.pos - last) / Math.max(dt, 0.001) - vel) * 0.2;
      last = s.pos;
      const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (!dirty && Math.abs(vel) < 0.0005 && w === canvas.width) return;
      dirty = false;
      q.size(w, h);
      const cw = size()[0] * dpr;
      q.set({ uRes: [w, h], uCard: [cw, cw * 0.625], uGap: cw * 0.1, uPos: rtl() ? -s.pos : s.pos, uDir: rtl() ? -1 : 1, uVel: Math.max(-6, Math.min(6, vel)), uLod: Math.max(0, Math.log2(1200 / cw)), uCount: items.length });
      q.draw();
    },
    destroy() { dead = true; io.disconnect(); tw?.kill(); q?.lose(); },
  };
}
