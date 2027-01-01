import { writeFile } from "node:fs/promises";
import { collectDownloads } from "../src/services/releaseCounts.js";

const headers = process.env.GITHUB_TOKEN
  ? { Authorization: "Bearer " + process.env.GITHUB_TOKEN }
  : {};

const counts = await collectDownloads(headers);
const snapshot = { _updatedAt: Date.now(), ...counts };
await writeFile(process.argv[2] || "downloads.json", JSON.stringify(snapshot, null, 2) + "\n");
console.log("Games:", Object.keys(counts).length);
