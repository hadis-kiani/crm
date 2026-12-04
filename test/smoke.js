// Headless smoke test: loads index.html in jsdom, runs the real scripts,
// clicks through every view + CRUD flows, and reports console errors.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const errors = [];
const logs = [];
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => errors.push("jsdomError: " + (e.stack || e.message)));
vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));
vc.on("warn", (...a) => logs.push("warn: " + a.join(" ")));
vc.on("log", (...a) => logs.push("log: " + a.join(" ")));

// canvas stub
const noop = () => {};
function makeCtx(canvas) {
  const grad = { addColorStop: noop };
  return new Proxy({
    canvas,
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    measureText: () => ({ width: 20 }),
    setTransform: noop,
    getImageData: () => ({ data: [] }),
  }, {
    get(t, p) {
      if (p in t) return t[p];
      return typeof p === "string" ? noop : undefined;
    },
    set(t, p, v) { t[p] = v; return true; },
  });
}

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, {
  runScripts: "outside-only",
  pretendToBeVisual: true,
  url: "http://localhost/",
  virtualConsole: vc,
});
const { window } = dom;

// ---- environment shims ----
window.HTMLCanvasElement.prototype.getContext = function () { return makeCtx(this); };
Object.defineProperty(window.HTMLElement.prototype, "getBoundingClientRect", {
  value() { return { width: 600, height: 260, top: 0, left: 0, right: 600, bottom: 260, x: 0, y: 0 }; },
});
window.scrollTo = noop;
window.print = noop;
window.requestAnimationFrame = (cb) => setTimeout(cb, 0);
window.matchMedia = window.matchMedia || (() => ({ matches: false, addListener: noop, removeListener: noop }));
window.URL.createObjectURL = () => "blob:x";
window.URL.revokeObjectURL = noop;

// ---- load scripts in order ----
for (const f of ["assets/js/core.js", "assets/js/ui.js", "assets/js/app.js"]) {
  const code = fs.readFileSync(path.join(__dirname, "..", f), "utf8");
  try {
    window.eval(code);
  } catch (e) {
    errors.push("EVAL " + f + ": " + (e.stack || e.message));
  }
}

function tick(ms = 20) { return new Promise((r) => setTimeout(r, ms)); }

function click(sel) {
  const el = typeof sel === "string" ? window.document.querySelector(sel) : sel;
  if (!el) { errors.push("MISSING ELEMENT for click: " + sel); return null; }
  el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
  return el;
}

function assert(cond, msg) {
  if (!cond) errors.push("ASSERT FAILED: " + msg);
  else logs.push("ok: " + msg);
}

