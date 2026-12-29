import { mkdir, writeFile, copyFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import sharp from "sharp";
import {
  SITE_ORIGIN,
  business,
  collections,
  finishes,
  images,
  nav,
  pages,
  answers,
  rooms,
  roles,
  publicRoutes,
  collectionBySlug,
  finishBySlug,
} from "../src/content.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const privateAssets = path.join(root, "private/assets");

const processed = {};
const scriptHashes = new Set();

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function jsonLd(data) {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

async function ensureDir(dir) {
  await mkdir(dir, { recursive: true });
}

function canonical(route) {
  if (route === "/404.html") return `${SITE_ORIGIN}/404.html`;
  return `${SITE_ORIGIN}${route}`;
}

function isActive(current, match) {
  if (match === "/") return current === "/";
  return current === match || current.startsWith(match);
}

function picture(id, { eager = false, sizes = "(min-width: 1024px) 40vw, 90vw", className = "" } = {}) {
  const image = images[id];
  const meta = processed[id];
  if (!image || !meta) return "";
  const srcset = meta.widths
    .map((width) => `/assets/products/${id}-${width}.webp ${width}w`)
    .join(", ");
  const largest = meta.widths[meta.widths.length - 1];
  return `<img class="${className}" src="/assets/products/${id}-${largest}.webp" srcset="${srcset}" sizes="${sizes}" width="${meta.width}" height="${meta.height}" alt="${esc(image.alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
}

function defaultRoom(item) {
  if (item?.rooms?.includes("kitchen") && !item.rooms.includes("bathroom")) return "Kitchen";
  if (item?.rooms?.includes("laundry") && item.rooms.length === 1) return "Laundry";
  if (item?.rooms?.includes("bathroom")) return "Main bathroom";
  if (item?.rooms?.includes("kitchen")) return "Kitchen";
  if (item?.rooms?.includes("laundry")) return "Laundry";
  return "Other";
}

function cardAddForm({ range, room, id }) {
  return `<form class="card-add js-only" data-add-schedule data-kind="range" data-range="${esc(range)}">
      <label class="visually-hidden" for="card-room-${esc(id)}">Room for ${esc(images[id]?.caption || range)}</label>
      <select id="card-room-${esc(id)}" name="room" required>
        ${rooms
          .map(
            (entry) =>
              `<option value="${esc(entry)}"${entry === room ? " selected" : ""}>${esc(entry)}</option>`
          )
          .join("")}
      </select>
      <button class="btn btn-quiet" type="submit">+ Add to schedule</button>
      <p class="muted" data-add-status role="status"></p>
    </form>`;
}

function figure(id, options = {}) {
  const image = images[id];
  const cutout = image?.cutout ? " plate-cutout" : " plate-scene";
  const roleClass =
    options.role === "small"
      ? `plate small-plate${cutout}`
      : options.role === "modest"
        ? `plate modest-plate${cutout}`
        : options.role === "lead"
          ? `plate plate-lead${cutout}`
          : `plate${cutout}`;
  const add =
    options.range
      ? cardAddForm({ range: options.range, room: options.room || "Main bathroom", id })
      : "";
  return `<figure class="product-card ${options.figureClass || ""}">
    <div class="${roleClass}">${picture(id, options)}</div>
    <figcaption class="caption">
      <span class="product-name">${esc(image.caption)}</span>
      ${add}
    </figcaption>
  </figure>`;
}

function finishMedia(item) {
  if (item.preview) {
    return `<span class="finish-media">${picture(item.preview, { sizes: "160px", className: images[item.preview]?.cutout ? "cutout" : "" })}</span>`;
  }
  return `<span class="finish-media finish-media-text"><span>Showroom finish</span></span>`;
}

function finishRow(item) {
  return `<li><a class="finish-row" href="/finishes/${item.slug}/">${finishMedia(item)}<span><span class="item-title">${esc(item.name)}</span><span class="item-copy">${esc(item.summary)}</span><span class="indicative">Indicative tone. See the finish in the showroom.</span><span class="finish-browse">Browse ${esc(item.name)} range →</span></span></a></li>`;
}

function rangeThumb(item) {
  if (!item.thumb) {
    return `<span class="range-thumb range-thumb-text" aria-hidden="true">${esc(item.name.slice(0, 1))}</span>`;
  }
  return `<span class="range-thumb">${picture(item.thumb, { sizes: "56px", className: images[item.thumb]?.cutout ? "cutout" : "" })}</span>`;
}

function rangeIndex(items, { preview = false } = {}) {
  const rows = items
    .map((item) => {
      const previewAttr = item.thumb ? ` data-preview="${esc(item.thumb)}"` : ` data-preview="none" data-preview-label="${esc(item.name)}"`;
      return `<li><a href="/collections/${item.slug}/"${preview ? previewAttr : ""} data-rooms="${esc(item.rooms.join(" "))}">
        ${rangeThumb(item)}
        <span class="range-copy"><span class="item-title">${esc(item.name)}</span><span class="item-copy">${esc(item.short)}</span></span>
        <span class="row-arrow" aria-hidden="true">→</span>
      </a></li>`;
    })
    .join("");
  if (!preview) return `<ul class="range-list">${rows}</ul>`;
  const frames = items
    .filter((item) => item.thumb)
    .map(
      (item, index) =>
        `<div class="range-preview-frame${index === 0 ? " is-active" : ""}" data-preview-frame="${esc(item.thumb)}">${figure(item.thumb, { role: "lead", sizes: "(min-width: 1024px) 28vw, 90vw" })}</div>`
    )
    .join("");
  return `<div class="range-index" data-range-index>
    <ul class="range-list">${rows}</ul>
    <div class="range-preview" aria-hidden="true">
      ${frames}
      <div class="range-preview-frame range-preview-empty" data-preview-frame="none"><p>Available in the showroom</p></div>
    </div>
  </div>`;
}

function header(current) {
  const desktop = nav
    .map((item) => {
      const currentAttr = isActive(current, item.match) ? ' aria-current="page"' : "";
      return `<a class="nav-link" href="${item.href}"${currentAttr}>${esc(item.label)}</a>`;
    })
    .join("");
  const scheduleCurrent = current === "/contact/" ? ' aria-current="page"' : "";
  const mobile = [...nav, { href: "/contact/", label: "Fixture schedule", match: "/contact/" }]
    .map((item) => {
      const currentAttr = isActive(current, item.match) ? ' aria-current="page"' : "";
      const label =
        item.href === "/contact/"
          ? `Fixture schedule (<span class="schedule-count" data-schedule-count>0</span>)`
          : esc(item.label);
      return `<a href="${item.href}"${currentAttr}>${label}</a>`;
    })
    .join("");
  return `<a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-bar">
      <a class="logo-link" href="/" aria-label="The Daman Home Centre home">
        <img src="/assets/logos/daman-home-centre-logo-horizontal.png" width="640" height="192" alt="">
      </a>
      <nav class="desktop-nav" aria-label="Primary">
        ${desktop}
        <a class="schedule-link" href="/contact/"${scheduleCurrent}>Fixture schedule (<span class="schedule-count" data-schedule-count>0</span>)</a>
        <a class="header-call desktop-only" href="tel:${business.phoneTel}">Call ${business.phoneDisplay}</a>
      </nav>
      <div class="header-tools">
        <a class="header-call mobile-only" href="tel:${business.phoneTel}">Call</a>
        <button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav">Menu</button>
      </div>
    </div>
    <nav class="mobile-nav wrap" id="mobile-nav" aria-label="Mobile">${mobile}</nav>
  </header>`;
}

function footer() {
  const links = nav
    .map((item) => `<a href="${item.href}">${esc(item.label)}</a>`)
    .join("");
  return `<footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <a class="logo-link" href="/" aria-label="The Daman Home Centre home">
          <img src="/assets/logos/daman-home-centre-logo-horizontal.png" width="640" height="192" alt="">
        </a>
        <p>${esc(business.addressLine)}<br><a href="tel:${business.phoneTel}">${business.phoneDisplay}</a></p>
        <p>${esc(business.appointment)}</p>
      </div>
      <div>
        <nav class="footer-nav" aria-label="Footer">${links}<a href="/contact/">Fixture schedule</a></nav>
        <nav class="footer-legal" aria-label="Legal"><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav>
      </div>
    </div>
  </footer>`;
}

function crumbs(items) {
  if (!items?.length) return "";
  const lis = items
    .map((item, index) => {
      if (index === items.length - 1) return `<li>${esc(item.label)}</li>`;
      return `<li><a href="${item.href}">${esc(item.label)}</a></li>`;
    })
    .join("");
  return `<ol class="crumb">${lis}</ol>`;
}

function graph({ route, title, description, type, breadcrumbs, store }) {
  const url = canonical(route);
  const webpage = {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name: title,
    description,
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
    about: { "@id": `${SITE_ORIGIN}/#business` },
  };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": store ? "HomeGoodsStore" : "Organization",
        "@id": `${SITE_ORIGIN}/#business`,
        name: business.name,
        url: `${SITE_ORIGIN}/`,
        telephone: business.phoneTel,
        address: {
          "@type": "PostalAddress",
          streetAddress: business.street,
          addressLocality: business.locality,
          addressRegion: business.region,
          postalCode: business.postcode,
          addressCountry: business.country,
        },
        logo: `${SITE_ORIGIN}/assets/logos/daman-home-centre-logo-stacked.png`,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_ORIGIN}/#website`,
        url: `${SITE_ORIGIN}/`,
        name: business.name,
        publisher: { "@id": `${SITE_ORIGIN}/#business` },
      },
      webpage,
    ],
  };
  if (breadcrumbs?.length) {
    data["@graph"].push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: breadcrumbs.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.label,
        item: canonical(item.href || route),
      })),
    });
    webpage.breadcrumb = { "@id": `${url}#breadcrumb` };
  }
  return data;
}

