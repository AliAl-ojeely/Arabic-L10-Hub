import { useSyncExternalStore } from "react";
import initial from "./downloads.json";

const url = "https://raw.githubusercontent.com/AliAl-ojeely/Arabic-L10-Hub/downloads/downloads.json";
const cacheKey = "release-downloads-v1";
const listeners = new Set();
let timer;
let pending = false;
let lastRequest = 0;
let counts = initial;


// يتحقق من سلامة الأعداد قبل عرضها
function valid(data) {
  return data && typeof data === "object" && !Array.isArray(data)
    && Object.keys(data).length > 0
    && Object.values(data).every((n) => Number.isSafeInteger(n) && n >= 0);
}


try {
  const cached = JSON.parse(localStorage.getItem(cacheKey));
  if (valid(cached)) counts = { ...initial, ...cached };
} catch {
  // تبقى الأرقام المضمّنة متاحة عند منع التخزين
}


// يحدّث جميع العدادات بطلب مشترك
async function refresh() {
  if (pending || document.hidden || Date.now() - lastRequest < 60000) return;
  lastRequest = Date.now();
  pending = true;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) return;
    const data = await response.json();
    if (!valid(data)) return;
    counts = { ...counts, ...data };
    listeners.forEach((notify) => notify());
    localStorage.setItem(cacheKey, JSON.stringify(data));
  } catch {
    // احتفظ بآخر قراءة ناجحة عند انقطاع الاتصال
  } finally {
    pending = false;
  }
}


// يشغّل التحديث فقط أثناء عرض صفحة تحتوي على عدادات
function subscribe(notify) {
  listeners.add(notify);
  if (listeners.size === 1) {
    refresh();
    timer = setInterval(refresh, 3600000);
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
