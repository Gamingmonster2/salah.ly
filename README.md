# salah.ly — موقع مواقيت الصلاة في ليبيا

> **موقع ثابت (Static Site) كامل** لموقع مواقيت الصلاة والمقالات الإسلامية، مبني من نسخة WordPress ومهيأ للنشر على **Cloudflare Pages** بسرعة وتكلفة شبه معدومة.

[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-F38020?logo=cloudflare&logoColor=white)](https://pages.cloudflare.com/)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Language](https://img.shields.io/badge/Language-العربية-1f6a54)](https://salah.ly)

**الموقع الأصلي:** [https://salah.ly](https://salah.ly) — مواقيت الصلاة في ليبيا
**المعاينة الحية (Cloudflare Pages):** [https://salah-ly.pages.dev](https://salah-ly.pages.dev)
**المستودع:** [https://github.com/Gamingmonster2/salah.ly](https://github.com/Gamingmonster2/salah.ly)

---

## نظرة سريعة

`salah.ly` منصة إلكترونية توفر **مواقيت الصلاة** الدقيقة للمدن في ليبيا والمناطق الأخرى، إلى جانب مقالات شرعية حول الصلاة والرقية والعبادات. تم تحويل الموقع من WordPress إلى موقع ثابت بالكامل للحفاظ على السرعة والتوافر وتقليل تكاليف الاستضافة.

هذا المستودع **قالب عملي قابل لإعادة الاستخدام** لأي شخص يريد إنشاء موقع مواقيت صلاة ثابت، أو نقل موقع WordPress صغير إلى Cloudflare Pages دون فقدان الروابط أو SEO.

### لماذا هذا المستودع؟

- **مرجع كامل** لنقل موقع WordPress إلى موقع ثابت مع الحفاظ على كل مسار عربي كما هو.
- **قالب جاهز** لموقع مواقيت صلاة: صفحات المدن، المقالات، الأرشيف، صفحة 404، sitemap، وrobots.
- **تحسين محركات البحث (SEO)** مدمج: `canonical` لكل صفحة، Open Graph، Twitter Cards، JSON-LD، sitemap نظيف، و`noindex` لصفحة 404.
- **تطبيق مواقيت الصلاة** محفوظ ويعمل كما في الأصل.
- **بناء بلا اعتماد على الشبكة** وقت النشر: كل الوسائط محلية والبيانات محفوظة في `data/`.

---

## المحتوى والأرقام

| العنصر | العدد |
|---|---:|
| مقالات منشورة | 22 |
| صفحات ثابتة | 6 |
| روابط في `sitemap.xml` | 28 |
| ملفات وسائط محلية | 47 |
| صفحات HTML مبنية | 28 + 404 |

---

## المزايا

### تجربة عربية أصلية
- واجهة `RTL` كاملة بخط **Cairo**.
- الحفاظ على المسارات العربية حرفياً، بما فيها الرموز التعبيرية (مثل `🕌`).
- تصميم متجاوب للجوال واللوحي والحاسوب.

### SEO
- `title` و`description` و`canonical` ذاتي لكل صفحة.
- Open Graph وTwitter Cards.
- بيانات منظمة `Article` بصيغة JSON-LD.
- `sitemap.xml` يحتوي الصفحات القابلة للفهرسة فقط.
- `robots.txt` مع الإشارة إلى sitemap.
- صفحة `404` بحالة 404 حقيقية و`noindex,follow`.

### المحتوى والوسائط
- نص المقالات كاملاً داخل HTML (وليس JavaScript).
- صور محلية داخل `public/assets/media/` بدل الروابط الخارجية.
- أزرار مشاركة: واتساب، تيليجرام، X، فيسبوك، ونسخ الرابط.
- تنقل بين المقالات (السابق/التالي).

### البنية التقنية
- **HTML5 + CSS3** فقط، بدون إطار عمل ثقيل.
- **Node.js** لسكربتات الاستخراج والبناء.
- **Cloudflare Pages** للاستضافة والتحكم في الرؤوس والتحويلات.
- `_headers` لأمان وتخزين مؤقت أفضل.
- `_redirects` لمعالجة روابط WordPress القديمة (`/author/*` و`/tag/*`).

---

## بنية المشروع

```text
salah.ly/
├── public/                     # ✅ ملفات النشر النهائية (جذر Cloudflare Pages)
│   ├── index.html              # الصفحة الرئيسية
│   ├── blog/index.html         # أرشيف المقالات
│   ├── أوقات-الصلاة/           # تطبيق مواقيت الصلاة
│   ├── about/ contact/ faq/    # صفحات ثابتة
│   ├── <مقال>/index.html       # 22 صفحة مقال
│   ├── 404.html                # صفحة الخطأ المخصصة
│   ├── sitemap.xml
│   ├── robots.txt
│   ├── _headers
│   ├── _redirects
│   └── assets/
│       ├── css/style.css
│       ├── media/              # 47 صورة/وسيط محلي
│       └── og-default.svg
├── scripts/
│   ├── build.mjs               # بناء الموقع كاملاً من data/
│   └── fetch-content.mjs       # استخراج المحتوى من WordPress REST API
├── data/
│   ├── posts_full.json         # المحتوى الكامل للمقالات
│   ├── pages_full.json         # المحتوى الكامل للصفحات
│   └── manifest.json
├── assets/css/style.css        # مصدر التنسيق
├── wrangler.toml               # إعداد Cloudflare Pages
├── package.json
├── LICENSE
└── README.md
```

---

## البدء السريع

### 1) استنساخ المستودع
```bash
git clone https://github.com/Gamingmonster2/salah.ly.git
cd salah.ly
```

### 2) بناء الموقع (اختياري — الناتج موجود مسبقاً)
```bash
npm run build
```
> البناء يقرأ من `data/` ويكتب إلى `public/`. لا يتصل بالشبكة.

### 3) معاينة محلية
أي خادم ملفات ثابتة يكفي:
```bash
npx serve public
# أو
python -m http.server 8080 --directory public
```

### 4) النشر على Cloudflare Pages
```bash
npx wrangler pages deploy public --project-name salah-ly --branch main
```
أو من لوحة Cloudflare:
1. **Workers & Pages → Create → Pages → Upload assets**.
2. ارفع محتويات مجلد `public`.
3. أضف النطاق المخصص لاحقاً من **Custom domains**.

---

## كيف تستخدم هذا المستودع لموقع مواقيت صلاة آخر؟

1. **انسخ الفكرة والبنية** — لا تنسخ المحتوى المحمي بحقوقه.
2. عدّل `scripts/build.mjs`:
   - اسم الموقع ووصفه في `SITE`.
   - المسارات والقوالب.
3. استبدل `data/posts_full.json` و`data/pages_full.json` ببيانات موقعك.
4. عدّل الألوان في `assets/css/style.css` (المتغيرات في `:root`).
5. شغّل `npm run build` ثم انشر `public/`.

### استخراج المحتوى من WordPress
```bash
node scripts/fetch-content.mjs
```
يستخدم WP REST API:
```text
https://example.com/wp-json/wp/v2/posts?per_page=100
https://example.com/wp-json/wp/v2/pages?per_page=100
```
> تأكد من أن الموقع المصدر يسمح بالوصول إلى REST API.

---

## قرارات SEO مهمة

| القرار | السبب |
|---|---|
| الحفاظ على المسار الأصلي حرفياً | تجنب فقدان الترتيب والروابط الخارجية |
| `canonical` ذاتي لكل صفحة | منع المحتوى المكرر |
| sitemap للصفحات 200 فقط | عدم إرسال تحويلات لمحركات البحث |
| `noindex` لصفحة 404 | منع فهرسة صفحات الخطأ |
| صور محلية | سرعة أعلى واستقرار |
| `_redirects` لروابط WordPress | معالجة `/author/*` و`/tag/*` القديمة |

---

## ملاحظات

- **حقوق المحتوى:** النصوص والصور تخص موقع [salah.ly](https://salah.ly). هذا المستودع لأغراض النقل التقني وإعادة استخدام البنية، وليس لإعادة نشر المحتوى.
- **نموذج التواصل:** الشكل منقول من WordPress، لكن الإرسال يحتاج Backend (Cloudflare Function أو خدمة نماذج).
- **تطبيق مواقيت الصلاة:** يعتمد على واجهة خارجية لجلب المواقيت، كما في الموقع الأصلي.

---

## الرخصة

هذا المشروع مرخص تحت [Apache License 2.0](LICENSE).
