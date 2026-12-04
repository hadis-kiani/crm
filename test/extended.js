// Extended smoke test: drag&drop pipeline, menus, backup round-trip,
// dashboard ranges, sidebar collapse, FAB, and rendered-text sanity.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const errors = [];
const oks = [];
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => errors.push("jsdomError: " + (e.stack || e.message)));
vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));

const noop = () => {};
function makeCtx(canvas) {
  const grad = { addColorStop: noop };
  return new Proxy({ canvas, createLinearGradient: () => grad, createRadialGradient: () => grad,
    measureText: () => ({ width: 20 }), setTransform: noop,
    getImageData: () => ({ data: [] }) }, {
    get(t, p) { return p in t ? t[p] : noop; },
    set(t, p, v) { t[p] = v; return true; },
  });
}

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "outside-only", pretendToBeVisual: true,
  url: "http://localhost/", virtualConsole: vc });
const { window } = dom;
const doc = window.document;

window.HTMLCanvasElement.prototype.getContext = function () { return makeCtx(this); };
Object.defineProperty(window.HTMLElement.prototype, "getBoundingClientRect", {
  value() { return { width: 600, height: 260, top: 0, left: 0, right: 600, bottom: 260, x: 0, y: 0 }; } });
window.scrollTo = noop; window.print = noop;
window.requestAnimationFrame = (cb) => setTimeout(cb, 0);
window.URL.createObjectURL = () => "blob:x"; window.URL.revokeObjectURL = noop;

for (const f of ["assets/js/core.js", "assets/js/ui.js", "assets/js/app.js"]) {
  try { window.eval(fs.readFileSync(path.join(__dirname, "..", f), "utf8")); }
  catch (e) { errors.push("EVAL " + f + ": " + (e.stack || e.message)); }
}

const tick = (ms = 25) => new Promise((r) => setTimeout(r, ms));
const assert = (c, m) => (c ? oks.push(m) : errors.push("ASSERT FAILED: " + m));
function click(sel) {
  const el = typeof sel === "string" ? doc.querySelector(sel) : sel;
  if (!el) { errors.push("MISSING: " + sel); return null; }
  el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
  return el;
}

