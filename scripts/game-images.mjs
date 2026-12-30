import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { rawTranslations } from "../src/services/dataLoader.js";

const cache = ".cache/game-images";
const moduleId = "virtual:game-images";


// يولّد نسخًا أصغر ويحفظ نتيجة التحويل للبناء التالي
async function variants(path, widths, emit) {
  const original = await readFile(path);
  const key = createHash("sha256").update(original).update("webp-86-v1").digest("hex").slice(0, 16);
  const { width } = await sharp(original).metadata();
  const result = [];

  for (const size of widths) {
    if (width <= size) {
      result.push(null);
      continue;
    }

    const name = `${key}-${size}.webp`;
    const file = join(cache, name);
    let bytes;
    try {
      bytes = await readFile(file);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      bytes = await sharp(original).resize(size).webp({ quality: 86, effort: 3 }).toBuffer();
      await writeFile(file, bytes);
    }

    if (bytes.length < original.length) {
      emit(name, bytes);
      result.push(name);
    } else {
      result.push(null);
    }
  }
  return result;
}


// يربط الصور بالألعاب دون تغيير بيانات المصدر أو نسخ الصور الأصلية
export function gameImages() {
  const files = new Map();
  const manifest = {};
  let building;

  return {
    name: "game-images",

    // يخدم المعاينات محليًا من الذاكرة
    configureServer(dev) {
      dev.middlewares.use((req, res, next) => {
        const name = req.url.split("?")[0].split("/assets/")[1];
        if (!files.has(name)) return next();
        res.setHeader("Content-Type", "image/webp");
        res.end(files.get(name));
      });
    },


    // يعرّف وحدة فهرس الصور
    resolveId(id) {
      if (id === moduleId) return "\0" + id;
    },


    // يضيف الملفات ذات الأسماء المرقّمة إلى ناتج البناء
    buildStart() {
      if (!building) return;
      for (const [name, source] of files) {
        this.emitFile({ type: "asset", fileName: "assets/" + name, source });
      }
    },


    // يتيح مسارات المعاينات للتطبيق
    load(id) {
      if (id === "\0" + moduleId) return "export default " + JSON.stringify(manifest);
    },


    // يجهز الصور قبل تجميع الوحدات
    async configResolved(config) {
      building = config.command === "build";
      if (config.isPreview) return;
      await mkdir(cache, { recursive: true });
      const jobs = [];


      // يصدر كل ملف مرة واحدة حتى لو اشتركت فيه لعبتان
      const emit = (name, source) => {
        if (files.has(name)) return;
        files.set(name, source);
      };

      for (const game of rawTranslations) {
        const entry = { gallery: [] };
        manifest[game.folderName] = entry;
        if (game.backgroundImage) {
          jobs.push(async () => {
            entry.background = await variants(
              join("public/background", game.backgroundImage), [1440, 1920], emit,
            );
          });
        }
        game.screenshots?.forEach((file, index) => {
          jobs.push(async () => {
            entry.gallery[index] = await variants(
              join("public/games", game.folderName, file), [640, 800], emit,
            );
          });
        });
      }


      // يحدّ من استهلاك الذاكرة أثناء ضغط الصور
      async function worker() {
        while (jobs.length) await jobs.shift()();
      }

      await Promise.all(Array.from({ length: 4 }, worker));
    },
  };
}
