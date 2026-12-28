<div align="center" dir="rtl">

<img src="./public/brand/arabic-l10-logo.webp" width="280" alt="Arabic L10 Hub">

# مكتبة تعريب الألعاب

منصّة عربية مستقلة وغير ربحية لحفظ تعريبات ألعاب الفيديو وتعديلاتها، بإشراف **علي العجيلي** وتطويره.

**[تصفّح التعريبات](https://arabic-l10-hub.pages.dev/translations/)** · [عن المشروع](https://arabic-l10-hub.pages.dev/about/) · [تواصل معي](https://arabic-l10-hub.pages.dev/contact/) · [الموقع البديل](https://alial-ojeely.github.io/Arabic-L10-Hub/)

</div>

## كيف تجد التعريب المناسب؟

1. ابحث باسم اللعبة بالعربية أو الإنجليزية، أو اكتب سنة إصدارها.
2. رتّب النتائج أبجديًا أو حسب تاريخ الإضافة أو سنة الإصدار. يمكنك أيضًا عرض التعريبات المميّزة فقط.
3. افتح صفحة اللعبة لمعاينة الصور وقراءة خطوات التثبيت. **تحقّق من توافق نسخة لعبتك مع التعريب قبل تنزيله**، فقد يختلف رقم إصدار اللعبة عن رقم إصدار التعريب.

عند العودة إلى المكتبة، ستجد بحثك وخيارات التصفية وموضع التمرير كما تركتها. المكتبة مجانية وخالية من الإعلانات، وتتوفر لبعض الألعاب ملفات مخصّصة لنظام Linux.

## تشغيل المشروع محليًا

تستخدم الواجهة React 19 وReact Router 7 وCSS Modules. يتولّى Vite 8 بناء الموقع، وتستخدم مهام GitHub Actions إصدار Node.js 24.

```bash
git clone https://github.com/AliAl-ojeely/Arabic-L10-Hub.git
cd Arabic-L10-Hub
npm ci
npm run dev
```

افتح الرابط الذي يعرضه Vite في الطرفية. المسار الافتراضي للتطوير هو `/Arabic-L10-Hub/`.

## أين تعدّل المشروع؟

| المهمة | الملفات |
| --- | --- |
| إضافة تعريب أو تحديث روابطه | [بيانات الألعاب](./src/services/dataLoader.js) |
| ضبط القيم الافتراضية ومسارات الصور | [نموذج التعريب](./src/models/Translation.js) |
| تعديل البحث والترتيب | [منطق البحث](./src/pages/Translations/search.js) |
| تطوير الواجهة | [الصفحات](./src/pages/) · [المكوّنات](./src/components/) · [الأنماط العامة](./src/styles/) |
| تعديل الروابط وبيانات المشاركة | [المسارات والبيانات الوصفية](./src/seo/) |
| توليد الصفحات وفحصها | [سكربتات البناء](./scripts/) · [إعدادات Vite](./vite.config.js) |

### إضافة تعريب

1. أنشئ مجلدًا داخل `public/games/` وضع فيه الغلاف ولقطات الشاشة. ضع الخلفية في `public/background/`، والنسخة المخصّصة للهاتف في `public/background/mobile/` بالاسم نفسه إن توفرت.
2. أضف سجلًا إلى `rawTranslations` في [dataLoader.js](./src/services/dataLoader.js). استخدم سجلًا مشابهًا مرجعًا للحقول، وطابق قيمة `folderName` مع اسم المجلد وحالة الأحرف.
3. حدّد إصدار التعريب في `translationVersion` والنسخة المتوافقة في `appVersion`. إذا غاب إصدار التعريب، تعرض الواجهة `1.0.0` تلقائيًا.
4. راجع تاريخ الإضافة `addedDate` ورابط التنزيل وخطوات التثبيت. استخدم `isUnique: true` لتمييز التعريب في المكتبة.
5. جرّب صفحة اللعبة محليًا، ثم افحص البناء على مسارَي الاستضافة قبل رفع البيانات والصور معًا.

> يُشتق رابط اللعبة من `folderName`. حافظ على هذه القيمة بعد النشر حتى تظل الروابط السابقة صالحة.

## البناء والنشر

| الاستضافة | مسار الموقع | إعداد البناء |
| --- | --- | --- |
| [Cloudflare Pages](https://arabic-l10-hub.pages.dev/) | `/` | `CF_PAGES=1` |
| [GitHub Pages](https://alial-ojeely.github.io/Arabic-L10-Hub/) | `/Arabic-L10-Hub/` | `CF_PAGES=0` أو ترك المتغيّر دون ضبط |

تستخدم الاستضافتان الأمر `npm run build` وتنشران محتويات `dist/`. ينشر [مسار GitHub Pages](./.github/workflows/deploy.yml) الموقع عند الدفع إلى فرع `main`. على Cloudflare Pages، حدّد `dist` مجلدًا للمخرجات، وتضبط المنصّة متغيّر `CF_PAGES` تلقائيًا.

ينشئ البناء صفحة HTML لكل مسار، بما في ذلك صفحات الألعاب، ليبقى المحتوى الأساسي مقروءًا دون JavaScript. ويولّد أيضًا `404.html` و`sitemap.xml` و`robots.txt`. تعتمد الروابط الأساسية وخريطة الموقع نطاق Cloudflare، وتظل الروابط القديمة التي تتضمّن `#` مدعومة.

### التحقق قبل النشر

شغّل الأوامر التالية في PowerShell. افحص كل نسخة مباشرة بعد بنائها لأن البناء التالي يستبدل محتويات `dist/`.

```powershell
npm run lint

$env:CF_PAGES = "1"
npm run build
npm run verify:seo

Remove-Item Env:CF_PAGES
npm run build
npm run verify:seo
```

لفحص النسخة الأخيرة في المتصفح، شغّل `npm run preview`. ينفّذ [مسار التحقق من الاستضافتين](./.github/workflows/seo-check.yml) التدقيق والبناء وفحص الصفحات عند فتح طلب دمج إلى `main`.

<details dir="rtl">
<summary>اختبارات إضافية لبيئة التطوير المحلية</summary>

يتطلب تشغيل هذه الأوامر وجود مجلد `tests/` وملف `playwright.config.mjs` على جهاز التطوير. لا يتضمّنهما المستودع. شغّل اختبار المتصفح بعد بناء النسخة المطلوبة وقبل تغيير قيمة `CF_PAGES`.

```bash
npm run test:seo
node --test tests/library-search.test.mjs
npx playwright install chromium
npm run test:browser
```

</details>

## ترخيص المشروع

هذا المشروع مفتوح المصدر ومتاح تحت رخصة الاستخدام الشخصي والمجتمعي، ويهدف إلى خدمة اللاعبين والمعربين والمطورين العرب، مع الحفاظ على حقوق أصحاب الأعمال الأصلية وعدم استخدام المنصة لأي أغراض ربحية.
