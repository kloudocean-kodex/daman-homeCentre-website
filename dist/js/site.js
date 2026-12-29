const STORAGE_KEY = "daman-home-centre-fixture-schedule-v1";
const STORAGE_VERSION = 1;
const ROOMS = [
  "Master ensuite",
  "Main bathroom",
  "Powder room",
  "Kitchen",
  "Laundry",
  "Other",
];
const FINISHES = [
  { slug: "brushed-gold", name: "Brushed Gold" },
  { slug: "gunmetal", name: "Gunmetal" },
  { slug: "brushed-nickel", name: "Brushed Nickel" },
  { slug: "matte-black", name: "Matte Black" },
  { slug: "chrome", name: "Chrome" },
];
const RANGES = [
  { slug: "bathroom-accessories", name: "Bathroom accessories" },
  { slug: "wastes-and-floor-grates", name: "Wastes and floor grates" },
  { slug: "basins", name: "Basins" },
  { slug: "mirrors", name: "Mirrors" },
  { slug: "tapware-and-mixers", name: "Tapware and mixers" },
  { slug: "showers-and-screens", name: "Showers and screens" },
  { slug: "kitchen-sinks-and-laundry", name: "Kitchen sinks and laundry" },
  { slug: "vanities", name: "Vanities" },
  { slug: "toilets", name: "Toilets" },
  { slug: "freestanding-baths", name: "Freestanding baths" },
  { slug: "accessible-care", name: "Accessible care" },
];

const memory = {
  items: [],
  personal: { name: "", role: "", suburb: "", notes: "" },
  undo: null,
  storageOk: true,
  storageMessage: "",
};

function $(selector, root = document) {
  return root.querySelector(selector);
}

