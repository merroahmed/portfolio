import gsap from 'gsap';
import { L, t } from '../i18n.js';
import { gallery, kinds } from '../data/gallery.js';
import { arrow } from '../ui.js';

export const tiles = (items) => `<div class="filter" role="group" aria-label="${L('Filter', 'تصفية')}"><button type="button" data-k="" aria-pressed="true">${L('All', 'الكل')}</button>${Object.entries(kinds).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="false">${t(v)}</button>`).join('')}</div>
<div class="tiles">${items.map((g) => `<figure class="tile" data-g="${g.id}" data-kind="${g.kind}"><button type="button" aria-label="${t(g.title)}"><div class="mat"><div class="art" style="aspect-ratio:${g.ratio}">${g.video ? `<video src="${g.video}.mp4" poster="${g.video}.jpg" muted loop playsinline preload="none"></video>` : `<img src="${g.set[0]}" alt="${t(g.title)}" loading="lazy">`}</div></div></button>
<figcaption><b>${t(g.title)}</b> · ${t(kinds[g.kind])}${g.set?.length > 1 ? ` · ${g.set.length}` : ''}<span>${t(g.note)}</span></figcaption></figure>`).join('')}</div>`;

export function bindTiles(root, app) {
  const figs = [...root.querySelectorAll('.tile')], vids = [...root.querySelectorAll('.tile video')];
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { threshold: 0.25 });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) vids.forEach((v) => io.observe(v));
  root.querySelectorAll('.filter button').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('.filter button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    figs.forEach((f) => (f.hidden = !!b.dataset.k && f.dataset.kind !== b.dataset.k));
    gsap.fromTo(figs.filter((f) => !f.hidden), { opacity: 0, y: 18, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.55, stagger: 0.04, clearProps: 'filter,transform' });
    app.lenis.resize();
  }));
  figs.forEach((f) => f.querySelector('button').addEventListener('click', () => viewer(gallery.find((g) => g.id === f.dataset.g), f, app)));
  return () => { io.disconnect(); document.querySelector('.viewer')?.remove(); };
}

// Full-screen viewer: turns through a series, keyboard and swipe included.
function viewer(g, from, app) {
  const v = document.createElement('dialog');
  v.className = 'viewer';
  v.innerHTML = `<div class="frame">${g.video ? `<video src="${g.video}.mp4" autoplay muted loop playsinline controls></video>` : '<img alt="">'}</div>
    <div class="bar"><p><b>${t(g.title)}</b> <span>${t(g.note)}</span></p>${g.set?.length > 1 ? `<div class="ctrl"><button type="button" data-p aria-label="${L('Previous', 'السابق')}">${arrow}</button><output></output><button type="button" data-n aria-label="${L('Next', 'التالي')}">${arrow}</button></div>` : ''}<button type="button" class="x">${L('Close', 'إغلاق')}</button></div>`;
  document.body.append(v);
  v.showModal();
  app.lenis.stop();
  const img = v.querySelector('img'), n = g.set?.length || 0, rtl = document.documentElement.dir === 'rtl';
  let i = 0;
  const show = (d = 0) => {
    if (!img) return;
    i = (i + d + n) % n;
    img.src = g.set[i];
    img.alt = `${t(g.title)} ${i + 1}`;
    const o = v.querySelector('output');
    if (o) o.textContent = `${i + 1} / ${n}`;
    if (d) gsap.fromTo(img, { x: d * 60 * (rtl ? -1 : 1), opacity: 0, filter: 'blur(10px)' }, { x: 0, opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: 'expo.out' });
  };
  show();
  const a = from.querySelector('.art').getBoundingClientRect(), media = v.querySelector('.frame').firstElementChild;
  const enter = () => { const b = media.getBoundingClientRect(); if (b.width) gsap.from(media, { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, scale: a.width / b.width, duration: 0.7, ease: 'expo.out' }); };
  if (img) img.decode?.().then(enter, () => {}); else enter();
  const close = () => { app.lenis.start(); gsap.to(v, { opacity: 0, duration: 0.2, onComplete: () => v.remove() }); from.querySelector('button').focus({ preventScroll: true }); };
  v.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  v.querySelector('.x').addEventListener('click', close);
  v.querySelector('.frame').addEventListener('click', (e) => e.target === e.currentTarget && close());
  v.querySelector('[data-n]')?.addEventListener('click', () => show(1));
  v.querySelector('[data-p]')?.addEventListener('click', () => show(-1));
  if (n > 1) {
    v.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(rtl ? -1 : 1); if (e.key === 'ArrowLeft') show(rtl ? 1 : -1); });
    let x0 = null;
    img.draggable = false;
    img.addEventListener('pointerdown', (e) => (x0 = e.clientX));
    v.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) show((e.clientX < x0 ? 1 : -1) * (rtl ? -1 : 1)); x0 = null; });
  }
}
