#!/usr/bin/env python3
"""Builds Orly Kadosh's multi-page draft (round 3, 30.11.2026) into work/orly-kadosh/.
Run: python3 _src/orly-kadosh/build.py   (from the dla-site repo root)
Pages: / , /laser/ , /bodyfx/ , /nails-pedicure/ , /about/
Folder starts with "_" so GitHub Pages (Jekyll) does not publish it."""
import json, os, urllib.parse

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'work', 'orly-kadosh')
BASE = 'https://dlaleads.com/work/orly-kadosh/'
PHONE = '972526761141'
DRAFT = True  # draft ribbon + noindex; set False at go-live

def wa(text):
    return f'https://wa.me/{PHONE}?text=' + urllib.parse.quote(text)

# ---------- icons ----------
I = {
 'wa': '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
 'tel': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg>',
 'ig': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
 'menu': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
 'x': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 'snow': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3.5l3 2 3-2M9 20.5l3-2 3 2"/></svg>',
 'bolt': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7Z"/></svg>',
 'heart': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7.5-4.6-9.3-9.2C1.5 7.4 3.7 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.5 0 5.7 3.4 4.5 6.8C19.5 15.4 12 20 12 20Z"/></svg>',
 'tag': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
 'waves': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/></svg>',
 'palette': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18"/></svg>',
 'clock': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 'check': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
 'star': '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3 6.6 7 .7-5.3 4.8 1.6 7L12 17.5 5.7 21l1.6-7L2 9.3l7-.7Z"/></svg>',
 'arrows': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6-6 6 6 6M15 6l6 6-6 6"/></svg>',
 'woman': '<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="23" fill="#C7DFE1"/><path d="M14 22c0-7 4-11 9-11s9 4 9 11c0 4 1 6 2 8H12c1-2 2-4 2-8Z" fill="#3F6B70" opacity=".9"/><circle cx="23" cy="20" r="6.2" fill="#F3E3D3"/><path d="M10 46c1-8 6-12 13-12s12 4 13 12Z" fill="#3F6B70"/></svg>',
 'man': '<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="23" fill="#C7DFE1"/><circle cx="23" cy="19" r="6.6" fill="#F3E3D3"/><path d="M16.4 18c0-5 3-7.6 6.6-7.6s6.6 2.6 6.6 7.6c-1.5-2.2-3.8-3-6.6-3s-5.1.8-6.6 3Z" fill="#1E2B2B"/><path d="M10 46c1-8 6-12 13-12s12 4 13 12Z" fill="#1E2B2B"/></svg>',
}

NAV = [('', 'בית', 'home'), ('laser/', 'לייזר', 'laser'), ('bodyfx/', 'BodyFX', 'bodyfx'),
       ('pedicure/', 'פדיקור מקצועי', 'nails'), ('about/', 'אודות', 'about')]
NAV_SUB = {'home': 'עמוד הבית', 'laser': 'הסרת שיער לנשים ולגברים', 'bodyfx': 'מיצוק ושיפור מראה הצלוליט',
           'nails': 'טיפול מקצועי בכף הרגל', 'about': 'נעים להכיר'}

HOURS = [('א׳, ב׳, ד׳, ה׳', '09:00 עד 20:00'), ('שלישי', '17:00 עד 20:00'), ('שישי', '09:00 עד 14:00'), ('שבת', 'סגור')]
WAZE = 'https://waze.com/ul?q=' + urllib.parse.quote('ענת גוב קריית אונו')

FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500&family=IBM+Plex+Sans+Hebrew:wght@300;400;500;600&display=swap" rel="stylesheet">'

