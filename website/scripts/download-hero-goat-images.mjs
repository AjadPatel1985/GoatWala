/**
 * Downloads hero banner goat photos into public/images/hero/goats/
 * Run: node scripts/download-hero-goat-images.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "../public/images/hero/goats");

/**
 * Optional: re-download placeholder goats if custom PNGs are removed.
 * Default hero images: goat-slide-1.png … goat-slide-4.png (add your own files).
 */
const slides = [
  { file: "goat-slide-1.jpg", url: "https://loremflickr.com/1920/1080/goat,herd/all?lock=1" },
  { file: "goat-slide-2.jpg", url: "https://loremflickr.com/1920/1080/goat,pasture/all?lock=2" },
  { file: "goat-slide-3.jpg", url: "https://loremflickr.com/1920/1080/goat/all?lock=3" },
  { file: "goat-slide-4.jpg", url: "https://loremflickr.com/1920/1080/goats,field/all?lock=4" },
];

const headers = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  Accept: "image/*",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

fs.mkdirSync(outDir, { recursive: true });

let ok = 0;
for (const slide of slides) {
  const dest = path.join(outDir, slide.file);
  try {
    const res = await fetch(slide.url, { headers, redirect: "follow" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 10_000) throw new Error("Response too small");
    fs.writeFileSync(dest, buf);
    console.log("OK", slide.file, `(${Math.round(buf.length / 1024)} KB)`);
    ok += 1;
  } catch (err) {
    console.warn("FAIL", slide.file, err.message);
  }
  await sleep(2000);
}

console.log(`\nDone: ${ok}/${slides.length} → public/images/hero/goats/`);
