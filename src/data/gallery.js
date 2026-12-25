const base = import.meta.env.BASE_URL + 'art/';
const run = (n, c) => Array.from({ length: c }, (_, i) => `${base}${n}-${i + 1}.webp`);
export const kinds = { identity: { en: 'Identity', ar: 'هويّة' }, poster: { en: 'Posters', ar: 'بوسترات' }, marketing: { en: 'Marketing', ar: 'تسويق' }, motion: { en: 'Motion', ar: 'موشن' } };
export const gallery = [
  { id: 'trends', kind: 'poster', ratio: '4/5', set: run('trends', 6), title: { en: 'Design trends', ar: 'تريندات التصميم' }, note: { en: 'A field guide to styles, led by a very confident cow.', ar: 'دليل للأساليب، بقيادة بقرة واثقة جدًا.' } },
  { id: 'unboxing', kind: 'motion', ratio: '9/16', video: base + 'unboxing', title: { en: 'Why do we keep the box?', ar: 'ليه بنحتفظ بالعلبة؟' }, note: { en: 'Packaging, explained in motion.', ar: 'التغليف، متشرّح بالموشن.' } },
  { id: 'wajha', kind: 'identity', ratio: '1/1', set: [base + 'wajha.webp'], title: { en: 'Wajha', ar: 'واجهة' }, note: { en: 'Identity for Mariam’s design and AI channel.', ar: 'هويّة قناة مريم عن التصميم والـ AI.' } },
  { id: 'positioning', kind: 'marketing', ratio: '4/5', set: run('positioning', 4), title: { en: 'What is positioning?', ar: 'يعني إيه Positioning؟' }, note: { en: 'A marketing idea as a road full of signs.', ar: 'فكرة تسويقية على شكل طريق كله علامات.' } },
  { id: 'codiqa', kind: 'identity', ratio: '1/1', set: [base + 'codiqa.webp', base + 'devsites-8.webp', base + 'banana-8.webp'], title: { en: 'Codiqa', ar: 'Codiqa' }, note: { en: 'Logo and social identity: code, learn, create.', ar: 'لوجو وهويّة سوشيال: code, learn, create.' } },
  { id: 'palette', kind: 'motion', ratio: '9/16', video: base + 'palette', title: { en: 'The Brand Experiment, EP.03', ar: 'The Brand Experiment، حلقة 3' }, note: { en: 'Building a palette, one colour at a time.', ar: 'بنبني الألوان لون لون.' } },
  { id: 'prompts', kind: 'poster', ratio: '4/5', set: run('prompts', 5), title: { en: 'ChatGPT shortcuts', ar: 'اختصارات ChatGPT' }, note: { en: 'Halftone, orange ink, and one brain in glasses.', ar: 'هافتون، وحبر برتقالي، ومخ لابس نضّارة.' } },
  { id: 'panda', kind: 'marketing', ratio: '4/5', set: run('panda', 6), title: { en: 'Camera angles', ar: 'زوايا التصوير' }, note: { en: 'Six angles, one patient panda.', ar: 'ست زوايا، وباندا واحدة صبورة.' } },
  { id: 'devsites', kind: 'marketing', ratio: '4/5', set: run('devsites', 8), title: { en: 'Eight sites for developers', ar: 'تمن مواقع لكل مطوّر' }, note: { en: 'A carousel for Codiqa.', ar: 'كاروسيل لـ Codiqa.' } },
];