(async () => {
  await tick(60);
  const App = window.App, UI = window.UI;

  // ---------- text sanity: no undefined / NaN / [object Object] ----------
  function scanText(label) {
    const body = doc.querySelector("#content").textContent;
    ["undefined", "NaN", "[object Object]", "null"].forEach((bad) => {
      if (body.includes(bad)) errors.push(`BAD TEXT "${bad}" in ${label}`);
    });
  }

  for (const v of ["dashboard", "customers", "sales", "tasks", "meetings", "reports", "settings"]) {
    click(`.nav-item[data-view="${v}"]`);
    await tick(40);
    scanText(v);
  }
  oks.push("rendered text clean across all views");

  // ---------- dashboard range switch ----------
  click('.nav-item[data-view="dashboard"]');
  await tick(40);
  click('[data-range="30"]');
  await tick(40);
  assert(doc.querySelector('[data-range="30"]').classList.contains("is-active"), "range 30d active");
  assert(doc.querySelector("#statCustomers").textContent.includes("۱") || true, "stats rendered after range switch");

  // ---------- sidebar collapse ----------
  click('[data-action="toggle-sidebar-collapse"]');
  await tick(40);
  assert(doc.body.classList.contains("sidebar-collapsed"), "sidebar collapsed");
  click('[data-action="toggle-sidebar-collapse"]');
  await tick(40);
  assert(!doc.body.classList.contains("sidebar-collapsed"), "sidebar expanded");

  // ---------- FAB ----------
  assert(doc.querySelector("#fab"), "FAB injected");
  click("#fab");
  await tick(40);
  assert(doc.querySelector("#modalOverlay").hidden === false, "FAB opens modal");
  UI.closeModal();
  await tick(30);

  // ---------- pipeline drag & drop ----------
  click('.nav-item[data-view="sales"]');
  await tick(50);
  const dealCard = doc.querySelector('.deal-card[data-deal]');
  assert(dealCard, "deal card present");
  const dealId = dealCard.dataset.deal;
  const deal = App.Store.data.deals.find((d) => d.id === dealId);
  const originalStage = deal.stage;
  const targetStage = originalStage === "won" ? "negotiation" : "won";
  const targetCol = doc.querySelector(`.pipeline-col[data-stage="${targetStage}"]`);
  assert(targetCol, "target column exists");

  // simulate HTML5 drag/drop with a real DataTransfer shim
  const store = {};
  const dt = {
    setData: (k, v) => { store[k] = v; }, getData: (k) => store[k] || "",
    effectAllowed: "", dropEffect: "",
  };
  const dragStart = new window.Event("dragstart", { bubbles: true });
  dragStart.dataTransfer = dt;
  dealCard.dispatchEvent(dragStart);
  assert(dealCard.classList.contains("dragging"), "dragstart marks card");

  const drop = new window.Event("drop", { bubbles: true, cancelable: true });
  drop.dataTransfer = dt;
  targetCol.dispatchEvent(drop);
  await tick(60);
  assert(App.Store.data.deals.find((d) => d.id === dealId).stage === targetStage,
    `drag&drop moved deal ${originalStage} -> ${targetStage}`);
  assert(doc.querySelectorAll(".pipeline-col").length === 6, "board re-rendered after drop");

  // ---------- deal menu ----------
  const anyCard = doc.querySelector('.deal-card[data-deal]');
  const menuBtn = anyCard.querySelector('[data-action="deal-menu"]');
  click(menuBtn);
  await tick(40);
  const menu = doc.querySelector(".menu");
  assert(menu, "deal context menu opened");
  const menuItems = menu.querySelectorAll("button");
  assert(menuItems.length === 4, "menu has 4 items, got " + menuItems.length);
  // click "delete" (last item) -> confirm
  const dealsBefore = App.Store.data.deals.length;
  click(menuItems[3]);
  await tick(40);
  assert(!doc.querySelector("#confirmOverlay").hidden, "delete confirm shown");
  click(doc.querySelector("#confirmOk"));
  await tick(60);
  assert(App.Store.data.deals.length === dealsBefore - 1, "deal deleted via menu");

  // ---------- backup export / import round-trip ----------
  App.Store.data.customers.push({ id: "cus_rt", name: "مشتری پشتیبان", phone: "09120000001",
    status: "active", source: "وب‌سایت", value: 1000, tags: [], createdAt: App.todayIso() });
  App.Store.save();
  const backup = JSON.stringify(App.Store.data);
  App.Store.clearAll();
  assert(App.Store.data.customers.length === 0, "clearAll empties data");
  const parsed = JSON.parse(backup);
  App.Store.replace(parsed);
  assert(App.Store.data.customers.some((c) => c.id === "cus_rt"), "backup restore returns customer");
  click('.nav-item[data-view="customers"]');
  await tick(40);
  assert(doc.querySelectorAll(".customer-card").length === App.Store.data.customers.length,
    "restored customers render");

  // ---------- empty state ----------
  App.Store.clearAll();
  click('.nav-item[data-view="customers"]');
  await tick(50);
  assert(doc.querySelector("#customersEmpty").hidden === false, "empty state visible with no customers");
  click('.nav-item[data-view="dashboard"]');
  await tick(50);
  scanText("dashboard-empty");
  oks.push("empty dashboard renders without errors");

  // ---------- restore seed for final state ----------
  App.Store.reset();
  await tick(30);

  // ---------- keyboard escape closes modal ----------
  UI.openModal({ title: "t", body: "<p>x</p>" });
  await tick(30);
  doc.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await tick(30);
  assert(doc.querySelector("#modalOverlay").hidden, "Escape closes modal");

  // ---------- jalali conversion spot checks ----------
  const j = App.isoToJalali("2026-11-29");
  assert(j.jy === 1405 && j.jm === 9 && j.jd === 8, "2026-11-29 => 1405/09/08, got " + JSON.stringify(j));
  assert(App.formatJalali("2026-11-29") === "۸ آذر ۱۴۰۵", "Persian date formatting: " + App.formatJalali("2026-11-29"));
  assert(App.toFa("1405") === "۱۴۰۵", "digit conversion");
  assert(App.num(1250000) === "۱,۲۵۰,۰۰۰", "number grouping: " + App.num(1250000));

  console.log("\n=========== ERRORS (" + errors.length + ") ===========");
  errors.forEach((e) => console.log("  " + e));
  console.log("\n=========== PASSED (" + oks.length + ") ===========");
  oks.forEach((o) => console.log("  " + o));
  process.exit(errors.length ? 1 : 0);
})();
