import gsap from 'gsap';
import { Body } from './metal/body.js';
import { say, stop, togglePause, speaking, mouthLevel, sfx, sound } from './audio.js';
import { L, t } from './i18n.js';
import lines from './data/lines.json';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L12.6 8z"/></svg>';
const PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.6 3.4h2.3v9.2H4.6zM9.1 3.4h2.3v9.2H9.1z"/></svg>';
const AGAIN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.2a4.8 4.8 0 1 1-4.5 3.1M3 2.6v3.9h3.9" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

// Markup for a perch: a slot reserved for Zeebo, and the words said there.
export function perch(id, cls = '') {
  const words = t(lines[id]).split(/\s+/).map((w) => `<span>${w}</span>`).join(' ');
  return `<div class="perch ${cls}" data-perch="${id}"><div class="slot"></div>
    <div class="speech"><p>${words}</p><button class="say" type="button" aria-label="${L('Play this line', 'شغّل الجملة')}">${PLAY}</button></div></div>`;
}

export class Companion {
  constructor() {
    this.canvas = Object.assign(document.createElement('canvas'), { className: 'zeebo' });
    this.canvas.setAttribute('aria-hidden', 'true');
    this.hit = Object.assign(document.createElement('button'), { className: 'zeebo-hit', type: 'button' });
    document.body.append(this.canvas, this.hit);
    this.body = new Body(this.canvas);
    this.pos = { x: document.documentElement.clientWidth / 2, y: document.documentElement.clientHeight / 2 };
    this.off = { x: 0, y: 0 }; // distance still to travel to the slot
    this.vel = { x: 0, y: 0 };
    this.unit = 46; // pixels per body radius
    this.hop = { y: 0 };
    this.sq = { v: 0, d: 0 }; // squash spring
    this.wisp = { v: 0, d: 0 };
    this.look = { x: 0, y: 0 };
    this.trail = [0, 1, 2].map(() => ({ x: this.pos.x, y: this.pos.y, r: 0 }));
    this.pointer = { x: document.documentElement.clientWidth / 2, y: document.documentElement.clientHeight / 2, t: -99 };
    this.perches = [];
    this.active = null;
    this.held = true; // the intro drives the body until release()
    this.hidden = false;
    this.said = new Set();
    this.nextBlink = 2;
    this.nextIdle = 6;
    this.res = 0;
    this.pokes = 0;
    addEventListener('pointermove', (e) => { this.pointer.x = e.clientX; this.pointer.y = e.clientY; this.pointer.t = this.now; }, { passive: true });
    this.hit.addEventListener('click', () => this.poke());
    this.hit.addEventListener('pointerenter', () => this.greet());
    addEventListener('sound', () => { if (sound.on && this.active && !this.held) this.speak(this.active, true); });
  }

  relabel() { this.hit.setAttribute('aria-label', L('Poke Zeebo', 'المس زيبو')); }

  scan(root) {
    stop();
    this.active = null;
    this.perches = [...root.querySelectorAll('.perch')].map((el) => {
      const p = { el, id: el.dataset.perch, slot: el.querySelector('.slot'), words: [...el.querySelectorAll('.speech p span')], btn: el.querySelector('.say') };
      p.btn?.addEventListener('click', () => {
        sound.unlock();
        if (this.active === p && this.line && speaking()) { togglePause(); p.btn.innerHTML = PLAY; }
        else if (this.active === p && this.line) { togglePause(); p.btn.innerHTML = PAUSE; }
        else { this.go(p); this.speak(p, true); }
      });
      return p;
    });
  }

  // Which perch is the reader at? The one closest to the upper middle of the screen.
  choose() {
    let best = null, score = 1e9;
    for (const p of this.perches) {
      const r = p.slot.getBoundingClientRect();
      if (r.bottom < 70 || r.top > document.documentElement.clientHeight * 0.86 || !r.width) continue;
      const s = Math.abs(r.top - document.documentElement.clientHeight * 0.36);
      if (s < score) { score = s; best = p; }
    }
    return best;
  }

