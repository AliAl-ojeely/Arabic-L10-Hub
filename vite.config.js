import { gameImages } from "./scripts/game-images.mjs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import process from "node:process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { rawTranslations } from "./src/services/dataLoader.js";

const mobileBackgrounds = rawTranslations
  .map((game) => game.backgroundImage)
  .filter((name) => name && existsSync(join("public/background/mobile", name)));


// يستبعد حقول الأرشيف من نسخة المتصفح فقط
function browserCatalog() {
  return {
    name: "browser-catalog",
    apply: "build",
    load: {
      filter: { id: /\/src\/services\/dataLoader\.js$/ },
      handler() {
        const games = rawTranslations.map((game) => {
          const entry = { ...game };
          delete entry.id;
          delete entry.technologies;
          return entry;
        });
        return 'export const rawTranslations = ' + JSON.stringify(games);
      },
    },
  };
}


export default defineConfig({
  plugins: [react(), browserCatalog(), gameImages()],
  define: {
    "import.meta.env.MOBILE_BACKGROUNDS": JSON.stringify(mobileBackgrounds),
  },
  base: process.env.CF_PAGES === "1" ? "/" : "/Arabic-L10-Hub/",
  build: {
    rolldownOptions: {
      output: {
        // تُحمّل المكتبات مع التطبيق وتبقى قابلة للتخزين عند تحديث الألعاب
        codeSplitting: {
          groups: [{ name: "vendor", test: /[\\/]node_modules[\\/]/ }],
        },
      },
    },
  },
});
