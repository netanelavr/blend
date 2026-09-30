import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, "../../design/round3-2026-09-30/shots");
fs.mkdirSync(OUT, { recursive: true });
const BASE = "http://127.0.0.1:4173";

const shots = [
  { name: "01-desktop-en-light-us-debut-hero", url: `${BASE}/?country=us`, w: 1280, h: 900, locale: "en", theme: "light" },
  { name: "02-mobile-en-light-us-debut-hero", url: `${BASE}/?country=us`, w: 390, h: 844, locale: "en", theme: "light" },
  { name: "03-mobile-he-light-us-debut-hero", url: `${BASE}/?country=us`, w: 390, h: 844, locale: "he", theme: "light" },
  { name: "04-desktop-en-dark-us-debut-hero", url: `${BASE}/?country=us`, w: 1280, h: 900, locale: "en", theme: "dark" },
  { name: "05-desktop-en-light-il-climber", url: `${BASE}/?country=il`, w: 1280, h: 900, locale: "en", theme: "light" },
  { name: "06-mobile-en-light-il-climber", url: `${BASE}/?country=il`, w: 390, h: 844, locale: "en", theme: "light" },
  { name: "07-mobile-he-light-il-climber", url: `${BASE}/?country=il`, w: 390, h: 844, locale: "he", theme: "light" },
  { name: "08-desktop-he-dark-il-climber", url: `${BASE}/?country=il`, w: 1280, h: 900, locale: "he", theme: "dark" },
  { name: "09-desktop-en-light-gb-hero-copy", url: `${BASE}/?country=gb`, w: 1280, h: 900, locale: "en", theme: "light" },
  { name: "10-desktop-en-light-country-url-us", url: `${BASE}/?country=us`, w: 1280, h: 720, locale: "en", theme: "light" },
];

async function cropOpeningHero(page, file, vw, vh) {
  const hero = await page.$(".hero");
  const opening = await page.$(".editorial-opening");
  if (hero && opening) {
    const o = await opening.boundingBox();
    const h = await hero.boundingBox();
    if (o && h) {
      const x = Math.max(0, Math.min(o.x, h.x) - 12);
      const y = Math.max(0, Math.min(o.y, h.y) - 12);
      const right = Math.max(o.x + o.width, h.x + h.width) + 12;
      const bottom = Math.max(o.y + o.height, h.y + h.height) + 16;
      await page.screenshot({
        path: file,
        clip: {
          x,
          y,
          width: Math.min(vw - x, right - x),
          height: Math.min(vh - y, bottom - y),
        },
      });
      return;
    }
  }
  await page.screenshot({ path: file, fullPage: false });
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
  await page.waitForSelector(".opening-headline, .hero, .empty-state", { timeout: 15000 });
  await page.waitForTimeout(350);
  const file = path.join(OUT, `${s.name}.png`);
  await cropOpeningHero(page, file, s.w, s.h);
  const urlNow = page.url();
  const headline = (await page.locator(".opening-headline-text").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 100);
  const pill = await page.locator(".hero .pill").first().innerText().catch(() => "(no hero)");
  const move = (await page.locator(".hero-move").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 80);
  results.push({ name: s.name, urlNow, headline, pill, move });
  await context.close();
}

{
  const context = await browser.newContext({ viewport: { width: 1100, height: 800 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem("chart-pulse-locale", "en");
    localStorage.setItem("chart-pulse-theme", "light");
  });
  await page.goto(`${BASE}/?country=il`, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const u1 = page.url();
  await page.click(".country-trigger");
  await page.locator(".country-option", { hasText: "United States" }).click();
  await page.waitForTimeout(500);
  const u2 = page.url();
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const u3 = page.url();
  const headline = (await page.locator(".opening-headline-text").innerText()).replace(/\s+/g, " ").slice(0, 120);
  results.push({ name: "URL-switch-verify", u1, u2, u3, headline });
  await page.screenshot({
    path: path.join(OUT, "11-desktop-en-light-after-switch-reload.png"),
    clip: { x: 0, y: 0, width: 1100, height: 480 },
  });
  await context.close();
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