BUSINESS = {"@type": "BeautySalon", "@id": BASE + "#clinic", "name": "אור לי קדוש | קליניקה להסרת שיער בלייזר",
 "url": BASE, "image": BASE + "img/hero-laser.jpg", "logo": BASE + "img/logo-dark.png",
 "telephone": "+972-52-676-1141",
 "address": {"@type": "PostalAddress", "streetAddress": "ענת גוב", "addressLocality": "קריית אונו", "addressCountry": "IL"},
 "areaServed": ["קריית אונו", "גני תקווה", "יהוד", "אור יהודה", "פתח תקווה", "רמת גן"],
 "openingHoursSpecification": [
  {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Sunday", "Monday", "Wednesday", "Thursday"], "opens": "09:00", "closes": "20:00"},
  {"@type": "OpeningHoursSpecification", "dayOfWeek": "Tuesday", "opens": "17:00", "closes": "20:00"},
  {"@type": "OpeningHoursSpecification", "dayOfWeek": "Friday", "opens": "09:00", "closes": "14:00"}],
 "sameAs": ["https://www.instagram.com/orly_kadosh/"]}

# ---------- shared content ----------
SOLE = ('check', 'רק אני מטפלת', 'מהטיפול הראשון ועד האחרון, רק אני מטפלת בך.')  # Orly 2.12 voice: only 'רק אני מטפלת', no 'מטפלת קבועה'
WHY = [  # Orly's own text, 30.11 16:19
 ('snow', '0% כאב, 100% נוחות', 'מערכת הקירור של ה-Triton הופכת את הטיפול לרגוע ונעים.'),
 ('bolt', 'פחות טיפולים, תוצאות מהירות', 'טכנולוגיה עוצמתית שמתאימה למגוון גווני עור.'),
 ('heart', 'יחס אישי, לא פס ייצור', 'קליניקה שבה את מקבלת את כל תשומת הלב.'),
 ('tag', 'שקיפות מלאה', 'המחיר שראית הוא המחיר שתשלמי. בלי כוכביות ובלי הפתעות.'),
]
TRITON = [  # Orly's own text, 30.11 16:25
 ('waves', 'פחות טיפולים, תוצאות מהירות', 'משלב 2 אורכי גל במקביל לטיפול מדויק בזקיקים בעומקים שונים.'),
 ('snow', 'טיפול נעים וללא כאב', 'מערכת קירור מתקדמת שמרגיעה את העור ברציפות לאורך כל הטיפול.'),
 ('palette', 'מתאים לכל גווני העור', 'יעיל ובטוח לכל גוון עור (באישור FDA), גם לשיער עקשן וגם לעדין.'),
 ('clock', 'מהיר וחסכוני בזמן', 'ידית רחבה שמכסה שטח גדול ומקצרת משמעותית את משך הטיפול.'),
]
REVIEWS = [  # all from her easy.co.il page (checked 1.12.2026); "Apple User" left out (no name)
 ('woman', 'Eden Y.', 'דצמבר 2026', 'התאכזבתי מאוד מטיפולי לייזר במקומות אחרים, ואז מצאתי את אור לי. בכל טיפול היא מקבלת אותי בחום ומתאימה לי אישית את טיפולי הלייזר, וכמובן שיש תוצאות ואני מרוצה ביותר!'),
 ('woman', 'Gal R.', 'מרץ 2025', 'חוויה מדהימה! השירות היה מקצועי, אדיב וסופר נעים. אורלי דאגה להסביר כל שלב בתהליך, מה שהפך את הכל להרבה יותר רגוע ונוח. התוצאות כבר נראות אחרי כמה טיפולים, והכי כיף, בלי כאבים מיותרים!'),
 ('woman', 'טליה כ.', 'מרץ 2026', 'ממליצה מכל הלב. שירות מקצועי, יחס אישי והמון תשומת לב לפרטים הקטנים. כיף לפגוש את אור לי שעושה את העבודה שלה מכל הלב.'),
 ('man', 'אילן', 'נובמבר 2025', 'חוויה אחרת לגמרי, ברמה הכי גבוהה שיש. אינטימית ומפנקת, מקצועית, יחס אישי ותוצאות מצוינות. בדיוק מה שחיפשתי.'),
 ('woman', 'Noy K.', 'מרץ 2025', 'אחרי הרבה ניסיונות במקומות אחרים, זאת הפעם הראשונה שבאמת ראיתי תוצאות. והיחס מדהים!'),
 ('man', 'Guy N.', 'אפריל 2025', 'אלופה. בתור אחד שממש סובל מכל התחום הזה, הלכתי אליה והיה ממש טוב. ממליץ בחום!'),
 ('woman', 'שיר', 'ינואר 2026', 'אור לי אלופה! הכי טובה בתחום, מקצועית וחמה.'),
]
BEFORE_COME = ('מה עושים לפני שמגיעים לטיפול לייזר?',
 ['מגלחים את האזור יום לפני הטיפול. בשבועות שלפני לא עושים שעווה, פינצטה או אפילציה.',
  'מגיעים עם עור נקי, בלי קרם, דאודורנט או איפור על האזור.',
  'נמנעים משיזוף ומחשיפה חזקה לשמש לפני הטיפול.',
  'מספרים לי על תרופות, רגישויות או טיפולים קודמים בעור.',
  'את ההנחיות המדויקות לאזור שלך תקבלי ממני בוואטסאפ לפני התור.'])
FAQ_LASER = [
 BEFORE_COME,
 ('מתי לא ניתן לבצע טיפול להסרת שיער בלייזר?', ('כדי להבטיח טיפול בטוח ויעיל, ישנם מצבים שבהם לא ניתן לבצע טיפול בלייזר או שיש צורך לדחותו:',  # Orly's own text, 2.12 12:01
  ['במהלך היריון.', 'במקרה של שיזוף טרי או כוויות שמש.', 'כאשר קיימים פצעים פתוחים, דלקות או זיהומים באזור הטיפול.', 'במקרים של מחלות עור פעילות באזור המטופל.',
   'בעת שימוש בתרופות מסוימות המגבירות רגישות לאור.', 'באזורי עור עם קעקועים.', 'במצבים רפואיים מסוימים המחייבים אישור רפואי.'],
  'חשוב לי לשמור על בריאות העור שלך! לפני תחילת הטיפול מתבצעת התאמה אישית ובדיקת התאמה, כדי להבטיח טיפול מקצועי, בטוח ומותאם לצרכים שלך.')),
 ('זה כואב?', 'רוב המטופלות מתארות תחושה של חום קל. מערכת הקירור מרגיעה את העור ברציפות לאורך כל הטיפול, כך שהטיפול נעים הרבה יותר ממה שמצפים.'),
 ('אני חייבת לקנות סדרה?', 'לא. אין אצלי סדרות כובלות. באים לטיפול, רואים תוצאה, וממשיכים כשמתאים לך.'),
 ('אפשר לעשות לייזר בקיץ?', 'כן. עם הטכנולוגיה בקליניקה אפשר להמשיך גם בקיץ. בשיחה לפני הטיפול נעבור יחד על מה חשוב לשים לב אליו.'),
 ('יש אדמומיות אחרי הטיפול?', 'אדמומיות קלה אחרי לייזר היא תגובה נורמלית ועוברת מהר. תקבלי ממני הנחיות פשוטות לטיפוח בבית.'),
 ('גם גברים מגיעים?', 'בהחלט! הקליניקה מעניקה מגוון טיפולים לנשים ולגברים כאחד, תוך התאמת הטיפול לצרכים האישיים של כל לקוח ולקוחה, באווירה נעימה, מקצועית ודיסקרטית.'),  # Orly 2.12 16:56
]
FAQ_HOME = FAQ_LASER[:4] + [
 ('איך קובעים תור?', 'הכי פשוט בוואטסאפ. כתבי לי מה מעניין אותך ומתי נוח לך, ואחזור אלייך עם מועד. הקליניקה ברחוב ענת גוב בקריית אונו, פתוחה בימים א׳, ב׳, ד׳ ו-ה׳ 09:00 עד 20:00, בשלישי 17:00 עד 20:00 ובשישי עד 14:00.')]
FAQ_BODYFX = [  # Orly 2.12: answers only from the BodyFX brochure she photographed; never mention surgery or recovery
 ('למי מתאים טיפול BodyFX?', 'הטיפול מתאים לנשים ולגברים שרוצים להצר היקפים, לשפר משמעותית את מראה הצלוליט, להפחית מצבורי שומן לא רצויים ולמצק את העור. בשיחת ההתאמה לפני הטיפול נבדוק יחד את האזור, את מצב העור ואת המטרה שלך, ונבנה סדרה שמותאמת אישית אלייך.'),  # Orly 2.12 20:52 + 21:07 asked for it; wording built from her brochure
 ('איך פועל הטיפול ב-BodyFX?', 'BodyFX משלב טכנולוגיות ושיטות מוכחות קלינית התורמות להשגת התוצאות הטובות ביותר בעיצוב ובחיטוב הגוף. הטיפול משלב אנרגיית גלי רדיו לחימום הרקמות העמוקות באמצעות פולסים עם אנרגיית ואקום סינרגטית, ויחד הם מעניקים את התוצאות המרביות לטווח הארוך.'),
 ('כמה טיפולים כלולים בסדרת טיפולים?', 'מומלץ לעבור טיפול פעם בשבוע. מספר הטיפולים בסדרה עשוי להשתנות ממטופל למטופל, שכן כל סדרה נקבעת באופן אישי לכל מטופל בהתאם לגילו, למצב העור שלו ולצרכים שלו. ממוצע מספר הטיפולים הנדרש הוא כ-6 טיפולים.'),
 ('האם הטיפול בטוח?', 'הטיפולים באנרגיית RF מועברים על ידי רצף פעימות של מיליון מחזורים בשנייה, זוהי הטכנולוגיה הבטוחה ביותר כיום בזכות בקרת טמפרטורה תמידית שמעניקה את מלוא השליטה על הטמפרטורה הרצויה. מטופלים רבים מדווחים על חוויית טיפול נעימה.'),
 ('האם הטיפול כואב?', 'לקוחות מעידים שהטיפולים נעימים ונוחים. במהלך הטיפול תיתכן תחושה של חום, ולאחריו תיתכן אדמומיות קלה שנעלמת לאחר מספר שעות.'),
]

def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

# ---------- building blocks ----------
def head(page, title, desc, path, extra_ld):
    rp = '../' if path else ''
    robots = '<meta name="robots" content="noindex,nofollow">' if DRAFT else ''
    lds = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>\n' for x in extra_ld)
    return f'''<!doctype html>
<html lang="he" dir="rtl"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
{robots}
<meta name="description" content="{desc}">
<link rel="canonical" href="{BASE}{path}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{BASE}img/hero-laser.jpg"><meta property="og:locale" content="he_IL"><meta property="og:type" content="website">
<meta name="theme-color" content="#FAF6F0">
<link rel="icon" type="image/png" href="{rp}img/logo-dark.png">
{FONTS}
<link rel="stylesheet" href="{rp}site.css?v=0312h">
<script>(function(){{var c=new URLSearchParams(location.search).get("c");document.documentElement.dataset.c=(c&&/^[a-d]$/.test(c))?c:"d"}})()</script>
{lds}</head>
<body>
'''

def header(page, path, wa_text):
    rp = '../' if path else ''
    ribbon = f'<div class="ribbon">טיוטת אתר שהכנו במיוחד עבור אור לי · <a href="https://dlaleads.com">DLA</a></div>\n' if DRAFT else ''
    def cur(k): return ' aria-current="page"' if k == page else ''
    nav = ''.join(f'<li><a href="{rp}{h or "./"}"{cur(k)}>{t}</a></li>' for h, t, k in NAV)
    dnav = ''.join(f'<li><a href="{rp}{h or "./"}"{cur(k)}>{t}<small>{NAV_SUB[k]}</small></a></li>' for h, t, k in NAV)
    return f'''{ribbon}<header id="hdr">
 <div class="wrap bar">
  <a class="brand" href="{rp or "./"}" aria-label="אור לי קדוש, לעמוד הבית">
   <img src="{rp}img/logo-dark.png" alt="" width="599" height="589">
   <span><b>אור לי קדוש</b><small>קליניקה להסרת שיער בלייזר</small></span>
  </a>
  <nav aria-label="ניווט ראשי"><ul class="nav">{nav}</ul></nav>
  <a class="btn solid" href="{wa(wa_text)}" target="_blank" rel="noopener">{I['wa']}<span>לתיאום תור</span></a>
  <button class="burger" id="burger" aria-label="פתיחת תפריט" aria-expanded="false" aria-controls="drawer">{I['menu']}</button>
 </div>
</header>
<div class="scrim" id="scrim"></div>
<aside class="drawer" id="drawer" aria-label="תפריט" aria-hidden="true" inert>
 <div class="top"><img src="{rp}img/logo-dark.png" alt="אור לי קדוש" width="599" height="589"><button class="x" id="drawer-x" aria-label="סגירת התפריט">{I['x']}</button></div>
 <nav aria-label="תפריט צד"><ul>{dnav}</ul></nav>
 <div class="ctas"><a class="btn solid" href="{wa(wa_text)}" target="_blank" rel="noopener">{I['wa']}לתיאום תור בוואטסאפ</a><a class="btn line" href="tel:+972526761141">{I['tel']}<bdi dir="ltr">052-676-1141</bdi></a></div>
</aside>
<main id="top">
'''

def footer(path, wa_text):
    rp = '../' if path else ''
    links = ''.join(f'<li><a href="{rp}{h or "./"}">{t}</a></li>' for h, t, k in NAV)
    return f'''</main>
<footer>
 <div class="wrap">
  <div class="f-grid">
   <div class="brand"><img src="{rp}img/logo-dark.png" alt="" width="599" height="589"><span><b>אור לי קדוש</b><small>ענת גוב, קריית אונו · א׳, ב׳, ד׳, ה׳ 09:00 עד 20:00 · ג׳ 17:00 עד 20:00 · ו׳ עד 14:00</small></span></div>
   <div class="f-links">
    <a href="https://www.instagram.com/orly_kadosh/" target="_blank" rel="noopener">{I['ig']}אינסטגרם <bdi dir="ltr">orly_kadosh</bdi></a>
    <a href="{wa(wa_text)}" target="_blank" rel="noopener">{I['wa']}וואטסאפ</a>
    <a href="tel:+972526761141">{I['tel']}<bdi dir="ltr">052-676-1141</bdi></a>
   </div>
  </div>
  <ul class="f-nav">{links}</ul>
  <div class="credit"><span>© אור לי קדוש</span><span>{"טיוטת אתר מאת" if DRAFT else "אתר מאת"} <a href="https://dlaleads.com">DLA</a></span></div>
 </div>
</footer>
<a class="fab" href="{wa(wa_text)}" target="_blank" rel="noopener" aria-label="לתיאום תור בוואטסאפ">{I['wa']}<span>לתיאום תור</span></a>
<script src="{rp}site.js?v=0312h" defer></script>
</body>
</html>
'''

def hero(kicker, h1, lead, img, alt, wa_text, trust=True, w=768, h=1356, pos='50% 50%'):
    tr = ''
    if trust:
        tr = f'''<ul class="trust" aria-label="למה לבחור בקליניקה">
    <li>{I['star']}ביקורות מצוינות באיזי</li>
    <li>{I['snow']}קירור לאורך כל הטיפול</li>
    <li>{I['check']}בלי סדרות כובלות</li>
    <li>{I['heart']}רק אני מטפלת</li>
   </ul>'''
    return f'''<section class="hero">
 <div class="wrap hero-grid">
  <div>
   <p class="kicker">{kicker}</p>
   <h1>{h1}</h1>
   <p class="lead">{lead}</p>
   <div class="ctas">
    <a class="btn solid" href="{wa(wa_text)}" target="_blank" rel="noopener">{I['wa']}לתיאום תור בוואטסאפ</a>
    <a class="btn line" href="tel:+972526761141">{I['tel']}להתקשר</a>
   </div>
   {tr}
  </div>
  <div class="hero-pic"><div class="main"><img src="{img}" alt="{alt}" width="{w}" height="{h}" fetchpriority="high" style="object-position:{pos}"></div></div>
 </div>
</section>
'''

def points_ul(items, wide_first=False):
    return '<ul class="points">' + ''.join(f'<li class="reveal{" wide" if (wide_first and k == 0) else ""}"><span class="ic">{I[ic]}</span><b>{t}</b><span>{d}</span></li>' for k, (ic, t, d) in enumerate(items)) + '</ul>'

def why(rp, bg=''):
    return f'''<section id="why"{bg}>
 <div class="wrap why-grid">
  <div class="pic reveal"><img src="{rp}img/orly-treating.jpg" alt="אור לי מטפלת במטופלת עם ידית הלייזר של ה-Triton בקליניקה" width="1176" height="2042" loading="lazy" style="object-position:50% 40%"></div>
  <div>
   <p class="kicker">למה אצלי</p>
   <h2>למה דווקא אצל אור&nbsp;לי</h2>
   {points_ul([SOLE] + WHY, wide_first=True)}
  </div>
 </div>
</section>
'''

def triton(rp, bg=' class="sand"'):
    return f'''<section id="triton"{bg}>
 <div class="wrap tri-grid">
  <div>
   <p class="kicker">המכשיר</p>
   <h2>למה InMode Triton</h2>
   <p class="lead" style="margin-top:14px">הלייזר בקליניקה הוא InMode Triton עם ידית DIOLAZE XL ומערכת קירור מתקדמת.</p>
   {points_ul(TRITON)}
  </div>
  <div class="pic reveal"><img src="{rp}img/triton-device.jpg" alt="מכשיר הלייזר InMode Triton בחדר הטיפולים של הקליניקה" width="1050" height="1400" loading="lazy"></div>
 </div>
</section>
'''

def results(rp, bg=' class="aquabg"'):
    # Orly 30.11 18:38 (her friend): too cluttered -> one swipeable carousel instead of stacked photos
    T = '<span class="tag b" aria-hidden="true">לפני</span><span class="tag a" aria-hidden="true">אחרי</span>'
    def slide(inner, cap, tags=True):
        return f'<figure class="ba-slide"><div class="im"><div class="imw">{inner}{T if tags else ""}</div></div><figcaption>{cap}</figcaption></figure>'
    def img(src, w, h, alt):
        return f'<img src="{rp}img/{src}" alt="{alt}" width="{w}" height="{h}" decoding="async">'
    slides = [
        cmp_slide(rp, 'ba-before.jpg', 'ba-after.jpg', 434, 500, 'בית שחי', 'בית שחי'),
        slide(img('ba-groin.jpg', 1320, 1195, 'מפשעה לפני ואחרי טיפולי לייזר'), 'מפשעה'),
        slide(img('ba-face.jpg', 1400, 1001, 'אזור הלחי לפני ואחרי טיפולי לייזר'), 'פנים'),
        slide(img('ba-belly.jpg', 1312, 1199, 'בטן לפני ואחרי טיפולי לייזר'), 'בטן'),
        slide(img('ba-nape.jpg', 1312, 860, 'עורף לפני ואחרי טיפולי לייזר'), 'עורף'),
        # Orly 1.12 10:11 (from her friend): another legs before/after
        slide(img('ba-legs-2.jpg', 1148, 1048, 'שוקיים לפני ואחרי טיפולי לייזר'), 'שוקיים'),
    ]
    return car('results', 'לפני ואחרי', 'תוצאות אמיתיות מהקליניקה', 'החליקי כדי לראות עוד תוצאות.', slides, bg,
               'התוצאות משתנות מאדם לאדם, לפי סוג העור והשיער.')

def cmp_slide(rp, before, after, w, h, alt, cap, hint='גררי את החץ כדי להשוות', tx='טיפולי לייזר'):
    # Orly 1.12 17:53 (her friend): photos that can't be enlarged -> before/after slider with an arrow handle
    return (f'<figure class="ba-slide"><div class="im"><div class="cmp" data-cmp style="aspect-ratio:{max(w / h, 0.8):.3f}">'
            f'<img class="cb" src="{rp}img/{before}" alt="{alt} לפני {tx}" width="{w}" height="{h}" decoding="async" loading="lazy">'
            f'<img class="ca" src="{rp}img/{after}" alt="{alt} אחרי {tx}" width="{w}" height="{h}" decoding="async" loading="lazy">'
            '<span class="tag b" aria-hidden="true">לפני</span><span class="tag a" aria-hidden="true">אחרי</span>'
            f'<div class="cmp-h" role="slider" tabindex="0" aria-label="השוואת לפני ואחרי, {cap}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">'
            f'<span class="knob">{I["arrows"]}</span></div></div></div><figcaption>{cap}<small>{hint}</small></figcaption></figure>')

def ba_slide(rp, inner, cap, tags=True):
    T = '<span class="tag b" aria-hidden="true">לפני</span><span class="tag a" aria-hidden="true">אחרי</span>'
    return f'<figure class="ba-slide"><div class="im"><div class="imw">{inner}{T if tags else ""}</div></div><figcaption>{cap}</figcaption></figure>'

def ba_img(rp, src, w, h, alt):
    return f'<img src="{rp}img/{src}" alt="{alt}" width="{w}" height="{h}" decoding="async" loading="lazy">'

def men_results(rp, bg=''):
    # Orly 1.12 11:02 back + chest/belly; 17:48 beard line before + after -> compare sliders
    slides = [
        cmp_slide(rp, 'ba-man-beard-before.jpg', 'ba-man-beard-after.jpg', 533, 503, 'קו זקן של גבר', 'קו זקן', 'גררו את החץ כדי להשוות'),
        # Orly 2.12 09:13: two new back photos, old back pair removed ("לא ממש רואים את התוצאה")
        ba_slide(rp, ba_img(rp, 'ba-man-back-2.jpg', 1199, 850, 'גב של גבר לפני ואחרי טיפולי לייזר'), 'גב'),
        ba_slide(rp, ba_img(rp, 'ba-man-back-3.jpg', 1214, 691, 'גב של גבר לפני ואחרי טיפולי לייזר'), 'גב'),
        cmp_slide(rp, 'ba-man-chest-before.jpg', 'ba-man-chest-after.jpg', 613, 896, 'חזה ובטן של גבר', 'חזה ובטן', 'גררו את החץ כדי להשוות'),
    ]
    return car('men-results', 'גם לגברים', 'תוצאות אצל גברים', 'קו זקן, גב, חזה ובטן. החליקו כדי לראות עוד.', slides, bg,
               'התוצאות משתנות מאדם לאדם, לפי סוג העור והשיער.')

def car(sid, kicker, title, lead, slides, bg, disc):
    n = len(slides)
    return f'''<section id="{sid}"{bg}>
 <div class="wrap">
  <div class="head"><div><p class="kicker">{kicker}</p><h2>{title}</h2></div><p class="lead">{lead}</p></div>
  <div class="ba-car" data-car>
   <div class="ba-track" tabindex="0" aria-label="{title}, {n} תמונות">{''.join(slides)}</div>
   <div class="ba-nav">
    <button class="ba-prev" aria-label="התמונה הקודמת"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg></button>
    <span class="ba-count" aria-live="polite">1 / {n}</span>
    <button class="ba-next" aria-label="התמונה הבאה"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg></button>
   </div>
  </div>
  <p class="disclaimer">{disc}</p>
 </div>
</section>
'''

def steps():
    return '''<section class="how" aria-labelledby="how-h">
 <div class="wrap">
  <div class="head"><div><p class="kicker">איך זה עובד</p><h2 id="how-h">3 צעדים לעור חלק</h2></div><p class="lead">בלי התחייבות מראש. מתחילים בשיחה, ומתקדמים רק כשמרגיש לך נכון.</p></div>
  <ol class="steps">
   <li class="reveal"><b>כותבת לי בוואטסאפ</b><span>מספרת מה מעניין אותך ומתי נוח לך. אני עונה אישית.</span></li>
   <li class="reveal"><b>שיחה קצרה לפני הטיפול</b><span>מה מפריע לך, איזה עור ושיער יש לך, ומה הכי נכון לעשות.</span></li>
   <li class="reveal"><b>טיפול נעים עם קירור</b><span>על ה-Triton, עם משקפי מגן ויחס אישי. ממשיכים רק כשמתאים לך.</span></li>
  </ol>
 </div>
</section>
'''

def reviews(bg=''):
    # Orly 1.12 10:08 (her friend): ~6 reviews as a swipe carousel, not a long scroll
    bq = ''.join(f'<blockquote><p>{t}</p><cite class="who"><span class="av">{I[g]}</span><span><b><bdi>{n}</bdi></b>{d} · באיזי</span></cite></blockquote>' for g, n, d, t in REVIEWS)
    n = len(REVIEWS)
    return f'''<section id="reviews"{bg}>
 <div class="wrap">
  <div class="head"><div><p class="kicker">ביקורות</p><h2>מה כותבים עליי</h2></div><p class="lead">ביקורות מהדף של אור לי לייזר באיזי. החליקי כדי לקרוא עוד.</p></div>
  <div class="ba-car rv-car" data-car>
   <div class="ba-track rv" tabindex="0" aria-label="ביקורות, {n}">{bq}</div>
   <div class="ba-nav">
    <button class="ba-prev" aria-label="הביקורת הקודמת"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg></button>
    <span class="ba-count" aria-live="polite">1 / {n}</span>
    <button class="ba-next" aria-label="הביקורת הבאה"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg></button>
   </div>
  </div>
 </div>
</section>
'''

def faq(items, title='לפני שמגיעים', kicker='שאלות ששואלים אותי', bg=' class="gray"'):
    out = []
    for q, a in items:
        if isinstance(a, tuple):
            body = f'<p>{a[0]}</p><ul>' + ''.join(f'<li>{x}</li>' for x in a[1]) + f'</ul><p>{a[2]}</p>'
        else:
            body = ('<ul>' + ''.join(f'<li>{x}</li>' for x in a) + '</ul>') if isinstance(a, list) else f'<p>{a}</p>'
        out.append(f'<details><summary>{q}<i aria-hidden="true">+</i></summary>{body}</details>')
    return f'''<section id="faq"{bg}>
 <div class="wrap faq-grid">
  <div><p class="kicker">{kicker}</p><h2>{title}</h2></div>
  <div>{''.join(out)}</div>
 </div>
</section>
'''

def faq_ld(items):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": (' '.join([a[0]] + a[1] + [a[2]]) if isinstance(a, tuple) else ' '.join(a) if isinstance(a, list) else a)}} for q, a in items]}

def band(wa_text, title='מוכנה לעור חלק?'):
    return f'''<section class="band" aria-label="תיאום תור">
 <div class="wrap">
  <div><h2>{title}</h2><p>כתבי לי בוואטסאפ, ואחזור אלייך עם מועד שנוח לך.</p><p class="free">{I['check']}אבחון ללא התחייבות</p></div>
  <div class="ctas"><a class="btn solid" href="{wa(wa_text)}" target="_blank" rel="noopener">{I['wa']}לתיאום תור</a><a class="btn line" href="tel:+972526761141">{I['tel']}<bdi dir="ltr">052-676-1141</bdi></a></div>
 </div>
</section>
'''

def visit():
    hrs = ''.join(f'<li><span>{a}</span><span>{b}</span></li>' for a, b in HOURS)
    return f'''<section id="visit">
 <div class="wrap">
  <div class="head"><div><p class="kicker">ביקור בקליניקה</p><h2>איפה ומתי</h2></div></div>
  <div class="visit">
   <div><b>איפה</b><p>ענת גוב, קריית אונו<br><a href="{WAZE}" target="_blank" rel="noopener">ניווט בוויז</a></p></div>
   <div><b>מתי</b><ul>{hrs}</ul></div>
   <div><b>איך קובעים</b><p>בוואטסאפ או בטלפון <bdi dir="ltr">052-676-1141</bdi>. אני עונה אישית.</p></div>
  </div>
 </div>
</section>
'''

def crumbs(name, path):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "אור לי קדוש", "item": BASE},
        {"@type": "ListItem", "position": 2, "name": name, "item": BASE + path}]}