function layout({
  route,
  title,
  description,
  current,
  body,
  type = "WebPage",
  breadcrumbs,
  store = false,
  preloadHero = false,
}) {
  const url = canonical(route);
  const preload = preloadHero
    ? `<link rel="preload" as="image" href="/assets/products/matte-black-basin-mixer-800.webp" imagesrcset="/assets/products/matte-black-basin-mixer-480.webp 480w, /assets/products/matte-black-basin-mixer-800.webp 800w, /assets/products/matte-black-basin-mixer-1172.webp 1172w" imagesizes="(min-width: 1024px) 42vw, 90vw">`
    : "";
  return `<!DOCTYPE html>
<html lang="en-AU">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="noindex, nofollow">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE_ORIGIN}/assets/og-image.png">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_AU">
  <link rel="icon" href="/assets/logos/favicon.png" type="image/png">
  <link rel="stylesheet" href="/css/site.css">
  ${preload}
  <script type="application/ld+json">${(() => {
    const payload = jsonLd(graph({ route, title, description, type, breadcrumbs, store }));
    scriptHashes.add(`'sha256-${createHash("sha256").update(payload).digest("base64")}'`);
    return payload;
  })()}</script>
</head>
<body>
  ${header(current)}
  <div id="schedule-live" class="visually-hidden" aria-live="polite"></div>
  <main id="main">
    ${body}
  </main>
  ${footer()}
  <script src="/js/site.js" defer></script>
</body>
</html>
`;
}

