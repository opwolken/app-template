// Generate PWA icons from an inline SVG (neutral palette: ink ground, surface
// glyph). Run: `npm run icons` (or `node scripts/generate-pwa-icons.mjs`).
// Outputs into public/icons/. Swap GROUND/GLYPH and the glyph paths for your
// own brand, then re-run. Requires the `sharp` devDependency.
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "public", "icons");

const GROUND = "#111111"; // background square
const GLYPH = "#ffffff"; // stroke colour

// Lucide "box" glyph, centered + scaled into a 512 canvas. Replace with your logo.
function svg({ bg = GROUND, safe = false } = {}) {
  // Maskable icons need the glyph inside the inner 80% safe zone → shrink it.
  const scale = safe ? 8 : 10;
  const glyphSize = 24 * scale;
  const offset = (512 - glyphSize) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${bg}"/>
  <g transform="translate(${offset},${offset}) scale(${scale})" fill="none" stroke="${GLYPH}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>
    <path d="m3.3 7 8.7 5 8.7-5"/>
    <path d="M12 22V12"/>
  </g>
</svg>`;
}

const targets = [
  { file: "icon-192.png", size: 192, svg: svg() },
  { file: "icon-512.png", size: 512, svg: svg() },
  { file: "icon-maskable-512.png", size: 512, svg: svg({ safe: true }) },
  { file: "apple-touch-icon.png", size: 180, svg: svg() },
];

for (const t of targets) {
  await sharp(Buffer.from(t.svg)).resize(t.size, t.size).png().toFile(join(OUT, t.file));
  console.log(`✓ ${t.file} (${t.size}px)`);
}
console.log("Done — icons written to public/icons/");