function $all(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

function rangeName(slug) {
  return RANGES.find((item) => item.slug === slug)?.name || slug;
}

function finishName(slug) {
  if (!slug) return "Not selected";
  return FINISHES.find((item) => item.slug === slug)?.name || slug;
}

function announce(message) {
  const live = $("#schedule-live");
  if (!live) return;
  live.textContent = "";
  window.setTimeout(() => {
    live.textContent = message;
  }, 20);
}

function uid() {
  return `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function isFinishSlug(value) {
  return FINISHES.some((item) => item.slug === value);
}

function isRangeSlug(value) {
  return RANGES.some((item) => item.slug === value);
}

function validateItem(item) {
  if (!item || typeof item !== "object") return null;
  if (!ROOMS.includes(item.room)) return null;
  const kind = item.kind === "finish" ? "finish" : "range";
  if (kind === "range" && !isRangeSlug(item.range)) return null;
  if (kind === "finish" && !isFinishSlug(item.finish)) return null;
  const finish =
    item.finish && item.finish !== "none" && isFinishSlug(item.finish)
      ? item.finish
      : null;
  let quantity = 1;
  if (kind === "range") {
    quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return null;
  }
  return {
    id: typeof item.id === "string" && item.id ? item.id : uid(),
    kind,
    room: item.room,
    range: kind === "range" ? item.range : null,
    finish: kind === "finish" ? item.finish : finish,
    quantity,
  };
}

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memory.items = [];
      memory.storageOk = true;
      memory.storageMessage = "";
      return;
    }
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      parsed.version !== STORAGE_VERSION ||
      !Array.isArray(parsed.items)
    ) {
      throw new Error("invalid");
    }
    const items = parsed.items.map(validateItem);
    if (items.some((item) => !item)) throw new Error("invalid-item");
    memory.items = items;
    memory.storageOk = true;
    memory.storageMessage = "";
  } catch (error) {
    memory.items = [];
    memory.storageOk = false;
    memory.storageMessage =
      "The saved fixture schedule could not be read. You can still plan on this page, but changes may not persist after reload.";
  }
}

function writeStorage() {
  if (!memory.storageOk && memory.storageMessage) {
    // Keep going in memory if storage is unavailable.
  }
  try {
    const payload = {
      version: STORAGE_VERSION,
      items: memory.items.map((item) => ({
        id: item.id,
        kind: item.kind,
        room: item.room,
        range: item.range,
        finish: item.finish,
        quantity: item.quantity,
      })),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    memory.storageOk = true;
    if (
      memory.storageMessage &&
      memory.storageMessage.startsWith("The saved fixture schedule")
    ) {
      memory.storageMessage = "";
    }
  } catch (error) {
    memory.storageOk = false;
    memory.storageMessage =
      "This browser could not save the fixture schedule. The list will stay on this page until you leave or reload.";
  }
}

function updateHeaderCount() {
  $all("[data-schedule-count]").forEach((node) => {
    node.textContent = String(memory.items.length);
  });
}

function sameEntry(a, b) {
  return (
    a.kind === b.kind &&
    a.room === b.room &&
    a.range === b.range &&
    (a.finish || null) === (b.finish || null)
  );
}

function addItem(partial) {
  const item = validateItem({ ...partial, id: uid() });
  if (!item) return { ok: false, message: "Choose a room and a valid quantity." };
  const existing = memory.items.find((entry) => sameEntry(entry, item));
  if (existing && existing.kind === "range") {
    const next = Math.min(99, existing.quantity + item.quantity);
    existing.quantity = next;
    writeStorage();
    updateHeaderCount();
    renderPlanner();
    const message = `Quantity for ${rangeName(existing.range)} in ${existing.room} is now ${next}.`;
    announce(message);
    return { ok: true, message };
  }
  if (existing && existing.kind === "finish") {
    const message = `${finishName(existing.finish)} is already on the schedule for ${existing.room}.`;
    announce(message);
    return { ok: true, message };
  }
  memory.items.push(item);
  writeStorage();
  updateHeaderCount();
  renderPlanner();
  const label =
    item.kind === "finish"
      ? `${finishName(item.finish)} finish`
      : rangeName(item.range);
  const message = `${label} added for ${item.room}.`;
  announce(message);
  return { ok: true, message };
}

function itemLabel(item) {
  if (item.kind === "finish") return `${finishName(item.finish)} finish preference`;
  return rangeName(item.range);
}

function renderPlanner() {
  const root = $("#planner-root");
  if (!root) return;
  const empty = $("#planner-empty");
  const alertBox = $("#storage-alert");
  if (alertBox) {
    alertBox.hidden = !memory.storageMessage;
    alertBox.textContent = memory.storageMessage;
  }
  const undoBar = $("#undo-bar");
  if (undoBar) undoBar.hidden = !memory.undo;
  root.replaceChildren();
  if (!memory.items.length) {
    if (empty) empty.hidden = false;
    setOutputEnabled(false);
    updatePrintSheet();
    return;
  }
  if (empty) empty.hidden = true;
  setOutputEnabled(true);
  ROOMS.forEach((room) => {
    const items = memory.items.filter((item) => item.room === room);
    if (!items.length) return;
    const group = document.createElement("section");
    group.className = "room-group";
    const heading = document.createElement("h2");
    heading.textContent = room;
    group.append(heading);
    items.forEach((item) => group.append(renderItem(item)));
    root.append(group);
  });
  updatePrintSheet();
}

function renderItem(item) {
  const wrap = document.createElement("article");
  wrap.className = "schedule-item";
  wrap.dataset.id = item.id;
  const title = document.createElement("h3");
  title.textContent = itemLabel(item);
  wrap.append(title);

  const controls = document.createElement("div");
  controls.className = "item-controls";

  controls.append(
    labeledSelect(
      `Room for ${itemLabel(item)} in ${item.room}`,
      "room",
      ROOMS.map((room) => ({ value: room, label: room })),
      item.room
    )
  );

  if (item.kind === "range") {
    controls.append(
      labeledSelect(
        `Finish preference for ${itemLabel(item)} in ${item.room}`,
        "finish",
        [{ value: "", label: "Not selected" }].concat(
          FINISHES.map((finish) => ({ value: finish.slug, label: finish.name }))
        ),
        item.finish || ""
      )
    );
    const qtyField = document.createElement("div");
    qtyField.className = "field";
    const qtyLabel = document.createElement("label");
    const qtyId = `qty-${item.id}`;
    qtyLabel.setAttribute("for", qtyId);
    qtyLabel.textContent = "Quantity";
    const qty = document.createElement("input");
    qty.id = qtyId;
    qty.className = "qty";
    qty.type = "number";
    qty.min = "1";
    qty.max = "99";
    qty.step = "1";
    qty.inputMode = "numeric";
    qty.value = String(item.quantity);
    qty.setAttribute(
      "aria-label",
      `Quantity for ${itemLabel(item)} in ${item.room}`
    );
    qty.addEventListener("change", () => updateQuantity(item.id, qty.value, qty));
    qtyField.append(qtyLabel, qty);
    controls.append(qtyField);
  } else {
    const finishNote = document.createElement("p");
    finishNote.className = "muted";
    finishNote.textContent = `Finish preference: ${finishName(item.finish)}`;
    controls.append(finishNote);
  }

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "btn btn-secondary";
  remove.textContent = "Remove";
  remove.setAttribute(
    "aria-label",
    `Remove ${itemLabel(item)} from ${item.room}`
  );
  remove.addEventListener("click", () => removeItem(item.id));
  controls.append(remove);
  wrap.append(controls);

  controls.querySelectorAll("select").forEach((select) => {
    select.addEventListener("change", () => {
      updateItemField(item.id, select.dataset.field, select.value);
    });
  });
  return wrap;
}

function labeledSelect(labelText, field, options, value) {
  const fieldWrap = document.createElement("div");
  fieldWrap.className = "field";
  const label = document.createElement("label");
  const id = `${field}-${Math.random().toString(36).slice(2, 8)}`;
  label.setAttribute("for", id);
  label.textContent = field === "room" ? "Room" : "Finish preference";
  const select = document.createElement("select");
  select.id = id;
  select.dataset.field = field;
  select.setAttribute("aria-label", labelText);
  options.forEach((option) => {
    const node = document.createElement("option");
    node.value = option.value;
    node.textContent = option.label;
    if (option.value === value) node.selected = true;
    select.append(node);
  });
  fieldWrap.append(label, select);
  return fieldWrap;
}

function updateQuantity(id, value, input) {
  const item = memory.items.find((entry) => entry.id === id);
  if (!item) return;
  const quantity = Number(value);
  const errorId = `qty-error-${id}`;
  let error = document.getElementById(errorId);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    if (!error) {
      error = document.createElement("p");
      error.id = errorId;
      error.className = "field-error";
      input.insertAdjacentElement("afterend", error);
    }
    error.textContent = "Enter a whole number from 1 to 99.";
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", errorId);
    announce("Quantity must be a whole number from 1 to 99.");
    return;
  }
  if (error) error.remove();
  input.removeAttribute("aria-invalid");
  input.removeAttribute("aria-describedby");
  item.quantity = quantity;
  writeStorage();
  updatePrintSheet();
  announce(`Quantity for ${itemLabel(item)} in ${item.room} updated to ${quantity}.`);
}

function updateItemField(id, field, value) {
  const item = memory.items.find((entry) => entry.id === id);
  if (!item) return;
  if (field === "room" && ROOMS.includes(value)) item.room = value;
  if (field === "finish") item.finish = value && isFinishSlug(value) ? value : null;
  const duplicate = memory.items.find(
    (entry) => entry.id !== item.id && sameEntry(entry, item)
  );
  if (duplicate && item.kind === "range") {
    duplicate.quantity = Math.min(99, duplicate.quantity + item.quantity);
    memory.items = memory.items.filter((entry) => entry.id !== item.id);
    announce(
      `Combined with the existing ${rangeName(duplicate.range)} entry in ${duplicate.room}. Quantity is now ${duplicate.quantity}.`
    );
  } else {
    announce(`${itemLabel(item)} updated.`);
  }
  writeStorage();
  updateHeaderCount();
  renderPlanner();
}

function removeItem(id) {
  const item = memory.items.find((entry) => entry.id === id);
  if (!item) return;
  memory.undo = { type: "remove", item: { ...item } };
  memory.items = memory.items.filter((entry) => entry.id !== id);
  writeStorage();
  updateHeaderCount();
  renderPlanner();
  announce(`${itemLabel(item)} removed from ${item.room}. Undo is available.`);
}

function clearSchedule() {
  if (!memory.items.length && !hasPersonal()) {
    announce("The fixture schedule is already empty.");
    return;
  }
  const confirmed = window.confirm(
    "Clear the entire fixture schedule? You can undo this until you leave the page."
  );
  if (!confirmed) return;
  memory.undo = {
    type: "clear",
    items: memory.items.map((item) => ({ ...item })),
    personal: { ...memory.personal },
  };
  memory.items = [];
  memory.personal = { name: "", role: "", suburb: "", notes: "" };
  writeStorage();
  updateHeaderCount();
  fillPersonalFields();
  renderPlanner();
  announce("The fixture schedule was cleared. Undo is available.");
}

function undoLast() {
  if (!memory.undo) return;
  if (memory.undo.type === "remove") {
    memory.items.push(memory.undo.item);
    announce(`${itemLabel(memory.undo.item)} restored to ${memory.undo.item.room}.`);
  } else if (memory.undo.type === "clear") {
    memory.items = memory.undo.items.map((item) => ({ ...item }));
    memory.personal = { ...memory.undo.personal };
    fillPersonalFields();
    announce("The fixture schedule was restored.");
  }
  memory.undo = null;
  writeStorage();
  updateHeaderCount();
  renderPlanner();
}

function hasPersonal() {
  return Object.values(memory.personal).some((value) => value.trim());
}

function fillPersonalFields() {
  const map = {
    "personal-name": "name",
    "personal-role": "role",
    "personal-suburb": "suburb",
    "personal-notes": "notes",
  };
  Object.entries(map).forEach(([id, key]) => {
    const field = document.getElementById(id);
    if (field) field.value = memory.personal[key];
  });
}

function bindPersonalFields() {
  const map = {
    "personal-name": "name",
    "personal-role": "role",
    "personal-suburb": "suburb",
    "personal-notes": "notes",
  };
  Object.entries(map).forEach(([id, key]) => {
    const field = document.getElementById(id);
    if (!field) return;
    field.addEventListener("input", () => {
      memory.personal[key] = field.value;
      updatePrintSheet();
    });
  });
}

function setOutputEnabled(enabled) {
  ["print-schedule", "copy-schedule"].forEach((id) => {
    const button = document.getElementById(id);
    if (button) button.disabled = !enabled && !hasPersonal();
  });
}

function summaryText() {
  const lines = [
    "The Daman Home Centre",
    "9A Dilop Drive, Epping VIC 3076",
    "0433 300 390",
    "",
    "Fixture schedule",
    "These are your preferences for discussion with the showroom. Confirm product and finish availability before ordering.",
    "",
  ];
  if (memory.personal.name) lines.push(`Name: ${memory.personal.name}`);
  if (memory.personal.role) lines.push(`Role: ${memory.personal.role}`);
  if (memory.personal.suburb) lines.push(`Suburb: ${memory.personal.suburb}`);
  if (memory.personal.notes) lines.push(`Notes: ${memory.personal.notes}`);
  if (hasPersonal()) lines.push("");
  ROOMS.forEach((room) => {
    const items = memory.items.filter((item) => item.room === room);
    if (!items.length) return;
    lines.push(room);
    items.forEach((item) => {
      if (item.kind === "finish") {
        lines.push(`- Finish preference: ${finishName(item.finish)}`);
      } else {
        lines.push(
          `- ${rangeName(item.range)}; finish: ${finishName(item.finish)}; quantity: ${item.quantity}`
        );
      }
    });
    lines.push("");
  });
  if (!memory.items.length) lines.push("No items have been added.");
  return lines.join("\n").trim() + "\n";
}

function updatePrintSheet() {
  const sheet = $("#print-sheet-body");
  if (!sheet) return;
  sheet.replaceChildren();
  const disclaimer = document.createElement("p");
  disclaimer.textContent =
    "These are your preferences for discussion with the showroom. Confirm product and finish availability before ordering.";
  sheet.append(disclaimer);
  if (hasPersonal()) {
    const details = document.createElement("div");
    if (memory.personal.name) {
      const p = document.createElement("p");
      p.textContent = `Name: ${memory.personal.name}`;
      details.append(p);
    }
    if (memory.personal.role) {
      const p = document.createElement("p");
      p.textContent = `Role: ${memory.personal.role}`;
      details.append(p);
    }
    if (memory.personal.suburb) {
      const p = document.createElement("p");
      p.textContent = `Suburb: ${memory.personal.suburb}`;
      details.append(p);
    }
    if (memory.personal.notes) {
      const p = document.createElement("p");
      p.textContent = `Notes: ${memory.personal.notes}`;
      details.append(p);
    }
    sheet.append(details);
  }
  ROOMS.forEach((room) => {
    const items = memory.items.filter((item) => item.room === room);
    if (!items.length) return;
    const group = document.createElement("section");
    group.className = "print-room";
    const heading = document.createElement("h2");
    heading.textContent = room;
    group.append(heading);
    items.forEach((item) => {
      const row = document.createElement("p");
      row.className = "print-row";
      row.textContent =
        item.kind === "finish"
          ? `Finish preference: ${finishName(item.finish)}`
          : `${rangeName(item.range)} · Finish: ${finishName(item.finish)} · Quantity: ${item.quantity}`;
      group.append(row);
    });
    sheet.append(group);
  });
}

async function copySummary() {
  const text = summaryText();
  const status = $("#copy-status");
  const fallback = $("#copy-fallback");
  const fallbackWrap = $("#copy-fallback-wrap");
  try {
    await navigator.clipboard.writeText(text);
    if (fallbackWrap) fallbackWrap.hidden = true;
    if (status) status.textContent = "Schedule copied as plain text.";
    announce("Schedule copied as plain text.");
  } catch (error) {
    if (fallback && fallbackWrap) {
      fallbackWrap.hidden = false;
      fallback.value = text;
      fallback.focus();
      fallback.select();
    }
    if (status) {
      status.textContent =
        "Copying failed. Select the text below and copy it yourself.";
    }
    announce("Copying failed. The schedule text is shown in a selectable field.");
  }
}

function bindAddForms() {
  $all("[data-add-schedule]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const kind = form.dataset.kind || "range";
      const result = addItem({
        kind,
        room: data.get("room"),
        range: form.dataset.range || data.get("range"),
        finish:
          kind === "finish"
            ? form.dataset.finish
            : data.get("finish") || null,
        quantity: data.get("quantity") || 1,
      });
      const status = form.querySelector("[data-add-status]");
      if (status) status.textContent = result.message;
    });
  });
}

function bindMenu() {
  const toggle = $("#menu-toggle");
  const panel = $("#mobile-nav");
  if (!toggle || !panel) return;
  const close = () => {
    panel.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Menu";
  };
  toggle.addEventListener("click", () => {
    const open = panel.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
    if (open) {
      const first = panel.querySelector("a");
      if (first) first.focus();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel.classList.contains("is-open")) {
      close();
      toggle.focus();
    }
  });
}

function bindRoomFilters() {
  const nav = $("[data-room-filters]");
  const list = $("[data-range-index] .range-list") || $(".range-list");
  if (!nav || !list) return;
  const rooms = ["bathroom", "kitchen", "laundry"];
  const apply = (room) => {
    $all("li", list).forEach((item) => {
      const link = item.querySelector("[data-rooms]");
      const values = (link?.dataset.rooms || "").split(/\s+/);
      item.hidden = Boolean(room) && !values.includes(room);
    });
    const firstVisible = $("li:not([hidden]) [data-preview]", list);
    if (firstVisible) {
      const key = firstVisible.dataset.preview || "none";
      $all("[data-preview-frame]").forEach((frame) => {
        frame.classList.toggle("is-active", frame.dataset.previewFrame === key);
      });
    }
    $all("a", nav).forEach((link) => {
      const active = room && link.getAttribute("href") === `#${room}`;
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };
  nav.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    const room = (link.getAttribute("href") || "").replace("#", "");
    if (!rooms.includes(room)) return;
    apply(room);
  });
  const initial = location.hash.replace("#", "");
  if (rooms.includes(initial)) apply(initial);
  window.addEventListener("hashchange", () => {
    const room = location.hash.replace("#", "");
    apply(rooms.includes(room) ? room : "");
  });
}

function bindRangePreview() {
  const index = $("[data-range-index]");
  if (!index) return;
  const frames = $all("[data-preview-frame]", index);
  const show = (key) => {
    frames.forEach((frame) => {
      frame.classList.toggle("is-active", frame.dataset.previewFrame === key);
    });
  };
  $all("[data-preview]", index).forEach((link) => {
    const activate = () => show(link.dataset.preview || "none");
    link.addEventListener("mouseenter", activate);
    link.addEventListener("focus", activate);
  });
}

function bindPlannerActions() {
  $("#print-schedule")?.addEventListener("click", () => window.print());
  $("#copy-schedule")?.addEventListener("click", () => copySummary());
  $("#clear-schedule")?.addEventListener("click", () => clearSchedule());
  $("#undo-schedule")?.addEventListener("click", () => undoLast());
}

document.documentElement.classList.add("js");
readStorage();
updateHeaderCount();
bindMenu();
bindAddForms();
bindPersonalFields();
bindPlannerActions();
bindRangePreview();
bindRoomFilters();
renderPlanner();
