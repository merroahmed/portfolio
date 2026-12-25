import { L, t } from './i18n.js';
export const base = import.meta.env.BASE_URL;
export const link = (path) => base + path.replace(/^\//, '');
export const CONTACT = {
  email: 'merro.3adel@gmail.com',
  instagram: 'https://www.instagram.com/mariam.ahmed_404/', handle: 'mariam.ahmed_404',
  wajha: 'https://www.instagram.com/wajha_404/', wajhaHandle: 'wajha_404',
  discord: 'mariam_adel2010', cv: 'https://canva.link/wyx8lgwdpvtskag', github: 'https://github.com/merroahmed',
};
// Section heading: a piece of metal, a number, a name.
export const mark = (n, label, shape = 'tile') => `<header class="mark"><canvas data-stamp="${shape}" aria-hidden="true"></canvas><h2><i>${n}</i>${label}</h2></header>`;
export const btn = (label, attrs) => `<a class="btn" ${attrs}><canvas data-stamp="pill" aria-hidden="true"></canvas><span>${label}</span></a>`;
// Each word is its own box. In Arabic, neighbouring Latin words share one box so names keep their order.
const split = (s) => s.split(/\s+/).reduce((out, w) => {
  const latin = /^[!-~’]+$/;
  if (document.documentElement.dir === 'rtl' && out.length && latin.test(w) && latin.test(out.at(-1).split(' ').at(-1))) out[out.length - 1] += ' ' + w;
  else out.push(w);
  return out;
}, []);
export const words = (s, cls = 'reveal') => `<span class="${cls}">${split(s).map((w) => `<b>${w}</b>`).join(' ')}</span>`;
export const badge = (s) => `<span class="badge ${s}">${s === 'launched' ? L('Launched', 'منشور') : L('Building', 'تحت البناء')}</span>`;
export const arrow = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.4 4.2 12.2 8l-3.8 3.8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
export const out = '<svg class="ext" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
export const facts = (rows) => `<dl class="facts">${rows.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${t(v)}</dd></div>`).join('')}</dl>`;
export const closing = (perchHtml) => `<section class="closing wrap">${perchHtml}
  <p class="big">${words(L('Got an idea? Let’s pour it into something.', 'عندك فكرة؟ يلا نصبّها في حاجة حقيقية.'))}</p>
  <div class="row">${btn(L('Contact', 'تواصل'), `href="${link('contact')}" data-link`)}<a class="quiet" href="mailto:${CONTACT.email}">${CONTACT.email}</a></div></section>`;
