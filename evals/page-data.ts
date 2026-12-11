// Writes public/eval-data.json from the committed results. Run: npx tsx evals/page-data.ts
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPageData, loadPageInput } from "./page-data-lib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public/eval-data.json");
writeFileSync(out, JSON.stringify(buildPageData(loadPageInput(root)), null, 2) + "\n");
console.log(out);
