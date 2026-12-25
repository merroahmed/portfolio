const saved = localStorage.getItem('lang');
let current = saved || (navigator.language?.startsWith('ar') ? 'ar' : 'en');

export const lang = () => current;
export const isAr = () => current === 'ar';
// Picks a side of { en, ar }. Plain strings pass through.
export const t = (v) => (v && typeof v === 'object' && 'en' in v ? v[current] : v);
export const L = (en, ar) => (current === 'ar' ? ar : en);

export function applyLang() {
  const el = document.documentElement;
  el.lang = current;
  el.dir = current === 'ar' ? 'rtl' : 'ltr';
}
export function setLang(l) {
  current = l;
  localStorage.setItem('lang', l);
  applyLang();
}
applyLang();