function addForm({ kind, range, finish, heading = "Add to fixture schedule" }) {
  const finishField =
    kind === "finish"
      ? ""
      : `<div class="field">
          <label for="finish-${range || "direct"}">Finish preference</label>
          <select id="finish-${range || "direct"}" name="finish">
            <option value="">Not selected</option>
            ${finishes.map((item) => `<option value="${item.slug}">${esc(item.name)}</option>`).join("")}
          </select>
        </div>`;
  const rangeField =
    kind === "range" && !range
      ? `<div class="field">
          <label for="range-direct">Range</label>
          <select id="range-direct" name="range" required>
            ${collections.map((item) => `<option value="${item.slug}">${esc(item.name)}</option>`).join("")}
          </select>
        </div>`
      : "";
  const qtyField =
    kind === "finish"
      ? ""
      : `<div class="field">
          <label for="qty-${range || finish || "direct"}">Quantity</label>
          <input id="qty-${range || finish || "direct"}" name="quantity" type="number" min="1" max="99" step="1" value="1" inputmode="numeric">
        </div>`;
  const button =
    kind === "finish" ? "Add this finish to fixture schedule" : "Add to fixture schedule";
  return `<form class="schedule-panel js-only" data-add-schedule data-kind="${kind}" ${range ? `data-range="${range}"` : ""} ${finish ? `data-finish="${finish}"` : ""}>
    <h2>${esc(heading)}</h2>
    <div class="field">
      <label for="room-${range || finish || "direct"}">Room</label>
      <select id="room-${range || finish || "direct"}" name="room" required>
        ${rooms.map((room) => `<option value="${esc(room)}">${esc(room)}</option>`).join("")}
      </select>
    </div>
    ${rangeField}
    ${finishField}
    ${qtyField}
    <button class="btn" type="submit">${button}</button>
    <p class="muted" data-add-status role="status"></p>
  </form>
  <p class="no-js-only noscript-panel">To add this to a fixture list, call ${business.phoneDisplay} and discuss the rooms and finishes with the showroom.</p>`;
}

function answersBlock(keys) {
  return `<section class="section">
    <div class="wrap">
      <h2>A few useful answers</h2>
      <div class="qa">
        ${keys
          .map((key) => {
            const item = answers[key];
            return `<article><h3>${esc(item.q)}</h3><p>${esc(item.a)}</p></article>`;
          })
          .join("")}
      </div>
    </div>
  </section>`;
}