def service_ld(name, desc, path):
    return {"@context": "https://schema.org", "@type": "Service", "name": name, "description": desc, "url": BASE + path,
            "serviceType": name, "areaServed": "קריית אונו", "provider": {"@id": BASE + "#clinic", **{k: v for k, v in BUSINESS.items() if k not in ('@id',)}}}

def write(path, html):
    d = os.path.join(ROOT, path)
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(html)
    print('wrote', os.path.join('work/orly-kadosh', path, 'index.html'), len(html))

# ================= HOME =================
def home():
    p, rp, wt = '', '', 'היי אור לי, אשמח לקבוע תור'
    ld = [{"@context": "https://schema.org", **BUSINESS, "makesOffer": [
        {"@type": "Offer", "itemOffered": {"@type": "Service", "name": n, "url": BASE + u}} for n, u in
        [('הסרת שיער בלייזר לנשים ולגברים', 'laser/'), ('BodyFX מיצוק ושיפור מראה הצלוליט', 'bodyfx/'), ('פדיקור מקצועי', 'pedicure/')]]},
        faq_ld(FAQ_HOME)]
    h = head('home', 'הסרת שיער בלייזר בקריית אונו ואסתטיקה | אור לי קדוש',
             'קליניקה להסרת שיער בלייזר בקריית אונו. מכשיר InMode Triton עם קירור, BodyFX ופדיקור מקצועי. יחס אישי ושקיפות מלאה במחיר.', p, ld)
    h += header('home', p, wt)
    h += hero('קליניקה להסרת שיער בלייזר · אסתטיקה מתקדמת · קריית אונו', 'עור חלק, <em>מהטיפול הראשון.</em>',
              'הסרת שיער בלייזר לנשים ולגברים על InMode Triton עם מערכת קירור. יחס אישי מהרגע שנכנסת, ובלי סדרות כובלות.',
              'img/hero-laser.jpg', 'מטופלת עם משקפי מגן בזמן טיפול לייזר בבית השחי בקליניקה של אור לי', wt, pos='50% 18%')
    h += f'''<section id="vision" class="sand">
 <div class="wrap vision-grid">
  <div class="pic reveal"><img src="img/orly-vision.jpg" alt="אור לי קדוש מחזיקה את ידית הלייזר בקליניקה" width="1050" height="1400" loading="lazy"></div>
  <div class="reveal">
   <p class="kicker">החזון שלי</p>
   <p class="vq">אני מאמינה שכל אחד ואחת יכולים ליהנות מעור חלק, מטופח ונעים למגע. כי עור חלק הוא לא חלום, הוא מתחיל בבחירה הנכונה!</p>
   <p class="sign"><b>אור לי קדוש</b> · מקבלת אותך אישית, מהייעוץ ועד הטיפול האחרון</p>
   <a class="more" href="about/">עוד עליי ←</a>
  </div>
 </div>
</section>
<section id="treatments">
 <div class="wrap">
  <div class="head"><div><p class="kicker">הטיפולים בקליניקה</p><h2>מה עושים אצלי</h2></div><p class="lead">כל טיפול מתחיל בשיחה קצרה: מה מפריע לך, איזה עור יש לך, ומה הכי נכון לעשות.</p></div>
  <div class="cards">
   <a class="card reveal" href="laser/"><div class="ph"><img src="img/laser-card.jpg" alt="הסרת שיער בלייזר לנשים ולגברים עם ידית ה-InMode" width="1080" height="1350" loading="lazy" style="object-position:50% 35%"></div><div class="tx"><h3>הסרת שיער בלייזר</h3><p>לנשים ולגברים, על InMode Triton עם קירור.</p><span class="go">לעמוד הלייזר ←</span></div></a>
   <a class="card reveal" href="bodyfx/"><div class="ph"><img src="img/bodyfx-hero.jpg" alt="" width="769" height="1305" loading="lazy" style="object-position:50% 45%"></div><div class="tx"><h3>מיצוק ושיפור מראה הצלוליט</h3><p>עיצוב וחיטוב הגוף בטכנולוגיה של InMode.</p><span class="go">לעמוד BodyFX ←</span></div></a>
   <a class="card reveal" href="pedicure/"><div class="ph"><img src="img/pedicure-hero.jpg" alt="" width="1400" height="783" loading="lazy" style="object-position:55% 60%"></div><div class="tx"><h3>פדיקור מקצועי</h3><p>טיפול מקצועי ויסודי בכף הרגל.</p><span class="go">לעמוד הפדיקור ←</span></div></a>
  </div>
 </div>
</section>
'''
    h += results(rp)
    h += why(rp)
    h += triton(rp)
    h += steps()
    h += reviews()
    h += faq(FAQ_HOME)
    h += band(wt)
    h += footer(p, wt)
    write(p, h)

