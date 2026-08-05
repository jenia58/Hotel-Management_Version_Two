import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const publicDir = resolve(__dirname, "../public");

// Read all "/images/..." paths from site-images.ts
const src = readFileSync(
  resolve(__dirname, "../src/data/site-images.ts"),
  "utf-8"
);
const paths = [...src.matchAll(/["']\/images\/[^"']+["']/g)].map((m) =>
  m[0].slice(1, -1)
);

let missing = 0;
for (const p of paths) {
  const full = resolve(publicDir, p.slice(1)); // remove leading /
  if (!existsSync(full)) {
    console.error(`MISSING: ${p}`);
    missing++;
  }
}

if (missing > 0) {
  console.error(`\n${missing} missing image(s). Fix before build.`);
  process.exit(1);
} else {
  console.log(`All ${paths.length} registered images verified ✓`);
}
