// Every fact here comes from the project files, repositories or live pages.
const G = 'https://merroahmed.github.io/';
export const projects = [
  {
    slug: 'mawten', name: 'MAWTEN', status: 'launched', year: '2026', url: G + 'mawten/', tint: '#e9ede4', shots: [1, 4, 6, 2, 3, 5], mobile: true,
    kind: { en: 'Learning platform', ar: 'منصّة تعليمية' },
    line: { en: 'A forest where you learn by exploring, with a companion who walks beside you.', ar: 'غابة بتتعلم فيها وإنت بتستكشف، ومعاك رفيق ماشي جنبك.' },
    facts: [[{ en: 'Fields to learn', ar: 'مجالات تعلّم' }, '6'], [{ en: 'Companions', ar: 'رفقاء' }, '4'], [{ en: 'Detective cases', ar: 'قضايا تحقيق' }, '3'], [{ en: 'Languages', ar: 'لغات' }, '2']],
    stack: ['React', 'TypeScript', 'Vite', 'Node', 'SQLite', 'Cloudflare Workers'],
    role: { en: 'Concept, design, development', ar: 'الفكرة، التصميم، البرمجة' },
    story: [
      ['idea', { en: 'Most learning sites open on a list of courses. MAWTEN, Arabic for homeland, opens on a forest. You scroll in, meet four animal companions, and pick the one who will explain things your way.', ar: 'معظم مواقع التعليم بتفتح على قايمة كورسات. موطن بيفتح على غابة. بتنزل جوّاها، تقابل أربع رفقاء، وتختار اللي هيشرحلك بطريقتك.' }],
      ['process', { en: 'The companions came first. Leo explores, Lumi reasons, Mila organises, Kenzy creates. Each got a home in the forest, a colour and a way of talking, and the interface was built around them. The detective game grew from the same thought: thinking is easier to practise inside a story.', ar: 'البداية كانت من الشخصيات. ليو بيستكشف، لومي بيفكّر، ميلا بتنظّم، وكنزي بتبدع. كل واحد ليه مكان في الغابة ولون وطريقة كلام، والواجهة اتبنت حواليهم. ولعبة التحقيق طلعت من نفس الفكرة: التفكير أسهل لما تتمرّن عليه جوّه حكاية.' }],
      ['tech', { en: 'The live version has no server. The Node back end is bundled into the page and runs in the visitor’s own browser on an SQLite database, so accounts and progress never leave their device. The AI companions go through a small Cloudflare Worker, which keeps the key out of the public code.', ar: 'النسخة المنشورة من غير سيرفر. الباك إند نفسه متجمّع جوّه الصفحة وشغّال في متصفّح الزائر على قاعدة بيانات SQLite، فالحساب والتقدّم مابيخرجوش من جهازه. والرفقاء الأذكياء بيعدّوا على Cloudflare Worker صغير عشان المفتاح مايبقاش في كود عام.' }],
      ['look', { en: 'Painted forests, warm gold on deep green, one scene per idea. Arabic and English are equal: the layout mirrors, and the detective cases have recorded narration.', ar: 'غابات مرسومة، ودهبي دافي على أخضر غامق، ومشهد لكل فكرة. العربي والإنجليزي متساويين: التصميم بيتعكس، وقضايا التحقيق ليها تعليق صوتي مسجّل.' }],
      ['final', { en: 'A world with learning paths, a study plan drawn as a growing tree, achievements, and Detective Files, a playable investigation with case documents, suspects and a verdict.', ar: 'عالم فيه مسارات تعلّم، وخطة مذاكرة على شكل شجرة بتكبر، وإنجازات، ولعبة «ملفات التحقيق» بمستنداتها ومشتبه فيها وحكم في الآخر.' }],
    ],
  },
  {
    slug: 'terra-nova', dir: 'terra', name: 'TERRA NOVA', status: 'launched', year: '2026', url: G + 'Terra-Nova-Final/', tint: '#e6e9ef', shots: [3, 1, 2, 4, 5, 6], mobile: true,
    kind: { en: 'NASA Space Apps 2026', ar: 'NASA Space Apps 2026' },
    line: { en: 'Find the Moon and Mars without leaving Earth.', ar: 'شوف القمر والمريخ من غير ما تسيب الأرض.' },
    facts: [[{ en: 'Earth sites compared', ar: 'مواقع على الأرض' }, '11'], [{ en: 'Worlds', ar: 'عوالم' }, '3'], [{ en: 'Languages', ar: 'لغات' }, '3']],
    stack: ['HTML', 'CSS', 'JavaScript', 'CesiumJS'],
    role: { en: 'Design and front-end', ar: 'التصميم والواجهة' },
    story: [
      ['idea', { en: 'Some places on Earth behave like other worlds: lava tubes, dry valleys, impact craters. Scientists rehearse missions there. TERRA NOVA, made for the 2026 NASA Space Apps Challenge, lets anyone visit them and see why they matter.', ar: 'في أماكن على الأرض شبه عوالم تانية: أنابيب حمم، ووديان جافة، وفوهات. العلماء بيتدرّبوا فيها على المهمّات. «تيرا نوفا» اتعمل لتحدّي NASA Space Apps 2026 عشان أي حد يزورها ويفهم أهميتها.' }],
      ['process', { en: 'The page is a flight. It starts at Earth, passes Mars and the Moon, then lands on the question that joins them. Only after the story do the tools appear: a globe, a comparison, a feature matrix.', ar: 'الصفحة رحلة. بتبدأ من الأرض، وتعدّي على المريخ والقمر، وبعدين توصل للسؤال اللي بيربطهم. وبعد الحكاية بس بتظهر الأدوات: كرة أرضية، ومقارنة، وجدول خصائص.' }],
      ['tech', { en: 'Plain HTML, CSS and JavaScript, with CesiumJS for the globe. Site data lives in one file, with every text in English, Arabic and French, so each view reads from the same source.', ar: 'HTML وCSS وJavaScript من غير فريمورك، وCesiumJS للكرة الأرضية. بيانات المواقع في ملف واحد، وكل نص بالإنجليزي والعربي والفرنساوي، فكل الشاشات بتقرا من نفس المصدر.' }],
      ['look', { en: 'Cinematic space photography and a classical serif, used quietly. Blue for the Moon and orange for Mars carry through every chart.', ar: 'صور فضاء سينمائية وخط كلاسيكي هادي. الأزرق للقمر والبرتقالي للمريخ في كل الرسوم.' }],
      ['final', { en: 'Eleven real sites, from Lava Beds to Wadi Rum, placed on a globe, compared head to head, and explained with NASA sources.', ar: 'حداشر موقع حقيقي، من Lava Beds لوادي رم، على كرة أرضية، بمقارنة وجهًا لوجه، وشرح من مصادر NASA.' }],
    ],
  },
  {
    slug: 'moon-website', dir: 'moon', name: 'Moon Website', status: 'launched', year: '2026', url: G + 'moon-website2/', tint: '#efe6ee', shots: [1, 2, 3],
    kind: { en: 'Scroll experiment', ar: 'تجربة سكرول' },
    line: { en: 'One night landscape that turns to day as you scroll.', ar: 'ليل بيتحوّل لنهار وإنت بتنزل في الصفحة.' },
    facts: [[{ en: 'Layers', ar: 'طبقات' }, '7'], [{ en: 'Libraries', ar: 'مكتبات' }, '0']],
    stack: ['HTML', 'CSS', 'JavaScript'], role: { en: 'Design and code', ar: 'التصميم والكود' },
    story: [
      ['idea', { en: 'What if scrolling moved time instead of a page? A boat crosses a river, the moon drops, and the sky changes from night to day.', ar: 'ماذا لو السكرول بيحرّك الوقت مش الصفحة؟ مركب بتعدّي النهر، والقمر بينزل، والسما بتتحوّل من ليل لنهار.' }],
      ['tech', { en: 'Stars, moon, mountains, river and boat are separate images. One scroll handler moves each at its own speed, which creates the depth.', ar: 'النجوم والقمر والجبال والنهر والمركب صور منفصلة. دالة سكرول واحدة بتحرّك كل طبقة بسرعتها، وده اللي بيعمل العمق.' }],
      ['look', { en: 'Flat purple silhouettes with a single bright circle to hold the eye.', ar: 'ظلال بنفسجي مسطّحة، ودايرة واحدة منوّرة بتمسك العين.' }],
    ],
  },
  {
    slug: 'food-website', dir: 'food', name: 'Food Website', status: 'launched', year: '2026', url: G + 'food-web-2/', tint: '#f1ebe1', shots: [1, 2, 3],
    kind: { en: 'Restaurant concept', ar: 'فكرة موقع مطعم' },
    line: { en: 'A restaurant site that makes you hungry before you read a word.', ar: 'موقع مطعم بيجوّعك قبل ما تقرا كلمة.' },
    facts: [[{ en: 'Menu tabs', ar: 'أقسام المنيو' }, '3'], [{ en: 'Type', ar: 'النوع' }, { en: 'Concept', ar: 'فكرة' }]],
    stack: ['HTML', 'CSS', 'JavaScript'], role: { en: 'Design and code', ar: 'التصميم والكود' },
    story: [
      ['idea', { en: 'A concept for a fine-dining restaurant called Restoran: menus, featured dishes, reviews and a table booking, all on one page.', ar: 'فكرة لمطعم راقي اسمه Restoran: منيو، وأطباق مميّزة، وآراء، وحجز ترابيزة، في صفحة واحدة.' }],
      ['tech', { en: 'A responsive layout in plain HTML and CSS, with a tabbed menu in JavaScript.', ar: 'تصميم متجاوب بـ HTML وCSS، ومنيو بتابات بالجافاسكريبت.' }],
      ['look', { en: 'Dark photography, a warm orange, and a serif that feels like a printed menu.', ar: 'صور غامقة، وبرتقالي دافي، وخط شبه المنيو المطبوع.' }],
    ],
  },
  {
    slug: 'nexora', name: 'Nexora', status: 'launched', year: '2026', url: G + 'marketing/', tint: '#e7e7f1', shots: [1, 2],
    kind: { en: 'Marketing page concept', ar: 'فكرة صفحة تسويقية' },
    line: { en: 'A launch page for a product that doesn’t exist yet.', ar: 'صفحة إطلاق لمنتج لسه مش موجود.' },
    facts: [[{ en: 'Type', ar: 'النوع' }, { en: 'Concept', ar: 'فكرة' }]], stack: ['HTML', 'CSS', 'JavaScript'], role: { en: 'Design and code', ar: 'التصميم والكود' },
    story: [['idea', { en: 'A practice brief: invent a growth platform, then design the page that would sell it.', ar: 'تمرين: اخترعي منصّة نمو، وبعدين صمّمي الصفحة اللي هتبيعها.' }], ['look', { en: 'One very wide headline, one gradient, and a product preview directly beneath.', ar: 'عنوان عريض جدًا، وتدرّج لوني واحد، وتحته المنتج على طول.' }]],
  },
  {
    slug: 'modena', name: 'MODENA', status: 'launched', year: '2026', url: G + 'shop-website/', tint: '#efece6', shots: [1, 2],
    kind: { en: 'Fashion store concept', ar: 'فكرة متجر أزياء' },
    line: { en: 'An Arabic-first fashion store.', ar: 'متجر أزياء عربي من البداية.' },
    facts: [[{ en: 'Type', ar: 'النوع' }, { en: 'Concept', ar: 'فكرة' }]], stack: ['HTML', 'CSS', 'JavaScript'], role: { en: 'Design and code', ar: 'التصميم والكود' },
    story: [['idea', { en: 'Online stores are often designed in English and flipped later. MODENA was designed right to left from the first line.', ar: 'متاجر كتير بتتصمّم بالإنجليزي وبعدين تتقلب. مودينا اتصمّم من اليمين للشمال من أول سطر.' }], ['look', { en: 'Quiet neutrals, one red, and a large italic word that carries the page.', ar: 'ألوان هادية، وأحمر واحد، وكلمة مايلة كبيرة شايلة الصفحة.' }]],
  },
  {
    slug: 'codelearn', name: 'CodeLearn', status: 'launched', year: '2026', url: G + 'learning-website.com/', tint: '#e5eaee', shots: [1, 2],
    kind: { en: 'Learning site', ar: 'موقع تعليمي' },
    line: { en: 'HTML, CSS and JavaScript, taught in Arabic.', ar: 'HTML وCSS وJavaScript بالعربي.' },
    facts: [[{ en: 'Languages taught', ar: 'لغات برمجة' }, '3']], stack: ['HTML', 'CSS', 'JavaScript'], role: { en: 'Design and code', ar: 'التصميم والكود' },
    story: [['idea', { en: 'A small site that teaches the first three languages of the web: watch, try, test yourself, collect stars.', ar: 'موقع صغير بيعلّم أول تلات لغات في الويب: اتفرّج، جرّب، اختبر نفسك، واجمع نجوم.' }], ['final', { en: 'An early project, and an ancestor of MAWTEN. The idea stayed; the world around it grew.', ar: 'مشروع من البدايات، وجدّ موطن. الفكرة فضلت، والعالم اللي حواليها كبر.' }]],
  },
  {
    slug: 'astro-quest', dir: 'astro', name: 'Astro Quest', status: 'building', year: '2025', tint: '#e4e8ec', shots: [1, 2],
    kind: { en: 'Godot game', ar: 'لعبة Godot' },
    line: { en: 'An astronaut, a hostile planet, and twenty seconds of oxygen.', ar: 'رائد فضاء، وكوكب مش مرحّب، وعشرين ثانية أكسجين.' },
    facts: [[{ en: 'Oxygen at start', ar: 'أكسجين البداية' }, { en: '20 s', ar: '20 ث' }], [{ en: 'Engine', ar: 'المحرّك' }, 'Godot']],
    stack: ['Godot', 'GDScript'], role: { en: 'Game design and code', ar: 'تصميم اللعبة والكود' },
    story: [
      ['idea', { en: 'A side-scrolling runner where breathing is the timer. Oxygen drains from the first second, so standing still is the most dangerous move.', ar: 'لعبة جري جانبية، التايمر فيها هو النَّفَس. الأكسجين بينقص من أول ثانية، فالوقوف في مكانك أخطر حركة.' }],
      ['process', { en: 'It began as a first Godot project and was rebuilt more than once: a character that runs, jumps and shoots, then aliens to avoid, water to collect, sound, and a menu.', ar: 'بدأت كأول مشروع Godot واتبنت من جديد أكتر من مرة: شخصية بتجري وتنط وتضرب، وبعدها كائنات تتفاديها، وميّه تجمعها، وصوت، وقايمة.' }],
      ['tech', { en: 'Each thing in the world is its own scene with its own small script: the alien, the water, the bullet, the oxygen counter. The main scene only assembles them.', ar: 'كل حاجة في العالم مشهد لوحده بسكريبت صغير: الكائن، والميّه، والطلقة، وعدّاد الأكسجين. المشهد الأساسي بس بيجمّعهم.' }],
      ['final', { en: 'Still in progress. The images here are the game’s cover art and its working logo.', ar: 'لسه شغّالة عليها. الصور هنا غلاف اللعبة واللوجو المبدئي.' }],
    ],
  },
  {
    slug: 'orbita', name: 'ORBITA', status: 'building', year: '2026', tint: '#e9e8e2', shots: [1, 2],
    kind: { en: 'Solar system explorer', ar: 'مستكشف المجموعة الشمسية' },
    line: { en: 'Pick a planet and the whole dashboard re-forms around it.', ar: 'اختار كوكب، واللوحة كلها تتشكّل حواليه.' },
    facts: [[{ en: 'Worlds', ar: 'عوالم' }, '10'], [{ en: 'Languages', ar: 'لغات' }, '2'], [{ en: 'Accent themes', ar: 'ألوان' }, '4']],
    stack: ['HTML', 'CSS', 'JavaScript'], role: { en: 'Design and code', ar: 'التصميم والكود' },
    story: [
      ['idea', { en: 'A dashboard for the Sun and its planets, using NASA’s published figures and linking to NASA’s own pages.', ar: 'لوحة للشمس وكواكبها بأرقام NASA المنشورة، وروابط لصفحات NASA نفسها.' }],
      ['process', { en: 'It went through two looks. ASTRONIX, in cold cyan, came first. ORBITA kept the structure and warmed it up.', ar: 'عدّى على شكلين. الأول ASTRONIX بالسماوي البارد، وبعده ORBITA حافظ على البناء ودفّاه.' }],
      ['tech', { en: 'No framework and no build step. Facts, interface text and settings are separate files, so a new language is one more entry.', ar: 'من غير فريمورك ولا build. المعلومات ونصوص الواجهة والإعدادات ملفات منفصلة، فأي لغة جديدة مجرد إضافة.' }],
    ],
  },
  {
    slug: 'brand-experiment', dir: 'brand', name: 'The Brand Experiment', status: 'building', year: '2026', tint: '#f1e3e2', shots: [3, 4, 2, 1, 5], portrait: true,
    kind: { en: 'Branding series', ar: 'سلسلة براندنج' },
    line: { en: 'One clothing brand, built from zero in public. The audience votes.', ar: 'براند ملابس بيتبني من الصفر قدّام الناس، والجمهور بيختار.' },
    facts: [[{ en: 'Episodes made', ar: 'حلقات' }, '3'], [{ en: 'Palette', ar: 'ألوان الهوية' }, '5']],
    stack: ['Remotion', 'React', 'TypeScript'], role: { en: 'Story, design, animation', ar: 'الحكاية، التصميم، التحريك' },
    story: [
      ['idea', { en: 'Branding is usually shown finished. This series shows the choosing: a clothing brand starts with a messy moodboard, and viewers vote on what comes next.', ar: 'الهوية دايمًا بتتعرض وهي خلصانة. السلسلة دي بتوري الاختيار نفسه: براند ملابس بيبدأ من فوضى، والمتابعين بيختاروا الخطوة الجاية.' }],
      ['process', { en: 'Episode one meets the brand. Episode two looks for a name. Episode three builds a palette of five: Warm Ivory, Deep Espresso, Muted Olive, Dusty Rose and Soft Stone.', ar: 'الحلقة الأولى بتقابل البراند. التانية بتدوّر على اسم. والتالتة بتبني خمس ألوان: Warm Ivory وDeep Espresso وMuted Olive وDusty Rose وSoft Stone.' }],
      ['tech', { en: 'The episodes are written in code. Remotion turns React components into video, and captions follow the voice word by word.', ar: 'الحلقات مكتوبة بالكود. Remotion بيحوّل مكوّنات React لفيديو، والكلام بيظهر مع الصوت كلمة بكلمة.' }],
      ['look', { en: 'Deep red, cream labels, and Mariam’s illustrated character as the host.', ar: 'أحمر غامق، وليبلز كريمي، وشخصية مريم المرسومة هي المقدّمة.' }],
    ],
  },
];
const base = import.meta.env.BASE_URL;
export const shot = (p, i) => `${base}work/${p.dir || p.slug}/${i}.webp`;
export const bySlug = (s) => projects.find((p) => p.slug === s);