# ================= LASER =================
def laser():
    p, rp, wt = 'laser/', '../', 'היי אור לי, אשמח לקבוע תור להסרת שיער בלייזר'
    desc = 'הסרת שיער בלייזר לנשים ולגברים בקריית אונו, על InMode Triton עם ידית DIOLAZE XL ומערכת קירור. מתאים לכל גווני העור, בלי סדרות כובלות.'
    ld = [service_ld('הסרת שיער בלייזר', desc, p), faq_ld(FAQ_LASER), crumbs('הסרת שיער בלייזר', p)]
    h = head('laser', 'הסרת שיער בלייזר בקריית אונו | InMode Triton | אור לי קדוש', desc, p, ld)
    h += header('laser', p, wt)
    h += hero('הסרת שיער בלייזר · נשים וגברים · קריית אונו', 'הסרת שיער בלייזר, <em>נעים וללא כאב.</em>',
              'InMode Triton עם ידית DIOLAZE XL ומערכת קירור שמרגיעה את העור לאורך כל הטיפול. מתאים לכל גווני העור, בלי סדרות כובלות.',
              '../img/laser-hero-2.jpg', 'טיפול הסרת שיער בלייזר בבטן, המטופלת עם משקפי מגן', wt, w=732, h=1305, pos='50% 30%')
    h += f'''<section id="areas" class="sand">
 <div class="wrap">
  <div class="head"><div><p class="kicker">אזורי טיפול</p><h2>לנשים ולגברים</h2></div><p class="lead">לא בטוח/ה אם האזור שלך מתאים? כיתבו לי ונבדוק יחד.</p></div>
  <div class="areas has-pic one">
   <div class="reveal"><h3>לנשים ולגברים</h3><p>טיפולי לייזר לנשים ולגברים בכל אזורי הגוף, בהתאם לאזורי הטיפול המוצעים.</p><p><b>לנשים:</b> כולל אזורים אינטימיים.</p><p><b>לגברים:</b> כולל אזור המפשעות, ללא טיפול באיברי המין.</p></div>
   <div class="areas-pic reveal"><img src="../img/laser-face.jpg" alt="טיפול לייזר בפנים על InMode Triton, המטופלת עם משקפי מגן" width="601" height="1080" loading="lazy"></div>
  </div>
 </div>
</section>
'''
    h += results(rp)
    h += men_results(rp)
    h += triton(rp, bg=' class="sand"')
    h += steps()
    h += faq(FAQ_LASER)
    h += band(wt)
    h += footer(p, wt)
    write(p, h)

