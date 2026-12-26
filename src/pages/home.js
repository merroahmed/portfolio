import gsap from 'gsap';
import { L, t } from '../i18n.js';
import { projects, shot } from '../data/projects.js';
import { gallery } from '../data/gallery.js';
import { perch } from '../companion.js';
import { carousel } from '../carousel.js';
import { mark, btn, words, link, facts, arrow, base, closing, badge } from '../ui.js';
import { tiles, bindTiles } from './gallery.js';
import { sfx } from '../audio.js';

const FEATURED = ['mawten', 'ember-and-bun', 'lamma', 'terra-nova', 'wajha-reels', 'fahmak'].map((s) => projects.find((p) => p.slug === s));

export const title = () => L('Mariam Adel — I design and build things', 'مريم عادل — بصمّم وببني حاجات');

export function html() {
  const live = projects.filter((p) => p.status === 'launched').length;
  const doors = [
    ['work', L('Work', 'الأعمال'), L('Every project, and how it was made', 'كل المشاريع، واتعملت إزاي'), shot(projects[0], 3)],
    ['experiments', L('Creative experiments', 'تجارب إبداعية'), L('Metal, type and motion you can touch', 'معدن وحروف وحركة تقدر تلمسها'), base + 'art/trends-4.webp'],
    ['about', L('About', 'عن مريم'), L('The person holding the terminal', 'اللي ماسكة التيرمنال'), base + 'art/mariam-draw.webp'],
    ['toolbox', L('Toolbox', 'صندوق الأدوات'), L('What I use, and what for', 'بستخدم إيه، وليه'), base + 'art/devsites-1.webp'],
    ['contact', L('Contact', 'تواصل'), L('Say hello, or something stranger', 'قول أهلًا، أو حاجة أغرب'), base + 'art/wajha.webp'],
  ];
  return `
  <section class="hero wrap">
    ${perch('hero', 'big')}
    <h1>${words(L('Hello, I’m Mariam.', 'أهلًا، أنا مريم.'))} ${words(L('I design and build things.', 'بصمّم وببني حاجات.'), 'reveal soft')}</h1>
    <div class="hero-foot">
      <div><p>${L('I’m a creative developer and designer exploring the intersection of technology, design, and storytelling.', 'مطوّرة ومصمّمة مبدعة، بستكشف المساحة اللي بتتقابل فيها التكنولوجيا والتصميم والحكايات.')}</p>
        <div class="row">${btn(L('Contact', 'تواصل'), `href="${link('contact')}" data-link`)}<a class="quiet" href="${link('work')}" data-link>${L('See the work', 'شوف الأعمال')} ${arrow}</a></div></div>
      ${facts([[L('Learning and building', 'تعلّم وبناء'), L('2+ years', 'أكتر من سنتين')], [L('Live projects', 'مشاريع منشورة'), String(live).padStart(2, '0')], [L('Latest challenge', 'آخر تحدّي'), 'NASA Space Apps'], [L('Works in', 'لغات الشغل'), L('Arabic, English', 'العربي، الإنجليزي')]])}
    </div>
  </section>

  <section class="launched">
    <div class="center">${mark('01', L('Launched & building', 'منشور وتحت البناء'), 'tile')}${perch('launched')}
      <div class="now" aria-live="polite"><h3></h3><p></p></div></div>
    <div class="caro" tabindex="0" role="group" aria-roledescription="carousel" aria-label="${L('Projects', 'المشاريع')}">
      <canvas class="strip" aria-hidden="true"></canvas>
      <div class="ctrl"><button type="button" data-prev aria-label="${L('Previous', 'السابق')}">${arrow}</button><a class="dot" data-link href="#" aria-label="${L('Open project', 'افتح المشروع')}"><i></i></a><button type="button" data-next aria-label="${L('Next', 'التالي')}">${arrow}</button></div>
    </div>
    <div class="split wrap">${['launched', 'building'].map((s) => `<div><h4>${badge(s)}</h4><ul>${projects.filter((p) => p.status === s).map((p) => `<li><a href="${link('work/' + p.slug)}" data-link data-i="${projects.indexOf(p)}">${p.name}</a></li>`).join('')}</ul></div>`).join('')}</div>
  </section>

  <section class="approach"><div class="stick wrap">
    <div class="side">${mark('02', L('My approach', 'طريقتي'), 'drop')}${perch('approach')}</div>
    <p class="huge">${words(L('I don’t just want to make things look good. I want to understand the idea, design the experience, and build something real.', 'مش عايزة الحاجة تبقى شكلها حلو وبس. عايزة أفهم الفكرة، وأصمّم التجربة، وأبني حاجة حقيقية.'), 'scrub')}</p>
  </div></section>

  <section class="creative wrap">
    <div class="head">${mark('03', L('Creative work', 'شغل إبداعي'), 'bloom')}${perch('creative')}</div>
    ${tiles(gallery)}
  </section>

  <section class="wheel" style="--n:${FEATURED.length}"><div class="stage">
    <div class="dial" aria-hidden="true"></div>
    <div class="over">${mark('04', L('In motion', 'في حركة'), 'ring')}${perch('showcase')}</div>
    <canvas class="scene" aria-hidden="true"></canvas>
    <div class="cap">${FEATURED.map((p) => `<a href="${link('work/' + p.slug)}" data-link><b>${p.name}</b><span>${t(p.line)}</span></a>`).join('')}</div>
  </div></section>

  <section class="explore wrap">
    <div class="head">${mark('05', L('Explore', 'استكشف'), 'trio')}${perch('explore')}</div>
    <nav class="doors" aria-label="${L('Explore', 'استكشف')}">${doors.map(([u, n, d, i]) => `<a href="${link(u)}" data-link data-img="${i}"><strong>${n}</strong><span>${d}</span>${arrow}</a>`).join('')}</nav>
    <div class="peek" aria-hidden="true"><img alt=""></div>
  </section>
  ${closing(perch('hello'))}`;
}

