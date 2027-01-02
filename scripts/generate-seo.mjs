import { translators, translatorPath } from "../src/services/translators.js";
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { join, resolve } from "node:path";
import { rawTranslations } from "../src/services/dataLoader.js";
import {
  allPaths,
  gamePath,
  hostedPath,
  resolveRoute,
  SITE_ORIGIN,
  SITE_NAME,
  GITHUB_BASE,
} from "../src/seo/routes.js";
import { encodeAssetPath, metadataEntries, pageMetadata } from "../src/seo/metadata.js";

const outDir = resolve("dist");
const base = process.env.CF_PAGES === "1" ? "/" : GITHUB_BASE;
const template = await readFile(join(outDir, "index.html"), "utf8");
const headPattern = /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/;
const rootPattern = /<div id="root">\s*<\/div>/;
if (!headPattern.test(template) || !rootPattern.test(template))
  throw new Error("Unexpected Vite HTML template");


// يرمّز المحارف الخاصة في HTML
const escape = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character],
  );


// يهيّئ البيانات للتضمين في الصفحة
const json = (value) => JSON.stringify(value).replace(/</g, "\\u003c");


// يجهّز رابطًا محليًا للاستضافة
const url = (path) => escape(hostedPath(base, path));


// ينشئ رابطًا نصيًا
const anchor = (path, text) => `<a href="${url(path)}">${escape(text)}</a>`;


// يبني رابط الملف من أجزاء المسار
const fileUrl = (...segments) => url(`/${encodeAssetPath(...segments)}`);
const nav = `<nav aria-label="التنقل الرئيسي">${anchor("/", SITE_NAME)} ${anchor("/translations/", "التعريبات")} ${anchor("/translators/", "المُعرّبون")} ${anchor("/about/", "عن المشروع")} ${anchor("/contact/", "تواصل معي")}</nav>`;


// ينشئ قائمة روابط الألعاب
function gameList(games) {
  return `<ul>${games.map((game) => `<li>${anchor(gamePath(game.folderName), game.title)}</li>`).join("")}</ul>`;
}


// يتحقق من بروتوكول الرابط الخارجي
function externalUrl(value) {
  if (!value) return "";
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? escape(value) : "";
  } catch {
    return "";
  }
}


// ينشئ محتوى صفحة اللعبة الثابتة
function gameBody(game) {
  const download =
    externalUrl(game.downloadUrl) ||
    (game.downloadFile ? fileUrl("games", game.folderName, game.downloadFile) : "");
  const linux = externalUrl(game.linuxDownload);
  const mirror = externalUrl(game.mirrorUrl);
  const source = externalUrl(game.sourceUrl);
  const nexus = externalUrl(game.nexusModsUrl);
  const screenshots = game.screenshots ?? [];
  return `${anchor("/translations/", "العودة إلى التعريبات")}
    <h1><bdi dir="ltr">${escape(game.title)}</bdi></h1>
    <img src="${fileUrl("games", game.folderName, game.coverImage)}" alt="غلاف لعبة ${escape(game.title)}" width="240" />
    <p>${escape(game.description)}</p>
    <dl><dt>المُعرّب</dt><dd>${anchor(translatorPath(game.translatorId), game.translator)}</dd><dt>النسخة المتوافقة</dt><dd>${escape(game.appVersion)}</dd><dt>سنة الإصدار</dt><dd>${escape(game.releaseYear)}</dd></dl>
    ${download ? `<p><a href="${download}">${escape(game.downloadLabel || "تحميل التعريب")}</a></p>` : ""}
    ${mirror ? `<p><a href="${mirror}">${escape(game.mirrorLabel || "رابط تحميل إضافي")}</a></p>` : ""}
    ${source ? `<p><a href="${source}">المنشور الأصلي</a></p>` : ""}
    ${linux ? `<p><a href="${linux}">تحميل نسخة Linux</a></p>` : ""}
    ${nexus ? `<p><a href="${nexus}">Nexus Mods</a></p>` : ""}
    ${(game.installationSteps ?? []).length ? `<h2>طريقة التثبيت</h2><ol>${game.installationSteps.map((step) => `<li>${escape(step)}</li>`).join("")}</ol>` : ""}
    ${screenshots.length ? `<h2>صور من اللعبة بعد التعريب</h2><img src="${fileUrl("games", game.folderName, screenshots[0])}" alt="صورة من تعريب ${escape(game.title)}" loading="lazy" />` : ""}`;
}


