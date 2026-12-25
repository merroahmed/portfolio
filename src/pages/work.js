import { L, t } from '../i18n.js';
import { projects, shot, bySlug } from '../data/projects.js';
import { perch } from '../companion.js';
import { mark, words, link, facts, btn, badge, out, arrow, closing } from '../ui.js';

const mat = (p) => p.portrait
  ? `<div class="mat trio" style="--tint:${p.tint}">${p.shots.slice(0, 3).map((i) => `<img src="${shot(p, i)}" alt="" loading="lazy">`).join('')}</div>`
  : `<div class="mat" style="--tint:${p.tint}"><img src="${shot(p, p.shots[0])}" alt="" loading="lazy"></div>`;

export const list = {
  title: () => L('Work — Mariam Adel', 'الأعمال — مريم عادل'),
  html: () => `<section class="page wrap">${perch('work')}${mark('01', L('Work', 'الأعمال'))}
    <h1 class="lead">${words(L('Things I’ve launched,', 'حاجات نشرتها،'))} ${words(L('and what I’m building now.', 'وحاجات ببنيها دلوقتي.'), 'reveal soft')}</h1>
    <div class="works">${projects.map((p) => `<a class="workcard" href="${link('work/' + p.slug)}" data-link>${mat(p)}<div class="meta"><p><b>${p.name}</b> · ${t(p.kind)}</p>${badge(p.status)}</div><p class="ln2">${t(p.line)}</p></a>`).join('')}</div></section>${closing(perch('hello'))}`,
};

const NAMES = { idea: ['The original idea', 'الفكرة الأصلية'], process: ['The design process', 'رحلة التصميم'], tech: ['Technical decisions', 'قرارات تقنية'], look: ['Visual direction', 'الاتجاه البصري'], final: ['The final experience', 'التجربة النهائية'] };
export const study = {
  title: (slug) => `${bySlug(slug).name} — ${L('Mariam Adel', 'مريم عادل')}`,
  html: (slug) => {
    const p = bySlug(slug), next = projects[(projects.indexOf(p) + 1) % projects.length], rest = p.shots.slice(1);
    const pic = (i, c = '') => `<figure class="plate ${c} ${p.portrait ? 'tall' : ''}" style="--tint:${p.tint}"><img src="${shot(p, i)}" alt="${p.name}" loading="lazy"></figure>`;
    // Pictures sit between chapters, so the story and the screens move together.
    const chapters = p.story.map(([k, v], n) => {
      const im = rest[n];
      return `<div class="chapter ${n % 2 ? 'alt' : ''} ${im === undefined ? 'solo' : ''}"><div class="txt"><h2><i>${String(n + 2).padStart(2, '0')}</i>${L(...NAMES[k])}</h2><p>${t(v)}</p></div>${im === undefined ? '' : pic(im)}</div>`;
    }).join('');
    return `<article class="page wrap study">${perch('case')}
      <div class="top"><div><h2 class="chip"><i>01</i>${t(p.kind)}</h2><h1 class="lead xl">${words(p.name)}</h1><p class="sub">${t(p.line)}</p>
        <div class="row">${p.url ? btn(L('Visit the site', 'زور الموقع') + ' ' + out, `href="${p.url}" target="_blank" rel="noopener"`) : ''}${badge(p.status)}</div></div>
        ${facts([[L('Role', 'الدور'), p.role], [L('Year', 'السنة'), p.year], ...p.facts, [L('Built with', 'اتبنى بـ'), p.stack.join(', ')]])}</div>
      <figure class="plate full ${p.portrait ? 'tall3' : ''}" style="--tint:${p.tint}">${p.portrait ? p.shots.slice(0, 3).map((i) => `<img src="${shot(p, i)}" alt="${p.name}">`).join('') : `<img src="${shot(p, p.shots[0])}" alt="${p.name}">`}${p.mobile ? `<img class="phone" src="${shot(p, 'm')}" alt="${L('Mobile view', 'شكل الموبايل')}">` : ''}</figure>
      ${chapters}
      <a class="next" href="${link('work/' + next.slug)}" data-link><span>${L('Next project', 'المشروع الجاي')}</span><strong>${next.name}</strong>${arrow}</a></article>`;
  },
};
