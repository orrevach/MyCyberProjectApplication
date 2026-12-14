import type { Localized } from '../commerce/types';

/**
 * DEMO legal copy. Illustrative only — every document must be reviewed and
 * adapted by a qualified lawyer before the store goes live.
 */

export type LegalSlug = 'privacy' | 'terms' | 'shipping' | 'returns' | 'cookies';

export interface LegalSection {
  heading: Localized;
  body: Localized[];
}

export interface LegalDoc {
  updated: string;
  intro: Localized;
  sections: LegalSection[];
}

const s = (enH: string, heH: string, paras: Array<[string, string]>): LegalSection => ({
  heading: { en: enH, he: heH },
  body: paras.map(([en, he]) => ({ en, he })),
});

export const LEGAL: Record<LegalSlug, LegalDoc> = {
  privacy: {
    updated: '2026-12-01',
    intro: {
      en: 'This Privacy Policy explains how FORMA Studio ("FORMA", "we", "us") collects, uses and protects personal information when you visit our website or place an order.',
      he: 'מדיניות פרטיות זו מסבירה כיצד סטודיו FORMA („FORMA”, „אנחנו”) אוסף, משתמש ומגן על מידע אישי בעת ביקור באתר או ביצוע הזמנה.',
    },
    sections: [
      s('Information we collect', 'המידע שאנו אוספים', [
        [
          'Information you provide: name, email address, phone number, shipping address and any details you include in a custom-print request.',
          'מידע שאתם מוסרים: שם, כתובת אימייל, מספר טלפון, כתובת למשלוח וכל פרט שתכללו בבקשה להדפסה בהזמנה אישית.',
        ],
        [
          'Information collected automatically: device and browser type, pages visited and approximate location, collected through essential cookies and similar technologies.',
          'מידע שנאסף באופן אוטומטי: סוג המכשיר והדפדפן, עמודים שנצפו ומיקום משוער, הנאספים באמצעות עוגיות חיוניות וטכנולוגיות דומות.',
        ],
      ]),
      s('How we use information', 'כיצד אנו משתמשים במידע', [
        [
          'To process and deliver orders, respond to custom-design requests, provide customer support and, with your consent, send marketing emails.',
          'לעיבוד ומשלוח הזמנות, מענה לבקשות עיצוב אישיות, מתן שירות לקוחות, ובהסכמתכם — שליחת דיוורים שיווקיים.',
        ],
        [
          'We do not sell personal information. We share it only with service providers (e.g. couriers and payment processors) as needed to fulfil your order.',
          'איננו מוכרים מידע אישי. אנו משתפים אותו רק עם ספקי שירות (כגון חברות שילוח וסולקי תשלומים) ככל הנדרש לביצוע ההזמנה.',
        ],
      ]),
      s('Data retention & security', 'שמירת מידע ואבטחה', [
        [
          'We retain order records for as long as required by applicable tax and consumer-protection law, and protect data using industry-standard safeguards.',
          'אנו שומרים רשומות הזמנה כל עוד הדבר נדרש על פי דיני המס והגנת הצרכן החלים, ומגנים על המידע באמצעים מקובלים בתעשייה.',
        ],
      ]),
      s('Your rights', 'הזכויות שלכם', [
        [
          'Depending on your location (including under the Israeli Privacy Protection Law and the EU GDPR), you may request access to, correction of, or deletion of your personal data by contacting privacy@forma.example.',
          'בהתאם למקום מגוריכם (לרבות לפי חוק הגנת הפרטיות הישראלי וה-GDPR האירופי), תוכלו לבקש לעיין במידע, לתקנו או למחקו בפנייה לכתובת privacy@forma.example.',
        ],
      ]),
      s('This demo store', 'חנות הדגמה זו', [
        [
          'In this demonstration, cart contents, orders and form submissions are stored only in your browser’s local storage and are never transmitted to a server.',
          'בהדגמה זו, תוכן העגלה, ההזמנות והטפסים נשמרים רק באחסון המקומי של הדפדפן שלכם ואינם נשלחים לשום שרת.',
        ],
      ]),
    ],
  },
  terms: {
    updated: '2026-12-01',
    intro: {
      en: 'These Terms & Conditions govern your use of the FORMA website and any purchase you make from us. By using the site you agree to these terms.',
      he: 'תנאים אלה חלים על השימוש באתר FORMA ועל כל רכישה שתבצעו. השימוש באתר מהווה הסכמה לתנאים.',
    },
    sections: [
      s('Products & pricing', 'מוצרים ומחירים', [
        [
          'All prices are shown in Israeli New Shekels (ILS) and include VAT unless stated otherwise. Because every item is printed to order, slight variations in colour and layer texture are a natural part of the process and not a defect.',
          'כל המחירים מוצגים בשקלים חדשים וכוללים מע״מ אלא אם צוין אחרת. מאחר שכל פריט מודפס בהזמנה, הבדלים קלים בגוון ובמרקם השכבות הם חלק טבעי מהתהליך ואינם פגם.',
        ],
      ]),
      s('Orders', 'הזמנות', [
        [
          'An order is accepted once we send a confirmation. We may cancel an order in case of a pricing error or if an item cannot be produced, in which case you will receive a full refund.',
          'הזמנה מתקבלת עם שליחת אישור מאיתנו. אנו רשאים לבטל הזמנה במקרה של טעות במחיר או אם לא ניתן לייצר את הפריט, ובמקרה כזה יינתן החזר מלא.',
        ],
      ]),
      s('Custom work & intellectual property', 'עבודות בהזמנה וקניין רוחני', [
        [
          'When you submit files or designs, you confirm you have the right to reproduce them. FORMA retains the rights to its original product designs; custom designs created for you are licensed for your personal use unless agreed otherwise in writing.',
          'בהעלאת קבצים או עיצובים אתם מאשרים שיש לכם הזכות לשכפלם. FORMA שומרת על הזכויות בעיצובי המוצרים המקוריים שלה; עיצובים שנוצרו עבורכם מורשים לשימושכם האישי אלא אם הוסכם אחרת בכתב.',
        ],
      ]),
      s('Liability', 'אחריות', [
        [
          'To the extent permitted by law, FORMA’s liability is limited to the purchase price of the product concerned. Nothing in these terms limits your statutory consumer rights.',
          'ככל שהדין מתיר, אחריות FORMA מוגבלת למחיר הרכישה של המוצר הרלוונטי. אין בתנאים אלה כדי לגרוע מזכויותיכם כצרכנים על פי דין.',
        ],
      ]),
      s('Governing law', 'דין חל', [
        [
          'These terms are governed by the laws of the State of Israel, and the competent courts in Tel Aviv-Jaffa shall have exclusive jurisdiction.',
          'על תנאים אלה יחולו דיני מדינת ישראל, ולבתי המשפט המוסמכים בתל אביב-יפו תהיה סמכות שיפוט ייחודית.',
        ],
      ]),
    ],
  },
  shipping: {
    updated: '2026-12-01',
    intro: {
      en: 'Every FORMA object is printed to order in our Tel Aviv studio. Production and delivery times below are estimates.',
      he: 'כל אובייקט של FORMA מודפס בהזמנה בסטודיו שלנו בתל אביב. זמני הייצור והמשלוח שלהלן הם הערכה.',
    },
    sections: [
      s('Production time', 'זמן ייצור', [
        [
          'Standard items ship within 1–2 business days. Personalised and made-to-order items ship within 3–5 business days. Custom projects follow the timeline in your quote.',
          'מוצרים סטנדרטיים נשלחים תוך 1–2 ימי עסקים. מוצרים מותאמים אישית ומיוצרים בהזמנה נשלחים תוך 3–5 ימי עסקים. פרויקטים בהזמנה אישית לפי לוח הזמנים בהצעת המחיר.',
        ],
      ]),
      s('Delivery options (Israel)', 'אפשרויות משלוח (ישראל)', [
        [
          'Standard delivery (3–5 business days): ₪25, free on orders over ₪300. Express courier (1–2 business days): ₪49. Studio pickup in Tel Aviv: free.',
          'משלוח רגיל (3–5 ימי עסקים): ₪25, חינם בהזמנות מעל ₪300. שליח אקספרס (1–2 ימי עסקים): ₪49. איסוף מהסטודיו בתל אביב: חינם.',
        ],
      ]),
      s('International shipping', 'משלוחים בינלאומיים', [
        [
          'We ship to selected countries. Rates and duties are calculated at checkout; import duties are the responsibility of the recipient.',
          'אנו שולחים למדינות נבחרות. התעריפים והמכסים מחושבים בקופה; מכסי יבוא חלים על המקבל.',
        ],
      ]),
      s('Damaged parcels', 'חבילות פגומות', [
        [
          'If your order arrives damaged, contact us within 5 days of delivery with a photo. Each case is reviewed individually.',
          'אם ההזמנה הגיעה פגומה, פנו אלינו תוך 5 ימים ממועד המסירה עם תמונה. כל פנייה נבדקת לגופה.',
        ],
      ]),
    ],
  },
  returns: {
    updated: '2026-12-01',
    intro: {
      en: 'We want you to love your FORMA object. If something isn’t right, here is how returns and refunds work.',
      he: 'אנחנו רוצים שתאהבו את האובייקט שלכם. אם משהו לא בסדר, כך עובדות החזרות והחזרים.',
    },
    sections: [
      s('Standard items', 'מוצרים סטנדרטיים', [
        [
          'Unused standard items may be returned within 5 days of delivery in their original packaging. Refunds are issued to the original payment method within 14 days of receiving the return.',
          'ניתן להחזיר מוצרים סטנדרטיים שלא נעשה בהם שימוש תוך 5 ימים ממועד המסירה באריזתם המקורית. ההחזר יינתן לאמצעי התשלום המקורי תוך 14 יום מקבלת ההחזרה.',
        ],
      ]),
      s('Personalised & custom items', 'מוצרים מותאמים אישית ובהזמנה', [
        [
          'Personalised and custom-made items are produced specifically for you and cannot be returned unless they are defective, subject to applicable consumer-protection law.',
          'מוצרים מותאמים אישית ובהזמנה מיוצרים במיוחד עבורכם ואינם ניתנים להחזרה אלא אם הם פגומים, בכפוף לדיני הגנת הצרכן החלים.',
        ],
      ]),
      s('Cancellation under Israeli law', 'ביטול עסקה לפי הדין הישראלי', [
        [
          'In accordance with the Israeli Consumer Protection Law, you may cancel a distance-sale transaction within 14 days; a cancellation fee of up to 5% or ₪100 (the lower) may apply.',
          'בהתאם לחוק הגנת הצרכן, ניתן לבטל עסקת מכר מרחוק תוך 14 יום; ייתכן שיחולו דמי ביטול של עד 5% או ₪100, הנמוך מביניהם.',
        ],
      ]),
      s('Product durability', 'עמידות המוצרים', [
        [
          '3D-printed objects are made of plastic and may wear, fade, bend or break over time, especially with heat, sunlight or heavy use. We do not guarantee the lifespan of any product beyond what applicable law requires.',
          'מוצרים בהדפסת תלת-ממד עשויים מפלסטיק ועלולים להישחק, לדהות, להתעקם או להישבר עם הזמן, במיוחד בחום, בשמש או בשימוש אינטנסיבי. איננו מתחייבים לאורך חיים של מוצר מעבר למה שהדין מחייב.',
        ],
      ]),
    ],
  },
  cookies: {
    updated: '2026-12-01',
    intro: {
      en: 'This Cookie Policy explains how FORMA uses cookies and similar technologies such as local storage.',
      he: 'מדיניות עוגיות זו מסבירה כיצד FORMA משתמשת בעוגיות ובטכנולוגיות דומות כגון אחסון מקומי.',
    },
    sections: [
      s('Essential storage', 'אחסון חיוני', [
        [
          'We use local storage to remember your cart, your language preference and (in this demo) your simulated orders. These are required for the site to function and cannot be switched off.',
          'אנו משתמשים באחסון מקומי כדי לזכור את העגלה, את השפה המועדפת, ובהדגמה זו — את ההזמנות המדומות. אלה נדרשים לפעולת האתר ולא ניתן לכבותם.',
        ],
      ]),
      s('Analytics & marketing', 'ניתוח ושיווק', [
        [
          'This demo does not use analytics or marketing cookies. A live store would request your consent before setting any non-essential cookies.',
          'הדגמה זו אינה משתמשת בעוגיות ניתוח או שיווק. חנות פעילה תבקש את הסכמתכם לפני הצבת עוגיות שאינן חיוניות.',
        ],
      ]),
      s('Managing cookies', 'ניהול עוגיות', [
        [
          'You can clear stored data at any time from your browser settings. Doing so will empty your cart and reset your language preference.',
          'ניתן למחוק את המידע השמור בכל עת דרך הגדרות הדפדפן. פעולה זו תרוקן את העגלה ותאפס את העדפת השפה.',
        ],
      ]),
    ],
  },
};
