import type { Collection, FilamentColor, ShippingMethod } from '../types';

export const COLORS: FilamentColor[] = [
  { key: 'obsidian', name: { en: 'Obsidian', he: 'אובסידיאן' }, hex: '#1c1d21' },
  { key: 'arctic', name: { en: 'Arctic White', he: 'לבן ארקטי' }, hex: '#ecebe6' },
  { key: 'graphite', name: { en: 'Graphite', he: 'גרפיט' }, hex: '#6b6e75' },
  { key: 'signal', name: { en: 'Signal Orange', he: 'כתום סיגנל' }, hex: '#ff5b1f' },
  { key: 'cobalt', name: { en: 'Cobalt', he: 'קובלט' }, hex: '#2f5bea' },
  { key: 'sage', name: { en: 'Sage', he: 'מרווה' }, hex: '#8fa58a' },
  { key: 'sand', name: { en: 'Sand', he: 'חול' }, hex: '#d9c4a3' },
  { key: 'crimson', name: { en: 'Crimson', he: 'ארגמן' }, hex: '#c3283b' },
  { key: 'lavender', name: { en: 'Lavender', he: 'לבנדר' }, hex: '#a99be0' },
  { key: 'gold', name: { en: 'Silk Gold', he: 'זהב משי' }, hex: '#c9a14a' },
];

export const COLLECTIONS: Collection[] = [
  {
    handle: 'gadgets',
    title: { en: 'Gadgets', he: 'גאדג׳טים' },
    description: {
      en: 'Clever little machines for everyday carry and play.',
      he: 'מכונות קטנות וחכמות לשימוש יומיומי ולמשחק.',
    },
    art: { shape: 'gear' },
  },
  {
    handle: 'desk',
    title: { en: 'Desk Accessories', he: 'אביזרי שולחן' },
    description: {
      en: 'Architectural pieces that bring order to your workspace.',
      he: 'פריטים אדריכליים שמכניסים סדר לסביבת העבודה.',
    },
    art: { shape: 'pencilCup' },
  },
  {
    handle: 'gaming',
    title: { en: 'Gaming Accessories', he: 'אביזרי גיימינג' },
    description: {
      en: 'Stands, docks and towers engineered for your setup.',
      he: 'מעמדים, עגינות ומגדלים שתוכננו לעמדה שלכם.',
    },
    art: { shape: 'controllerStand' },
  },
  {
    handle: 'phone',
    title: { en: 'Phone Accessories', he: 'אביזרי טלפון' },
    description: {
      en: 'Precision stands, docks and grips for your devices.',
      he: 'מעמדים, עגינות ואחיזות מדויקים למכשירים שלכם.',
    },
    art: { shape: 'phoneStand' },
  },
  {
    handle: 'organization',
    title: { en: 'Organization', he: 'ארגון וסידור' },
    description: {
      en: 'Modular systems for cables, drawers and walls.',
      he: 'מערכות מודולריות לכבלים, מגירות וקירות.',
    },
    art: { shape: 'drawers' },
  },
  {
    handle: 'decor',
    title: { en: 'Decorative', he: 'עיצוב ונוי' },
    description: {
      en: 'Parametric objects grown layer by layer.',
      he: 'אובייקטים פרמטריים שנבנים שכבה אחר שכבה.',
    },
    art: { shape: 'vase' },
  },
  {
    handle: 'personalized',
    title: { en: 'Personalized Prints', he: 'הדפסות מותאמות אישית' },
    description: {
      en: 'Your name, your words, printed into form.',
      he: 'השם שלכם, המילים שלכם, מודפסים לצורה.',
    },
    art: { shape: 'nameplate', text: 'FORMA' },
  },
  {
    handle: 'custom',
    title: { en: 'Custom Designs', he: 'עיצובים בהזמנה' },
    description: {
      en: 'Prototypes, models and parts made to your spec.',
      he: 'אבות טיפוס, מודלים וחלקים לפי המפרט שלכם.',
    },
    art: { shape: 'city' },
  },
];

export const SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: 'standard',
    title: { en: 'Standard delivery', he: 'משלוח רגיל' },
    eta: { en: '3–5 business days', he: '3–5 ימי עסקים' },
    price: 25,
  },
  {
    id: 'express',
    title: { en: 'Express courier', he: 'שליח אקספרס' },
    eta: { en: '1–2 business days', he: '1–2 ימי עסקים' },
    price: 49,
  },
  {
    id: 'pickup',
    title: { en: 'Studio pickup — Tel Aviv', he: 'איסוף מהסטודיו — תל אביב' },
    eta: { en: 'Ready in 24 hours', he: 'מוכן תוך 24 שעות' },
    price: 0,
  },
];

/** Orders at or above this subtotal ship free (standard). */
export const FREE_SHIPPING_THRESHOLD = 300;

export const colorByKey = (key: string) => COLORS.find((c) => c.key === key);