# ================= BODYFX =================
def bodyfx():
    p, rp, wt = 'bodyfx/', '../', 'היי אור לי, אשמח לשמוע על BodyFX'
    desc = 'BodyFX של InMode בקריית אונו: הצרת היקפים ושיפור משמעותי במראה הצלוליט, בטיפול נעים. בממוצע כ-6 טיפולים, פעם בשבוע.'
    ld = [service_ld('BodyFX מיצוק ושיפור מראה הצלוליט', desc, p), faq_ld(FAQ_BODYFX), crumbs('BodyFX', p)]
    h = head('bodyfx', 'BodyFX בקריית אונו | מיצוק ושיפור מראה הצלוליט | אור לי קדוש', desc, p, ld)
    h += header('bodyfx', p, wt)
    h += hero('BodyFX של InMode · קריית אונו', 'מיצוק ושיפור <em>במראה הצלוליט.</em>',
              'טיפול BodyFX של InMode להצרת היקפים ולשיפור משמעותי במראה הצלוליט. משלב אנרגיית גלי רדיו ואנרגיית ואקום, בטיפול נעים ונוח.',
              '../img/bodyfx-hero.jpg', 'מטופלת מחייכת בזמן טיפול BodyFX בבטן עם ידית InMode', wt, trust=False, w=769, h=1305, pos='50% 30%')
    h += f'''<section id="how-bodyfx" class="sand">
 <div class="wrap">
  <div class="head"><div><p class="kicker">מה זה BodyFX</p><h2>טיפול נעים ונוח</h2></div></div>
  <ul class="points" style="grid-template-columns:repeat(3,1fr)">
   <li class="reveal"><span class="ic">{I['waves']}</span><b>גלי רדיו ואנרגיית ואקום</b><span>חימום הרקמות העמוקות באמצעות פולסים, לתוצאות לטווח הארוך.</span></li>
   <li class="reveal"><span class="ic">{I['heart']}</span><b>טיפול נעים ונוח</b><span>במהלך הטיפול תיתכן תחושה של חום, ולאחריו אדמומיות קלה שנעלמת תוך מספר שעות.</span></li>
   <li class="reveal"><span class="ic">{I['clock']}</span><b>כ-6 טיפולים בממוצע</b><span>טיפול אחד בשבוע. את הסדרה נתאים יחד אלייך.</span></li>
  </ul>
 </div>
</section>
'''
    # Orly 1.12 09:23-09:24: two more BodyFX before/after photos -> swipe carousel
    # Orly 2.12 20:27: these 3 replace the older photos, InMode sliders stay
    bs = [ba_slide(rp, ba_img(rp, 'bodyfx-new-3.jpg', 1568, 666, 'בטן לפני ואחרי טיפולי BodyFX'), 'בטן'),
          ba_slide(rp, ba_img(rp, 'bodyfx-new-1.jpg', 1568, 664, 'בטן לפני ואחרי טיפולי BodyFX'), 'בטן'),
          ba_slide(rp, ba_img(rp, 'bodyfx-new-4.jpg', 1568, 664, 'בטן לפני ואחרי טיפולי BodyFX'), 'בטן'),  # Orly 2.12 21:26: sharp photo instead of the blurry one
          # Orly 2.12 13:10 + 15:40: InMode's own before/after photos -> compare sliders with credit
          cmp_slide(rp, 'bodyfx-cmp1-before.jpg', 'bodyfx-cmp1-after.jpg', 1120, 1050, 'בטן', 'בטן', 'גררי את החץ כדי להשוות · באדיבות InMode', 'טיפולי BodyFX'),
          cmp_slide(rp, 'bodyfx-cmp2-before.jpg', 'bodyfx-cmp2-after.jpg', 952, 1276, 'בטן ומותניים', 'בטן ומותניים', 'גררי את החץ כדי להשוות · באדיבות InMode', 'טיפולי BodyFX'),
          cmp_slide(rp, 'bodyfx-cmp3-before.jpg', 'bodyfx-cmp3-after.jpg', 952, 1276, 'ירכיים וישבן', 'ירכיים וישבן', 'גררי את החץ כדי להשוות · באדיבות InMode', 'טיפולי BodyFX')]
    h += car('bodyfx-results', 'לפני ואחרי', 'תוצאות של BodyFX', 'החליקי כדי לראות עוד תוצאות.', bs, ' class="aquabg"', 'התוצאות משתנות מאדם לאדם.')
    # Orly 19:13: the 'why' block is laser content (goggles photo, Triton cooling) -> removed from BodyFX
    h += faq(FAQ_BODYFX, title='שאלות על BodyFX')
    h += band(wt, 'מוכנה להתחיל עם BodyFX?')
    h += footer(p, wt)
    h = h.replace('<ul class="points" style="grid-template-columns:repeat(3,1fr)">', '<ul class="points three">')
    write(p, h)

