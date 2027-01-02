import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { mediaGames } from "../src/services/mediafire.js";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const config = JSON.parse(readFileSync("wrangler.json", "utf8"));
const db = config.d1_databases[0];


// يشغّل أوامر Wrangler الثابتة ويتوقف عند أي خطأ
function run(...args) {
  return execFileSync("npx", ["--yes", "wrangler@4.177.0", ...args], {
    shell: process.platform === "win32",
    encoding: "utf8",
    stdio: ["inherit", "pipe", "inherit"],
    env: { ...process.env, NO_COLOR: "1" },
  });
}


// يبحث عن قاعدة العداد حتى لا يعيد إنشاءها عند التحديث
function findDatabase() {
  return JSON.parse(run("d1", "list", "--json")).find((item) => item.name === db.database_name);
}


let database = findDatabase();
if (!database) {
  console.log(run("d1", "create", db.database_name, "--no-update-config"));
  database = findDatabase();
}
if (!database?.uuid) throw Error("Could not resolve the D1 database");
db.database_id = database.uuid;
writeFileSync("remote.json", JSON.stringify(config, null, 2));
console.log(run("d1", "execute", "DB", "--config", "remote.json", "--remote", "--file", "schema.sql", "--yes"));

const output = run("deploy", "--config", "remote.json");
console.log(output);
const url = output.match(/https:\/\/arabic-l10-mediafire\.[\w-]+\.workers\.dev/i)?.[0];
if (!url) throw Error("Check the workers.dev subdomain and rerun setup");


// يتحقق من النطاقين قبل تفعيل العد في الموقع
async function verify(origin) {
  const response = await fetch(url + "/counts", { headers: { origin }, signal: AbortSignal.timeout(8000) });
  if (!response.ok || response.headers.get("access-control-allow-origin") !== origin) return false;
  const counts = await response.json();
  return [...mediaGames].every((slug) => Number.isSafeInteger(counts[slug]) && counts[slug] >= 0);
}


for (const origin of ["https://arabic-l10-hub.pages.dev", "https://alial-ojeely.github.io"]) {
  for (let attempt = 1; ; attempt++) {
    if (await verify(origin).catch(() => false)) break;
    if (attempt === 6) throw Error("Cannot verify " + url + "/counts for " + origin);
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
}
writeFileSync("../src/services/counter.json", JSON.stringify({ url }, null, 2) + "\n");
console.log("Verified both origins. Rebuild the website with " + url);

