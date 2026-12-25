import gsap from 'gsap';
import { L, t } from '../i18n.js';
import { perch } from '../companion.js';
import { projects } from '../data/projects.js';
import { mark, words, link, facts, btn, base, CONTACT, out, arrow, closing } from '../ui.js';

export const about = {
  title: () => L('About — Mariam Adel', 'عن مريم — مريم عادل'),
  html: () => `<section class="page wrap about">${perch('about')}
    <div class="cols"><div>${mark('01', L('About', 'عن مريم'), 'drop')}
      <h1 class="lead">${words(L('I’m Mariam Adel, a creative developer and designer.', 'أنا مريم عادل، مطوّرة ومصمّمة مبدعة.'))}</h1>
      <p>${L('I’ve spent over two years learning to program and exploring what happens between design and technology. I started with HTML and a lot of questions. I still have the questions.', 'بقالي أكتر من سنتين بتعلّم برمجة وبستكشف اللي بيحصل بين التصميم والتكنولوجيا. بدأت بـ HTML وأسئلة كتير. ولسه عندي الأسئلة.')}</p>
      <p>${L('Some days that means a website. Some days it’s a logo, a poster, or a short film about why people keep the box. I like the moment an idea stops being a sentence and becomes something you can click.', 'أيام ده بيبقى موقع. وأيام لوجو، أو بوستر، أو فيديو قصير عن ليه الناس بتحتفظ بالعلبة. بحب اللحظة اللي الفكرة فيها بتبطّل تبقى جملة، وتبقى حاجة تدوس عليها.')}</p>
      <p>${L('I work in Arabic and English, and I design for both from the start.', 'بشتغل بالعربي والإنجليزي، وبصمّم للاتنين من البداية.')}</p>
      <div class="row">${btn(L('View my CV', 'شوف الـ CV') + ' ' + out, `href="${CONTACT.cv}" target="_blank" rel="noopener"`)}<a class="quiet" href="${CONTACT.github}" target="_blank" rel="noopener">GitHub ${out}</a></div></div>
      <figure class="plate self"><img src="${base}art/mariam-draw.webp" alt="${L('Mariam’s illustrated character, sitting cross-legged and thinking', 'شخصية مريم المرسومة، قاعدة وبتفكر')}"><figcaption>${L('My illustrated self. She hosts my videos.', 'أنا، مرسومة. وهي اللي بتقدّم فيديوهاتي.')}</figcaption></figure></div>

    <div class="block">${mark('02', L('What I enjoy', 'بحب أعمل إيه'), 'bloom')}
      <ul class="likes">${[['Building websites and interactive experiences', 'بناء مواقع وتجارب تفاعلية', 'work/mawten'], ['Designing visual identities', 'تصميم هويّات بصرية', 'work/brand-experiment'], ['Exploring UI/UX', 'استكشاف UI/UX', 'work/terra-nova'], ['Experimenting with AI tools', 'تجربة أدوات الـ AI', 'toolbox'], ['Developing creative concepts', 'تطوير أفكار إبداعية', 'work/astro-quest'], ['Turning ideas into real products', 'تحويل الأفكار لمنتجات حقيقية', 'work']].map(([e, a, u]) => `<li><a href="${link(u)}" data-link>${L(e, a)}${arrow}</a></li>`).join('')}</ul></div>

    <div class="block">${mark('03', L('So far', 'لحد دلوقتي'), 'trio')}
      <ol class="years">${[
        ['2024', L('The beginning', 'البداية'), L('First lines of HTML and CSS. First simple websites. First bugs, warmly remembered.', 'أول سطور HTML وCSS. أول مواقع بسيطة. وأول أخطاء، بذكراها الجميلة.')],
        ['2025', L('Growing and designing', 'تطوّر وتصميم'), L('JavaScript, responsive layouts, and small games in Godot. Design came in through posters, logos and presentations, and stayed.', 'JavaScript، وتصميم متجاوب، وألعاب صغيرة في Godot. والتصميم دخل من باب البوسترات واللوجوهات والعروض، وفضل.')],
        ['2026', L('Bigger ideas', 'أفكار أكبر'), L('TypeScript and React. MAWTEN, TERRA NOVA for NASA Space Apps, Wajha and The Brand Experiment. And a drop of mercury with opinions.', 'TypeScript وReact. موطن، وتيرا نوفا لتحدّي NASA Space Apps، وواجهة، وThe Brand Experiment. ونقطة زئبق ليها رأي في كل حاجة.')],
      ].map(([y, h, d]) => `<li><span>${y}</span><b>${h}</b><p>${d}</p></li>`).join('')}</ol></div></section>${closing(perch('hello'))}`,
};