# ================= PEDICURE (Orly 30.11 18:50: foot pedicure only) =================
def nails():
    p, rp, wt = 'pedicure/', '../', 'היי אור לי, אשמח לקבוע תור לפדיקור מקצועי'
    desc = 'פדיקור מקצועי ומיני פדיקור עם לק ג׳ל בקריית אונו: טיפול מקצועי ויסודי בכף הרגל, בקליניקה שקטה ומסודרת של אור לי קדוש.'
    ld = [service_ld('פדיקור מקצועי', desc, p), crumbs('פדיקור מקצועי', p)]
    h = head('nails', 'פדיקור מקצועי בקריית אונו | אור לי קדוש', desc, p, ld)
    h += header('nails', p, wt)
    h += hero('פדיקור מקצועי · קריית אונו', 'כף רגל יפה <em>ומטופחת.</em>',
              'פדיקור או מיני פדיקור עם לק ג׳ל, באותו חדר שקט ומסודר של הקליניקה, עם יחס אישי והקפדה על היגיינה.',
              '../img/pedicure-hero.jpg', 'כפות רגליים מטופחות אחרי פדיקור', wt, trust=False, w=1400, h=783, pos='55% 60%')
    h += f'''<section id="services" class="sand">
 <div class="wrap">
  <div class="head"><div><p class="kicker">הטיפול</p><h2>מה כולל הפדיקור</h2></div><p class="lead">לא בטוחה מה מתאים לך? כתבי לי ונבדוק יחד.</p></div>
  <ul class="svc">
   <li class="reveal"><b>פדיקור מקצועי</b><span>טיפול מקיף לטיפוח כפות הרגליים, הכולל טיפול בציפורניים, הסרת עור יבש וקשה, ניקוי ועיצוב הציפורניים והענקת לחות. הטיפול מעניק לכפות הרגליים מראה נקי, מטופח ונעים, תוך הקפדה על היגיינה ומקצועיות.</span></li>
   <li class="reveal"><b>מיני פדיקור</b><span>טיפול קצר וממוקד לטיפוח ציפורני הרגליים, הכולל קיצור, עיצוב וניקוי העור סביב הציפורניים, למראה נקי, מטופח ואסתטי. אפשר לשלב לק ג׳ל.</span></li>
  </ul>
 </div>
</section>
<section id="why-nails">
 <div class="wrap">
  <div class="head"><div><p class="kicker">למה אצלי</p><h2>למה דווקא אצל אור&nbsp;לי</h2></div></div>
  <ul class="points">
   <li class="reveal wide"><span class="ic">{I['heart']}</span><b>{SOLE[1]}</b><span>{SOLE[2]}</span></li>
   <li class="reveal"><span class="ic">{I['heart']}</span><b>{WHY[2][1]}</b><span>{WHY[2][2]}</span></li>
   <li class="reveal"><span class="ic">{I['tag']}</span><b>{WHY[3][1]}</b><span>{WHY[3][2]}</span></li>
  </ul>
 </div>
</section>
'''
    h += band(wt, 'מוכנה לכף רגל מטופחת?')
    h += footer(p, wt)
    write(p, h)
    # old link (already sent to Orly) forwards to the new page
    write('nails-pedicure/', '''<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="'''+BASE+'''pedicure/"><meta http-equiv="refresh" content="0; url=../pedicure/"><script>location.replace("../pedicure/"+location.search)</script><title>פדיקור מקצועי</title></head><body><a href="../pedicure/">פדיקור מקצועי</a></body></html>''')