(async () => {
  await tick(60);
  const doc = window.document;
  const App = window.App;

  assert(App, "App namespace exists");
  assert(App.Store.data.customers.length === 16, "seed customers loaded (got " + App.Store.data.customers.length + ")");
  assert(doc.querySelectorAll(".nav-item").length === 7, "7 nav items");

  // localStorage persistence
  assert(window.localStorage.getItem("mehrcrm.v2"), "data persisted to localStorage");

  // nav through every view
  for (const v of ["customers", "sales", "tasks", "meetings", "reports", "settings", "dashboard"]) {
    click(`.nav-item[data-view="${v}"]`);
    await tick(30);
    const view = doc.querySelector(`.view[data-view="${v}"]`);
    assert(view && view.classList.contains("is-active"), `view ${v} active`);
  }

  // ----- customers -----
  click('.nav-item[data-view="customers"]');
  await tick(30);
  assert(doc.querySelectorAll(".customer-card").length === 16, "16 customer cards rendered, got " + doc.querySelectorAll(".customer-card").length);

  const before = App.Store.data.customers.length;
  click('[data-action="new-customer"]');
  await tick(40);
  let form = doc.querySelector("#customerForm");
  assert(form, "customer form opened");
  form.elements.name.value = "تست کاربر";
  form.elements.phone.value = "09120000000";
  form.elements.email.value = "test@example.ir";
  form.elements.city.value = "تهران";
  form.elements.company.value = "شرکت تست";
  form.elements.tags.value = "VIP، تست";
  click(doc.querySelector('[data-submit]'));
  await tick(50);
  assert(App.Store.data.customers.length === before + 1, "customer added");
  const added = App.Store.data.customers.find((c) => c.name === "تست کاربر");
  assert(added && Array.isArray(added.tags) && added.tags.length === 2, "tags parsed");

  // validation blocks empty name
  click('[data-action="new-customer"]');
  await tick(40);
  form = doc.querySelector("#customerForm");
  click(doc.querySelector('[data-submit]'));
  await tick(40);
  assert(doc.querySelector("#customerForm .has-error"), "validation error shown for empty name");
  window.UI.closeModal();
  await tick(20);

  // edit
  click(`[data-action="edit-customer"][data-id="${added.id}"]`);
  await tick(40);
  form = doc.querySelector("#customerForm");
  assert(form, "edit form opened");
  form.elements.name.value = "تست کاربر ویرایش";
  click(doc.querySelector('[data-submit]'));
  await tick(50);
  assert(App.Store.customer(added.id).name === "تست کاربر ویرایش", "customer edited");

  // drawer
  click(`[data-action="open-customer"][data-id="${added.id}"]`);
  await tick(40);
  assert(!doc.querySelector("#drawerOverlay").hidden, "drawer opened");
  click('[data-action="close-drawer"]');
  await tick(30);
  assert(doc.querySelector("#drawerOverlay").hidden, "drawer closed");

  // search filter
  const search = doc.querySelector("#globalSearch");
  search.value = "تست کاربر ویرایش";
  search.dispatchEvent(new window.Event("input", { bubbles: true }));
  await tick(300);
  assert(doc.querySelectorAll(".customer-card").length === 1, "search filtered to 1, got " + doc.querySelectorAll(".customer-card").length);
  search.value = "";
  search.dispatchEvent(new window.Event("input", { bubbles: true }));
  await tick(320);

  // status filter
  click('[data-filter-status="lead"]');
  await tick(30);
  const leadCount = App.Store.data.customers.filter((c) => c.status === "lead").length;
  assert(doc.querySelectorAll(".customer-card").length === leadCount, "status filter works");
  click('[data-filter-status="all"]');
  await tick(30);

  // delete
  const cntBeforeDel = App.Store.data.customers.length;
  click(`[data-action="delete-customer"][data-id="${added.id}"]`);
  await tick(30);
  assert(!doc.querySelector("#confirmOverlay").hidden, "confirm dialog shown");
  click(doc.querySelector("#confirmOk"));
  await tick(50);
  assert(App.Store.data.customers.length === cntBeforeDel - 1, "customer deleted");

  // ----- deals -----
  click('.nav-item[data-view="sales"]');
  await tick(40);
  assert(doc.querySelectorAll(".pipeline-col").length === 6, "6 pipeline columns, got " + doc.querySelectorAll(".pipeline-col").length);
  const dealsBefore = App.Store.data.deals.length;
  click('[data-action="new-deal"]');
  await tick(40);
  let dform = doc.querySelector("#dealForm");
  assert(dform, "deal form opened");
  dform.elements.title.value = "معامله تستی";
  dform.elements.amount.value = "50000000";
  click(doc.querySelector('[data-submit]'));
  await tick(60);
  assert(App.Store.data.deals.length === dealsBefore + 1, "deal added");
  assert(doc.querySelectorAll(".pipeline-col").length === 6, "board re-rendered after add");

  // ----- tasks -----
  click('.nav-item[data-view="tasks"]');
  await tick(40);
  const tasksBefore = App.Store.data.tasks.length;
  click('[data-action="new-task"]');
  await tick(40);
  let tform = doc.querySelector("#taskForm");
  assert(tform, "task form opened");
  tform.elements.title.value = "وظیفه تستی";
  click(doc.querySelector('[data-submit]'));
  await tick(60);
  assert(App.Store.data.tasks.length === tasksBefore + 1, "task added");
  const newTask = App.Store.data.tasks.find((t) => t.title === "وظیفه تستی");
  // toggle done via checkbox
  click(`[data-action="toggle-task"][data-id="${newTask.id}"]`);
  await tick(50);
  assert(App.Store.data.tasks.find((t) => t.id === newTask.id).status === "done", "task toggled done");
  // status select
  const sel = doc.querySelector(`select[data-action="task-status"][data-id="${newTask.id}"]`);
  sel.value = "progress";
  sel.dispatchEvent(new window.Event("change", { bubbles: true }));
  await tick(50);
  assert(App.Store.data.tasks.find((t) => t.id === newTask.id).status === "progress", "task status select works");

  // ----- meetings + calendar -----
  click('.nav-item[data-view="meetings"]');
  await tick(40);
  const calCells = doc.querySelectorAll(".cal-day").length;
  assert(calCells >= 28 && calCells <= 42, "calendar cells rendered: " + calCells);
  assert(doc.querySelector("#calendarTitle").textContent.trim().length > 3, "calendar title set: " + doc.querySelector("#calendarTitle").textContent);
  click('[data-action="cal-next"]');
  await tick(30);
  const titleNext = doc.querySelector("#calendarTitle").textContent;
  click('[data-action="cal-prev"]');
  await tick(30);
  assert(doc.querySelector("#calendarTitle").textContent !== titleNext, "calendar month navigation works");
  const meetsBefore = App.Store.data.meetings.length;
  click('[data-action="new-meeting"]');
  await tick(40);
  let mform = doc.querySelector("#meetingForm");
  assert(mform, "meeting form opened");
  mform.elements.title.value = "جلسه تستی";
  click(doc.querySelector('[data-submit]'));
  await tick(60);
  assert(App.Store.data.meetings.length === meetsBefore + 1, "meeting added");

  // ----- reports -----
  click('.nav-item[data-view="reports"]');
  await tick(40);
  assert(doc.querySelector("#reportConversion").textContent.includes("٪"), "conversion rate rendered");
  assert(doc.querySelectorAll("#topCustomers .top-customer").length > 0, "top customers rendered");

  // ----- settings -----
  click('.nav-item[data-view="settings"]');
  await tick(40);
  const nameInput = doc.querySelector("#profileName");
  nameInput.value = "علی مدیر";
  doc.querySelector("#profileForm").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  await tick(50);
  assert(App.Store.data.settings.name === "علی مدیر", "settings saved");
  assert(doc.querySelector("#sidebarUserName").textContent === "علی مدیر", "chrome updated with new name");

  click('[data-action="toggle-theme"]');
  await tick(60);
  assert(doc.documentElement.dataset.theme === "dark", "dark theme applied");
  click('[data-action="toggle-theme"]');
  await tick(60);

  // backup export produces valid JSON
  const json = JSON.stringify(App.Store.data);
  assert(JSON.parse(json).customers.length > 0, "backup JSON serializable");

  // CSV
  const csv = App.Store.exportCsv();
  assert(csv.split("\r\n").length > 5, "CSV export has rows");
  assert(csv.startsWith("\uFEFF"), "CSV has BOM");

  // reset
  App.Store.reset();
  await tick(20);
  assert(App.Store.data.customers.length === 16, "reset restores seed");

  // persistence round-trip
  App.Store.data.customers[0].name = "ماندگاری";
  App.Store.save();
  App.Store.data = null;
  App.Store.load();
  assert(App.Store.data.customers[0].name === "ماندگاری", "data survives reload");

  // ---- report ----
  console.log("\n================ ERRORS (" + errors.length + ") ================");
  errors.forEach((e) => console.log("  " + e));
  const warns = logs.filter((l) => l.startsWith("warn:"));
  if (warns.length) {
    console.log("\n---- WARNINGS ----");
    warns.slice(0, 15).forEach((w) => console.log("  " + w));
  }
  const oks = logs.filter((l) => l.startsWith("ok:"));
  console.log("\n================ PASSED: " + oks.length + " ================");
  oks.forEach((o) => console.log("  " + o));
  process.exit(errors.length ? 1 : 0);
})();