function homePage() {
  const body = `
    <section class="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <h1>Bathware and tapware, thoughtfully coordinated.</h1>
          <p>The Daman Home Centre supplies bathware, tapware, kitchen and laundry hardware from its showroom in Epping, Victoria.</p>
          <div class="hero-actions">
            <a class="btn" href="/collections/">Explore the ranges</a>
            <a class="btn btn-secondary" href="/contact/">Plan your fixtures</a>
          </div>
        </div>
        <div class="hero-media">
          ${figure("matte-black-basin-mixer", { eager: true, role: "lead", sizes: "(min-width: 1024px) 42vw, 90vw", figureClass: "hero-product" })}
        </div>
      </div>
    </section>
    <section class="section">
      <div class="wrap">
        <h2>Explore by space</h2>
        <ul class="space-cards">
          <li><a href="/collections/#bathroom"><span class="space-photo plate plate-cutout">${picture("matte-black-basin-mixer", { sizes: "(min-width: 768px) 28vw, 90vw" })}</span><span class="item-title">Bathroom</span><span class="item-copy">Basins, tapware, showers, vanities and related bathroom fittings.</span></a></li>
          <li><a href="/collections/#kitchen"><span class="space-photo plate plate-cutout">${picture("black-stone-kitchen-sink", { sizes: "(min-width: 768px) 28vw, 90vw" })}</span><span class="item-title">Kitchen</span><span class="item-copy">Kitchen sinks and pull-out kitchen mixers.</span></a></li>
          <li><a href="/collections/#laundry"><span class="space-photo plate plate-scene">${picture("laundry-tub", { sizes: "(min-width: 768px) 28vw, 90vw" })}</span><span class="item-title">Laundry</span><span class="item-copy">Laundry tubs, tapware and wastes for the laundry.</span></a></li>
        </ul>
      </div>
    </section>
    <section class="section band">
      <div class="wrap">
        <h2>The ranges</h2>
        <p class="lede measure">Eleven collections covering bathware, tapware, kitchen and laundry hardware.</p>
        ${rangeIndex(collections, { preview: true })}
      </div>
    </section>
    <section class="section band-dark">
      <div class="wrap">
        <h2>Coordinated finishes</h2>
        <p class="measure">Choose a finish as a starting point, then coordinate the pieces for your space. Availability varies by product.</p>
        <ul class="finish-list">${finishes
          .map((item) => finishRow(item))
          .join("")}</ul>
        <p><a href="/finishes/">View the finish library</a></p>
      </div>
    </section>
    <section class="section">
      <div class="wrap split">
        <div>
          <h2>Plan your fixtures</h2>
          <p class="measure">Build a room-by-room fixture schedule for a renovation or a new build. Add ranges or a finish preference, set quantities, then print or copy the list to discuss with the showroom.</p>
          <div class="action-row"><a class="btn" href="/contact/">Plan your fixtures</a></div>
        </div>
        <div>
          <h2>For builders and plumbers</h2>
          <p class="measure">Prepare a room-by-room fixture schedule and call the Epping showroom to discuss product specifications.</p>
          <div class="action-row"><a class="btn btn-secondary" href="/showroom/#trade">Trade consultations</a></div>
        </div>
      </div>
    </section>
    <section class="section band">
      <div class="wrap split">
        <div>
          <h2>Visit the Epping showroom</h2>
          <p>${esc(business.addressLine)}</p>
          <p>${esc(business.appointment)}</p>
          <div class="action-row">
            <a class="btn" href="tel:${business.phoneTel}">Call to arrange a visit</a>
            <a class="btn btn-secondary" href="${business.mapsUrl}">Get directions</a>
          </div>
        </div>
        <div>
          <p class="measure">${esc(business.entity)} The showroom is in northern Melbourne, near Wollert, Craigieburn, Mernda, South Morang and surrounding suburbs.</p>
        </div>
      </div>
    </section>
    ${answersBlock(["supply", "where"])}
  `;
  return layout({
    ...pages.home,
    route: "/",
    current: "/",
    body,
    store: true,
    preloadHero: true,
  });
}

function collectionsIndex() {
  const roomSection = (id, title) => {
    const links = collections
      .filter((item) => item.rooms.includes(id))
      .map((item) => `<li><a href="/collections/${item.slug}/">${esc(item.name)}</a></li>`)
      .join("");
    return `<section class="room-block" id="${id}"><h2>${title}</h2><ul>${links}</ul></section>`;
  };
  const body = `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Collections" }])}
        <h1>Collections</h1>
        <p class="lede">Explore individual fittings or put together a room-by-room fixture list for your renovation or build.</p>
        <nav class="room-jumps" aria-label="Browse by space">
          <a href="#bathroom">Bathroom</a>
          <a href="#kitchen">Kitchen</a>
          <a href="#laundry">Laundry</a>
        </nav>
      </div>
    </section>
    <section class="section-tight">
      <div class="wrap">
        ${rangeIndex(collections, { preview: true })}
        <div class="room-index">
          ${roomSection("bathroom", "Bathroom")}
          ${roomSection("kitchen", "Kitchen")}
          ${roomSection("laundry", "Laundry")}
        </div>
      </div>
    </section>
  `;
  return layout({
    ...pages.collections,
    route: "/collections/",
    current: "/collections/",
    body,
    type: "CollectionPage",
    breadcrumbs: [
      { href: "/", label: "Home" },
      { href: "/collections/", label: "Collections" },
    ],
  });
}

