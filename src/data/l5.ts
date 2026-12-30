/**
 * Presentation data for the L5 design (homepage, project pages, website pages).
 * The case text itself lives in ./projects and ./client-work; this file holds
 * the words and choices that only belong to this layout: the big words, the
 * short statements, which chapters a page shows and which images go where.
 * Images are in /public/images/l5 and are named by their file stem.
 */

export const l5 = {
  title: 'Emily Rose Filsoof · Digital Designer & Development Consultant',
  description:
    'Emily Rose Shereen Filsoof, digital designer & development consultant in Copenhagen. Research, interaction design and websites, from the first question to the built thing.',
  cvPdf: '/cv/EmilyFilsoof_CV_2027_EN.pdf',
  phone: '+45 23 83 74 88',

  hero: {
    name: 'EMILY ROSE FILSOOF',
    kicker: 'PORTFOLIO',
    years: '2021 / 2027',
    role: ['DIGITAL DESIGNER &', 'DEVELOPMENT CONSULTANT'],
    welcomeAlt: 'Welcome to my portfolio',
    portraitAlt: 'Portrait of Emily Rose Shereen Filsoof',
  },

  about: {
    statement:
      'I care about the gap between the people who make technology and the people who have to live with it. I’m Emily, a digital designer in Copenhagen, half creative, half technical, always asking one more question.',
    /** Desktop: each line set off from the left by the given number of pixels. */
    smallDesktop: [
      [380, 'When I’m not designing, I’m walking through Copenhagen'],
      [380, 'looking at buildings, digging through vintage shops on'],
      [492, 'Vesterbro and Nørrebro or reading philosophy'],
      [492, 'at slightly inconvenient times. I write a lot,'],
      [492, 'read even more, and I’m convinced'],
      [492, 'all of it ends up in my work somehow.'],
    ] as [number, string][],
    smallMobile: [
      [56, 'When I’m not designing, I’m'],
      [56, 'walking through Copenhagen'],
      [56, 'looking at buildings, digging'],
      [56, 'through vintage shops on'],
      [112, 'Vesterbro and Nørrebro or'],
      [112, 'reading philosophy at slightly'],
      [112, 'inconvenient times. I write a'],
      [112, 'lot, read even more, and I’m'],
      [112, 'convinced all of it ends up'],
      [112, 'in my work somehow.'],
    ] as [number, string][],
    selfieAlt: 'Emily taking a mirror selfie in a black coat and cap',
    steps: [
      'I ask a lot of questions.',
      'I go down the rabbit holes others\u00a0skip.',
      'I keep digging until something starts to make sense.',
      'Then I usually want to make something with it.',
    ],
  },

  cv: {
    sub: 'Design · Business · Technology',
    note: 'An excerpt · the full CV is a one-page PDF',
    fields: [
      ['Name', 'Emily Rose Shereen Filsoof'],
      ['Occupation', 'Digital designer & development consultant'],
      ['Based in', 'Copenhagen'],
      ['Languages', 'Danish, English'],
      ['Education', 'MSc in Digital Design and Interactive Technologies, specialisation in AI & UX, ITU'],
      ['', 'BA Information Studies, minor in Visual Arts and Visual Culture, Aarhus University'],
    ] as [string, string][],
    experience: [
      ['Duus Partners', 'Digital development consultant', '2026 / now'],
      ['Bæredygtigt Kulturliv NU', 'Digital designer', '2025 / now'],
      ['KOLLAB', 'Student Assistant · Digital Design and Communications', '2022 / 2024'],
    ] as [string, string, string][],
    skills: [
      'UX & interaction design',
      'User interviews & co-design',
      'Usability testing & service design',
      'Needs assessment',
      'Information architecture',
      'Business understanding',
      'Concept development',
      'Digital product development',
      'Front-end development',
      'Interaction development',
      'Prototyping',
      'Creative technology',
      'AI-assisted prototyping',
      'Brand & visual identity',
      'Data visualisation',
    ],
    // Grouped by kind, one group per line, mirroring the Tools section of the PDF CV.
    tools: [
      'Figma, Photoshop',
      'Illustrator, InDesign',
      'HTML, CSS, JavaScript',
      'TypeScript, React, Next.js',
      'GitHub, p5.js, Arduino, MQTT',
      'Webflow, WordPress',
      'Drupal, Shopify',
      'SQL, Tableau, Power BI',
      'Excel, Google Analytics',
      'Maze, Hotjar',
      'Jira, Trello',
      'Claude Code, Codex',
      'GitHub Copilot',
      'Microsoft 365 Copilot',
      'Firefly, Midjourney, Runway',
    ],
  },

  sayHi: {
    open: 'Open to new opportunities in design, business & technology',
    title: 'Digital designer & development consultant',
    openAlt: 'Open to work',
    click: 'Click to plant',
    clickFlower: 'Click to change color',
    tap: 'Tap to plant',
  },

  /** One entry per project, in the order of ./projects. */
  projects: [
    {
      slug: 'vores-side',
      word: 'VORES SIDE',
      size: 132,
      statement: ['From personalisation', 'to participation'],
      ghost: ['From a technical gate', 'to an entry point'],
      homeMeta: 'DR · ITU · 2025',
      /** Prose blocks shown as chapters, by label (or by heading where labels repeat). */
      chapters: ['Research', 'The turn', 'Evaluation', 'What it required'],
      card: 'dr-logo',
      cover: 'dr-cover',
    },
    {
      slug: 'breathing-the-city',
      word: 'BREATHING',
      size: 165,
      statement: ['Wearable artifacts', 'as a relational interface', 'for urban air pollution'],
      ghost: ['Wearable artifacts', 'for urban air'],
      homeMeta: 'MSc thesis · ITU · 2026',
      chapters: ['Starting point', 'Prototypes', 'The finding', 'Design proposition'],
      card: 'btc-kit-card',
      cover: 'btc-cover',
    },
    {
      slug: 'diabetes-alarms',
      word: 'ALARM?',
      size: 230,
      statement: ['Redesigning alarms', 'in diabetes technology'],
      ghost: ['Seven alarms', 'instead of one fix'],
      homeMeta: 'ITU · group of four · 2024',
      chapters: ['The problem', 'Method', 'Analysis', 'The catalogue'],
      card: 'alarms-preview',
      cover: 'alarms-cover-crop',
    },
    {
      slug: 'ambient-motion-painter',
      word: 'MOTION',
      size: 230,
      statement: ['The smartphone', 'as an expressive', 'design material'],
      ghost: ['The smartphone', 'as a design material'],
      homeMeta: 'ITU · individual · 2025',
      chapters: ['Starting point', 'Process', 'Limits'],
      card: 'amp-output-woods',
      cover: 'amp-cover',
    },
  ],

  /** One entry per site, in the order of ./client-work. */
  sites: [
    {
      id: 'vinge',
      word: 'VINGE',
      size: 280,
      statement: ['A public project site', 'for DSB’s new depot'],
      homeMeta: 'DSB · via Duus Partners · 2026',
      tall: 'tall-dsb',
      phone: 'm-dsb',
      logo: { src: 'logoc-dsb', h: 64, w: 150, mh: 30, mw: 92 },
    },
    {
      id: 'green-log',
      word: 'THE GREEN LOG',
      size: 140,
      statement: ['Sustainability work,', 'made concrete'],
      homeMeta: 'BeregnHandling.NU · via Duus Partners · 2026',
      tall: 'tall-greenlog',
      phone: 'm-greenlog',
      logo: { src: 'logo-beregn', h: 80, w: 140, mh: 40, mw: 90 },
    },
    {
      id: 'bkn',
      word: 'KULTURLIV',
      size: 170,
      statement: ['Green transition', 'for arts and culture'],
      homeMeta: 'In-house · 2025 / now',
      tall: 'tall-bkn',
      phone: 'm-bkn',
      logo: { src: 'logoc-bkn', h: 56, w: 200, mh: 26, mw: 120 },
    },
    {
      id: 'hairholic',
      word: 'HAIRHOLIC',
      size: 170,
      statement: ['A webshop built', 'around real looks'],
      homeMeta: 'Side project · 2026',
      tall: 'tall-hairholic',
      phone: 'm-hairholic',
      logo: { src: 'logo-hairholic', h: 80, w: 170, mh: 40, mw: 104 },
    },
  ],
};