// يختار المحتوى الثابت لكل مسار
function bodyContent(path, meta) {
  const route = resolveRoute(path);
  if (route?.game) return gameBody(route.game);
  const profile = translators.find((person) => translatorPath(person.id) === path);
  if (profile) {
    const works = rawTranslations.filter((game) => game.translatorId === profile.id);
    return `<h1>${escape(profile.name)}</h1><p>${escape(meta.description)}</p>${gameList(works)}`;
  }
  if (path === "/translators/") {
    return "<h1>المُعرّبون</h1>" + translators.map((person) =>
      anchor(translatorPath(person.id), person.name)).join(" · ");
  }
  if (path === "/") {
    const latest = [...rawTranslations]
      .sort((a, b) => String(b.addedDate).localeCompare(String(a.addedDate)))
      .slice(0, 3);
    return `<h1>${escape(meta.heading)}</h1><p>${escape(meta.description)}</p><h2>أحدث التعريبات</h2>${gameList(latest)}<p>${anchor("/translations/", "جميع التعريبات")}</p>`;
  }
  if (path === "/translations/")
    return `<h1>${escape(meta.heading)}</h1><p>${escape(meta.description)}</p>${gameList(rawTranslations)}`;
  if (path === "/about/")
    return `<h1>${escape(meta.heading)}</h1><p>${escape(meta.description)}</p><h2>من هو علي العجيلي؟</h2><p>مطور برمجيات متخصص في تطوير واجهات المستخدم وتطبيقات سطح المكتب، ومهتم بتعريب الألعاب وتوطينها.</p>`;
  if (path === "/contact/")
    return `<h1>${escape(meta.heading)}</h1><p>${escape(meta.description)}</p><p><a href="https://discord.gg/THPYXggyz">الانضمام إلى Discord</a> · <a href="mailto:alialojeely@gmail.com">البريد الإلكتروني</a></p>`;
  return `<h1>${escape(meta.heading)}</h1><p>${escape(meta.description)}</p>${anchor("/translations/", "العودة إلى التعريبات")}`;
}


// يدمج المحتوى والوسوم في قالب الصفحة
function render(path) {
  const meta = pageMetadata(path);
  const head = [
    `<title>${escape(meta.title)}</title>`,
    ...metadataEntries(meta)
      .filter((entry) => entry[2])
      .map(
        ([attribute, key, value]) =>
          `<meta ${attribute}="${escape(key)}" content="${escape(value)}" />`,
      ),
    ...(meta.canonical ? [`<link rel="canonical" href="${escape(meta.canonical)}" />`] : []),
    ...(meta.schema
      ? [`<script id="seo-jsonld" type="application/ld+json">${json(meta.schema)}</script>`]
      : []),
  ].join("\n    ");
  // Meaningful, navigable content is available without JS; React mounts the existing interactive UI.
  const body = `<div id="root"><div class="seo-static" data-seo-static>${nav}<main>${bodyContent(path, meta)}</main></div></div>`;
  return template.replace(headPattern, () => head).replace(rootPattern, () => body);
}

for (const path of allPaths) {
  const target = join(outDir, path.slice(1), "index.html");
  await mkdir(resolve(target, ".."), { recursive: true });
  await writeFile(target, render(path), "utf8");
}
await writeFile(join(outDir, "404.html"), render("/__not-found__/"), "utf8");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allPaths.map((path) => `  <url><loc>${escape(SITE_ORIGIN + path)}</loc></url>`).join("\n")}\n</urlset>\n`;
await writeFile(join(outDir, "sitemap.xml"), sitemap, "utf8");
await writeFile(
  join(outDir, "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`,
  "utf8",
);
await access(join(outDir, "googlec3d7a273a6fd60d2.html"));
console.log(
  `SEO: generated ${allPaths.length} HTML pages, 404, sitemap.xml and robots.txt for ${base}`,
);
