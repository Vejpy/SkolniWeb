/**
 * Pořídí screenshoty pro klikací návod (/navod) a změří, kde na nich leží
 * prvky označené `data-tour`. Výsledek:
 *   public/navod/<krok>.jpg
 *   src/content/tutorial-geometry.json
 *
 * Použití (běžící `npm run dev` nebo `npm start`, čerstvá demo data):
 *   npm run db:seed && npm run tutorial:shots
 *
 * Používá nainstalovaný Google Chrome (playwright-core nic nestahuje).
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { chromium, type Browser, type Page } from "playwright-core";
import { TUTORIAL_STEPS } from "../src/content/tutorial";
import type { Box, TutorialGeometry } from "../src/types/tutorial";

loadEnvConfig(process.cwd());

const BASE = process.env.TOUR_BASE_URL ?? "http://localhost:3000";
const VIEW = { width: 1360, height: 850 };
const OUT_DIR = path.join(process.cwd(), "public", "navod");
const GEOMETRY_FILE = path.join(process.cwd(), "src", "content", "tutorial-geometry.json");
const STUDENT_CODE = process.env.TOUR_STUDENT_CODE ?? "UKA-2026";

async function newPage(browser: Browser) {
  const context = await browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: 1.5,
    locale: "cs-CZ",
    timezoneId: "Europe/Prague",
    reducedMotion: "reduce",
  });
  return context.newPage();
}

async function loginTeacher(page: Page) {
  const email = process.env.TEACHER_EMAIL;
  const password = process.env.TEACHER_PASSWORD;
  if (!email || !password) throw new Error("Chybí TEACHER_EMAIL / TEACHER_PASSWORD v .env.local");
  await page.goto(`${BASE}/prihlaseni`);
  const form = page.locator('[data-tour="teacher-login"]');
  await form.locator('input[name="email"]').fill(email);
  await form.locator('input[name="password"]').fill(password);
  await form.locator('button[type="submit"]').click();
  await page.waitForURL("**/ucitel", { timeout: 20_000 });
}

async function loginStudent(page: Page) {
  await page.goto(`${BASE}/prihlaseni`);
  const form = page.locator('[data-tour="student-login"]');
  await form.locator('input[name="code"]').fill(STUDENT_CODE);
  await form.locator('button[type="submit"]').click();
  await page.waitForURL("**/zak", { timeout: 20_000 });
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const pages = {
    guest: await newPage(browser),
    teacher: await newPage(browser),
    student: await newPage(browser),
  };
  await loginTeacher(pages.teacher);
  await loginStudent(pages.student);

  const geometry: TutorialGeometry = {};

  for (const step of TUTORIAL_STEPS) {
    const page = pages[step.as];
    process.stdout.write(`• ${step.id.padEnd(20)} ${step.path} … `);
    await page.goto(`${BASE}${step.path}`, { waitUntil: "load" });
    // Skryjeme vývojářský indikátor Next.js a kurzor v polích.
    await page.addStyleTag({ content: "nextjs-portal{display:none!important} *{caret-color:transparent!important}" });

    const targets = step.markers.map((m) => m.target);
    for (const t of targets) {
      await page.locator(`[data-tour="${t}"]`).first().waitFor({ state: "visible", timeout: 20_000 });
    }

    // Posuneme stránku tak, aby byly značky co nejlépe vidět.
    await page.evaluate(
      ({ targets, viewH }) => {
        const rects = targets
          .map((t) => document.querySelector(`[data-tour="${t}"]`)?.getBoundingClientRect())
          .filter((r): r is DOMRect => Boolean(r))
          // postranní panel je sticky – do výpočtu ho nebereme
          .filter((r) => r.height < viewH * 0.95);
        if (!rects.length) return;
        const top = Math.min(...rects.map((r) => r.top)) + window.scrollY;
        const bottom = Math.max(...rects.map((r) => r.bottom)) + window.scrollY;
        const span = bottom - top;
        const y = span < viewH - 200 ? top - (viewH - span) / 2 + 40 : top - 100;
        window.scrollTo(0, Math.max(0, y));
      },
      { targets, viewH: VIEW.height },
    );
    await page.waitForTimeout(900);

    const boxes = await page.evaluate(
      ({ targets, vw, vh }) => {
        const out: Record<string, { x: number; y: number; w: number; h: number }> = {};
        for (const t of targets) {
          const el = document.querySelector(`[data-tour="${t}"]`);
          if (!el) continue;
          const r = el.getBoundingClientRect();
          const x1 = Math.max(0, r.left);
          const y1 = Math.max(0, r.top);
          const x2 = Math.min(vw, r.right);
          const y2 = Math.min(vh, r.bottom);
          if (x2 <= x1 || y2 <= y1) continue;
          out[t] = { x: (x1 / vw) * 100, y: (y1 / vh) * 100, w: ((x2 - x1) / vw) * 100, h: ((y2 - y1) / vh) * 100 };
        }
        return out;
      },
      { targets, vw: VIEW.width, vh: VIEW.height },
    );

    const file = `${step.id}.jpg`;
    await page.screenshot({ path: path.join(OUT_DIR, file), type: "jpeg", quality: 82 });
    const round = (b: Box): Box => ({ x: +b.x.toFixed(2), y: +b.y.toFixed(2), w: +b.w.toFixed(2), h: +b.h.toFixed(2) });
    geometry[step.id] = {
      image: `/navod/${file}`,
      width: VIEW.width,
      height: VIEW.height,
      boxes: Object.fromEntries(Object.entries(boxes).map(([k, b]) => [k, round(b)])),
    };
    const missing = targets.filter((t) => !boxes[t]);
    console.log(missing.length ? `chybí ${missing.join(", ")}` : "ok");
  }

  await writeFile(GEOMETRY_FILE, JSON.stringify(geometry, null, 2) + "\n");
  await browser.close();
  console.log(`\nHotovo: ${TUTORIAL_STEPS.length} screenshotů v public/navod, pozice v src/content/tutorial-geometry.json`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
