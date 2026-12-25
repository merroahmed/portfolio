import gsap from 'gsap';
import { L } from '../i18n.js';
import { perch } from '../companion.js';
import { Body, LOOK } from '../metal/body.js';
import { quad, CHROME } from '../metal/gl.js';
import { say, mouthLevel, sound, sfx } from '../audio.js';
import { mark, words, base, closing } from '../ui.js';

export const title = () => L('Creative experiments — Mariam Adel', 'تجارب إبداعية — مريم عادل');
const LAB = [
  ['zeebo', 'Zeebo on dials', 'زيبو تحت التحكّم', 'Character', 'شخصية', 'The guide himself. Change the chrome, the mood and the shape, or make him talk.', 'المرشد بنفسه. غيّر المعدن والمزاج والشكل، أو خلّيه يتكلم.'],
  ['type', 'Poured type', 'حروف مصبوبة', 'Typography', 'حروف', 'Write a word and it is poured in metal. Move across it to disturb the surface.', 'اكتب كلمة وهتتصب معدن. حرّك عليها عشان السطح يتموّج.'],
  ['mercury', 'Mercury table', 'ترابيزة زئبق', 'Creative coding', 'كود إبداعي', 'Drops that fall together and pull apart. Push them. Tap to add one.', 'نقط بتتلمّ وتتفرّق. زقّهم، أو دوس عشان تزوّد نقطة.'],
  ['weight', 'Heavy words', 'كلام تقيل', 'Interactive type', 'حروف تفاعلية', 'Each letter grows heavier as you come closer.', 'كل ما تقرّب، الكلام بيتقل.'],
  ['spring', 'Spring lab', 'معمل الزنبرك', 'Motion design', 'موشن', 'Two numbers decide whether motion feels nervous or calm. Drag the drop and let go.', 'رقمين بيقرّروا الحركة متوترة ولا هادية. اسحب النقطة وسيبها.'],
  ['lens', 'Liquid lens', 'عدسة سايلة', 'UI experiment', 'تجربة واجهة', 'A drop of glass over a poster. It bends what is underneath and splits the light.', 'نقطة إزاز فوق بوستر. بتتني اللي تحتها وتفرّق الضوء.'],
];
const slider = (k, label, min, max, v, step = 0.01) => `<label class="dial-row"><span>${label}</span><input type="range" data-u="${k}" min="${min}" max="${max}" step="${step}" value="${v}"><output>${v}</output></label>`;
const PANEL = {
  zeebo: () => slider('uStripes', L('Stripes', 'خطوط'), 0.4, 6, 2.2) + slider('uRainbow', L('Rainbow', 'ألوان الطيف'), 0, 4, 1) + slider('uFlow', L('Flow', 'سيولة'), 0, 5, 1) + slider('wide', L('Width', 'العرض'), 0.7, 1.3, 1) + slider('tall', L('Height', 'الطول'), 0.7, 1.3, 1)
    + `<div class="picks" data-mood>${[['calm', 'Calm', 'هادي'], ['joy', 'Happy', 'مبسوط'], ['wow', 'Surprised', 'مندهش'], ['nap', 'Sleepy', 'نعسان']].map(([k, e, a], i) => `<button type="button" data-m="${k}" aria-pressed="${!i}">${L(e, a)}</button>`).join('')}</div><div class="picks"><button type="button" data-say>${L('Say something', 'قول حاجة')}</button><button type="button" data-hop>${L('Hop', 'نُطّ')}</button></div>`,
  type: () => `<label class="dial-text"><span>${L('Your word', 'كلمتك')}</span><input type="text" maxlength="12" value="${L('Mariam', 'مريم')}"></label>` + slider('uDepth', L('Depth', 'العمق'), 0.3, 2.4, 1.2) + slider('uRainbow', L('Rainbow', 'ألوان الطيف'), 0, 4, 1.6) + slider('uFlow', L('Flow', 'سيولة'), 0, 5, 1.4),
  mercury: () => slider('merge', L('Stickiness', 'التصاق'), 0.02, 0.4, 0.16) + slider('grav', L('Gravity', 'جاذبية'), 0, 2, 0.35) + `<div class="picks"><button type="button" data-split>${L('Scatter', 'فرّقهم')}</button></div>`,
  weight: () => slider('reach', L('Reach', 'المدى'), 80, 420, 220, 1),
  spring: () => slider('k', L('Stiffness', 'الشدّ'), 20, 600, 180, 1) + slider('c', L('Damping', 'التخميد'), 1, 50, 9, 0.5),
  lens: () => slider('uSize', L('Size', 'الحجم'), 0.08, 0.32, 0.19) + slider('uBend', L('Bend', 'الانحناء'), 0, 1.4, 0.8) + slider('uSplit', L('Colour split', 'تفريق اللون'), 0, 3, 1),
};
export const html = () => `<section class="page wrap lab">${perch('lab')}${mark('01', L('Creative experiments', 'تجارب إبداعية'), 'bloom')}
  <h1 class="lead">${words(L('Things that run.', 'حاجات شغّالة.'))} ${words(L('Pull the sliders, poke the metal.', 'حرّك المؤشرات، والمس المعدن.'), 'reveal soft')}</h1>
  <div class="bench"><nav class="index" aria-label="${L('Experiments', 'التجارب')}">${LAB.map(([id, e, a, ke, ka], i) => `<a href="#${id}" data-to="${id}"><i>${String(i + 2).padStart(2, '0')}</i><b>${L(e, a)}</b><span>${L(ke, ka)}</span></a>`).join('')}</nav>
  <div class="rigs">${LAB.map(([id, e, a, , , de, da], i) => `<section class="rig" id="${id}"><h2 class="chip"><i>${String(i + 2).padStart(2, '0')}</i>${L(e, a)}</h2><p>${L(de, da)}</p>
    <div class="desk"><div class="stage-box" data-stage="${id}">${id === 'weight' ? heavy() : id === 'spring' ? '<svg class="graph" preserveAspectRatio="none" aria-hidden="true"><path/></svg><canvas class="ball"></canvas>' : '<canvas></canvas>'}</div><div class="panel">${PANEL[id]()}</div></div></section>`).join('')}</div></div></section>${closing(perch('hello'))}`;

