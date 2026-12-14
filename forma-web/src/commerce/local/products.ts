import type {
  ArtSpec,
  Availability,
  CategoryHandle,
  ColorKey,
  Localized,
  Product,
  ProductSpec,
} from '../types';

/* ------------------------------------------------------------------ *
 * Demo catalog. Every product is defined once with both locales and
 * expanded into a Shopify-like Product (variants per colour, specs).
 * ------------------------------------------------------------------ */

type Material = 'pla' | 'petg' | 'silk' | 'tpu' | 'rpla' | 'resin';
type Finish = 'matte' | 'satin' | 'silk' | 'soft' | 'smooth';

const MATERIALS: Record<Material, Localized> = {
  pla: { en: 'Premium matte PLA', he: 'PLA מט פרימיום' },
  petg: { en: 'PETG (heat resistant)', he: 'PETG (עמיד בחום)' },
  silk: { en: 'Silk PLA', he: 'PLA משי' },
  tpu: { en: 'TPU flexible polymer', he: 'פולימר גמיש TPU' },
  rpla: { en: 'Recycled PLA', he: 'PLA ממוחזר' },
  resin: { en: 'High-detail resin', he: 'שרף ברזולוציה גבוהה' },
};

const FINISHES: Record<Finish, Localized> = {
  matte: { en: 'Matte, visible micro-layers', he: 'מט, שכבות מיקרו גלויות' },
  satin: { en: 'Satin, hand-finished', he: 'סאטן, גימור ידני' },
  silk: { en: 'High-gloss silk sheen', he: 'ברק משי מבריק' },
  soft: { en: 'Soft-touch grip', he: 'מגע רך ונעים' },
  smooth: { en: 'Sanded smooth', he: 'משויף וחלק' },
};

interface SpecInput {
  material: Material;
  dims: string;
  weight: number;
  layer: number;
  hours: number;
  finish: Finish;
}

const specs = (s: SpecInput): ProductSpec[] => [
  { label: { en: 'Material', he: 'חומר' }, value: MATERIALS[s.material] },
  { label: { en: 'Dimensions', he: 'מידות' }, value: { en: s.dims, he: s.dims } },
  { label: { en: 'Weight', he: 'משקל' }, value: { en: `${s.weight} g`, he: `${s.weight} גרם` } },
  {
    label: { en: 'Layer height', he: 'גובה שכבה' },
    value: { en: `${s.layer} mm`, he: `${s.layer} מ״מ` },
  },
  {
    label: { en: 'Print time', he: 'זמן הדפסה' },
    value: { en: `${s.hours} hours`, he: `${s.hours} שעות` },
  },
  { label: { en: 'Finish', he: 'גימור' }, value: FINISHES[s.finish] },
  {
    label: { en: 'Made in', he: 'מיוצר ב' },
    value: { en: 'Tel Aviv studio', he: 'סטודיו תל אביב' },
  },
];

interface Def {
  handle: string;
  category: CategoryHandle;
  en: [title: string, subtitle: string, description: string];
  he: [title: string, subtitle: string, description: string];
  highlights: Array<[en: string, he: string]>;
  price: number;
  compareAt?: number;
  colors: ColorKey[];
  soldOut?: ColorKey[];
  availability?: Availability;
  tags?: Product['tags'];
  rating: number;
  reviews: number;
  created: string;
  art: ArtSpec;
  spec: SpecInput;
}

const build = (d: Def, index: number): Product => ({
  id: `p${String(index + 1).padStart(3, '0')}`,
  handle: d.handle,
  category: d.category,
  title: { en: d.en[0], he: d.he[0] },
  subtitle: { en: d.en[1], he: d.he[1] },
  description: { en: d.en[2], he: d.he[2] },
  highlights: d.highlights.map(([en, he]) => ({ en, he })),
  price: d.price,
  compareAtPrice: d.compareAt,
  availability: d.availability ?? 'in_stock',
  variants: d.colors.map((color) => ({
    id: `${d.handle}--${color}`,
    color,
    price: d.price,
    compareAtPrice: d.compareAt,
    availableForSale: d.availability !== 'out_of_stock' && !d.soldOut?.includes(color),
  })),
  specs: specs(d.spec),
  tags: d.tags ?? [],
  rating: d.rating,
  reviewCount: d.reviews,
  createdAt: d.created,
  art: d.art,
});