const TOOLS = [
  [L2('Build', 'بناء'), [['HTML & CSS', 'Where every project starts. MODENA is laid out right to left from the first line.', 'بداية كل مشروع. مودينا متصمّم من اليمين للشمال من أول سطر.', 'modena'], ['JavaScript', 'Movement and logic, often with no library at all.', 'الحركة والمنطق، وكتير من غير أي مكتبة.', 'moon-website'], ['TypeScript & React', 'For bigger worlds, where parts have to agree with each other.', 'للعوالم الأكبر، لما الأجزاء لازم تتفق مع بعض.', 'mawten'], ['CesiumJS', 'A real globe in the browser.', 'كرة أرضية حقيقية في المتصفّح.', 'terra-nova'], ['Godot', 'Games, and patience.', 'ألعاب، وصبر.', 'astro-quest']]],
  [L2('Design', 'تصميم'), [['Canva', 'Posters, carousels and presentations.', 'بوسترات وكاروسيل وعروض.'], ['Figma', 'Interfaces, before they become code.', 'الواجهات، قبل ما تبقى كود.']]],
  [L2('Move', 'حركة'), [['Remotion', 'Videos written as React components.', 'فيديوهات مكتوبة بمكوّنات React.', 'brand-experiment'], ['GSAP, Three.js, WebGL', 'This website, including the one watching you read this.', 'الموقع ده، وكمان اللي بيبصّلك وإنت بتقرا.']]],
  [L2('Think & ship', 'تفكير ونشر'), [['AI tools', 'For exploring directions, narration and images. The choosing stays mine.', 'لاستكشاف الاتجاهات والتعليق الصوتي والصور. والاختيار بيفضل ليّا.'], ['VS Code, Git & GitHub', 'Where the work lives, and how it gets online.', 'مكان الشغل، وطريقه للنت.']]],
];
function L2(en, ar) { return { en, ar }; }
export const toolbox = {
  title: () => L('Toolbox — Mariam Adel', 'صندوق الأدوات — مريم عادل'),
  html: () => `<section class="page wrap">${perch('toolbox')}${mark('01', L('Toolbox', 'صندوق الأدوات'), 'trio')}
    <h1 class="lead">${words(L('What I use,', 'بستخدم إيه،'))} ${words(L('and what I use it for.', 'وبستخدمه في إيه.'), 'reveal soft')}</h1>
    <div class="tools">${TOOLS.map(([h, rows]) => `<section><h2>${t(h)}</h2><ul>${rows.map(([n, e, a, slug]) => `<li><b dir="ltr">${n}</b><p>${L(e, a)}</p>${slug ? `<a class="quiet" href="${link('work/' + slug)}" data-link>${projects.find((p) => p.slug === slug).name} ${arrow}</a>` : ''}</li>`).join('')}</ul></section>`).join('')}</div></section>${closing(perch('hello'))}`,
};

export const contact = {
  title: () => L('Contact — Mariam Adel', 'تواصل — مريم عادل'),
  html: () => {
    const row = (k, v, a, copy) => `<li><span>${k}</span><a dir="ltr" ${a}>${v}</a>${copy ? `<button type="button" data-copy="${copy}">${L('Copy', 'نسخ')}</button>` : `<em>${out}</em>`}</li>`;
    return `<section class="page wrap contact">${perch('contact')}${mark('01', L('Contact', 'تواصل'), 'ring')}
    <h1 class="lead xl">${words(L('Tell me what you’re imagining.', 'احكيلي بتتخيّل إيه.'))}</h1>
    <div class="compose"><p>${L('It’s about', 'الموضوع عن')}</p><div class="picks" role="group">${[['a website', 'موقع'], ['a brand', 'هويّة'], ['an interactive experience', 'تجربة تفاعلية'], ['an experiment', 'تجربة غريبة'], ['just saying hello', 'مجرد سلام']].map(([e, a], i) => `<button type="button" aria-pressed="${!i}">${L(e, a)}</button>`).join('')}</div>
      ${btn(L('Write the email', 'اكتب الإيميل'), 'href="#" data-mail')}</div>
    <ul class="ways">${row(L('Email', 'الإيميل'), CONTACT.email, `href="mailto:${CONTACT.email}"`, CONTACT.email)}
      ${row('Instagram', '@' + CONTACT.handle, `href="${CONTACT.instagram}" target="_blank" rel="noopener"`)}
      ${row(L('Instagram, Wajha', 'Instagram واجهة'), '@' + CONTACT.wajhaHandle, `href="${CONTACT.wajha}" target="_blank" rel="noopener"`)}
      <li><span>Discord</span><b dir="ltr">${CONTACT.discord}</b><button type="button" data-copy="${CONTACT.discord}">${L('Copy', 'نسخ')}</button></li>
      ${row(L('CV', 'السيرة الذاتية'), 'canva.link', `href="${CONTACT.cv}" target="_blank" rel="noopener"`)}</ul></section>`;
  },
  mount(root, app) {
    const picks = [...root.querySelectorAll('.picks button')], mail = root.querySelector('[data-mail]');
    const set = (b) => {
      picks.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      mail.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(L('Hello Mariam, about ', 'أهلًا مريم، بخصوص ') + b.textContent)}`;
    };
    picks.forEach((b) => b.addEventListener('click', () => { set(b); app.zeebo.joy(0.9); app.zeebo.jump(16); }));
    set(picks[0]);
    root.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
      const old = L('Copy', 'نسخ');
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = L('Copied', 'اتنسخ'); app.zeebo.joy(1); } catch { b.textContent = L('Select and copy', 'انسخ يدوي'); }
      gsap.delayedCall(1.6, () => (b.textContent = old));
    }));
    return {};
  },
};