// Arabic letters join, so Arabic grows heavier by word and Latin by letter.
function heavy() {
  return L(`<p class="heavy" aria-label="closer is heavier">${[...'closer is heavier'].map((c) => (c === ' ' ? ' ' : `<b aria-hidden="true">${c}</b>`)).join('')}</p>`,
    `<p class="heavy">${'كل ما تقرّب الكلام بيتقل'.split(' ').map((w) => `<b>${w}</b>`).join(' ')}</p>`);
}

export function mount(root, app) {
  const off = [], rigs = {};
  for (const [id] of LAB) {
    const el = root.querySelector('#' + id), stage = el.querySelector('.stage-box');
    const point = { x: 0, y: 0, in: false, moved: 0 }; // -1..1 inside the stage
    const track = (e) => { const r = stage.getBoundingClientRect(); point.x = ((e.clientX - r.left) / r.width) * 2 - 1; point.y = 1 - ((e.clientY - r.top) / r.height) * 2; point.cx = e.clientX; point.cy = e.clientY; point.in = true; point.moved = performance.now(); };
    stage.addEventListener('pointermove', track);
    stage.addEventListener('pointerdown', track);
    stage.addEventListener('pointerleave', () => (point.in = false));
    const val = {};
    el.querySelectorAll('input[type=range]').forEach((i) => {
      const set = () => { val[i.dataset.u] = +i.value; i.nextElementSibling.value = (+i.value).toFixed(+i.step >= 1 ? 0 : 2); i.style.setProperty('--f', ((i.value - i.min) / (i.max - i.min)) * 100 + '%'); };
      i.addEventListener('input', set);
      set();
    });
    rigs[id] = { el, stage, point, val, on: false, run: RUN[id](el, stage, val, point, app) };
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => (rigs[e.target.id].on = e.isIntersecting)), { rootMargin: '80px' });
  const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) root.querySelectorAll('.index a').forEach((a) => a.classList.toggle('on', a.dataset.to === e.target.id)); }), { rootMargin: '-35% 0px -55%' });
  Object.values(rigs).forEach((r) => { io.observe(r.el); spy.observe(r.el); });
  root.querySelectorAll('.index a').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); app.lenis.scrollTo('#' + a.dataset.to, { offset: -90 }); }));
  off.push(() => { io.disconnect(); spy.disconnect(); });
  return {
    tick(n, dt) { for (const r of Object.values(rigs)) if (r.on) r.run.tick(n, dt); },
    destroy() { off.forEach((f) => f()); Object.values(rigs).forEach((r) => r.run.destroy?.()); },
  };
}