# ================= ABOUT =================
def about():
    p, rp, wt = 'about/', '../', 'היי אור לי, אשמח לקבוע תור'
    desc = 'נעים להכיר, אני אור לי קדוש. קליניקה להסרת שיער בלייזר ואסתטיקה בקריית אונו, עם יחס אישי מהייעוץ ועד הטיפול האחרון.'
    ld = [{"@context": "https://schema.org", "@type": "AboutPage", "name": "אודות אור לי קדוש", "url": BASE + p, "about": {"@id": BASE + "#clinic"}},
          {"@context": "https://schema.org", **BUSINESS}, crumbs('אודות', p)]
    h = head('about', 'אודות | אור לי קדוש, קליניקה להסרת שיער בלייזר בקריית אונו', desc, p, ld)
    h += header('about', p, wt)
    h += f'''<section class="hero">
 <div class="wrap vision-grid">
  <div class="pic"><img src="../img/orly-vision.jpg" alt="אור לי קדוש מחזיקה את ידית הלייזר בקליניקה" width="1050" height="1400" fetchpriority="high"></div>
  <div>
   <p class="kicker">נעים להכיר</p>
   <h1 style="font-size:clamp(36px,4.4vw,56px);margin-bottom:10px">אור לי קדוש</h1>
   <div class="about-tx">
    <p class="lead">אני בעלת קליניקה לאסתטיקה, טיפוח ויופי בקריית אונו.</p>
    <p>אני מאמינה שטיפוח ואסתטיקה הם הרבה מעבר למראה החיצוני. הם דרך להרגיש טוב יותר, להתחבר לעצמנו ולחזק את הביטחון האישי.</p>
    <p>בקליניקה שלי אני מציעה מגוון טיפולים המשלבים טכנולוגיות מתקדמות, מקצועיות, דיוק ויחס אישי.</p>
    <p><b>תחומי ההתמחות שלי כוללים:</b></p>
    <ul class="chiplist"><li><a href="../laser/">הסרת שיער בלייזר</a></li><li><a href="../bodyfx/">Body: מיצוק העור, פיסול הגוף ושיפור במראה הצלוליט</a></li><li><a href="../bodyfx/">הפחתת מצבורי שומן לא רצויים</a></li><li><a href="../pedicure/">טיפולי פדיקור וטיפוח כף הרגל</a></li></ul>
    <p>אני מקפידה על התאמה אישית, ליווי מקצועי, הקשבה לצרכים של כל לקוח ולקוחה ויצירת חוויית טיפול נעימה ומוקפדת. מהטיפול הראשון ועד האחרון, רק אני מטפלת.</p>
    <p>החזון שלי הוא להעניק לכל אחת ואחד מקום שבו מקצועיות, אסתטיקה, טיפוח ושירות אישי נפגשים.</p>
    <p>אני מזמינה אתכם להכיר את הקליניקה שלי וליהנות מחוויית טיפוח המותאמת בדיוק לכם.</p>
   </div>
   <div class="ctas" style="margin-top:28px"><a class="btn solid" href="{wa(wt)}" target="_blank" rel="noopener">{I['wa']}לתיאום תור בוואטסאפ</a><a class="btn line" href="https://www.instagram.com/orly_kadosh/" target="_blank" rel="noopener">{I['ig']}לאינסטגרם שלי</a></div>
  </div>
 </div>
</section>
'''
    certs = [('cert-inmode-2024.jpg', 1160, 845, 'הכשרה קלינית מטעם InMode', '<bdi>Diolaze · Body FX</bdi> · ראשון לציון, 25.11.2024', ''),
             ('cert-inmode-2026.jpg', 591, 450, 'קורס רענון מטעם InMode', '<bdi>Diolaze · Lumecca</bdi> · 12.04.2026', ''),
             ('cert-nails-2003.jpg', 1168, 850, 'טכנאית לבניית ציפורניים', '<bdi>Nail Studio</bdi> · 2003', 'הונפקה על שם המשפחה הקודם שלי, כחלון')]
    cards = ''.join(f'<figure class="cert reveal"><img src="../img/{f}" alt="תעודת הסמכה: {t}" width="{w}" height="{hh}" loading="lazy"><figcaption><b>{t}</b><span>{d}</span>{f"<small>{n}</small>" if n else ""}</figcaption></figure>' for f, w, hh, t, d, n in certs)
    h += f'''<section id="certs">
 <div class="wrap">
  <div class="head"><div><p class="kicker">הסמכות</p><h2>תעודות והסמכות</h2></div><p class="lead">הכשרות מקצועיות שעברתי, כולל הכשרות של InMode על המכשירים שבקליניקה.</p></div>
  <div class="certs">{cards}</div>
 </div>
</section>
'''
    h += why(rp, bg=' class="sand"').replace('<section id="why" class="sand">', '<section id="why" class="sand">')
    h += reviews()
    h += visit().replace('<section id="visit">', '<section id="visit" class="gray">')
    h += band(wt)
    h += footer(p, wt)
    write(p, h)

if __name__ == '__main__':
    home(); laser(); bodyfx(); nails(); about()
