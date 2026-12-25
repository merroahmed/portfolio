import '@fontsource-variable/inter';
import '@fontsource-variable/geist-mono';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import './style.css';
import gsap from 'gsap';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { L, lang, setLang } from './i18n.js';
import { sound, sfx, stop } from './audio.js';
import { Companion } from './companion.js';
import { stamp, drawStamps } from './metal/stamps.js';
import { intro } from './intro.js';
import { base, link, CONTACT } from './ui.js';
import { bySlug } from './data/projects.js';
import * as home from './pages/home.js';
import { list, study } from './pages/work.js';
import { about, toolbox, contact } from './pages/simple.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const main = document.getElementById('main'), nav = document.querySelector('.nav'), foot = document.querySelector('.foot');
history.scrollRestoration = 'manual';

const app = { lenis: new Lenis({ lerp: 0.11, wheelMultiplier: 1 }), zeebo: new Companion(), go };
if (calm) app.lenis.options.lerp = 1;
const zeebo = app.zeebo;

const path = () => decodeURI(location.pathname).slice(base.length - 1).replace(/^\/|\/$/g, '').replace(/index\.html$/, '');
async function resolve(p) {
  if (p === 'work') return [list];
  if (p.startsWith('work/') && bySlug(p.slice(5))) return [study, p.slice(5)];
  if (p === 'about') return [about];
  if (p === 'toolbox') return [toolbox];
  if (p === 'contact') return [contact];
  if (p === 'experiments') return [await import('./pages/experiments.js')];
  return [home];
}

let view = null, turn = 0;
async function render({ keepScroll = false } = {}) {
  const me = ++turn, [page, arg] = await resolve(path());
  if (me !== turn) return;
  const y = keepScroll ? scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) : 0;
  view?.destroy?.();
  view = null;
  document.title = page.title(arg);
  main.innerHTML = page.html(arg);
  main.className = 'v-' + (path().split('/')[0] || 'home');
  chrome();
  stamp();
  view = page.mount?.(main, app) || null;
  zeebo.relabel();
  zeebo.scan(main);
  reveal();
  app.lenis.resize();
  app.lenis.scrollTo(keepScroll ? y * (document.documentElement.scrollHeight - innerHeight) : 0, { immediate: true, force: true });
}
async function go(to) {
  const url = to.startsWith('http') ? to : link(to);
  close();
  if (new URL(url, location.href).pathname === location.pathname) { app.lenis.scrollTo(0); return; }
  stop();
  sfx.hop();
  await gsap.to(main, { opacity: 0, filter: 'blur(8px)', duration: calm ? 0 : 0.26, ease: 'power2.in' });
  history.pushState(null, '', url);
  await render();
  main.focus({ preventScroll: true });
  gsap.fromTo(main, { opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)', duration: calm ? 0 : 0.45, clearProps: 'filter,opacity' });
}
for (const e of ['scroll', 'keydown', 'pointerdown']) addEventListener(e, () => (zeebo.pointer.t = Math.max(zeebo.pointer.t, zeebo.now - 3.1)), { passive: true });
addEventListener('popstate', () => { stop(); render(); });
addEventListener('click', (e) => {
  const a = e.target.closest('a[data-link]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault();
  go(a.href);
});

// Headlines come into focus word by word.
let seer;
function reveal() {
  seer?.disconnect();
  seer = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting || document.documentElement.classList.contains('in-intro')) return;
    seer.unobserve(e.target);
    e.target.classList.add('seen');
  }), { threshold: 0.2 });
  main.querySelectorAll('.reveal').forEach((r) => {
    [...r.children].forEach((b, i) => b.style.setProperty('--i', i));
    seer.observe(r);
  });
}

