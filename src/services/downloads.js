import counter from "./counter.json";
import { isMediaFire, mediaGames } from "./mediafire.js";
import { releaseUrls } from "./releaseUrls.js";
import { useSyncExternalStore } from "react";
import initial from "./downloads.json";
import { collectDownloads } from "./releaseCounts.js";
import { rawTranslations } from "./dataLoader.js";
import { slugify } from "../seo/routes.js";

const url = "https://raw.githubusercontent.com/AliAl-ojeely/Arabic-L10-Hub/downloads/downloads.json";
const cacheKey = "release-downloads-v1";
const listeners = new Set();
let timer;
let pending = false;
const hour = 3600000;
const keys = rawTranslations.filter((game) => releaseUrls(game).length).map((game) => slugify(game.folderName));
let updatedAt = 0;
let retryAt = 0;
let github = pickCounts(initial);
const media = {};
let counts = github;
let reading = false;
let nextRead = 0;
const mediaCache = "mediafire:" + counter.url;


// يجمع المصدرين دون خلط مخزونيهما
function publish() {
  counts = { ...github };
  for (const [slug, value] of Object.entries(media)) {
    counts[slug] = (counts[slug] ?? 0) + value;
  }
  listeners.forEach((notify) => notify());
}


// يحافظ على أحدث رقم عند وصول الطلبات بترتيب مختلف
function mergeMedia(data) {
  let changed = false;
  for (const slug of mediaGames) {
    const value = data?.[slug];
    if (Number.isSafeInteger(value) && value > (media[slug] ?? -1)) {
      media[slug] = value;
      changed = true;
    }
  }
  if (!changed) return;
  publish();
  try {
    localStorage.setItem(mediaCache, JSON.stringify(media));
  } catch {
    // يبقى العداد متاحًا في الذاكرة
  }
}


// يقرأ الأعداد أثناء التصفح دون انتظار تحديث GitHub
async function refreshMedia() {
  if (!counter.url || reading || document.hidden || Date.now() < nextRead) return;
  reading = true;
  nextRead = Date.now() + 55000;
  try {
    const response = await fetch(counter.url + "/counts", { signal: AbortSignal.timeout(8000) });
    if (response.ok) mergeMedia(await response.json());
  } catch {
    // نحتفظ بآخر قراءة ناجحة
  } finally {
    reading = false;
  }
}


// لا يؤخر انتقال المستخدم إلى رابط الحزمة
export async function recordDownload(slug, link) {
  if (!counter.url || !mediaGames.has(slug) || !isMediaFire(link)) return;
  try {
    const response = await fetch(counter.url + "/click/" + slug, {
      method: "POST", keepalive: true, signal: AbortSignal.timeout(8000),
    });
    if (response.ok) mergeMedia({ [slug]: (await response.json()).clicks });
  } catch {
    // يبقى رابط MediaFire مستقلاً عن خدمة العد
  }
}



// يستبعد العدادات القديمة للألعاب التي انتقلت إلى مصدر خارجي
function pickCounts(data) {
  return Object.fromEntries(keys.map((key) => [key, data[key]]));
}


// يتحقق من سلامة الأعداد قبل عرضها
function valid(data) {
  return data && typeof data === "object" && !Array.isArray(data)
    && keys.every((key) => Object.hasOwn(data, key))
    && Object.values(data).every((n) => Number.isSafeInteger(n) && n >= 0);
}


// يقبل القراءات الأحدث ويدعم الملفات القديمة بلا تاريخ
function accept(snapshot) {
  if (!snapshot) return;
  const { _updatedAt = 0, ...data } = snapshot;
  if (!valid(data) || !Number.isSafeInteger(_updatedAt) || _updatedAt > Date.now() ||
      _updatedAt < updatedAt || (updatedAt && _updatedAt === updatedAt)) return;
  updatedAt = _updatedAt;
  github = pickCounts(data);
  publish();
}


try {
  if (counter.url) mergeMedia(JSON.parse(localStorage.getItem(mediaCache)));
  accept(JSON.parse(localStorage.getItem(cacheKey)));
} catch {
  // تبقى الأرقام المضمّنة متاحة عند منع التخزين
}


// يحفظ القراءة حتى عند إعادة فتح المكتبة
function save() {
  try {
    localStorage.setItem(cacheKey, JSON.stringify({ ...github, _updatedAt: updatedAt }));
  } catch {
    // تظل القراءة متاحة في الذاكرة
  }
}


// يجرب ملف الإحصائيات أولًا ثم يجلب الإصدارات عند تأخره
async function refresh() {
  refreshMedia();
  const now = Date.now();
  if (pending || document.hidden || now < retryAt || now - updatedAt < hour) return;
  pending = true;
  try {
    const response = await fetch(url, { cache: "no-cache", signal: AbortSignal.timeout(10000) });
    if (response.ok) accept(await response.json());
  } catch {
    // يمكن استخدام واجهة GitHub عند تعذّر قراءة الملف
  }

  try {
    if (Date.now() - updatedAt >= hour) {
      const data = await collectDownloads();
      accept({ ...data, _updatedAt: Date.now() });
    }
  } catch {
    retryAt = Date.now() + 5 * 60000;
  } finally {
    save();
    pending = false;
  }
}


// يشغّل التحديث فقط أثناء عرض صفحة تحتوي على عدادات
function subscribe(notify) {
  listeners.add(notify);
  if (listeners.size === 1) {
    refresh();
    timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
  }
  return () => {
    listeners.delete(notify);
    if (!listeners.size) {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    }
  };
}


// يشارك آخر قراءة بين المكتبة وصفحة اللعبة
export function useDownloads() {
  return useSyncExternalStore(subscribe, () => counts);
}