export function mount(root, app) {
  const off = [], ticks = [];
  // Carousel
  const c = root.querySelector('.caro'), h3 = root.querySelector('.now h3'), p = root.querySelector('.now p'), dot = c.querySelector('.dot');
  const car = carousel(c, projects, (item) => {
    h3.innerHTML = `${item.name} ${badge(item.status)}`;
    p.textContent = t(item.line);
    dot.href = link('work/' + item.slug);
    gsap.fromTo([h3, p], { opacity: 0, y: 8, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.5, stagger: 0.06, overwrite: true });
  });
  c.addEventListener('open', (e) => app.go('work/' + e.detail.slug));
  ticks.push((n, dt) => car.tick(n, dt));
  off.push(() => car.destroy());

  // Approach: each word inks in as you scroll
  const ap = root.querySelector('.approach'), ink = [...ap.querySelectorAll('.scrub b')];
  ticks.push(() => {
    const r = ap.getBoundingClientRect();
    if (r.bottom < 0 || r.top > document.documentElement.clientHeight) return;
    const k = Math.min(1, Math.max(0, (document.documentElement.clientHeight * 0.45 - r.top) / (r.height - document.documentElement.clientHeight * 0.75)));
    ink.forEach((w, i) => (w.style.opacity = Math.min(1, Math.max(0.13, k * (ink.length + 3) - i))));
  });
  off.push(bindTiles(root, app));

  // Showcase: loaded only when it is close
  const wheel = root.querySelector('.wheel'), dial = wheel.querySelector('.dial'), caps = [...wheel.querySelectorAll('.cap a')];
  dial.innerHTML = dialSvg(FEATURED);
  const ring = dial.querySelector('svg');
  let show, near = false, lastTick = 0, dead = false;
  const io = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near && !show) { show = 'loading'; import('../showcase.js').then((m) => { if (!dead) show = m.showcase(wheel.querySelector('.scene'), FEATURED); }); }
  }, { rootMargin: '300% 0px' });
  io.observe(wheel);
  off.push(() => { dead = true; io.disconnect(); show?.destroy?.(); });
  const point = { x: 0, y: 0 };
  ticks.push((n, dt) => {
    if (!near) return;
    const r = wheel.getBoundingClientRect();
    if (r.bottom < 0 || r.top > document.documentElement.clientHeight) return;
    const k = Math.min(1, Math.max(0, -r.top / (r.height - document.documentElement.clientHeight)));
    const px = app.zeebo.pointer.x / document.documentElement.clientWidth - 0.5, py = 0.5 - app.zeebo.pointer.y / document.documentElement.clientHeight;
    point.x += (px - point.x) * Math.min(1, dt * 4);
    point.y += (py - point.y) * Math.min(1, dt * 4);
    const cur = show?.tick ? show.tick(k, dt, point) : k * (FEATURED.length - 1);
    ring.style.transform = `rotate(${(-cur * DIAL).toFixed(3)}deg)`;
    const i = Math.round(cur);
    caps.forEach((a, j) => a.classList.toggle('on', i === j));
    const tick = Math.floor(cur * 12);
    if (tick !== lastTick) { lastTick = tick; sfx.tick(); }
  });

  // Doors: a preview follows the pointer
  const peek = root.querySelector('.peek'), img = peek.querySelector('img');
  const qx = gsap.quickTo(peek, 'x', { duration: 0.5, ease: 'power3' }), qy = gsap.quickTo(peek, 'y', { duration: 0.5, ease: 'power3' });
  root.querySelectorAll('.doors a').forEach((a) => {
    a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { img.src = a.dataset.img; peek.classList.add('on'); } });
    a.addEventListener('pointermove', (e) => { qx(e.clientX); qy(e.clientY); });
    a.addEventListener('pointerleave', () => peek.classList.remove('on'));
  });
  return { tick: (n, dt) => ticks.forEach((f) => f(n, dt)), destroy: () => off.forEach((f) => f()) };
}

const DIAL = 30;
function dialSvg(items) {
  let s = '';
  const R = 500;
  for (let a = -90; a < 270; a += 2) {
    const big = (((a % DIAL) + DIAL) % DIAL) === 0;
    s += `<line x1="0" y1="${-R + 18}" x2="0" y2="${-R + (big ? 36 : 24)}" transform="rotate(${a})" stroke="#161615" stroke-opacity="${big ? 0.75 : 0.22}" stroke-width="1"/>`;
  }
  items.forEach((p, i) => (s += `<text transform="rotate(${i * DIAL})" y="${-R + 58}" text-anchor="middle" font-size="13.5" fill="#161615">${p.name}</text>`));
  return `<svg viewBox="-500 -500 1000 1000"><circle r="500" fill="#f4f4f0"/>${s}</svg>`;
}
