import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import process from "node:process";
import { rawTranslations } from "./src/services/dataLoader.js";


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
  plugins: [react(), browserCatalog()],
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
