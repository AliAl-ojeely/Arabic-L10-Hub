import { translators, translatorPath } from "../services/translators.js";
import { SITE_NAME, SITE_ORIGIN, resolveRoute } from "./routes.js";

const HOME_DESCRIPTION =
  "منصة عربية مستقلة لحفظ تعريبات ألعاب الفيديو ونشرها باللغة العربية الفصحى. تصفّح المكتبة وحمّل التعريبات مجانًا مع تعليمات التثبيت.";
const LOGO = `${SITE_ORIGIN}/brand/arabic-l10-logo.webp`;
const siteId = `${SITE_ORIGIN}/#website`;
const pages = {
  "/": {
    title: `${SITE_NAME} | تعريب الألعاب`,
    description: HOME_DESCRIPTION,
    heading: "ألعابك… الآن بالعربية",
    type: "WebPage",
  },
  "/translations/": {
    title: `مكتبة تعريب الألعاب`,
    description:
      "ابحث عن لعبتك بالعربية أو الإنجليزية، وتحقّق من الإصدار المتوافق، ثم حمّل التعريب واتّبع خطوات التثبيت.",
    heading: "مكتبة التعريبات",
    type: "CollectionPage",
  },
  "/translators/": {
    title: "المُعرّبون | Arabic L10 Hub",
    heading: "المُعرّبون",
    description: "تعرّف على أصحاب التعريبات وتصفّح أعمال كل مُعرّب وحساباته.",
    type: "CollectionPage",
  },
  ...Object.fromEntries(translators.map((person) => [translatorPath(person.id), {
    title: "تعريبات " + person.name + " | Arabic L10 Hub",
    heading: person.name,
    description: person.bio || "تصفّح تعريبات " + person.name + " وروابط تحميلها.",
    type: "ProfilePage",
  }])),
  "/about/": {
    title: `عن المشروع`,
    description:
      "تعرّف على قصة مشروع Arabic L10 Hub ورؤيته وأهدافه، ومنهج علي العجيلي في تعريب الألعاب وحفظ مشاريع المجتمع العربي.",
    heading: "عن المشروع",
    type: "AboutPage",
  },
  "/contact/": {
    title: `تواصل معي`,
    description:
      "تواصل مع علي العجيلي لطلب الدعم الفني أو الإبلاغ عن مشكلة أو اقتراح لعبة لتعريبها.",
    heading: "تواصل معي",
    type: "ContactPage",
  },
};


// يرمّز أجزاء مسار الملف
export const encodeAssetPath = (...segments) => segments.map(encodeURIComponent).join("/");


// يختصر وصف الصفحة
function shorten(text, limit = 160) {
  const clean = String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${lastSpace > limit * 0.7 ? cut.slice(0, lastSpace) : cut}…`;
}


// يبني البيانات المنظّمة للموقع
function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": siteId,
    url: `${SITE_ORIGIN}/`,
    name: SITE_NAME,
    inLanguage: "ar",
    description: HOME_DESCRIPTION,
  };
}


// يحدّد بيانات الصفحة حسب مسارها
export function pageMetadata(pathname) {
  const route = resolveRoute(pathname);
  if (!route)
    return {
      title: `الصفحة غير موجودة`,
      heading: "الصفحة غير موجودة",
      description: "لم نتمكن من العثور على الصفحة المطلوبة.",
      canonical: null,
      image: LOGO,
      robots: "noindex, follow",
      schema: null,
    };
  const { game, path } = route;
  const canonical = `${SITE_ORIGIN}${path}`;
  const staticPage = pages[path];
  const title = game ? `تعريب ${game.title}` : staticPage.title;
  const description = game
    ? shorten(`تعريب ${game.title} — ${game.description}`)
    : staticPage.description;
  const image = game?.backgroundImage
    ? `${SITE_ORIGIN}/background/${encodeAssetPath(game.backgroundImage)}`
    : game?.coverImage
      ? `${SITE_ORIGIN}/games/${encodeAssetPath(game.folderName, game.coverImage)}`
      : LOGO;
  const heading = game ? game.title : staticPage.heading;
  const page = {
    "@type": game ? "WebPage" : staticPage.type,
    "@id": `${canonical}#webpage`,
    url: canonical,
    name: title,
    description,
    inLanguage: "ar",
    isPartOf: { "@id": siteId },
    primaryImageOfPage: { "@type": "ImageObject", url: image },
  };
  const graph = [websiteSchema(), page];
  if (staticPage?.type === "ProfilePage") page.mainEntity = { "@type": "Person", name: heading };
  if (game) {
    page.about = { "@type": "VideoGame", name: game.title };
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "الرئيسية", item: `${SITE_ORIGIN}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: "مكتبة التعريبات",
          item: `${SITE_ORIGIN}/translations/`,
        },
        { "@type": "ListItem", position: 3, name: game.title, item: canonical },
      ],
    });
  }
  return {
    title,
    description,
    heading,
    canonical,
    image,
    robots: "index, follow",
    schema: { "@context": "https://schema.org", "@graph": graph },
  };
}


// يجهّز وسوم التعريف للمتصفح ومحركات البحث
export function metadataEntries(meta) {
  return [
    ["name", "description", meta.description],
    ["name", "robots", meta.robots],
    ["property", "og:type", "website"],
    ["property", "og:site_name", SITE_NAME],
    ["property", "og:title", meta.title],
    ["property", "og:description", meta.description],
    ["property", "og:url", meta.canonical],
    ["property", "og:image", meta.image],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:title", meta.title],
    ["name", "twitter:description", meta.description],
    ["name", "twitter:image", meta.image],
  ];
}
