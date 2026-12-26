import gsap from 'gsap';
import { sfx, sound } from './audio.js';
import { L } from './i18n.js';
import { stamp } from './metal/stamps.js';

const wait = (s) => new Promise((r) => gsap.delayedCall(s, r));
const touch = matchMedia('(hover: none)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// The terminal text stays in English and left to right in both languages, as a shell would.
const SCRIPT = [
  ['$ whoami', ['Mariam Adel', 'Creative Developer & Designer']],
  ['$ what-i-do', ['I design. I build. I experiment.']],
  ['$ interests', ['Web Development · Creative Design', 'UI/UX · Branding · Marketing', 'Interactive Experiences']],
  ['$ status', ['Turning ideas into digital experiences.']],
];

// Plays the terminal, then melts it into Zeebo. Resolves when Zeebo is free.
export function intro(z) {
  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.className = 'intro';
    el.innerHTML = `<div class="term" dir="ltr"><div class="dots"><i></i><i></i><i></i></div>
        <div class="ln dim">mariam@creative-studio ~ zsh</div><div class="ln dim"># best with sound on</div><div class="out"></div></div>
      <div class="runbar"><span>${touch ? L('Tap to run', 'المس للتشغيل') : L('Press <kbd>return ⏎</kbd> to run', 'اضغط <kbd>⏎ return</kbd> للتشغيل')}</span>
        <button class="btn" type="button" data-run><canvas data-stamp="pill"></canvas><span>${L('Run', 'شغّل')} ⏎</span></button></div>
      <div class="soundpick" role="group" aria-label="${L('Sound', 'الصوت')}"><span>${L('Sound', 'الصوت')}</span>
        <button type="button" data-s="1">${L('On', 'تشغيل')}</button><button type="button" data-s="0">${L('Off', 'كتم')}</button></div>
      <button class="skip" type="button">${L('Skip intro', 'تخطّي المقدمة')}</button>`;
    document.body.append(el);
    document.documentElement.classList.add('in-intro');
    stamp(el);

    // A plain dark terminal stands in until the metal is ready.
    term0();
    function term0() { if (!el.isConnected) return; el.classList.toggle('flat', !z.body.ready); if (!z.body.ready) setTimeout(term0, 60); }
    const term = el.querySelector('.term'), out = el.querySelector('.out'), bar = el.querySelector('.runbar'), s = z.body.s;
    let done = false, running = false;
    const fit = () => {
      if (done) return;
      // The stylesheet sizes the terminal and the metal follows it. Safari on iPhone can report
      // the wrong window size while a page opens, so innerWidth is not used here.
      z.unit = term.offsetWidth / 2;
      z.pos.x = term.offsetLeft;
      z.pos.y = term.offsetTop;
    };
    Object.assign(s, { uMorph: 0, uDark: 1, uFace: 0, uView: 1.14, uStretch: 1, uRainbow: 2.6, uFlow: 1.5 });
    z.held = true;
    z.canvas.classList.remove('live');
    fit();
    addEventListener('resize', fit);
    const watch = new ResizeObserver(() => { if (!gsap.isTweening(z)) fit(); });
    watch.observe(term);
    watch.observe(document.documentElement);

    const paint = () => el.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.s === '1') === sound.on)));
    paint();
    el.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { sound.set(b.dataset.s === '1'); paint(); }));

    const line = (cls = '') => { const d = document.createElement('div'); d.className = 'ln ' + cls; out.append(d); return d; };
    async function type(text, speed = 0.05) {
      const d = line('cmd');
      for (const c of text) {
        if (done) return;
        d.textContent += c;
        if (c !== ' ' && c !== '$') sfx.key();
        await wait(speed * (0.55 + Math.random() * 0.9) + (c === ' ' ? 0.05 : 0));
      }
      return d;
    }

    async function run() {
      if (running || done) return;
      running = true;
      sound.unlock();
      sfx.enter();
      gsap.to(bar, { autoAlpha: 0, y: 8, duration: 0.3 });
      gsap.fromTo(s, { uRipple: 0.9 }, { uRipple: 0, duration: 0.9 });
      for (const [i, [cmd, reply]] of SCRIPT.entries()) {
        if (i) { await type(cmd, 0.042); if (done) return; sfx.enter(); }
        gsap.fromTo(s, { uRipple: 0.35 }, { uRipple: 0, duration: 0.6 });
        await wait(0.16);
        for (const r of reply) {
          if (done) return;
          const d = line('res');
          d.textContent = r;
          sfx.line();
          gsap.from(d, { opacity: 0, x: -6, filter: 'blur(5px)', duration: 0.35 });
          await wait(0.17);
        }
        await wait(i === SCRIPT.length - 1 ? 0.9 : 0.34);
      }
      while (!done && !z.body.ready) await wait(0.1);
      if (!done) melt();
    }

    function finish() {
      removeEventListener('resize', fit);
      watch.disconnect();
      removeEventListener('keydown', key);
      document.documentElement.classList.remove('in-intro');
      sessionStorage.setItem('intro', '1');
    }

    // Terminal → mercury. The words are drawn into the metal, the slab loses its corners,
    // overshoots into a drop, and the drop wakes up.
    function melt() {
      done = true;
      sfx.melt();
      const lines = [...term.querySelectorAll('.ln')].filter((l) => l.textContent);
      const bits = [];
      for (const l of lines) {
        const text = l.textContent;
        l.textContent = '';
        for (const w of text.split(/(\s+)/)) {
          const b = document.createElement('b');
          b.textContent = w;
          l.append(b);
          if (w.trim()) bits.push(b);
        }
      }
      const cx = z.pos.x, cy = z.pos.y;
      const boxes = bits.map((b) => b.getBoundingClientRect());
      const tl = gsap.timeline();
      tl.to(term.querySelector('.dots'), { opacity: 0, duration: 0.3 }, 0);
      bits.forEach((b, i) => {
        const dx = cx - (boxes[i].left + boxes[i].width / 2), dy = cy - (boxes[i].top + boxes[i].height / 2);
        const far = Math.hypot(dx, dy) / z.unit;
        tl.to(b, { x: dx, y: dy, rotation: dx * 0.12, scale: 0.12, opacity: 0, filter: 'blur(3px)', duration: 0.62, ease: 'power3.in' }, far * 0.2 + Math.random() * 0.07);
      });
      tl.to(s, { uView: 1.75, duration: 0.5, ease: 'power1.inOut' }, 0.25)
        .to(s, { uDark: 0, duration: 0.9, ease: 'power1.inOut' }, 0.35)
        .to(s, { uRipple: 1, duration: 0.45 }, 0.3)
        .to(s, { uRainbow: 1, uFlow: 1, duration: 0.5 }, 0.25)
        .to(s, { uMorph: 1, duration: 1.15, ease: 'power2.inOut' }, 0.5)
        .to(z, { unit: 84, duration: 1.05, ease: 'back.in(1.1)' }, 0.42)
        .to(s, { uRipple: 0, duration: 0.8, ease: 'power2.out' }, 1.35)
        .add(() => { sfx.plop(); z.sq.v = -9; z.wisp.v = 9; }, 1.42)
        .set(s, { uBlink: 1 }, 1.45)
        .to(s, { uFace: 1, duration: 0.25 }, 1.55)
        .to(s, { uBlink: 0, duration: 0.14 }, 1.95)
        .fromTo(s, { uSurprise: 0 }, { uSurprise: 1, duration: 0.16 }, 1.98)
        .to(s, { uSurprise: 0, duration: 0.3 }, 2.45)
        .to(s, { uWave: 1, duration: 0.18 }, 2.35)
        .to(s, { uWave: 0, duration: 0.25 }, 3.1)
        .to(el.querySelectorAll('.soundpick,.skip'), { autoAlpha: 0, duration: 0.3 }, 0.2)
        .add(() => { finish(); resolve(); }, 2.75)
        .to(el, { opacity: 0, duration: 0.6 }, 2.75)
        .add(() => el.remove(), 3.4);
    }

    function skip() {
      if (done) return;
      done = true;
      gsap.killTweensOf(s);
      Object.assign(s, { uDark: 0, uRipple: 0, uRainbow: 1, uFlow: 1 });
      gsap.to(term, { opacity: 0, duration: 0.2 });
      gsap.to(s, { uMorph: 1, uView: 1.75, uFace: 1, duration: 0.45, ease: 'power2.inOut' });
      gsap.to(z, { unit: 70, duration: 0.45, ease: 'power2.inOut' });
      gsap.to(el, { opacity: 0, duration: 0.45, onComplete: () => el.remove() });
      gsap.delayedCall(0.3, () => { finish(); resolve(); });
    }

    function key(e) {
      if (e.key === 'Escape') skip();
      if (e.key === 'Enter' && !e.target.closest?.('.skip,[data-s]')) { e.preventDefault(); run(); }
    }
    addEventListener('keydown', key);
    bar.addEventListener('click', run);
    if (touch) term.addEventListener('click', run);
    // Never leave a slow phone without its button.
    setTimeout(() => { if (!done && !running) bar.classList.add('on'); }, 2600);
    el.querySelector('.skip').addEventListener('click', skip);
    if (calm) return skip();
    gsap.from(z, { unit: 60, duration: 0.9, ease: 'elastic.out(1,.75)', onComplete: fit });
    gsap.from([term, el.querySelector('.soundpick')], { opacity: 0, duration: 0.5, delay: 0.45 });
    wait(0.9).then(() => type(SCRIPT[0][0], 0.075)).then(() => { if (!done && !running) bar.classList.add('on'); });
  });
}
