import assert from "node:assert/strict";
import { readFile, access, readdir, stat } from "node:fs/promises";
import { resolve, join } from "node:path";
import { allPaths, gamePath, hostedPath, SITE_ORIGIN, GITHUB_BASE } from "../src/seo/routes.js";
import { pageMetadata } from "../src/seo/metadata.js";
import { rawTranslations } from "../src/services/dataLoader.js";

const dir = resolve("dist");
const base = process.env.CF_PAGES === "1" ? "/" : GITHUB_BASE;


// يقرأ ملفًا من ناتج البناء
const read = (path) => readFile(join(dir, path), "utf8");
const titles = new Set();
const xml = await read("sitemap.xml");
assert.deepEqual(
  [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]),
  allPaths.map((path) => SITE_ORIGIN + path),
);
assert.match(
  await read("robots.txt"),
  /Sitemap: https:\/\/arabic-l10-hub\.pages\.dev\/sitemap\.xml/,
);
assert.match(
  await read("googlec3d7a273a6fd60d2.html"),
  /google-site-verification: googlec3d7a273a6fd60d2\.html/,
);
for (const path of allPaths) {
  const html = await read(join(path.slice(1), "index.html"));
  const meta = pageMetadata(path);
  assert.equal((html.match(/<link rel="canonical"/g) ?? []).length, 1);
  assert.ok(html.includes(`href="${meta.canonical}"`), path);
  assert.equal((html.match(/<meta name="description"/g) ?? []).length, 1);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), path);
  titles.add(title);
  assert.ok(html.includes("data-seo-static") && html.includes("<h1>"), path);
  assert.ok(html.includes('type="application/ld+json"'), path);
  const schema = JSON.parse(
    html.match(/id="seo-jsonld" type="application\/ld\+json">([^<]+)<\/script>/)[1],
  );
  assert.equal(schema["@graph"][1].url, meta.canonical);
  const image = new URL(meta.image);
  await access(join(dir, decodeURIComponent(image.pathname.slice(1))));
  for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    const value = match[1];
    if (value.startsWith(base)) {
      const relative = decodeURIComponent(value.slice(base.length));
      const target = join(dir, relative);
      const info = await stat(target);
      if (info.isDirectory()) await access(join(target, "index.html"));
    }
  }
}
const library = await read("translations/index.html");
for (const game of rawTranslations) {
  assert.ok(library.includes(`href="${hostedPath(base, gamePath(game.folderName))}"`));
  for (const name of [game.coverImage, ...(game.screenshots ?? [])])
    await access(join(dir, "games", game.folderName, name));
  if (game.backgroundImage) await access(join(dir, "background", game.backgroundImage));
  if (!game.downloadUrl && game.downloadFile)
    await access(join(dir, "games", game.folderName, game.downloadFile));
}
const notFound = await read("404.html");
assert.match(notFound, /name="robots" content="noindex, follow"/);
assert.doesNotMatch(notFound, /rel="canonical"/);


// يفحص أحجام ملفات النشر
async function walk(path) {
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const target = join(path, entry.name);
    if (entry.isDirectory()) await walk(target);
    else
      assert.ok(
        (await stat(target)).size <= 25 * 1024 * 1024,
        `Cloudflare asset too large: ${target}`,
      );
  }
}
await walk(dir);
console.log(
  `Verified ${allPaths.length} HTML pages, unique metadata, static links, game assets, verification file, 404 and sitemap for ${base}`,
);
