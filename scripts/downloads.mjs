import { writeFile } from "node:fs/promises";
import { rawTranslations } from "../src/services/dataLoader.js";
import { slugify } from "../src/seo/routes.js";

const repo = "AliAl-ojeely/Arabic-L10-Hub";
const headers = process.env.GITHUB_TOKEN
  ? { Authorization: "Bearer " + process.env.GITHUB_TOKEN }
  : {};


// يجلب جميع صفحات الإصدارات المنشورة
async function releases() {
  const result = [];
  for (let page = 1; ; page++) {
    const response = await fetch(
      "https://api.github.com/repos/" + repo + "/releases?per_page=100&page=" + page,
      { headers, signal: AbortSignal.timeout(30000) },
    );
    if (!response.ok) throw new Error("GitHub Releases HTTP " + response.status);
    const batch = await response.json();
    result.push(...batch.filter((release) => !release.draft && !release.prerelease));
    if (batch.length < 100) return result;
  }
}


// يجمع الوسوم التي تختلف برقم الإصدار فقط
function family(tag) {
  return tag.toLowerCase().replace(/[-_]v\d+(?:\.\d+)*(?:-.*)?$/, "");
}


// يحسب الحزم الكاملة ويتحقق من روابط الموقع قبل النشر
function totals(list) {
  const counts = {};
  for (const game of rawTranslations) {
    const key = slugify(game.folderName);
    const tags = new Set();
    for (const url of [game.downloadUrl, game.linuxDownload].filter(Boolean)) {
      const release = list.find((r) => r.assets.some((a) => a.browser_download_url === url));
      if (!release) throw new Error("Missing release asset: " + url);
      tags.add(family(release.tag_name));
    }

    // إصدارات Kill The Shadow القديمة لا تحمل اسم اللعبة في الوسم
    if (key === "kill-the-shadow") {
      tags.add("v1.0.0");
      tags.add("v1.1.0");
    }

    const files = list.filter((r) => tags.has(family(r.tag_name)))
      .flatMap((r) => r.assets)
      .filter((a) => a.state === "uploaded" && /\.(zip|rar|7z|tar\.gz|exe)$/i.test(a.name)
        && !/hotfix/i.test(a.name));
    if (!files.length || files.some((a) => !Number.isSafeInteger(a.download_count))) {
      throw new Error("Incomplete download data for " + key);
    }
    counts[key] = files.reduce((total, asset) => total + asset.download_count, 0);
  }
  return counts;
}

const counts = totals(await releases());
await writeFile(process.argv[2] || "downloads.json", JSON.stringify(counts, null, 2) + "\n");
console.log("Games:", Object.keys(counts).length);