function collectionPage(item) {
  const photos = item.images.length
    ? `<div class="product-spread">${item.images
        .map((image) =>
          figure(image.id, {
            role: image.role,
            range: item.slug,
            room: defaultRoom(item),
            sizes: "(min-width: 768px) 28vw, 90vw",
          })
        )
        .join("")}</div>`
    : `<div class="showroom-index">
        <p class="showroom-index-label">Available in the showroom</p>
        <ul class="range-contents">${(item.contents || [item.name])
          .map((entry) => `<li>${esc(entry)}</li>`)
          .join("")}</ul>
        <p>This range can be viewed in the Epping showroom. Call <a href="tel:${business.phoneTel}">${business.phoneDisplay}</a> to discuss the pieces for your project.</p>
      </div>`;
  const finishLinks = item.finishes.length
    ? `<p>Related finishes: ${item.finishes
        .map((slug) => {
          const finish = finishBySlug(slug);
          return `<a href="/finishes/${finish.slug}/">${esc(finish.name)}</a>`;
        })
        .join(", ")}. Finish availability varies by product.</p>`
    : `<p>Finish availability varies by product. Call ${business.phoneDisplay} to confirm.</p>`;
  const related = item.related
    .map((slug) => {
      const relatedItem = collectionBySlug(slug);
      return `<li><a href="/collections/${relatedItem.slug}/">${esc(relatedItem.name)}</a></li>`;
    })
    .join("");
  const practicalNote =
    item.note.startsWith("Finish availability varies")
      ? ""
      : `<div class="note"><p>${esc(item.note)}</p></div>`;
  const body = `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([
          { href: "/", label: "Home" },
          { href: "/collections/", label: "Collections" },
          { label: item.name },
        ])}
        <h1>${esc(item.h1)}</h1>
        <p class="lede">${esc(item.intro)}</p>
      </div>
    </section>
    <section class="section-tight">
      <div class="wrap">${photos}</div>
    </section>
    <section class="section-tight">
      <div class="wrap split">
        <div>
          ${practicalNote}
          ${finishLinks}
          <h2>Related collections</h2>
          <ul class="related-list">${related}</ul>
          <p>Call the Epping showroom on <a href="tel:${business.phoneTel}">${business.phoneDisplay}</a> to discuss this range. ${esc(business.appointment)}</p>
        </div>
        <div>
          ${addForm({ kind: "range", range: item.slug })}
        </div>
      </div>
    </section>
  `;
  return layout({
    route: `/collections/${item.slug}/`,
    title: item.title,
    description: item.description,
    current: "/collections/",
    body,
    type: "CollectionPage",
    breadcrumbs: [
      { href: "/", label: "Home" },
      { href: "/collections/", label: "Collections" },
      { href: `/collections/${item.slug}/`, label: item.name },
    ],
  });
}

function finishesIndex() {
  const body = `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Finishes" }])}
        <h1>Coordinated finishes</h1>
        <p class="lede">Choose a finish as a starting point, then coordinate the pieces for your space. Availability varies by product.</p>
      </div>
    </section>
    <section class="section-tight">
      <div class="wrap">
        <ul class="finish-list">${finishes.map((item) => finishRow(item)).join("")}</ul>
      </div>
    </section>
    ${answersBlock(["finishes"])}
  `;
  return layout({
    ...pages.finishes,
    route: "/finishes/",
    current: "/finishes/",
    body,
    type: "CollectionPage",
    breadcrumbs: [
      { href: "/", label: "Home" },
      { href: "/finishes/", label: "Finishes" },
    ],
  });
}

function finishPage(item) {
  const photos = item.images.length
    ? `<div class="product-spread">${item.images.map((id) => figure(id, { role: "lead" })).join("")}</div>`
    : `<div class="showroom-index finish-specimen"><p class="showroom-index-label">${esc(item.name)}</p><p>No dedicated photograph is published for this finish. See ${esc(item.name)} in the showroom. Availability varies by product.</p></div>`;
  const related = item.related
    .map((entry) => `<li><a href="${entry.href}">${esc(entry.text)}</a></li>`)
    .join("");
  const others = finishes
    .filter((finish) => finish.slug !== item.slug)
    .map((finish) => `<li><a href="/finishes/${finish.slug}/">${esc(finish.name)}</a></li>`)
    .join("");
  const body = `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([
          { href: "/", label: "Home" },
          { href: "/finishes/", label: "Finishes" },
          { label: item.name },
        ])}
        <h1>${esc(item.name)}</h1>
        <p class="lede">Pieces can be coordinated in ${esc(item.name)}. Availability varies by product. Call ${business.phoneDisplay} to confirm the finish for each item.</p>
      </div>
    </section>
    <section class="section-tight">
      <div class="wrap split">
        <div>
          ${photos}
          ${item.images.length ? `<p class="indicative">Indicative tone. See the finish in the showroom.</p>` : ""}
        </div>
        <div>
          <h2>Confirmed examples</h2>
          <ul class="related-list">${related}</ul>
          <p>This page does not list every category in ${esc(item.name)}. Finish availability varies by product.</p>
          ${addForm({ kind: "finish", finish: item.slug, heading: "Add this finish to fixture schedule" })}
          <h2>Other finishes</h2>
          <ul class="related-list">${others}</ul>
        </div>
      </div>
    </section>
  `;
  return layout({
    route: `/finishes/${item.slug}/`,
    title: item.title,
    description: item.description,
    current: "/finishes/",
    body,
    type: "CollectionPage",
    breadcrumbs: [
      { href: "/", label: "Home" },
      { href: "/finishes/", label: "Finishes" },
      { href: `/finishes/${item.slug}/`, label: item.name },
    ],
  });
}

function cataloguePage() {
  const chapters = rangeIndex(collections);
  const body = `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Catalogue" }])}
        <h1>Catalogue</h1>
        <p class="lede">The 118-page catalogue covers the ranges listed on this website. The catalogue is available on request. Call ${business.phoneDisplay}.</p>
        <div class="action-row">
          <a class="btn" href="tel:${business.phoneTel}">Call to request the catalogue</a>
          <a class="btn btn-secondary" href="/contact/">Plan your fixtures</a>
        </div>
      </div>
    </section>
    <section class="section-tight">
      <div class="wrap">
        <h2>Catalogue contents</h2>
        ${chapters}
      </div>
    </section>
    ${answersBlock(["catalogue"])}
  `;
  return layout({
    ...pages.catalogue,
    route: "/catalogue/",
    current: "/catalogue/",
    body,
    breadcrumbs: [
      { href: "/", label: "Home" },
      { href: "/catalogue/", label: "Catalogue" },
    ],
  });
}