const fit = (c, cap = 2) => { const d = Math.min(devicePixelRatio || 1, cap); return [Math.max(2, Math.round(c.clientWidth * d)), Math.max(2, Math.round(c.clientHeight * d))]; };
const HEAD = `in vec2 uv; out vec4 o; uniform vec2 uRes; uniform float uTime;`;

const RUN = {
  zeebo(el, stage, val, point) {
    const c = stage.querySelector('canvas'), b = new Body(c), s = b.s, sq = { v: 0, d: 0 };
    let line = null, y = 0, blink = 2;
    const mood = { uJoy: 0, uSurprise: 0, uSleep: 0 };
    el.querySelectorAll('[data-m]').forEach((x) => x.addEventListener('click', () => {
      el.querySelectorAll('[data-m]').forEach((z) => z.setAttribute('aria-pressed', String(z === x)));
      Object.assign(mood, { uJoy: +(x.dataset.m === 'joy'), uSurprise: +(x.dataset.m === 'wow'), uSleep: +(x.dataset.m === 'nap') });
      sq.v = -7;
    }));
    let n = 0;
    el.querySelector('[data-say]').addEventListener('click', () => { sound.unlock(); n = (n % 3) + 1; line = say(['lab', 'poke2', 'poke3'][n - 1], { onEnd: () => (line = null) }); });
    const hop = () => { sfx.hop(); const o = { y: 0 }; gsap.timeline({ onUpdate: () => (y = o.y) }).to(o, { y: 0.32, duration: 0.28, ease: 'power2.out' }).to(o, { y: 0, duration: 0.26, ease: 'power2.in' }).add(() => (sq.v = -8)); };
    el.querySelector('[data-hop]').addEventListener('click', hop);
    c.addEventListener('pointerdown', () => { sfx.poke(); sq.v = -10; gsap.fromTo(s, { uRipple: 1 }, { uRipple: 0, duration: 1.1 }); });
    s.uView = 1.55;
    return {
      tick(now, dt) {
        const k = Math.min(1, dt * 8), st = Math.min(dt, 0.02);
        Object.assign(s, { uTime: s.uTime + dt, uStripes: val.uStripes, uRainbow: val.uRainbow, uFlow: val.uFlow, uShape: [val.wide, val.tall] });
        s.uJoy = mood.uJoy;
        s.uSurprise += (mood.uSurprise - s.uSurprise) * k;
        s.uSleep += (mood.uSleep - s.uSleep) * k;
        const tx = point.in ? Math.max(-1, Math.min(1, point.x * 1.5)) : Math.sin(now * 0.5) * 0.5, ty = point.in ? Math.max(-1, Math.min(1, point.y * 1.3)) : 0;
        s.uLook = [s.uLook[0] + (tx - s.uLook[0]) * k, s.uLook[1] + (ty - s.uLook[1]) * k];
        sq.v += (-170 * sq.d - 7 * sq.v) * st;
        sq.d = Math.max(-0.3, Math.min(0.3, sq.d + sq.v * st));
        s.uSquash = [1 - sq.d * 0.55, 1 + sq.d];
        s.uWisp += (Math.sin(now * 1.4) * 0.25 - sq.v * 0.06 - s.uWisp) * k;
        if (now > blink) { blink = now + 2 + Math.random() * 3; gsap.timeline().to(s, { uBlink: 1, duration: 0.07 }).to(s, { uBlink: 0, duration: 0.11 }); }
        const lv = line ? (line.node ? mouthLevel() : 0.4 + 0.3 * Math.sin(now * 15)) : 0;
        s.uMouth += (lv - s.uMouth) * Math.min(1, dt * 22);
        c.style.transform = `translateY(${-y * 40}%)`;
        b.render(Math.min(760, Math.ceil(fit(c)[1] / 32) * 32));
      },
      destroy: () => b.q?.lose(),
    };
  },

  type(el, stage, val, point) {
    const c = stage.querySelector('canvas'), input = el.querySelector('input[type=text]');
    const q = quad(c, `${HEAD} uniform sampler2D uT; uniform vec3 uPt; uniform float uDepth; ${CHROME}
      float H(vec2 p){return texture(uT,p).r*.62+textureLod(uT,p,2.2).r*.38;}
      void main(){
        vec2 asp=vec2(uRes.x/uRes.y,1.); vec2 p=uv; float dd=distance(uv*asp,uPt.xy*asp);
        float rip=sin(dd*46.-uTime*9.)*exp(-dd*7.)*uPt.z; p+=normalize(uv-uPt.xy+1e-4)*rip*.010;
        float a=smoothstep(.40,.56,textureLod(uT,p,.6).g); if(a<.004){o=vec4(0.);return;}
        vec2 e=vec2(2.2)/uRes; vec2 g=vec2(H(p+vec2(e.x,0.))-H(p-vec2(e.x,0.)),H(p+vec2(0.,e.y))-H(p-vec2(0.,e.y)));
        vec3 n=normalize(vec3(-g*uDepth*11.,.55)); n.xy+=rip*.5;
        float v=n.y*.62+n.x*.26+wave(uv*vec2(3.6,2.),uTime*uFlow)*.17+(1.-n.z)*.45+uTime*.02;
        vec3 k=chrome(v); k*=mix(.6,1.,smoothstep(.15,.6,n.z)); o=vec4(clamp(k,0.,1.)*a,a);
      }`);
    const src = document.createElement('canvas');
    let tex, stir = 0, seen = '';
    // Red holds a rounded height map, green the crisp letter shape.
    const pour = () => {
      if (!q) return;
      const w = (src.width = 1400), h = (src.height = 700), x = src.getContext('2d', { willReadFrequently: true }), s = input.value.trim() || '·', ar = /[\u0600-\u06ff]/.test(s);
      const face = (z) => `${ar ? 600 : 700} ${z}px ${ar ? '"IBM Plex Sans Arabic"' : '"Inter Variable"'}, sans-serif`;
      const draw = (blur, col) => { x.filter = blur ? `blur(${blur}px)` : 'none'; x.fillStyle = col; x.fillText(s, w / 2, h / 2 + (ar ? -10 : 0)); };
      x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = ar ? 'rtl' : 'ltr';
      let z = 460; x.font = face(z);
      z = Math.min(430, (z * w * 0.86) / Math.max(1, x.measureText(s).width)); x.font = face(z);
      x.globalCompositeOperation = 'lighter';
      for (const b of [26, 14, 7]) draw(b * (z / 380), '#550000');
      draw(2.2, '#00ff00');
      x.globalCompositeOperation = 'source-over'; x.filter = 'none';
      if (tex) q.gl.deleteTexture(tex);
      tex = q.texture(src, 0); q.sampler('uT', 0);
    };
    input.addEventListener('input', pour);
    document.fonts.load('700 40px "Inter Variable"').then(() => document.fonts.load('600 40px "IBM Plex Sans Arabic"', 'مريم')).then(pour, pour);
    return {
      tick(now, dt) {
        if (!q || !tex) return;
        stir += ((performance.now() - point.moved < 260 && point.in ? 1 : 0) - stir) * Math.min(1, dt * 4);
        q.size(...fit(c));
        q.set({ uRes: [c.width, c.height], uTime: now % 1000, uPt: [point.x * 0.5 + 0.5, point.y * 0.5 + 0.5, stir], uDepth: val.uDepth, uRainbow: val.uRainbow, uFlow: val.uFlow, uStripes: 2, uBright: 1 });
        q.draw();
      },
      destroy: () => q?.lose(),
    };
  },

  mercury(el, stage, val, point) {
    const c = stage.querySelector('canvas'), M = 14, buf = new Float32Array(M * 4);
    const q = quad(c, `${HEAD} uniform vec4 uB[${M}]; uniform float uK; ${CHROME}
      vec2 field(vec2 p){float s=0.;for(int i=0;i<${M};i++){if(uB[i].z<=0.)continue;s+=exp(-(length(p-uB[i].xy)-uB[i].z)/(uK*.32));}return vec2(-log(max(s,1e-9))*uK*.32,0.);}
      void main(){
        vec2 p=(uv*2.-1.)*vec2(uRes.x/uRes.y,1.); float d=field(p).x, px=2./uRes.y, a=1.-smoothstep(-px,px,d);
        float sh=.13*(1.-smoothstep(0.,.13,field(p+vec2(0.,.045)).x)); if(a<.004){o=vec4(0.,0.,0.,sh);return;}
        vec2 e=vec2(.004,0.); vec2 g=vec2(field(p+e.xy).x-field(p-e.xy).x,field(p+e.yx).x-field(p-e.yx).x)/.008;
        float k=clamp(1.+d/.17,0.,1.); vec3 n=normalize(vec3(g*k*1.35,1.02-k*.9));
        float v=n.y*.62+n.x*.24+wave(p*1.2,uTime*uFlow)*.17+k*.36+.04; vec3 m=chrome(v); m*=mix(1.,.58,smoothstep(.72,1.,k));
        m+=pow(max(dot(n,normalize(vec3(-.4,.6,.7))),0.),50.)*.5;
        o=vec4(clamp(m,0.,1.)*a,max(a,sh));
      }`);
    const balls = Array.from({ length: 8 }, (_, i) => ({ x: Math.cos(i * 0.8) * 0.8, y: Math.sin(i * 1.7) * 0.5, vx: 0, vy: 0, r: 0.10 + (i % 3) * 0.055 }));
    const prev = { x: 0, y: 0 };
    const scatter = () => { sfx.plop(); balls.forEach((b) => { const a = Math.random() * 6.28; b.vx += Math.cos(a) * 3.2; b.vy += Math.sin(a) * 3.2; }); };
    el.querySelector('[data-split]').addEventListener('click', scatter);
    c.addEventListener('pointerdown', () => { sfx.plop(); const asp = c.clientWidth / c.clientHeight; if (balls.length >= M) balls.shift(); balls.push({ x: point.x * asp, y: point.y, vx: 0, vy: 0, r: 0.08 + Math.random() * 0.12 }); });
    return {
      tick(now, dt) {
        if (!q) return;
        const asp = c.clientWidth / c.clientHeight, px = point.x * asp, py = point.y, h = Math.min(dt, 0.02);
        const mx = (px - prev.x) / Math.max(h, 0.004), my = (py - prev.y) / Math.max(h, 0.004);
        prev.x = px; prev.y = py;
        for (const b of balls) {
          b.vx += -b.x * val.grav * 2.2 * h + Math.sin(now * 0.7 + b.r * 40) * 0.25 * h;
          b.vy += -b.y * val.grav * 3 * h + Math.cos(now * 0.6 + b.r * 30) * 0.25 * h;
          if (point.in) {
            const dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy) || 1, near = b.r + 0.2;
            if (d < near) { const f = (1 - d / near) * 26; b.vx += (dx / d) * f * h + Math.max(-6, Math.min(6, mx)) * 0.05; b.vy += (dy / d) * f * h + Math.max(-6, Math.min(6, my)) * 0.05; }
          }
          for (const o of balls) if (o !== b) { const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1, min = (b.r + o.r) * 0.72; if (d < min) { b.vx += (dx / d) * (min - d) * 30 * h; b.vy += (dy / d) * (min - d) * 30 * h; } }
          b.vx *= 1 - 1.5 * h; b.vy *= 1 - 1.5 * h;
          b.x += b.vx * h; b.y += b.vy * h;
          const X = asp - b.r - 0.04, Y = 0.96 - b.r;
          if (Math.abs(b.x) > X) { b.x = Math.sign(b.x) * X; b.vx *= -0.6; }
          if (Math.abs(b.y) > Y) { b.y = Math.sign(b.y) * Y; b.vy *= -0.6; }
        }
        buf.fill(0);
        balls.forEach((b, i) => buf.set([b.x, b.y, b.r, 0], i * 4));
        q.size(...fit(c, 1.5));
        q.set({ uRes: [c.width, c.height], uTime: now % 1000, uB: buf, uK: val.merge, uStripes: 2, uRainbow: 1.4, uFlow: 1, uBright: 1 });
        q.draw();
      },
      destroy: () => q?.lose(),
    };
  },

  weight(el, stage, val, point) {
    const bs = [...stage.querySelectorAll('b')], w = bs.map(() => 0);
    return {
      tick(now, dt) {
        const box = stage.getBoundingClientRect(), at = bs.map((b) => b.getBoundingClientRect());
        const x = point.in ? point.cx : box.left + box.width * (0.5 + 0.42 * Math.sin(now * 0.6)), y = point.in ? point.cy : box.top + box.height * 0.5;
        bs.forEach((b, i) => {
          const d = Math.hypot(at[i].left + at[i].width / 2 - x, (at[i].top + at[i].height / 2 - y) * 0.8), k = Math.max(0, 1 - d / val.reach);
          w[i] += (k * k * (3 - 2 * k) - w[i]) * Math.min(1, dt * 10);
          b.style.fontVariationSettings = `"wght" ${Math.round(150 + w[i] * 750)}`;
          b.style.transform = `translateY(${(-w[i] * 5).toFixed(2)}px) scale(${(1 + w[i] * 0.1).toFixed(3)})`;
          b.style.opacity = (0.35 + w[i] * 0.65).toFixed(2);
        });
      },
    };
  },

  spring(el, stage, val, point) {
    const c = stage.querySelector('canvas'), path = stage.querySelector('path'), svg = stage.querySelector('svg'), b = new Body(c), s = b.s;
    const p = { x: 0, y: 0, vx: 0, vy: 0 }, hist = [];
    let drag = false;
    Object.assign(s, { uView: 1.75 });
    c.addEventListener('pointerdown', (e) => { drag = true; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointerup', () => { drag = false; sfx.poke(); });
    c.addEventListener('pointercancel', () => (drag = false));
    p.x = -140;
    return {
      tick(now, dt) {
        const W = stage.clientWidth, H = stage.clientHeight;
        if (drag) { const nx = (point.x * W) / 2, ny = (-point.y * H) / 2; p.vx = (nx - p.x) / Math.max(dt, 0.008); p.vy = (ny - p.y) / Math.max(dt, 0.008); p.x = nx; p.y = ny; }
        else for (let i = 0; i < 6; i++) { const h = dt / 6; p.vx += (-val.k * p.x - val.c * p.vx) * h; p.vy += (-val.k * p.y - val.c * p.vy) * h; p.x += p.vx * h; p.y += p.vy * h; }
        const sp = Math.hypot(p.vx, p.vy);
        s.uTime += dt;
        s.uStretch += (1 + Math.min(0.4, sp / 3000) - s.uStretch) * Math.min(1, dt * 16);
        if (sp > 40) s.uAngle = Math.atan2(-p.vy, p.vx);
        s.uWisp += (Math.max(-1.2, Math.min(1.2, -p.vx / 700)) - s.uWisp) * Math.min(1, dt * 9);
        s.uSurprise += ((drag ? 1 : 0) - s.uSurprise) * Math.min(1, dt * 10);
        s.uLook = [Math.max(-1, Math.min(1, -p.x / 160)), Math.max(-1, Math.min(1, p.y / 160))];
        c.style.transform = `translate(${p.x}px,${p.y}px)`;
        b.render(Math.min(420, fit(c)[0]));
        hist.push(Math.max(-H * 0.45, Math.min(H * 0.45, p.x * 0.45)));
        if (hist.length > 170) hist.shift();
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        path.setAttribute('d', hist.map((v, i) => `${i ? 'L' : 'M'}${((i / 169) * W).toFixed(1)} ${(H / 2 + v).toFixed(1)}`).join(''));
      },
      destroy: () => b.q?.lose(),
    };
  },

  lens(el, stage, val, point) {
    const c = stage.querySelector('canvas'), at = { x: 0, y: 0 };
    const q = quad(c, `${HEAD} uniform sampler2D uT; uniform vec2 uAt; uniform float uSize,uBend,uSplit,uImg;
      vec3 pic(vec2 p,float k){ float a=uRes.x/uRes.y; vec2 s=a>uImg?vec2(1.,uImg/a):vec2(a/uImg,1.); vec2 u=(p-.5)*s+vec2(.5,.60-(1.-s.y)*.0); u.y=mix(u.y,u.y,1.); return textureLod(uT,clamp(u,0.,1.),k).rgb; }
      void main(){
        vec2 asp=vec2(uRes.x/uRes.y,1.); vec2 d=(uv-uAt)*asp; float t=uTime;
        float an=atan(d.y,d.x), r=length(d), R=uSize*(1.+.035*sin(an*3.+t*1.7)+.025*sin(an*5.-t*2.1));
        float k=r/R; vec3 c;
        if(k<1.){ float z=sqrt(1.-k*k); float m=mix(1.,z*.55+.1,uBend*.7)+pow(k,7.)*uBend*1.4; vec2 dir=(uv-uAt); float s=.05*uSplit*pow(k,2.);
          c=vec3(pic(uAt+dir*(m-s),.5).r,pic(uAt+dir*m,.5).g,pic(uAt+dir*(m+s),.5).b);
          c+=smoothstep(.80,1.,k)*.22; c+=pow(max(0.,1.-length(d/R-vec2(-.42,.48))*2.4),2.)*.8; c*=1.-smoothstep(.965,1.,k)*.35;
        } else { c=pic(uv,.5); c*=1.-.30*exp(-(r-R)*22.)*step(0.,.1+uAt.y-uv.y+.3); }
        o=vec4(clamp(c,0.,1.),1.);
      }`);
    let ready = false, ratio = 0.8;
    const im = new Image();
    im.onload = () => { if (!q) return; ratio = im.width / im.height; q.texture(im, 0); q.sampler('uT', 0); ready = true; };
    im.src = base + 'art/trends-1.webp';
    return {
      tick(now, dt) {
        if (!ready) return;
        const x = point.in ? point.x : Math.sin(now * 0.5) * 0.45, y = point.in ? point.y : Math.cos(now * 0.7) * 0.35, k = Math.min(1, dt * 7);
        at.x += (x - at.x) * k; at.y += (y - at.y) * k;
        q.size(...fit(c));
        q.set({ uRes: [c.width, c.height], uTime: now % 1000, uAt: [at.x * 0.5 + 0.5, at.y * 0.5 + 0.5], uImg: ratio, uSize: val.uSize, uBend: val.uBend, uSplit: val.uSplit });
        q.draw();
      },
      destroy: () => q?.lose(),
    };
  },
};