  target(p) {
    if (p) {
      const r = p.slot.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height * 0.54, unit: r.width / 2.12 };
    }
    // Nowhere to stand: wait beside the navigation.
    const d = document.querySelector('.nav')?.getBoundingClientRect();
    if (!d) return { x: document.documentElement.clientWidth / 2, y: 40, unit: 15 };
    const end = document.documentElement.dir === 'rtl' ? d.left - 27 : d.right + 27;
    return { x: end, y: d.top + d.height / 2 + 2, unit: 17 };
  }

  go(p) {
    if (p === this.active) return;
    const from = { ...this.pos }, to = this.target(p);
    this.active = p;
    document.documentElement.classList.toggle('docked', !p);
    this.off.x = from.x - to.x;
    this.off.y = from.y - to.y;
    const dist = Math.hypot(this.off.x, this.off.y);
    if (dist > 60 && !calm) {
      // Push off sideways a little, so the trip is an arc and not a straight line.
      const k = clamp(dist * 1.1, 80, 620);
      this.vel.x += (this.off.y / dist) * k * 0.55;
      this.vel.y += (-Math.abs(this.off.x) / dist) * k * 0.9;
      this.sq.v -= 3;
      if (dist > 160) sfx.hop();
    }
    if (calm) this.off.x = this.off.y = 0;
    stop();
    if (p && !this.said.has(p.id)) gsap.delayedCall(calm ? 0 : 0.55, () => this.active === p && !this.held && this.speak(p));
  }

  speak(p, again) {
    this.said.add(p.id);
    p.words.forEach((w) => (w.className = ''));
    p.el.classList.add('on');
    if (p.btn) p.btn.innerHTML = PAUSE;
    if (again) this.body.s.uJoy = 0;
    this.line = say(p.id, {
      onWord: (i) => { p.words[i]?.classList.add('lit'); this.nudge(0.5); },
      onEnd: (done) => {
        this.line = null;
        p.words.forEach((w) => w.classList.add('lit'));
        if (p.btn) p.btn.innerHTML = AGAIN;
        if (done) this.joy(1.1);
      },
    });
  }

  nudge(v) { if (!calm) this.sq.v += v * (Math.random() > 0.5 ? 1 : -1) * 1.6; }
  joy(s = 1.4) { gsap.killTweensOf(this.body.s, 'uJoy'); this.body.s.uJoy = 1; gsap.to(this.body.s, { uJoy: 0, duration: 0.01, delay: s }); }
  jump(h = 26) {
    if (calm) return;
    gsap.timeline().to(this.sq, { d: -0.2, duration: 0.12, ease: 'power2.out' })
      .to(this.hop, { y: -h, duration: 0.26, ease: 'power2.out' })
      .to(this.hop, { y: 0, duration: 0.24, ease: 'power2.in' })
      .add(() => (this.sq.v -= 6));
  }
  greet() {
    if (this.held) return;
    gsap.fromTo(this.body.s, { uWave: 1 }, { uWave: 0, duration: 0.5, delay: 0.9, overwrite: 'auto' });
    this.sq.v += 3;
  }
  poke() {
    const s = this.body.s;
    sound.unlock();
    sfx.poke();
    this.sq.v -= 11;
    gsap.fromTo(s, { uRipple: 1 }, { uRipple: 0, duration: 1.1, ease: 'power2.out', overwrite: 'auto' });
    gsap.fromTo(s, { uSurprise: 1 }, { uSurprise: 0, duration: 0.3, delay: 0.55 });
    if (!this.line) {
      this.pokes = (this.pokes % 3) + 1;
      this.line = say('poke' + this.pokes, { onEnd: () => { this.line = null; this.joy(0.9); } });
    }
  }

  // Called by the router: Zeebo stays on screen while the page changes underneath.
  release() { this.held = false; this.canvas.classList.add('live'); this.hit.hidden = false; }

  frame(now, dt) {
    this.now = now;
    const s = this.body.s;
    s.uTime += dt;
    if (this.hidden) { this.canvas.style.visibility = 'hidden'; this.hit.hidden = true; return; }
    this.canvas.style.visibility = '';

    let vx = 0, vy = 0;
    if (!this.held && this.body.ready) {
      const p = this.choose();
      if (p !== this.active) this.go(p);
      const to = this.target(this.active);
      // Spring home. The slot itself moves with the page, so at rest Zeebo is part of it.
      const k = 46, c = 9.2, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
      for (let i = 0; i < n; i++) {
        this.vel.x += (-k * this.off.x - c * this.vel.x) * h;
        this.vel.y += (-k * this.off.y - c * this.vel.y) * h;
        this.off.x += this.vel.x * h;
        this.off.y += this.vel.y * h;
      }
      this.unit += (to.unit - this.unit) * (1 - Math.exp(-dt * 5.5));
      this.pos.x = to.x + this.off.x;
      this.pos.y = to.y + this.off.y;
      vx = this.vel.x; vy = this.vel.y;
    }

    // Stretch along the direction of travel.
    const speed = Math.hypot(vx, vy);
    s.uStretch += (1 + Math.min(0.34, speed / 3400) - s.uStretch) * Math.min(1, dt * 14);
    if (speed > 60) s.uAngle = Math.atan2(-vy, vx);

    // Squash and wisp are loose springs, so everything jiggles a little after it stops.
    const step = Math.min(dt, 0.02);
    this.sq.v += (-190 * this.sq.d - 9 * this.sq.v) * step;
    this.sq.d = clamp(this.sq.d + this.sq.v * step, -0.3, 0.3);
    const lean = clamp(-vx / 900, -1, 1) + Math.sin(now * 1.3) * 0.08;
    this.wisp.v += (70 * (lean - this.wisp.d) - 5 * this.wisp.v) * step;
    this.wisp.d += this.wisp.v * step;
    s.uWisp = clamp(this.wisp.d, -1.3, 1.3);
    const breathe = calm ? 0 : Math.sin(now * 2.1) * 0.012;
    s.uSquash = [1 - this.sq.d * 0.55 + breathe, 1 + this.sq.d - breathe];

    // Eyes: follow the pointer, or the words while speaking, or wander.
    const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
    let lx, ly;
    if (this.line) { lx = 0.55 * rtl * (this.active?.el.classList.contains('flip') ? -1 : 1) + Math.sin(now * 1.7) * 0.25; ly = Math.sin(now * 1.1) * 0.2; }
    else if (now - this.pointer.t < 3) { lx = (this.pointer.x - this.pos.x) / 320; ly = -(this.pointer.y - this.pos.y) / 320; }
    else { lx = Math.sin(now * 0.43) * 0.7; ly = Math.sin(now * 0.31 + 2) * 0.35; }
    this.look.x += (clamp(lx, -1, 1) - this.look.x) * Math.min(1, dt * 7);
    this.look.y += (clamp(ly, -1, 1) - this.look.y) * Math.min(1, dt * 7);
    s.uLook = [this.look.x, this.look.y];

    if (now > this.nextBlink) {
      this.nextBlink = now + 1.8 + Math.random() * 3.4;
      gsap.timeline().to(s, { uBlink: 1, duration: 0.07 }).to(s, { uBlink: 0, duration: 0.11 });
    }
    const level = this.line && !this.line.paused ? (this.line.node ? mouthLevel() : 0.35 + 0.35 * Math.sin(now * 15) * Math.sin(now * 4.7)) : 0;
    s.uMouth += (level - s.uMouth) * Math.min(1, dt * 22);

    // Left alone, Zeebo hops or waves now and then, and dozes off after a while.
    if (this.held || !this.pointer.t) this.pointer.t = now - 3.1; // awake, but not watching a pointer
    const quiet = now - this.pointer.t;
    s.uSleep += ((quiet > 40 && !this.line ? 1 : 0) - s.uSleep) * Math.min(1, dt * 2);
    if (!this.held && !this.line && now > this.nextIdle && quiet < 40) {
      this.nextIdle = now + 7 + Math.random() * 7;
      if (Math.random() > 0.5) this.jump(18); else this.greet();
    }

    this.place(now, dt, speed);
  }

  place(now, dt, speed = 0) {
    const s = this.body.s, u = this.unit, x = this.pos.x, y = this.pos.y + this.hop.y * (u / 46);
    // Droplets that lag behind on fast trips, then get swallowed again.
    this.trail.forEach((d, i) => {
      const f = 1 - Math.exp(-dt * (13 - i * 3.4));
      d.x += (x - d.x) * f;
      d.y += (y - d.y) * f;
      const want = speed > 500 ? 0.26 - i * 0.07 : 0;
      d.r += (want - d.r) * Math.min(1, dt * 6);
      const lim = s.uView * 0.9;
      this.body.drops[i * 4] = clamp((d.x - x) / u, -lim, lim);
      this.body.drops[i * 4 + 1] = clamp(-(d.y - y) / u, -lim, lim);
      this.body.drops[i * 4 + 2] = 0;
      this.body.drops[i * 4 + 3] = d.r;
    });
    const box = u * s.uView * 2;
    const off = y < -box || y > document.documentElement.clientHeight + box;
    if (!off) {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      // Few sizes, and slow to shrink, so a trip across the page does not reallocate the canvas.
      const need = Math.min(box * dpr, this.cap || 672), want = Math.min([144, 288, 480, 672].find((r) => r >= need) || 672, this.cap || 672);
      if (!this.res || want > this.res || this.res > (this.cap || 672)) { this.res = want; this.shrink = 0; }
      else if (want < this.res && (this.shrink = (this.shrink || 0) + dt) > 1.5) { this.res = want; this.shrink = 0; }
      this.body.render(this.res);
    }
    this.canvas.style.transform = `translate3d(${(x - box / 2).toFixed(2)}px,${(y - box / 2).toFixed(2)}px,0) scale(${(box / 100).toFixed(4)})`;
    const small = u * 1.9;
    this.hit.hidden = this.held || off;
    this.hit.style.transform = `translate3d(${x - small / 2}px,${y - small / 2}px,0)`;
    this.hit.style.width = this.hit.style.height = small + 'px';
  }
}