function showroomPage() {
  const body = `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Showroom" }])}
        <h1>Visit The Daman Home Centre.</h1>
        <p class="lede">${esc(business.addressLine)}</p>
        <p>${esc(business.appointment)}</p>
        <div class="action-row">
          <a class="btn" href="tel:${business.phoneTel}">Call to arrange a visit</a>
          <a class="btn btn-secondary" href="${business.mapsUrl}">Get directions</a>
        </div>
      </div>
    </section>
    <section class="section-tight">
      <div class="wrap split">
        <div>
          <h2>Preparing for a visit</h2>
          <p>Prepare a fixture schedule by room, note preferred finishes, and call before arriving. You may also bring room measurements or inspiration images to help discuss the project.</p>
          <p>The showroom is in Epping, in northern Melbourne, near Wollert, Craigieburn, Mernda and South Morang.</p>
        </div>
        <div>
          <h2>Ask before you visit</h2>
          <p>Ask the showroom about product specifications and warranty information.</p>
          <p><a href="/contact/">Plan your fixtures</a></p>
        </div>
      </div>
    </section>
    <section class="section band" id="trade">
      <div class="wrap">
        <h2>For builders and plumbers</h2>
        <p class="lede">Prepare a room-by-room fixture schedule and call the Epping showroom to discuss product specifications.</p>
        <ul>
          <li>Builders and plumbers can prepare a room-by-room fixture schedule.</li>
          <li>Basins should be checked individually before benchtops are cut.</li>
          <li>Toilet configuration, including S-trap or P-trap, should be confirmed when specifying.</li>
          <li>Shower heads and arms may be purchased separately.</li>
        </ul>
        <div class="action-row">
          <a class="btn" href="/contact/">Plan your fixtures</a>
          <a class="btn btn-secondary" href="tel:${business.phoneTel}">Call to arrange a consultation</a>
        </div>
      </div>
    </section>
    ${answersBlock(["where", "schedule"])}
  `;
  return layout({
    ...pages.showroom,
    route: "/showroom/",
    current: "/showroom/",
    body,
    store: true,
    breadcrumbs: [
      { href: "/", label: "Home" },
      { href: "/showroom/", label: "Showroom" },
    ],
  });
}

function contactPage() {
  const body = `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Fixture schedule" }])}
        <h1>Fixture schedule</h1>
        <p class="lede">This page prepares a fixture schedule you can print, copy or take to the showroom. Nothing is sent from this website.</p>
        <p>Your fixture list is saved on this device. Your personal details are not saved after you leave or reload this page.</p>
        <p>These are your preferences for discussion with the showroom. Confirm product and finish availability before ordering.</p>
      </div>
    </section>
    <section class="section-tight screen-schedule">
      <div class="wrap">
        <div class="noscript-panel no-js-only">
          <p>The fixture list can be discussed by phone. Call <a href="tel:${business.phoneTel}">${business.phoneDisplay}</a> or visit ${esc(business.addressLine)} by appointment.</p>
        </div>
        <div id="storage-alert" class="storage-alert js-only" hidden></div>
        <div id="planner-empty" class="planner-empty">
          <p>No items have been added yet. Browse <a href="/collections/">Collections</a> or <a href="/finishes/">Finishes</a> to start a schedule.</p>
        </div>
        <div id="undo-bar" class="undo-bar js-only" hidden>
          <p>An item or the full schedule was removed.</p>
          <button class="btn btn-secondary" type="button" id="undo-schedule">Undo</button>
        </div>
        <div id="planner-root" class="planner js-only"></div>
        ${addForm({ kind: "range", heading: "Add an item" })}
        <div class="planner js-only">
          <h2>Optional details for the printed or copied schedule</h2>
          <p class="muted">These details stay on this page only. They are not saved after you leave or reload.</p>
          <div class="form-grid">
            <div class="field"><label for="personal-name">Name</label><input id="personal-name" name="name" autocomplete="name"></div>
            <div class="field"><label for="personal-role">Role</label>
              <select id="personal-role" name="role">
                <option value="">Not selected</option>
                ${roles.map((role) => `<option value="${esc(role)}">${esc(role)}</option>`).join("")}
              </select>
            </div>
            <div class="field"><label for="personal-suburb">Suburb</label><input id="personal-suburb" name="suburb" autocomplete="address-level2"></div>
            <div class="field"><label for="personal-notes">Notes</label><textarea id="personal-notes" name="notes"></textarea></div>
          </div>
        </div>
        <div class="action-row js-only">
          <button class="btn" type="button" id="print-schedule" disabled>Print schedule</button>
          <button class="btn btn-secondary" type="button" id="copy-schedule" disabled>Copy summary</button>
          <button class="btn btn-secondary" type="button" id="clear-schedule">Clear entire schedule</button>
        </div>
        <p id="copy-status" class="js-only" role="status"></p>
        <div id="copy-fallback-wrap" hidden>
          <label for="copy-fallback">Schedule text</label>
          <textarea class="copy-fallback" id="copy-fallback" readonly></textarea>
        </div>
        <div class="action-row">
          <a class="btn" href="tel:${business.phoneTel}">Call ${business.phoneDisplay}</a>
          <a class="btn btn-secondary" href="${business.mapsUrl}">Get directions</a>
        </div>
        <!-- enquiry-form-hook: inactive until a dedicated Home Centre email is confirmed. Do not add a mailto link or a third-party form. -->
      </div>
    </section>
    <article class="print-sheet wrap">
      <div class="print-band">
        <img src="/assets/logos/daman-home-centre-logo-horizontal.png" width="640" height="192" alt="The Daman Home Centre">
        <p>The Daman Home Centre<br>9A Dilop Drive, Epping VIC 3076<br>0433 300 390</p>
      </div>
      <p class="print-title">Fixture schedule</p>
      <div id="print-sheet-body"></div>
    </article>
    ${answersBlock(["schedule"])}
  `;
  return layout({
    ...pages.contact,
    route: "/contact/",
    current: "/contact/",
    body,
    breadcrumbs: [
      { href: "/", label: "Home" },
      { href: "/contact/", label: "Fixture schedule" },
    ],
  });
}