// Navigation -----------------------------------------------------------------
const icons = {
  home: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.500 9 10 3.700 16.500 9v7.300h-4.200v-4.400H7.700v4.400H3.500z" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/></svg>',
  sound: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.800v4.400h2.800L9.500 15.500v-11L5.800 7.800z" fill="currentColor"/><g fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round"><path class="w" d="M12.300 7.600a3.400 3.400 0 0 1 0 4.800M14.600 5.500a6.400 6.400 0 0 1 0 9"/><path class="m" d="m12.800 8 4 4m0-4-4 4"/></g></svg>',
};
function chrome() {
  const items = [['', L('Home', 'الرئيسية')], ['work', L('Work', 'الأعمال')], ['experiments', L('Creative experiments', 'تجارب إبداعية')], ['about', L('About', 'عن مريم')], ['toolbox', L('Toolbox', 'صندوق الأدوات')], ['contact', L('Contact', 'تواصل')]];
  const here = path().split('/')[0];
  nav.innerHTML = `<a class="pill" href="${link('')}" data-link aria-label="${L('Home', 'الرئيسية')}">${icons.home}</a>
    <button class="pill snd" type="button" aria-label="${L('Sound', 'الصوت')}" aria-pressed="${sound.on}">${icons.sound}</button>
    <button class="pill lng" type="button" lang="${lang() === 'ar' ? 'en' : 'ar'}" aria-label="${lang() === 'ar' ? 'Switch to English' : 'التبديل للعربية'}">${lang() === 'ar' ? 'EN' : 'ع'}</button>
    <button class="pill mnu" type="button" aria-expanded="false" aria-controls="menu" aria-label="${L('Menu', 'القائمة')}"><i></i><i></i></button>
    <span class="pill dock" aria-hidden="true"></span>
    <nav id="menu" aria-label="${L('Main', 'رئيسية')}" inert>${items.map(([u, n]) => `<a href="${link(u)}" data-link ${here === u ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
  nav.querySelector('.snd').addEventListener('click', () => { sound.set(!sound.on); nav.querySelector('.snd').setAttribute('aria-pressed', String(sound.on)); });
  nav.querySelector('.lng').addEventListener('click', () => { setLang(lang() === 'ar' ? 'en' : 'ar'); zeebo.said.clear(); render({ keepScroll: true }); });
  nav.querySelector('.mnu').addEventListener('click', () => toggle(!nav.classList.contains('open')));
  foot.innerHTML = `<p>© ${new Date().getFullYear()} ${L('Mariam Adel', 'مريم عادل')} · <a href="${CONTACT.instagram}" target="_blank" rel="noopener">Instagram</a> · <a href="${CONTACT.github}" target="_blank" rel="noopener">GitHub</a> · <a href="${CONTACT.cv}" target="_blank" rel="noopener">${L('CV', 'السيرة الذاتية')}</a></p>
    <button type="button" class="replay" dir="ltr">$ replay intro</button>`;
  foot.querySelector('.replay').addEventListener('click', async () => { if (path()) { history.pushState(null, '', link('')); await render(); } app.lenis.scrollTo(0, { immediate: true }); start(); });
}
function toggle(on) {
  nav.classList.toggle('open', on);
  nav.querySelector('.mnu').setAttribute('aria-expanded', String(on));
  nav.querySelector('#menu').inert = !on;
}
const close = () => toggle(false);
addEventListener('keydown', (e) => e.key === 'Escape' && nav.classList.contains('open') && (close(), nav.querySelector('.mnu').focus()));
addEventListener('pointerdown', (e) => !nav.contains(e.target) && close());

// Start ------------------------------------------------------------------------
async function start() {
  app.lenis.stop();
  stop();
  main.inert = foot.inert = true;
  main.querySelectorAll('.reveal').forEach((r) => r.classList.remove('seen'));
  await intro(zeebo);
  main.inert = foot.inert = false;
  zeebo.active = undefined; // travel to the first perch from wherever the melt ended
  zeebo.said.clear();
  zeebo.release();
  app.lenis.start();
  reveal();
}

let last = performance.now(), slow = 0;
gsap.ticker.lagSmoothing(0);
gsap.ticker.add(() => {
  const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000), s = now / 1000;
  // Sustained slow frames: draw the metal at a lower resolution instead of dropping frames.
  slow = slow * 0.96 + (now - last > 30 ? 0.04 : 0);
  if (slow > 0.6 && !document.hidden) { zeebo.cap = Math.max(288, (zeebo.cap || 672) - 96); slow = 0; }
  last = now;
  app.lenis.raf(now);
  view?.tick?.(s, dt);
  zeebo.frame(s, dt);
  drawStamps(s, calm);
});

const first = path() === '' && !sessionStorage.getItem('intro');
if (first) document.documentElement.classList.add('in-intro');
await render();
if (first) start(); else { zeebo.active = undefined; zeebo.release(); }
