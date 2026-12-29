import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const base = process.env.PREVIEW_URL || "http://127.0.0.1:4173";
const outDir = process.env.QA_OUT || "/opt/cursor/artifacts";
const pages = [
  ["home", "/"],
  ["collections", "/collections/"],
  ["collection-photo", "/collections/tapware-and-mixers/"],
  ["collection-type", "/collections/vanities/"],
  ["finishes", "/finishes/"],
  ["finish", "/finishes/brushed-gold/"],
  ["finish-type", "/finishes/chrome/"],
  ["showroom", "/showroom/"],
  ["catalogue", "/catalogue/"],
  ["contact-empty", "/contact/"],
  ["privacy", "/privacy/"],
  ["terms", "/terms/"],
  ["not-found", "/this-page-does-not-exist"],
];

const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920];

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
});

const report = {
  consoleErrors: [],
  failedRequests: [],
  overflow: [],
  checks: [],
};

function attach(page, label) {
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("404")) {
      report.consoleErrors.push(`${label}: ${msg.text()}`);
    }
  });
  page.on("pageerror", (err) => report.consoleErrors.push(`${label}: ${err.message}`));
  page.on("requestfailed", (req) => {
    const error = req.failure()?.errorText || "";
    if (error.includes("ERR_ABORTED")) return;
    report.failedRequests.push(`${label}: ${req.url()} ${error}`);
  });
  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("this-page-does-not-exist")) {
      report.failedRequests.push(`${label}: ${res.status()} ${res.url()}`);
    }
  });
}

async function overflowCheck(page, label) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
    };
  });
  if (overflow.scrollWidth > overflow.clientWidth + 1) {
    report.overflow.push(`${label}: ${overflow.scrollWidth} > ${overflow.clientWidth}`);
  }
}