function privacyPage() {
  const body = `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Privacy" }])}
        <h1>Privacy note</h1>
        <p class="lede">This note describes the staging preview. It is not a complete privacy policy for launch.</p>
      </div>
    </section>
    <section class="section-tight">
      <div class="wrap measure">
        <p>This preview does not send enquiry details to a server. There is no contact form and no email address on this website.</p>
        <p>The fixture schedule, including rooms, ranges, finish preferences and quantities, is stored only in the visitor’s browser until cleared.</p>
        <p>Optional name, role, suburb and notes remain only in the current page session and are not saved to persistent storage.</p>
        <p>Printing or copying creates a separate copy controlled by the visitor.</p>
        <p>External links to maps or the phone app are handled by those services.</p>
      </div>
    </section>
  `;
  return layout({
    ...pages.privacy,
    route: "/privacy/",
    current: "/privacy/",
    body,
    breadcrumbs: [
      { href: "/", label: "Home" },
      { href: "/privacy/", label: "Privacy" },
    ],
  });
}

function termsPage() {
  const body = `
    <section class="page-hero">
      <div class="wrap">
        ${crumbs([{ href: "/", label: "Home" }, { label: "Terms" }])}
        <h1>Website terms</h1>
      </div>
    </section>
    <section class="section-tight">
      <div class="wrap measure">
        <p>This staging website provides general information about The Daman Home Centre, its showroom in Epping, and the ranges listed on the site.</p>
        <p>The fixture schedule is a planning list. It is not an order, a quote, or a confirmation of availability.</p>
        <p>Confirm product and finish availability with the showroom before making decisions. Call ${business.phoneDisplay}.</p>
        <p>Ask the showroom about product specifications and warranty information.</p>
      </div>
    </section>
  `;
  return layout({
    ...pages.terms,
    route: "/terms/",
    current: "/terms/",
    body,
    breadcrumbs: [
      { href: "/", label: "Home" },
      { href: "/terms/", label: "Terms" },
    ],
  });
}

function notFoundPage() {
  const body = `
    <section class="page-hero not-found">
      <div class="wrap">
        <h1>This page is not here.</h1>
        <p class="lede">The address may have changed, or the page may never have existed.</p>
        <div class="action-row">
          <a class="btn" href="/collections/">Collections</a>
          <a class="btn btn-secondary" href="/finishes/">Finishes</a>
          <a class="btn btn-secondary" href="/showroom/">Showroom</a>
        </div>
      </div>
    </section>
  `;
  return layout({
    ...pages.notFound,
    route: "/404.html",
    current: "",
    body,
  });
}

