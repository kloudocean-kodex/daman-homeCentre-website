import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collections, publicRoutes } from "../src/content.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

const prohibited = [
  /curtain/i,
  /\bsheer/i,
  /\bblinds?\b/i,
  /shutter/i,
  /fly screen/i,
  /security door/i,
  /\btiles?\b/i,
  /flooring/i,
  /daman group/i,
  /daman textiles/i,
  /damangroup/i,
  /watermark/i,
  /\bwels\b/i,
  /lead-free/i,
  /c-tick/i,
  /\brcm\b/i,
  /australian standard/i,
  /mailto:/i,
  /whatsapp/i,
  /facebook/i,
  /instagram/i,
  /\babn\b/i,
  /opening hours/i,
  /shopping cart/i,
  /add to cart/i,
  /\$\d/,
  /home center/i,
  /GO9200/i,
  /BGM9200/i,
  /VU-816/i,
  /BL-75/i,
  /message sent/i,
];

const forbiddenNames = [
  "asset-notes.md",
  "catalogue-reference-summary.md",
  "build-brief",
  "design-taste",
  "social-slide",
  ".pdf",
];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

function routeToFile(route) {
  if (route === "/") return path.join(dist, "index.html");
  return path.join(dist, route, "index.html");
}

async function exists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

const errors = [];
const files = await walk(dist);

for (const file of files) {
  const rel = path.relative(dist, file).toLowerCase();
  if (forbiddenNames.some((name) => rel.includes(name))) {
    errors.push(`Forbidden file in public output: ${rel}`);
  }
}

for (const route of publicRoutes) {
  const file = routeToFile(route);
  if (!(await exists(file))) errors.push(`Missing route file for ${route}`);
}
if (!(await exists(path.join(dist, "404.html")))) errors.push("Missing 404.html");

const textFiles = files.filter((file) =>
  /\.(html|txt|xml|css|js|svg)$/i.test(file) || path.basename(file) === "_headers"
);

for (const file of textFiles) {
  const raw = await readFile(file, "utf8");
  const text = raw.replace(
    /<!-- enquiry-form-hook:[\s\S]*?-->/g,
    ""
  );
  const rel = path.relative(dist, file);
  for (const pattern of prohibited) {
    if (pattern.test(text)) errors.push(`${rel} matches prohibited pattern ${pattern}`);
  }
  if (file.endsWith(".html")) {
    if (!text.includes('lang="en-AU"')) errors.push(`${rel} missing lang`);
    if (!text.includes('content="noindex, nofollow"')) errors.push(`${rel} missing noindex`);
    if (!text.includes("<h1")) errors.push(`${rel} missing h1`);
    const h1s = text.match(/<h1[\s>]/g) || [];
    if (h1s.length !== 1) errors.push(`${rel} has ${h1s.length} h1 elements`);
  }
}

const headers = await readFile(path.join(dist, "_headers"), "utf8");
for (const required of [
  "X-Robots-Tag: noindex, nofollow",
  "X-Content-Type-Options: nosniff",
  "Referrer-Policy: strict-origin-when-cross-origin",
  "X-Frame-Options: DENY",
  "Content-Security-Policy:",
]) {
  if (!headers.includes(required)) errors.push(`_headers missing ${required}`);
}

const contact = await readFile(path.join(dist, "contact/index.html"), "utf8");
if (!contact.includes("enquiry-form-hook: inactive")) {
  errors.push("Contact page missing inactive enquiry hook");
}

for (const item of collections) {
  const html = await readFile(path.join(dist, "collections", item.slug, "index.html"), "utf8");
  if (!html.includes(item.intro)) {
    errors.push(`${item.slug} page is missing its range introduction`);
  }
  if (html.includes(`<p class="lede">${item.description}</p>`)) {
    errors.push(`${item.slug} page is using the meta description as visible copy`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Checks passed for ${files.length} public files.`);