/**
 * The order of a project page below the opener. Each step is one block kind
 * from the project's data, picked by label or index:
 * chapter(label, image?, ratio?), quote(i), statement(i), split(label),
 * list(label), wide(image, caption?), pair(images, caption?),
 * row(images, ratio, caption?), table, code, link, credits.
 */
export type CaseStep =
  | { k: 'chapter'; label: string; img?: string; ratio?: string }
  | { k: 'quote'; i: number }
  | { k: 'statement'; i: number }
  | { k: 'split'; label: string }
  | { k: 'list'; label: string }
  | { k: 'wide'; img: string; caption?: string }
  | { k: 'pair'; imgs: string[]; caption?: string }
  | { k: 'row'; imgs: string[]; ratio: string; caption?: string }
  | { k: 'table' }
  | { k: 'code' }
  | { k: 'link' }
  | { k: 'credits' };

export const casePlans: Record<string, { ground: string; steps: CaseStep[] }> = {
  'vores-side': {
    ground: '#E5E9EE',
    steps: [
      { k: 'split', label: 'The brief and our reframe' },
      { k: 'chapter', label: 'Research' },
      { k: 'quote', i: 0 },
      { k: 'chapter', label: 'The turn' },
      { k: 'wide', img: 'dr-vores-side-three-platforms', caption: 'Vores Side across DRTV, DR LYD and DR Nyheder' },
      { k: 'list', label: 'What is in it' },
      { k: 'pair', imgs: ['dr-teasers', 'dr-feedback'] },
      { k: 'chapter', label: 'Cohesion', img: 'dr-login' },
      { k: 'chapter', label: 'Evaluation', img: 'dr-preview' },
      { k: 'quote', i: 2 },
      { k: 'chapter', label: 'What it required' },
      { k: 'credits' },
    ],
  },
  'breathing-the-city': {
    ground: '#E3E8E6',
    steps: [
      { k: 'statement', i: 0 },
      { k: 'chapter', label: 'Starting point' },
      {
        k: 'row',
        imgs: ['btc-scarf-thick', 'btc-scarf-thin', 'btc-scarf-intermittent'],
        ratio: '446 / 918',
        caption: 'First prototypes: three scarves with different resistance',
      },
      { k: 'statement', i: 1 },
      { k: 'pair', imgs: ['btc-mesh-abandoned', 'btc-mask-finished'], caption: 'Making the mask' },
      { k: 'list', label: 'The intervention' },
      { k: 'wide', img: 'btc-kit' },
      { k: 'split', label: 'Two protocols that differ in one thing' },
      { k: 'wide', img: 'btc-route-maps', caption: 'The two maps differ only in colour' },
      { k: 'quote', i: 0 },
      { k: 'chapter', label: 'The finding', img: 'btc-trajectory' },
      { k: 'chapter', label: 'Design proposition' },
      { k: 'quote', i: 2 },
      { k: 'credits' },
    ],
  },
  'diabetes-alarms': {
    ground: '#E8E3EE',
    steps: [
      { k: 'chapter', label: 'The problem' },
      { k: 'quote', i: 0 },
      { k: 'chapter', label: 'Method', img: 'alarms-workshop-material' },
      { k: 'chapter', label: 'Analysis', img: 'alarms-affinity' },
      { k: 'list', label: 'Design criteria' },
      {
        k: 'wide',
        img: 'alarms-catalogue-overview',
        caption: 'The catalogue: seven alarms, sorted by the situation they were designed for',
      },
      { k: 'table' },
      { k: 'chapter', label: 'The catalogue', img: 'alarms-catalogue-spread' },
      { k: 'row', imgs: ['alarms-concept-nightcue', 'alarms-concept-deskcue', 'alarms-concept-glowcue'], ratio: '2315 / 1638' },
      { k: 'chapter', label: 'Prototyping', img: 'alarms-process-electronics-setup', ratio: '3 / 4' },
      { k: 'chapter', label: 'Evaluation', img: 'alarms-expo' },
      { k: 'credits' },
    ],
  },
  'ambient-motion-painter': {
    ground: '#E6E4E0',
    steps: [
      { k: 'statement', i: 0 },
      { k: 'chapter', label: 'Starting point', img: 'amp-architecture', ratio: '1129 / 1819' },
      { k: 'table' },
      { k: 'chapter', label: 'Process' },
      { k: 'list', label: 'Design principles' },
      { k: 'code' },
      { k: 'pair', imgs: ['amp-output-nyhavn', 'amp-output-woods'], caption: 'Outputs' },
      { k: 'link' },
      { k: 'chapter', label: 'Limits' },
      { k: 'credits' },
    ],
  },
};

/** Chapters that show more than their first paragraph, by project and label. */
export const extraParagraphs: Record<string, Record<string, [number, number]>> = {
  'diabetes-alarms': { Evaluation: [1, 3] },
};

/** Alt text for images that are not in the project data. */
export const extraAlts: Record<string, string> = {
  'alarms-expo':
    'Our stand at the ITU Expo: the catalogue, a poster of all seven alarms and an interactive GlowCue prototype',
};