async function processImages() {
  await ensureDir(path.join(dist, "assets/products"));
  await ensureDir(path.join(dist, "assets/logos"));
  for (const [id, image] of Object.entries(images)) {
    const source = path.join(privateAssets, "products", image.file);
    const input = sharp(source);
    const meta = await input.metadata();
    const candidates = [480, 800, 1200].filter((width) => width < meta.width);
    if (!candidates.includes(meta.width)) candidates.push(meta.width);
    const widths = [...new Set(candidates)].sort((a, b) => a - b);
    for (const width of widths) {
      await sharp(source)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(path.join(dist, "assets/products", `${id}-${width}.webp`));
    }
    processed[id] = { width: meta.width, height: meta.height, widths };
  }

  const horizontal = path.join(privateAssets, "logos/daman-home-centre-logo-horizontal-transparent.png");
  await sharp(horizontal)
    .resize({ width: 640, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(dist, "assets/logos/daman-home-centre-logo-horizontal.png"));

  const stacked = path.join(privateAssets, "logos/daman-home-centre-logo-stacked-transparent.png");
  await sharp(stacked)
    .resize({ width: 720, withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(dist, "assets/logos/daman-home-centre-logo-stacked.png"));

  await sharp(stacked)
    .resize({ width: 64, height: 64, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(dist, "assets/logos/favicon.png"));

  const ogLogo = await sharp(stacked)
    .resize({ height: 420, withoutEnlargement: true })
    .png()
    .toBuffer();
  await sharp({
    create: {
      width: 1200,
      height: 630,
      channels: 3,
      background: "#161513",
    },
  })
    .composite([{ input: ogLogo, gravity: "centre" }])
    .png()
    .toFile(path.join(dist, "assets/og-image.png"));
}

async function writePage(route, html) {
  if (route === "/404.html") {
    await writeFile(path.join(dist, "404.html"), html);
    return;
  }
  const dir = route === "/" ? dist : path.join(dist, route);
  await ensureDir(dir);
  await writeFile(path.join(dir, "index.html"), html);
}

async function copyStatic() {
  await ensureDir(path.join(dist, "css"));
  await ensureDir(path.join(dist, "js"));
  await ensureDir(path.join(dist, "assets/fonts"));
  await copyFile(path.join(root, "src/css/site.css"), path.join(dist, "css/site.css"));
  await copyFile(path.join(root, "src/js/site.js"), path.join(dist, "js/site.js"));
  for (const file of ["newsreader-latin.woff2", "inter-latin.woff2", "Newsreader-OFL.txt", "Inter-OFL.txt"]) {
    await copyFile(path.join(root, "src/fonts", file), path.join(dist, "assets/fonts", file));
  }
}

async function writeMetaFiles() {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicRoutes.map((route) => `  <url><loc>${canonical(route)}</loc></url>`).join("\n")}
</urlset>
`;
  await writeFile(path.join(dist, "sitemap.xml"), sitemap);
  await writeFile(
    path.join(dist, "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`
  );
  await writeFile(
    path.join(dist, "llms.txt"),
    `The Daman Home Centre
${business.entity}

Showroom: ${business.addressLine}
Phone: ${business.phoneDisplay}
${business.appointment}

Ranges: bathroom accessories, wastes and floor grates, ceramic basins, mirrors, tapware and mixers, showers and shower screens, kitchen sinks and laundry tubs, vanities, toilets, freestanding baths, and accessible grab bars and shower seats.

Finishes: Brushed Gold, Gunmetal, Brushed Nickel, Matte Black and Chrome. Availability varies by product.

The 118-page catalogue is available on request. Call ${business.phoneDisplay}.
`
  );
  await writeFile(
    path.join(dist, "_headers"),
    `/*
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'; script-src 'self' ${[...scriptHashes].join(" ")}; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'
`
  );
}

async function writeManifest() {
  const manifest = {
    logos: [
      {
        source: "logos/daman-home-centre-logo-horizontal-transparent.png",
        output: "dist/assets/logos/daman-home-centre-logo-horizontal.png",
        dimensions: "1830x548 source, 640px wide web copy",
        placement: "Header, footer, print",
        alt: "Empty alt with accessible name on the home link; print view uses the brand name",
        sourceNote: "Official Home Centre artwork",
      },
      {
        source: "logos/daman-home-centre-logo-stacked-transparent.png",
        output: "dist/assets/logos/daman-home-centre-logo-stacked.png and dist/assets/og-image.png",
        dimensions: "1199x1019 source",
        placement: "Social preview image and structured data logo",
        alt: "Used on the generated social image on basalt",
        sourceNote: "Official Home Centre artwork",
      },
    ],
    products: Object.entries(images).map(([id, image]) => ({
      source: `products/${image.file}`,
      output: `dist/assets/products/${id}-*.webp`,
      dimensions: processed[id],
      placement: "Collection, finish or home pages as assigned in the brief",
      alt: image.alt,
      sourceNote: "Images from the supplied Home Centre catalogue",
    })),
    discrepancies: [
      "products/brushed-gold-basin-mixer.jpg appears silver. It is used only on the tapware page and captioned neutrally as Basin mixer. It is not used on a finish page.",
      "products/gunmetal-tumbler-holder-small.jpg appears silver. It is used only as a small supporting image on bathroom accessories and captioned Tumbler holder. It is not used on a finish page.",
    ],
  };
  await writeFile(
    path.join(root, "private/asset-manifest.json"),
    JSON.stringify(manifest, null, 2)
  );
}

async function build() {
  await rm(dist, { recursive: true, force: true });
  await ensureDir(dist);
  await processImages();
  await copyStatic();
  await writePage("/", homePage());
  await writePage("/collections/", collectionsIndex());
  for (const item of collections) {
    await writePage(`/collections/${item.slug}/`, collectionPage(item));
  }
  await writePage("/finishes/", finishesIndex());
  for (const item of finishes) {
    await writePage(`/finishes/${item.slug}/`, finishPage(item));
  }
  await writePage("/catalogue/", cataloguePage());
  await writePage("/showroom/", showroomPage());
  await writePage("/contact/", contactPage());
  await writePage("/privacy/", privacyPage());
  await writePage("/terms/", termsPage());
  await writePage("/404.html", notFoundPage());
  await writeMetaFiles();
  await writeManifest();
  console.log("Built", publicRoutes.length, "public routes plus 404");
}

build().catch((error) => {
  console.error(error);
  process.exit(1);
});
