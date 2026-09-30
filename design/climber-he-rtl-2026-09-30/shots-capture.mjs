import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const require = createRequire(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../web/package.json"));
const { chromium } = require("playwright");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, "shots");
fs.mkdirSync(OUT, { recursive: true });
const BASE = "http://127.0.0.1:4173";

const shots = [
  { name: "01-mobile-he-light-il-climber", url: `${BASE}/?country=il`, w: 390, h: 844, locale: "he", theme: "light" },
  { name: "02-mobile-he-dark-il-climber", url: `${BASE}/?country=il`, w: 390, h: 844, locale: "he", theme: "dark" },
  { name: "03-mobile-he-light-il-climber-badges", url: `${BASE}/?country=il`, w: 390, h: 844, locale: "he", theme: "light", crop: "badges" },
];

async function cropHero(page, file, vw, vh, mode) {
  const hero = await page.$(".hero");
  if (!hero) {
    await page.screenshot({ path: file, fullPage: false });
    return;
  }
  const h = await hero.boundingBox();
  if (!h) {
    await page.screenshot({ path: file, fullPage: false });
    return;
  }
  if (mode === "badges") {
    const chips = await page.$(".hero-chips");
    const c = chips ? await chips.boundingBox() : null;
    const move = await page.$(".hero-move");
    const m = move ? await move.boundingBox() : null;
    const top = Math.max(0, (m?.y ?? h.y) - 8);
    const bottom = c ? c.y + c.height + 12 : h.y + h.height;
    await page.screenshot({
      path: file,
      clip: {
        x: Math.max(0, h.x - 8),
        y: top,
        width: Math.min(vw - 8, h.width + 16),
        height: Math.min(vh - top, bottom - top),
      },
    });
    return;
  }
  await page.screenshot({
    path: file,
    clip: {
      x: Math.max(0, h.x - 12),
      y: Math.max(0, h.y - 12),
      width: Math.min(vw, h.width + 24),
      height: Math.min(vh - Math.max(0, h.y - 12), h.height + 24),
    },
  });
}

const browser = await chromium.launch({ headless: true });
const results = [];

for (const s of shots) {
  const context = await browser.newContext({
    viewport: { width: s.w, height: s.h },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.addInitScript(({ locale, theme }) => {
    localStorage.setItem("chart-pulse-locale", locale);
    localStorage.setItem("chart-pulse-theme", theme);
  }, { locale: s.locale, theme: s.theme });
  await page.goto(s.url, { waitUntil: "networkidle" });
  await page.waitForSelector(".hero", { timeout: 15000 });
  await page.waitForTimeout(400);
  const file = path.join(OUT, `${s.name}.png`);
  await cropHero(page, file, s.w, s.h, s.crop);
  const move = (await page.locator(".hero-move").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 120);
  const moveHtml = await page.locator(".hero-move").innerHTML().catch(() => "");
  results.push({ name: s.name, file, move, hasBdiLtr: moveHtml.includes('dir="ltr"') });
  await context.close();
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
