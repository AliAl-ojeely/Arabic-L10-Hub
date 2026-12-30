import { preload } from "react-dom";
import { byAddition, catalog, mobileArtworkQuery } from "./catalog";
import { slugify } from "../seo/routes";

export const gamesBySlug = new Map(catalog.map((game) => [slugify(game.folderName), game]));
const assets = import.meta.env.BASE_URL + "assets/";


// يطابق عدد البطاقات في الصف الأول مع شبكة المكتبة
export function firstRowSize() {
  if (window.matchMedia("(max-width: 850px)").matches) return 2;
  return window.matchMedia("(max-width: 1100px)").matches ? 3 : 4;
}


// يختار خلفية متناسبة مع الشاشة مع الاحتفاظ بالأصل للشاشات الكبيرة
export function detailBackground(game) {
  const width = window.innerWidth * window.devicePixelRatio;
  const variant = width <= 1440 ? 0 : width <= 1920 ? 1 : -1;
  const file = game.variants?.background?.[variant];
  return file ? assets + file : game.backgroundImage;
}


// يختار المعاينة الخفيفة ويترك الصورة الكاملة للعرض المكبّر
export function galleryPreview(game, index) {
  const size = window.matchMedia("(max-width: 680px)").matches ? 0 : 1;
  const file = game.variants?.gallery[index]?.[size];
  return file ? assets + file : game.screenshots[index];
}


// يجهّز صور الصفحة المطلوبة فقط خلال شاشة البداية
export function preloadPage(pathname) {
  const path = pathname.replace(/\/$/, "");
  const first = byAddition[0];
  let urls = [];
  if (!path && first) {
    const mobile = first.mobileBackground && window.matchMedia(mobileArtworkQuery).matches;
    urls = [mobile ? first.mobileBackground : first.backgroundImage];
  } else if (path === "/translations") {
    urls = byAddition.slice(0, firstRowSize()).map((game) => game.coverImage);
  } else if (path.startsWith("/translations/")) {
    const game = gamesBySlug.get(path.slice("/translations/".length));
    if (game) urls = [game.coverImage, detailBackground(game)];
  }
  for (const url of urls) preload(url, { as: "image", fetchPriority: "high" });
}


// يتجنب التحميل الاستباقي على الشبكات البطيئة والمحدودة
export function canPrefetch() {
  const connection = navigator.connection;
  return !document.hidden && !connection?.saveData && !/2g|3g/.test(connection?.effectiveType);
}


// يحمّل صورة محتملة بأولوية منخفضة
export function prefetchImage(url) {
  if (!url || !canPrefetch()) return;
  const image = new Image();
  image.fetchPriority = "low";
  image.src = url;
}