const DEFS: Def[] = [
  /* ---------------------------- Gadgets ---------------------------- */
  {
    handle: 'orbit-fidget-gear',
    category: 'gadgets',
    en: [
      'Orbit Fidget Gear',
      'Print-in-place planetary gear',
      'Seven interlocking gears printed as a single piece — no assembly, no glue. Orbit spins with a satisfying, near-silent glide and makes a quiet companion for long calls and deep focus. Each unit is tested by hand before it leaves the studio.',
    ],
    he: [
      'גלגל שיניים אורביט',
      'מערכת פלנטרית מודפסת כחלק אחד',
      'שבעה גלגלי שיניים משתלבים שהודפסו כחלק אחד — בלי הרכבה ובלי דבק. אורביט מסתובב בתנועה חלקה וכמעט שקטה, והוא בן לוויה מושלם לשיחות ארוכות ולריכוז עמוק. כל יחידה נבדקת ידנית לפני שהיא יוצאת מהסטודיו.',
    ],
    highlights: [
      ['Print-in-place mechanism', 'מנגנון מודפס במקום'],
      ['Near-silent rotation', 'סיבוב כמעט שקט'],
      ['Pocket-sized, 48 mm', 'בגודל כיס, 48 מ״מ'],
    ],
    price: 59,
    colors: ['signal', 'obsidian', 'cobalt', 'arctic'],
    tags: ['bestseller'],
    rating: 4.9,
    reviews: 412,
    created: '2026-06-02',
    art: { shape: 'gear', variant: 12 },
    spec: { material: 'pla', dims: '48 × 48 × 12 mm', weight: 22, layer: 0.12, hours: 3, finish: 'matte' },
  },
  {
    handle: 'halo-smart-lamp',
    category: 'gadgets',
    en: [
      'Halo Ambient Lamp',
      'Parametric shade with warm LED core',
      'Halo diffuses a warm 2700K LED through 1,200 precisely stacked layers, casting a soft ribbed glow across your room. USB-C powered with a touch-dimmer base. The spiral shade is generated from a single continuous toolpath.',
    ],
    he: [
      'מנורת הילה',
      'אהיל פרמטרי עם ליבת LED חמה',
      'הילה מפזרת אור LED חם של 2700K דרך 1,200 שכבות מדויקות ויוצרת זוהר רך ומרובד בחדר. מופעלת ב-USB-C עם בסיס מגע לעמעום. האהיל הספירלי נוצר ממסלול הדפסה רציף אחד.',
    ],
    highlights: [
      ['Touch-dimmable LED, 2700K', 'LED עם עמעום במגע, 2700K'],
      ['USB-C powered', 'הזנת USB-C'],
      ['Single continuous toolpath', 'מסלול הדפסה רציף אחד'],
    ],
    price: 289,
    compareAt: 339,
    colors: ['arctic', 'sand', 'lavender'],
    tags: ['bestseller'],
    rating: 4.8,
    reviews: 238,
    created: '2026-05-11',
    art: { shape: 'lamp' },
    spec: { material: 'pla', dims: 'Ø 140 × 260 mm', weight: 410, layer: 0.2, hours: 14, finish: 'matte' },
  },
  {
    handle: 'keyring-multitool',
    category: 'gadgets',
    en: [
      'Hex Key Multitool',
      'Bottle opener, cable tidy, phone prop',
      'A hexagonal keyring that quietly does five jobs: bottle opener insert, phone prop, cable wrap, bag hook and SIM pin holder. Printed in tough PETG and finished with a stainless-steel split ring.',
    ],
    he: [
      'מחזיק מפתחות משושה רב-שימושי',
      'פותחן, מארגן כבלים ומעמד לטלפון',
      'מחזיק מפתחות משושה שעושה בשקט חמש עבודות: פותחן בקבוקים, מעמד לטלפון, מלפף כבלים, וו לתיק ומחזיק סיכת SIM. מודפס מ-PETG עמיד עם טבעת נירוסטה.',
    ],
    highlights: [
      ['5-in-1 everyday carry', '5 ב-1 לשימוש יומיומי'],
      ['Stainless steel ring', 'טבעת נירוסטה'],
      ['Weighs just 11 g', 'שוקל 11 גרם בלבד'],
    ],
    price: 39,
    colors: ['obsidian', 'signal', 'sage', 'cobalt', 'crimson'],
    tags: ['new'],
    rating: 4.6,
    reviews: 97,
    created: '2026-11-20',
    art: { shape: 'tag', variant: 6 },
    spec: { material: 'petg', dims: '52 × 45 × 5 mm', weight: 11, layer: 0.16, hours: 1, finish: 'satin' },
  },
  {
    handle: 'slate-card-holder',
    category: 'gadgets',
    en: [
      'Slate Card Wallet',
      'Minimal flexible card sleeve',
      'Slate holds up to eight cards in a flexible TPU shell that grips firmly and slides out with a thumb push. Thinner than most leather wallets and nearly indestructible.',
    ],
    he: [
      'ארנק כרטיסים סלייט',
      'שרוול כרטיסים גמיש ומינימליסטי',
      'סלייט מחזיק עד שמונה כרטיסים במעטפת TPU גמישה שאוחזת היטב ומשחררת בדחיפת אגודל. דק יותר מרוב ארנקי העור וכמעט בלתי שביר.',
    ],
    highlights: [
      ['Holds 1–8 cards', 'מחזיק 1–8 כרטיסים'],
      ['Flexible TPU shell', 'מעטפת TPU גמישה'],
      ['7 mm thin', 'עובי 7 מ״מ'],
    ],
    price: 69,
    colors: ['obsidian', 'graphite', 'sand', 'crimson'],
    rating: 4.5,
    reviews: 63,
    created: '2026-08-14',
    availability: 'low_stock',
    art: { shape: 'cardHolder' },
    spec: { material: 'tpu', dims: '88 × 58 × 7 mm', weight: 24, layer: 0.2, hours: 2, finish: 'soft' },
  },

  /* ------------------------- Desk accessories ------------------------- */
  {
    handle: 'hive-pencil-cup',
    category: 'desk',
    en: [
      'Hive Pen Cup',
      'Hexagonal desk vessel',
      'A heavy-walled hexagonal vessel for pens, brushes and tools. A weighted base keeps it steady; the faceted walls catch light differently through the day.',
    ],
    he: [
      'כוס עטים כוורת',
      'כלי שולחני משושה',
      'כלי משושה בעל דפנות עבות לעטים, מכחולים וכלים. בסיס משוקלל שומר על יציבות, והדפנות המשופעות תופסות את האור אחרת לאורך היום.',
    ],
    highlights: [
      ['Weighted base', 'בסיס משוקלל'],
      ['Fits 20+ pens', 'מכיל 20+ עטים'],
      ['Felt anti-slip pad', 'רפידת לבד נגד החלקה'],
    ],
    price: 79,
    colors: ['graphite', 'arctic', 'sage', 'signal'],
    tags: ['bestseller'],
    rating: 4.8,
    reviews: 321,
    created: '2026-03-22',
    art: { shape: 'pencilCup' },
    spec: { material: 'pla', dims: '90 × 80 × 110 mm', weight: 180, layer: 0.2, hours: 7, finish: 'matte' },
  },
  {
    handle: 'grid-desk-organizer',
    category: 'desk',
    en: [
      'Grid Desk Organizer',
      'Modular tray with 5 compartments',
      'An architectural tray with five compartments for notes, clips, cables and keys. Magnetic edges let several Grids snap together into a larger system.',
    ],
    he: [
      'מארגן שולחן גריד',
      'מגש מודולרי עם 5 תאים',
      'מגש אדריכלי עם חמישה תאים לפתקים, אטבים, כבלים ומפתחות. קצוות מגנטיים מאפשרים לחבר כמה מגשי גריד למערכת גדולה יותר.',
    ],
    highlights: [
      ['Magnetic modular edges', 'קצוות מגנטיים מודולריים'],
      ['5 compartments', '5 תאים'],
      ['Felt-lined base', 'בסיס מרופד לבד'],
    ],
    price: 119,
    colors: ['obsidian', 'arctic', 'sand'],
    rating: 4.7,
    reviews: 156,
    created: '2026-04-30',
    art: { shape: 'organizer', variant: 5 },
    spec: { material: 'pla', dims: '240 × 120 × 45 mm', weight: 320, layer: 0.2, hours: 11, finish: 'matte' },
  },
  {
    handle: 'apex-laptop-stand',
    category: 'desk',
    en: [
      'Apex Laptop Stand',
      'Ergonomic 18° riser',
      'Apex lifts your laptop to an 18° angle for better posture and airflow. Its open ribbed spine is optimised with generative design — strong enough for 6 kg while using 40% less material.',
    ],
    he: [
      'מעמד למחשב נייד אייפקס',
      'מגביה ארגונומי של 18°',
      'אייפקס מרים את המחשב הנייד לזווית של 18° ליציבה וזרימת אוויר טובות יותר. השדרה המצולעת הפתוחה תוכננה בעיצוב גנרטיבי — חזקה מספיק ל-6 ק״ג תוך שימוש ב-40% פחות חומר.',
    ],
    highlights: [
      ['18° ergonomic angle', 'זווית ארגונומית של 18°'],
      ['Supports up to 6 kg', 'נושא עד 6 ק״ג'],
      ['Generative-design ribs', 'צלעות בעיצוב גנרטיבי'],
    ],
    price: 189,
    colors: ['graphite', 'arctic', 'obsidian'],
    tags: ['new'],
    rating: 4.7,
    reviews: 74,
    created: '2026-11-02',
    art: { shape: 'laptopStand' },
    spec: { material: 'petg', dims: '260 × 230 × 85 mm', weight: 520, layer: 0.24, hours: 19, finish: 'satin' },
  },
  {
    handle: 'monolith-desk-tidy',
    category: 'desk',
    en: [
      'Monolith Catch-All',
      'Valet tray for keys and watches',
      'A low, softly-chamfered tray that lives by the door or the keyboard. One clean gesture to drop keys, watch and earbuds at the end of the day.',
    ],
    he: [
      'מגש מונולית',
      'מגש אישי למפתחות ושעונים',
      'מגש נמוך עם שוליים מעוגלים שמקומו ליד הדלת או המקלדת. תנועה אחת נקייה כדי להניח מפתחות, שעון ואוזניות בסוף היום.',
    ],
    highlights: [
      ['Soft chamfered edges', 'שוליים מעוגלים ורכים'],
      ['Two compartments', 'שני תאים'],
      ['Non-scratch base', 'בסיס שאינו שורט'],
    ],
    price: 65,
    colors: ['sand', 'obsidian', 'sage', 'lavender'],
    rating: 4.6,
    reviews: 88,
    created: '2026-02-15',
    art: { shape: 'organizer', variant: 2 },
    spec: { material: 'rpla', dims: '180 × 100 × 30 mm', weight: 150, layer: 0.2, hours: 6, finish: 'matte' },
  },

  /* -------------------------- Gaming -------------------------- */
  {
    handle: 'vanguard-controller-stand',
    category: 'gaming',
    en: [
      'Vanguard Controller Dock',
      'Dual tiered stand for gamepads',
      'Display and store two controllers on staggered tiers. A channelled spine routes charging cables invisibly, and the weighted base keeps everything planted during late-night sessions.',
    ],
    he: [
      'מעמד שלטים ואנגארד',
      'מעמד דו-קומתי לשלטי משחק',
      'הציגו ואחסנו שני שלטים בקומות מדורגות. תעלה בשדרה מעבירה כבלי טעינה בצורה נסתרת, והבסיס המשוקלל שומר על יציבות גם בסשנים לילתיים.',
    ],
    highlights: [
      ['Holds 2 controllers', 'מחזיק 2 שלטים'],
      ['Hidden cable channel', 'תעלת כבלים נסתרת'],
      ['Fits PS5, Xbox, Switch Pro', 'מתאים ל-PS5, Xbox, Switch Pro'],
    ],
    price: 129,
    colors: ['obsidian', 'arctic', 'cobalt', 'crimson'],
    tags: ['bestseller'],
    rating: 4.9,
    reviews: 506,
    created: '2026-01-19',
    art: { shape: 'controllerStand' },
    spec: { material: 'petg', dims: '160 × 110 × 170 mm', weight: 290, layer: 0.2, hours: 12, finish: 'satin' },
  },
  {
    handle: 'arc-headset-stand',
    category: 'gaming',
    en: [
      'Arc Headset Stand',
      'Sculpted cradle for any headset',
      'A sweeping arc cradle that protects headband padding while showing off your headset. Built-in cable hook and a weighted disc base.',
    ],
    he: [
      'מעמד אוזניות ארק',
      'עריסה מפוסלת לכל אוזניה',
      'עריסה בצורת קשת שמגינה על ריפוד הקשת ומציגה את האוזניות בגאווה. וו כבלים מובנה ובסיס עגול משוקלל.',
    ],
    highlights: [
      ['Protects headband padding', 'מגן על ריפוד הקשת'],
      ['Integrated cable hook', 'וו כבלים מובנה'],
      ['Universal fit', 'התאמה אוניברסלית'],
    ],
    price: 99,
    colors: ['obsidian', 'graphite', 'signal', 'lavender'],
    rating: 4.8,
    reviews: 289,
    created: '2026-04-08',
    art: { shape: 'headphoneStand' },
    spec: { material: 'pla', dims: 'Ø 120 × 270 mm', weight: 260, layer: 0.2, hours: 10, finish: 'matte' },
  },
  {
    handle: 'citadel-dice-tower',
    category: 'gaming',
    en: [
      'Citadel Dice Tower',
      'Tabletop tower with tray',
      'Internal baffles tumble every roll fairly into a crenellated tray. Folds flat into its own box for game night travel.',
    ],
    he: [
      'מגדל קוביות סיטדל',
      'מגדל שולחני עם מגש',
      'מחיצות פנימיות מגלגלות כל הטלה בהגינות אל מגש מעוטר בחומות. מתקפל לתוך קופסה משלו לערבי משחק מחוץ לבית.',
    ],
    highlights: [
      ['Fair-roll baffles', 'מחיצות להטלה הוגנת'],
      ['Folds flat', 'מתקפל לשטוח'],
      ['Felt-lined tray', 'מגש מרופד לבד'],
    ],
    price: 149,
    colors: ['graphite', 'crimson', 'gold', 'obsidian'],
    tags: ['new'],
    rating: 4.9,
    reviews: 58,
    created: '2026-10-28',
    art: { shape: 'diceTower' },
    spec: { material: 'pla', dims: '110 × 180 × 230 mm', weight: 350, layer: 0.16, hours: 16, finish: 'matte' },
  },
  {
    handle: 'cartridge-vault',
    category: 'gaming',
    en: [
      'Cartridge Vault',
      'Display rack for 12 game cards',
      'Twelve precisely toleranced slots hold game cartridges upright like a tiny library. Stackable, so your collection can grow with it.',
    ],
    he: [
      'כספת קרטריג׳ים',
      'מעמד תצוגה ל-12 כרטיסי משחק',
      'שנים-עשר חריצים מדויקים מחזיקים קרטריג׳ים זקופים כמו ספרייה קטנה. ניתן לערימה, כך שהאוסף יכול לגדול יחד איתו.',
    ],
    highlights: [
      ['12 precision slots', '12 חריצים מדויקים'],
      ['Stackable', 'ניתן לערימה'],
      ['Snug, scratch-free fit', 'התאמה הדוקה ללא שריטות'],
    ],
    price: 55,
    colors: ['obsidian', 'crimson', 'cobalt', 'arctic'],
    soldOut: ['arctic'],
    rating: 4.7,
    reviews: 143,
    created: '2026-06-18',
    art: { shape: 'cableBlock', variant: 6 },
    spec: { material: 'pla', dims: '120 × 60 × 40 mm', weight: 90, layer: 0.16, hours: 4, finish: 'matte' },
  },

  /* -------------------------- Phone -------------------------- */
  {
    handle: 'lean-phone-stand',
    category: 'phone',
    en: [
      'Lean Phone Stand',
      'Precision 65° viewing angle',
      'A single folded plane, angled at 65° for video calls and recipes. A cable pass-through lets you charge while docked, in portrait or landscape.',
    ],
    he: [
      'מעמד טלפון לין',
      'זווית צפייה מדויקת של 65°',
      'משטח מקופל אחד בזווית של 65° לשיחות וידאו ולמתכונים. מעבר כבל מאפשר טעינה בזמן העגינה, לאורך או לרוחב.',
    ],
    highlights: [
      ['65° optimal viewing angle', 'זווית צפייה אופטימלית של 65°'],
      ['Charge-through slot', 'חריץ לטעינה'],
      ['Fits every phone & small tablet', 'מתאים לכל טלפון וטאבלט קטן'],
    ],
    price: 49,
    compareAt: 59,
    colors: ['obsidian', 'arctic', 'signal', 'sage', 'cobalt'],
    tags: ['bestseller'],
    rating: 4.8,
    reviews: 692,
    created: '2026-01-05',
    art: { shape: 'phoneStand' },
    spec: { material: 'pla', dims: '80 × 95 × 110 mm', weight: 85, layer: 0.2, hours: 4, finish: 'matte' },
  },
  {
    handle: 'pulse-magsafe-dock',
    category: 'phone',
    en: [
      'Pulse Magnetic Dock',
      'Floating stand for magnetic chargers',
      'Your magnetic charging puck clicks into Pulse’s cradle so your phone appears to float. Works upright for StandBy mode or flat for quick top-ups.',
    ],
    he: [
      'עגינה מגנטית פולס',
      'מעמד מרחף למטענים מגנטיים',
      'דיסקית הטעינה המגנטית שלכם ננעלת בעריסה של פולס כך שהטלפון נראה מרחף. עובד זקוף למצב StandBy או שטוח לטעינה מהירה.',
    ],
    highlights: [
      ['Fits standard magnetic pucks', 'מתאים לדיסקיות מגנטיות סטנדרטיות'],
      ['Floating look', 'מראה מרחף'],
      ['Weighted steel insert', 'משקולת פלדה פנימית'],
    ],
    price: 89,
    colors: ['arctic', 'graphite', 'sand'],
    tags: ['new'],
    rating: 4.6,
    reviews: 41,
    created: '2026-11-25',
    art: { shape: 'puck' },
    spec: { material: 'pla', dims: 'Ø 90 × 130 mm', weight: 230, layer: 0.16, hours: 8, finish: 'satin' },
  },
  {
    handle: 'clip-cable-keeper',
    category: 'phone',
    en: [
      'Clip Cable Keeper',
      'Desk-edge cable organizer, 4 slots',
      'Four flexible slots hold charging cables at the edge of your desk so they never slip to the floor again. Adhesive-free clamp fits desks 10–40 mm thick.',
    ],
    he: [
      'מחזיק כבלים קליפ',
      'מארגן כבלים לקצה השולחן, 4 חריצים',
      'ארבעה חריצים גמישים מחזיקים את כבלי הטעינה בקצה השולחן כך שהם לא ייפלו לרצפה שוב. מהדק ללא דבק מתאים לשולחנות בעובי 10–40 מ״מ.',
    ],
    highlights: [
      ['4 cable slots', '4 חריצי כבלים'],
      ['No adhesive needed', 'ללא צורך בדבק'],
      ['Fits 10–40 mm desks', 'מתאים לשולחנות 10–40 מ״מ'],
    ],
    price: 29,
    colors: ['obsidian', 'arctic', 'signal'],
    rating: 4.5,
    reviews: 207,
    created: '2026-03-03',
    art: { shape: 'cableBlock', variant: 4 },
    spec: { material: 'tpu', dims: '70 × 30 × 25 mm', weight: 18, layer: 0.2, hours: 1, finish: 'soft' },
  },
  {
    handle: 'tablet-easel',
    category: 'phone',
    en: [
      'Easel Tablet Stand',
      'Adjustable for tablets up to 13"',
      'Three angle positions in one slim, foldable easel. Silicone-tipped feet keep your tablet stable whether you’re sketching, reading or watching.',
    ],
    he: [
      'מעמד טאבלט איזל',
      'מתכוונן לטאבלטים עד 13"',
      'שלוש זוויות במעמד דק ומתקפל אחד. רגליות עם קצות סיליקון שומרות על יציבות הטאבלט בזמן שרטוט, קריאה או צפייה.',
    ],
    highlights: [
      ['3 angle positions', '3 מצבי זווית'],
      ['Folds to 12 mm', 'מתקפל ל-12 מ״מ'],
      ['Up to 13" tablets', 'לטאבלטים עד 13"'],
    ],
    price: 79,
    colors: ['graphite', 'arctic', 'cobalt'],
    availability: 'out_of_stock',
    rating: 4.4,
    reviews: 52,
    created: '2026-07-09',
    art: { shape: 'laptopStand', variant: 1 },
    spec: { material: 'petg', dims: '180 × 150 × 12 mm', weight: 140, layer: 0.2, hours: 6, finish: 'satin' },
  },

  /* ------------------------ Organization ------------------------ */
  {
    handle: 'stack-modular-drawers',
    category: 'organization',
    en: [
      'Stack Modular Drawers',
      'Three-drawer tower, endlessly stackable',
      'Three smooth-gliding drawers in a tower that interlocks with others. Build a wall of storage for components, jewellery or stationery.',
    ],
    he: [
      'מגירות מודולריות סטאק',
      'מגדל שלוש מגירות, ניתן לערימה ללא סוף',
      'שלוש מגירות בגלישה חלקה במגדל שננעל עם מגדלים נוספים. בנו קיר אחסון לרכיבים, תכשיטים או ציוד משרדי.',
    ],
    highlights: [
      ['Interlocking modules', 'מודולים משתלבים'],
      ['Smooth-glide rails', 'מסילות גלישה חלקות'],
      ['Label windows', 'חלונות לתוויות'],
    ],
    price: 139,
    colors: ['arctic', 'graphite', 'sage', 'signal'],
    tags: ['bestseller'],
    rating: 4.8,
    reviews: 334,
    created: '2026-02-26',
    art: { shape: 'drawers', variant: 3 },
    spec: { material: 'pla', dims: '120 × 160 × 150 mm', weight: 480, layer: 0.24, hours: 20, finish: 'matte' },
  },
  {
    handle: 'hex-wall-shelf',
    category: 'organization',
    en: [
      'Hex Wall Shelf',
      'Floating honeycomb shelf, set of 3',
      'Three hexagonal frames that mount in any honeycomb pattern you like. Concealed keyhole mounts make each one appear to float off the wall.',
    ],
    he: [
      'מדף קיר משושה',
      'מדף כוורת מרחף, סט של 3',
      'שלוש מסגרות משושות שנתלות בכל תבנית כוורת שתבחרו. תושבות נסתרות גורמות לכל אחת להיראות מרחפת מהקיר.',
    ],
    highlights: [
      ['Set of 3 frames', 'סט של 3 מסגרות'],
      ['Hidden mounts', 'תושבות נסתרות'],
      ['Holds 3 kg each', 'נושא 3 ק״ג כל אחד'],
    ],
    price: 169,
    colors: ['sand', 'arctic', 'obsidian', 'sage'],
    rating: 4.7,
    reviews: 118,
    created: '2026-05-27',
    art: { shape: 'hexShelf' },
    spec: { material: 'petg', dims: '230 × 200 × 100 mm', weight: 620, layer: 0.24, hours: 22, finish: 'satin' },
  },
  {
    handle: 'cable-box',
    category: 'organization',
    en: [
      'Conceal Cable Box',
      'Hide power strips in plain sight',
      'A ventilated enclosure that swallows power strips and cable spaghetti. Slots on both ends, rubber feet, and a lid that sits flush.',
    ],
    he: [
      'קופסת כבלים קונסיל',
      'מסתירה מפצלים בגלוי',
      'מארז מאוורר שבולע מפצלים וסבך כבלים. פתחים בשני הצדדים, רגליות גומי ומכסה שיושב בדיוק במקום.',
    ],
    highlights: [
      ['Fits 6-outlet strips', 'מתאים למפצל 6 שקעים'],
      ['Passive ventilation', 'אוורור פסיבי'],
      ['Flush lid', 'מכסה מיושר'],
    ],
    price: 109,
    colors: ['arctic', 'obsidian', 'graphite'],
    rating: 4.6,
    reviews: 176,
    created: '2026-07-21',
    art: { shape: 'drawers', variant: 1 },
    spec: { material: 'petg', dims: '320 × 130 × 110 mm', weight: 540, layer: 0.24, hours: 18, finish: 'matte' },
  },
  {
    handle: 'pegboard-hooks',
    category: 'organization',
    en: [
      'Pegboard Hook Set',
      '10 hooks & bins for any pegboard',
      'Ten pieces — hooks, shelves and mini-bins — that lock into standard pegboards with a twist. Mix and match to build your perfect workshop wall.',
    ],
    he: [
      'סט ווים ללוח חורים',
      '10 ווים ותאים לכל לוח חורים',
      'עשרה חלקים — ווים, מדפים ותאים קטנים — שננעלים בלוחות חורים סטנדרטיים בסיבוב. שלבו כדי לבנות את קיר הסדנה המושלם.',
    ],
    highlights: [
      ['10-piece set', 'סט של 10 חלקים'],
      ['Twist-lock fit', 'נעילה בסיבוב'],
      ['Standard ¼" pegboards', 'ללוחות סטנדרטיים ¼"'],
    ],
    price: 85,
    colors: ['signal', 'obsidian', 'cobalt'],
    tags: ['new'],
    rating: 4.5,
    reviews: 34,
    created: '2026-12-01',
    art: { shape: 'organizer', variant: 3 },
    spec: { material: 'petg', dims: 'Various', weight: 210, layer: 0.2, hours: 9, finish: 'matte' },
  },

  /* -------------------------- Decor -------------------------- */
  {
    handle: 'helix-vase',
    category: 'decor',
    en: [
      'Helix Vase',
      'Twisted parametric vase, watertight',
      'Helix twists 120° from base to lip, its silhouette generated from a single sine function. Watertight-coated for fresh flowers, or beautiful alone.',
    ],
    he: [
      'אגרטל הליקס',
      'אגרטל פרמטרי מסתלסל, אטום למים',
      'הליקס מסתובב 120° מהבסיס ועד השפה, והצללית שלו נוצרה מפונקציית סינוס אחת. מצופה לאטימות לפרחים טריים, או יפה גם לבדו.',
    ],
    highlights: [
      ['120° parametric twist', 'פיתול פרמטרי של 120°'],
      ['Watertight coating', 'ציפוי אטום למים'],
      ['Silk-sheen finish', 'גימור ברק משי'],
    ],
    price: 129,
    colors: ['gold', 'arctic', 'sage', 'lavender', 'crimson'],
    tags: ['bestseller'],
    rating: 4.9,
    reviews: 447,
    created: '2026-02-03',
    art: { shape: 'vase' },
    spec: { material: 'silk', dims: 'Ø 110 × 240 mm', weight: 210, layer: 0.2, hours: 11, finish: 'silk' },
  },
  {
    handle: 'strata-sculpture',
    category: 'decor',
    en: [
      'Strata Sculpture',
      'Rotating-layer desk sculpture',
      'Twenty-four square layers, each rotated 3.75° from the last, form a twisting tower that changes as you walk around it. A meditation on the 3D-printing process itself.',
    ],
    he: [
      'פסל סטרטה',
      'פסל שולחני בשכבות מסתובבות',
      'עשרים וארבע שכבות מרובעות, כל אחת מסובבת ב-3.75° מקודמתה, יוצרות מגדל מתפתל שמשתנה כשמסתובבים סביבו. מדיטציה על תהליך ההדפסה עצמו.',
    ],
    highlights: [
      ['24 rotating layers', '24 שכבות מסתובבות'],
      ['Numbered edition', 'מהדורה ממוספרת'],
      ['Signed certificate', 'תעודה חתומה'],
    ],
    price: 249,
    colors: ['obsidian', 'arctic', 'signal', 'gold'],
    tags: ['limited'],
    rating: 5.0,
    reviews: 39,
    created: '2026-09-17',
    availability: 'low_stock',
    art: { shape: 'sculpture' },
    spec: { material: 'pla', dims: '90 × 90 × 260 mm', weight: 380, layer: 0.12, hours: 26, finish: 'matte' },
  },
  {
    handle: 'facet-planter',
    category: 'decor',
    en: [
      'Facet Planter',
      'Low-poly planter with drainage tray',
      'A low-poly octagonal planter with a hidden drainage tray. Sized for succulents, herbs and small houseplants.',
    ],
    he: [
      'עציץ פאסט',
      'עציץ לואו-פולי עם מגש ניקוז',
      'עציץ מתומן בסגנון לואו-פולי עם מגש ניקוז נסתר. בגודל מתאים לסוקולנטים, עשבי תיבול וצמחי בית קטנים.',
    ],
    highlights: [
      ['Hidden drainage tray', 'מגש ניקוז נסתר'],
      ['UV-stable PETG', 'PETG עמיד ל-UV'],
      ['Indoor & balcony', 'לפנים ולמרפסת'],
    ],
    price: 89,
    colors: ['arctic', 'sage', 'sand', 'graphite'],
    rating: 4.7,
    reviews: 201,
    created: '2026-04-19',
    art: { shape: 'planter' },
    spec: { material: 'petg', dims: 'Ø 120 × 110 mm', weight: 230, layer: 0.2, hours: 9, finish: 'matte' },
  },
  {
    handle: 'lumen-lithophane-lamp',
    category: 'decor',
    en: [
      'Lumen Column Lamp',
      'Ribbed column light, dimmable',
      'A tall ribbed column that glows from within. Each rib is a single 0.4 mm wall, letting light pour through in fine vertical lines.',
    ],
    he: [
      'מנורת עמוד לומן',
      'מנורת עמוד מצולעת עם עמעום',
      'עמוד גבוה ומצולע שזוהר מבפנים. כל צלע היא דופן יחידה של 0.4 מ״מ, שמאפשרת לאור לזרום בקווים אנכיים עדינים.',
    ],
    highlights: [
      ['0.4 mm single-wall ribs', 'צלעות דופן יחידה 0.4 מ״מ'],
      ['Dimmable warm LED', 'LED חם עם עמעום'],
      ['Inline switch', 'מתג על הכבל'],
    ],
    price: 219,
    colors: ['arctic', 'sand', 'signal'],
    tags: ['new'],
    rating: 4.8,
    reviews: 27,
    created: '2026-11-12',
    art: { shape: 'lamp', variant: 1 },
    spec: { material: 'pla', dims: 'Ø 110 × 320 mm', weight: 360, layer: 0.2, hours: 15, finish: 'matte' },
  },

  /* ----------------------- Personalized ----------------------- */
  {
    handle: 'signature-nameplate',
    category: 'personalized',
    en: [
      'Signature Desk Nameplate',
      'Your name in raised dimensional type',
      'Your name or title in crisp, raised lettering on an angled plinth. Choose a contrasting color for the type at checkout notes, or keep it tone-on-tone.',
    ],
    he: [
      'שלט שם שולחני סיגנצ׳ר',
      'השם שלכם באותיות מוגבהות',
      'השם או התואר שלכם באותיות חדות ומוגבהות על בסיס משופע. ניתן לבקש צבע מנוגד לאותיות בהערות להזמנה, או להשאיר בגוון אחד.',
    ],
    highlights: [
      ['Up to 20 characters', 'עד 20 תווים'],
      ['Hebrew & Latin fonts', 'גופנים בעברית ובלטינית'],
      ['Ships in 3 days', 'נשלח תוך 3 ימים'],
    ],
    price: 99,
    colors: ['obsidian', 'arctic', 'cobalt', 'gold'],
    availability: 'made_to_order',
    tags: ['bestseller'],
    rating: 4.9,
    reviews: 268,
    created: '2026-03-12',
    art: { shape: 'nameplate', text: 'ALEX' },
    spec: { material: 'pla', dims: '200 × 50 × 60 mm', weight: 160, layer: 0.12, hours: 6, finish: 'matte' },
  },
  {
    handle: 'monogram-keychain',
    category: 'personalized',
    en: [
      'Monogram Keychain',
      'Your initials, beautifully set',
      'A slim keychain tag carrying up to three initials in raised letters. A thoughtful small gift — order a set for a team or a wedding party.',
    ],
    he: [
      'מחזיק מפתחות מונוגרמה',
      'ראשי התיבות שלכם, בעיצוב יפהפה',
      'תג מחזיק מפתחות דק עם עד שלוש אותיות מוגבהות. מתנה קטנה ומחושבת — הזמינו סט לצוות או לחתונה.',
    ],
    highlights: [
      ['Up to 3 initials', 'עד 3 אותיות'],
      ['Team & event sets', 'סטים לצוותים ולאירועים'],
      ['Steel split ring', 'טבעת פלדה'],
    ],
    price: 35,
    colors: ['signal', 'cobalt', 'obsidian', 'lavender', 'sage'],
    availability: 'made_to_order',
    rating: 4.8,
    reviews: 315,
    created: '2026-05-04',
    art: { shape: 'tag', variant: 4, text: 'OR' },
    spec: { material: 'petg', dims: '50 × 30 × 5 mm', weight: 8, layer: 0.12, hours: 1, finish: 'satin' },
  },
  {
    handle: 'skyline-city-model',
    category: 'personalized',
    en: [
      'Hometown Skyline',
      'Your city block, printed from map data',
      'We turn open map data of any address into a miniature city block. A unique gift for a new home, a hometown or a memorable trip.',
    ],
    he: [
      'קו הרקיע של הבית',
      'בלוק העיר שלכם, מודפס מנתוני מפה',
      'אנחנו הופכים נתוני מפה פתוחים של כל כתובת לבלוק עירוני מיניאטורי. מתנה ייחודית לבית חדש, לעיר הולדת או לטיול בלתי נשכח.',
    ],
    highlights: [
      ['Any address worldwide', 'כל כתובת בעולם'],
      ['Engraved plinth', 'בסיס חרוט'],
      ['Ships in 5 days', 'נשלח תוך 5 ימים'],
    ],
    price: 279,
    colors: ['arctic', 'graphite', 'sand'],
    availability: 'made_to_order',
    tags: ['new'],
    rating: 4.9,
    reviews: 22,
    created: '2026-10-10',
    art: { shape: 'city' },
    spec: { material: 'pla', dims: '150 × 150 × 70 mm', weight: 310, layer: 0.12, hours: 21, finish: 'matte' },
  },
  {
    handle: 'pet-name-tag',
    category: 'personalized',
    en: [
      'Bond Pet Tag',
      'Durable personalized pet ID',
      'A rugged hexagonal ID tag with your pet’s name on the front and your phone number on the back. Silent — no jingle.',
    ],
    he: [
      'תג לחיית מחמד בונד',
      'תג זיהוי עמיד ומותאם אישית',
      'תג זיהוי משושה ועמיד עם שם חיית המחמד בחזית ומספר הטלפון שלכם בגב. שקט — בלי צלצולים.',
    ],
    highlights: [
      ['Name + phone engraving', 'חריטת שם וטלפון'],
      ['Silent, no jingle', 'שקט, בלי צלצול'],
      ['Waterproof', 'עמיד במים'],
    ],
    price: 45,
    colors: ['crimson', 'cobalt', 'signal', 'sage'],
    availability: 'made_to_order',
    rating: 4.7,
    reviews: 129,
    created: '2026-08-02',
    art: { shape: 'tag', variant: 6, text: 'MAX' },
    spec: { material: 'petg', dims: '32 × 32 × 4 mm', weight: 5, layer: 0.12, hours: 1, finish: 'satin' },
  },

  /* ------------------------ Custom designs ------------------------ */
  {
    handle: 'rapid-prototype-service',
    category: 'custom',
    en: [
      'Rapid Prototype — Starter',
      'One part, from your CAD file in 72 h',
      'Upload a STEP or STL file and receive an engineering-grade print within 72 hours, with a free design-for-manufacture review from our engineers.',
    ],
    he: [
      'אב טיפוס מהיר — בסיסי',
      'חלק אחד מקובץ ה-CAD שלכם תוך 72 שעות',
      'העלו קובץ STEP או STL וקבלו הדפסה ברמה הנדסית תוך 72 שעות, כולל סקירת התאמה לייצור ללא עלות מהמהנדסים שלנו.',
    ],
    highlights: [
      ['72-hour turnaround', 'אספקה תוך 72 שעות'],
      ['Free DFM review', 'סקירת DFM ללא עלות'],
      ['PLA, PETG, TPU or resin', 'PLA, PETG, TPU או שרף'],
    ],
    price: 149,
    colors: ['graphite', 'arctic', 'obsidian'],
    availability: 'made_to_order',
    rating: 4.9,
    reviews: 84,
    created: '2026-06-25',
    art: { shape: 'gear', variant: 8 },
    spec: { material: 'petg', dims: 'Up to 200 × 200 × 200 mm', weight: 0, layer: 0.12, hours: 72, finish: 'smooth' },
  },
  {
    handle: 'architectural-model',
    category: 'custom',
    en: [
      'Architectural Massing Model',
      'Presentation-grade site model',
      'From your Revit, Rhino or SketchUp model to a crisp white massing model, ready for client presentations and competitions.',
    ],
    he: [
      'מודל אדריכלי',
      'מודל אתר ברמת הצגה',
      'מהמודל שלכם ב-Revit, Rhino או SketchUp למודל נפחים לבן וחד, מוכן להצגה ללקוחות ולתחרויות.',
    ],
    highlights: [
      ['Scales 1:100 to 1:1000', 'קנה מידה 1:100 עד 1:1000'],
      ['Presentation white', 'לבן להצגה'],
      ['Acrylic cover optional', 'כיסוי אקריליק אופציונלי'],
    ],
    price: 690,
    colors: ['arctic', 'sand'],
    availability: 'made_to_order',
    tags: ['limited'],
    rating: 5.0,
    reviews: 17,
    created: '2026-09-01',
    art: { shape: 'city', variant: 1 },
    spec: { material: 'resin', dims: 'Up to 300 × 300 mm', weight: 0, layer: 0.05, hours: 96, finish: 'smooth' },
  },
  {
    handle: 'replacement-part',
    category: 'custom',
    en: [
      'Replacement Part Reproduction',
      'Broken clip? We’ll reverse-engineer it',
      'Send us a photo and measurements of a broken knob, clip or bracket. We model it, print two copies, and test-fit the design before shipping.',
    ],
    he: [
      'שחזור חלק חילוף',
      'תפס נשבר? נבצע הנדסה הפוכה',
      'שלחו לנו תמונה ומידות של כפתור, תפס או תושבת שבורים. אנחנו ממדלים, מדפיסים שני עותקים ובודקים התאמה לפני המשלוח.',
    ],
    highlights: [
      ['Two copies included', 'כולל שני עותקים'],
      ['3D model file included', 'כולל קובץ מודל תלת-ממדי'],
      ['Fit guarantee', 'אחריות התאמה'],
    ],
    price: 119,
    colors: ['obsidian', 'graphite', 'arctic'],
    availability: 'made_to_order',
    rating: 4.8,
    reviews: 66,
    created: '2026-07-30',
    art: { shape: 'cableBlock', variant: 2 },
    spec: { material: 'petg', dims: 'Up to 150 mm', weight: 0, layer: 0.12, hours: 48, finish: 'satin' },
  },
  {
    handle: 'design-consultation',
    category: 'custom',
    en: [
      'Design Studio Session',
      '60-minute session with a FORMA designer',
      'Bring an idea, a sketch or a problem. In one hour we’ll shape it into a printable concept with renders — credited toward your production order.',
    ],
    he: [
      'מפגש סטודיו עיצוב',
      'מפגש של 60 דקות עם מעצב FORMA',
      'הביאו רעיון, סקיצה או בעיה. בשעה אחת נעצב אותם לקונספט מוכן להדפסה עם הדמיות — והעלות תקוזז מהזמנת הייצור.',
    ],
    highlights: [
      ['Video or in-studio', 'בווידאו או בסטודיו'],
      ['Concept renders included', 'כולל הדמיות קונספט'],
      ['Credited to your order', 'מקוזז מההזמנה'],
    ],
    price: 199,
    colors: ['signal'],
    availability: 'made_to_order',
    tags: ['new'],
    rating: 4.9,
    reviews: 31,
    created: '2026-11-30',
    art: { shape: 'sculpture', variant: 1 },
    spec: { material: 'pla', dims: '—', weight: 0, layer: 0.12, hours: 1, finish: 'matte' },
  },
];

export const PRODUCTS: Product[] = DEFS.map(build);
