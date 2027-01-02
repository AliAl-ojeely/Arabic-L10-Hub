import { rawTranslations } from "./dataLoader.js";
import { slugify } from "../seo/routes.js";

// يطابق الحزم المنشورة على MediaFire فقط
export const isMediaFire = (url) => /^https:\/\/(www\.)?mediafire\.com\/file\//i.test(url);

export const mediaGames = new Set(rawTranslations
  .filter((game) => [game.downloadUrl, game.mirrorUrl, game.linuxDownload].some(isMediaFire))
  .map((game) => slugify(game.folderName)));
