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
const keys = rawTranslations.map((game) => slugify(game.folderName));
let updatedAt = 0;
let retryAt = 0;
let counts = initial;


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
  counts = data;
  listeners.forEach((notify) => notify());
}


try {
  accept(JSON.parse(localStorage.getItem(cacheKey)));
} catch {
  // تبقى الأرقام المضمّنة متاحة عند منع التخزين
}


// يحفظ القراءة حتى عند إعادة فتح المكتبة
function save() {
  try {
    localStorage.setItem(cacheKey, JSON.stringify({ ...counts, _updatedAt: updatedAt }));
  } catch {
    // تظل القراءة متاحة في الذاكرة
  }
}


// يجرب ملف الإحصائيات أولًا ثم يجلب الإصدارات عند تأخره
async function refresh() {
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