const context = await browser.newContext({
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
attach(page, "main");

for (const width of widths) {
  await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
  for (const [name, route] of pages) {
    const response = await page.goto(base + route, { waitUntil: "networkidle" });
    if (route !== "/this-page-does-not-exist" && response && response.status() >= 400) {
      report.failedRequests.push(`${name}@${width}: status ${response.status()}`);
    }
    await overflowCheck(page, `${name}@${width}`);
  }
}

const reviewShots = [
  ["v3_home_desktop", "/", 1440, 900],
  ["v3_home_mobile", "/", 390, 844],
  ["v3_collections_desktop", "/collections/", 1440, 900],
  ["v3_tapware_desktop", "/collections/tapware-and-mixers/", 1440, 900],
  ["v3_vanities_desktop", "/collections/vanities/", 1440, 900],
  ["v3_finishes_desktop", "/finishes/", 1440, 900],
];
for (const [name, route, width, height] of reviewShots) {
  await page.setViewportSize({ width, height });
  await page.goto(base + route, { waitUntil: "networkidle" });
  await page.screenshot({
    path: path.join(outDir, `${name}.png`),
    fullPage: true,
  });
}

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Menu" }).click();
await page.keyboard.press("Escape");
const menuExpanded = await page.getByRole("button", { name: "Menu" }).getAttribute("aria-expanded");
report.checks.push(`escape closes menu: ${menuExpanded === "false"}`);

await page.keyboard.press("Tab");

await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.keyboard.press("Tab");

await page.goto(base + "/collections/tapware-and-mixers/", { waitUntil: "networkidle" });
await page.locator(".card-add").first().getByRole("button", { name: "+ Add to schedule" }).click();
await page.goto(base + "/collections/#kitchen", { waitUntil: "networkidle" });
const kitchenVisible = await page.locator(".range-list li:not([hidden])").count();
const bathroomHidden = await page.locator('.range-list a[data-rooms="bathroom"]').first().evaluate((node) => node.closest("li").hidden);
report.checks.push(`kitchen filter visible rows: ${kitchenVisible}, bathroom hidden: ${bathroomHidden}`);
await page.goto(base + "/collections/tapware-and-mixers/", { waitUntil: "networkidle" });
const cardCount = await page.locator("[data-schedule-count]").first().textContent();
report.checks.push(`card add updates counter: ${cardCount}`);
await page.getByRole("button", { name: "Add to fixture schedule" }).click();
await page.goto(base + "/finishes/matte-black/", { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Add this finish to fixture schedule" }).click();
await page.goto(base + "/contact/", { waitUntil: "networkidle" });
const count = await page.locator("[data-schedule-count]").first().textContent();
report.checks.push(`header count after adds: ${count === "3"}`);
await page.setViewportSize({ width: 390, height: 844 });

await page.getByRole("button", { name: "Copy summary" }).click();
await page.waitForTimeout(250);
const copyStatus = await page.locator("#copy-status").textContent();
report.checks.push(`copy status: ${copyStatus}`);

await page.emulateMedia({ media: "print" });
await page.setViewportSize({ width: 794, height: 1123 });
await page.emulateMedia({ media: "screen" });

await page.getByRole("button", { name: /Remove / }).first().click();
const undoVisible = await page.locator("#undo-bar").isVisible();
report.checks.push(`undo visible after remove: ${undoVisible}`);
await page.getByRole("button", { name: "Undo" }).click();

page.once("dialog", (dialog) => dialog.accept());
await page.getByRole("button", { name: "Clear entire schedule" }).click();
const emptyVisible = await page.locator("#planner-empty").isVisible();
report.checks.push(`empty after clear: ${emptyVisible}`);

const phone = await page.locator('a[href="tel:+61433300390"]').count();
const maps = await page.locator('a[href*="google.com/maps/search"]').count();
report.checks.push(`tel links: ${phone}, map links: ${maps}`);

await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(base + "/", { waitUntil: "networkidle" });
const firstScreen = await page.evaluate(() => {
  const h1 = document.querySelector("h1")?.getBoundingClientRect();
  const cta = document.querySelector(".hero .btn")?.getBoundingClientRect();
  return {
    h1Top: h1?.top,
    ctaBottom: cta?.bottom,
    viewport: window.innerHeight,
  };
});
report.checks.push(
  `desktop first screen h1/cta visible: ${firstScreen.h1Top < 900 && firstScreen.ctaBottom < 900}`
);

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + "/", { waitUntil: "networkidle" });
const mobileFirst = await page.evaluate(() => {
  const h1 = document.querySelector("h1")?.getBoundingClientRect();
  const cta = document.querySelector(".hero .btn")?.getBoundingClientRect();
  return { h1Top: h1?.top, ctaBottom: cta?.bottom };
});
report.checks.push(
  `mobile first screen h1/cta visible: ${mobileFirst.h1Top < 844 && mobileFirst.ctaBottom < 844}`
);

const zoomContext = await browser.newContext({
  viewport: { width: 720, height: 450 },
});
const zoomPage = await zoomContext.newPage();
attach(zoomPage, "zoom");
for (const route of ["/", "/collections/", "/contact/", "/showroom/"]) {
  await zoomPage.goto(base + route, { waitUntil: "networkidle" });
  await overflowCheck(zoomPage, `${route}@200zoom-1440`);
}
await zoomPage.goto(base + "/", { waitUntil: "networkidle" });
await zoomContext.close();

const largeTextContext = await browser.newContext({
  viewport: { width: 390, height: 844 },
});
const largeTextPage = await largeTextContext.newPage();
attach(largeTextPage, "large-text");
await largeTextPage.goto(base + "/", { waitUntil: "networkidle" });
await largeTextPage.evaluate(() => {
  document.documentElement.style.fontSize = "200%";
});
await overflowCheck(largeTextPage, "home@large-text-390");
await largeTextContext.close();

const motionContext = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
});
const motionPage = await motionContext.newPage();
attach(motionPage, "reduced-motion");
await motionPage.goto(base + "/", { waitUntil: "networkidle" });
const hiddenMotion = await motionPage.evaluate(() => {
  return [...document.querySelectorAll("main *")].filter((el) => {
    const style = getComputedStyle(el);
    return style.visibility === "hidden" || Number(style.opacity) === 0;
  }).length;
});
report.checks.push(`reduced motion hidden content: ${hiddenMotion}`);
await motionContext.close();

const noJsContext = await browser.newContext({
  viewport: { width: 390, height: 844 },
  javaScriptEnabled: false,
});
const noJsPage = await noJsContext.newPage();
attach(noJsPage, "no-js");
await noJsPage.goto(base + "/contact/", { waitUntil: "networkidle" });
const noJs = await noJsPage.evaluate(() => {
  const form = document.querySelector("[data-add-schedule], .js-only");
  const panel = document.querySelector(".noscript-panel.no-js-only");
  const phone = document.querySelector('a[href="tel:+61433300390"]');
  return {
    formHidden: !form || getComputedStyle(form).display === "none",
    panelVisible: !!panel && getComputedStyle(panel).display !== "none",
    phone: !!phone,
    address: document.body.textContent.includes("9A Dilop Drive"),
  };
});
report.checks.push(
  `no-js contact fallback: formHidden=${noJs.formHidden}, panel=${noJs.panelVisible}, phone=${noJs.phone}, address=${noJs.address}`
);
await noJsContext.close();

await browser.close();
await writeFile(path.join(outDir, "qa-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (report.consoleErrors.length || report.failedRequests.length || report.overflow.length) {
  process.exit(1);
}
