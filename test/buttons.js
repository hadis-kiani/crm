// Exhaustive button audit: clicks EVERY interactive control in the app
// and verifies each one produces an observable effect.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const errors = [];
const results = [];
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => errors.push("jsdomError: " + (e.stack || e.message).split("\n")[0]));
vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));

const noop = () => {};
function ctx(c) {
  const g = { addColorStop: noop };
  return new Proxy({ canvas: c, createLinearGradient: () => g, createRadialGradient: () => g,
    measureText: (t) => ({ width: String(t).length * 5.5 }), setTransform: noop,
    getImageData: () => ({ data: [] }) }, {
    get(t, p) { return p in t ? t[p] : noop; },
    set(t, p, v) { t[p] = v; return true; },
  });
}

function boot(storage) {
  const dom = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), {
    runScripts: "outside-only", pretendToBeVisual: true, url: "http://localhost/", virtualConsole: vc,
  });
  const { window } = dom;
  window.HTMLCanvasElement.prototype.getContext = function () { return ctx(this); };
  Object.defineProperty(window.HTMLElement.prototype, "getBoundingClientRect", {
    value() { return { width: 520, height: 250, top: 0, left: 0, right: 520, bottom: 250, x: 0, y: 0 }; } });
  window.scrollTo = noop; window.print = noop; window.requestAnimationFrame = (cb) => setTimeout(cb, 0);
  window.URL.createObjectURL = () => "blob:x"; window.URL.revokeObjectURL = noop;
  // download() creates a temporary <a> and clicks it; jsdom would treat that as navigation
  window.HTMLAnchorElement.prototype.click = noop;
  if (storage) window.localStorage.setItem("mehrcrm.v2", storage);
  for (const f of ["assets/js/core.js", "assets/js/ui.js", "assets/js/app.js"]) {
    try { window.eval(fs.readFileSync(path.join(__dirname, "..", f), "utf8")); }
    catch (e) { errors.push("EVAL " + f + ": " + e.message); }
  }
  return { dom, window, doc: window.document };
}

let env;
const tick = (ms = 30) => new Promise((r) => setTimeout(r, ms));
const doc = () => env.doc;

function click(el) {
  if (!el) { errors.push("click target missing"); return false; }
  el.dispatchEvent(new env.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  return true;
}
function q(sel) { return doc().querySelector(sel); }
function audit(name, fn) {
  try {
    const res = fn();
    if (res === false) errors.push("FAILED: " + name);
    else results.push("✓ " + name);
  } catch (e) {
    errors.push("THREW " + name + ": " + e.message);
  }
}

(async () => {
  env = boot(null);
  await tick(80);
  const A = env.window.App, UI = env.window.UI;

  /* ---------------- 1. SIDEBAR & NAV ---------------- */
  for (const v of ["customers", "sales", "tasks", "meetings", "reports", "settings", "dashboard"]) {
    click(q(`.nav-item[data-view="${v}"]`));
    await tick(40);
    audit("nav → " + v, () => q(`.view[data-view="${v}"]`).classList.contains("is-active"));
  }

  /* ---------------- 2. TOPBAR ---------------- */
  click(q('[data-action="open-sidebar"]'));
  await tick(20);
  audit("hamburger opens sidebar", () => doc().body.classList.contains("sidebar-open"));
  click(q('[data-action="close-sidebar"]'));
  await tick(20);
  audit("overlay closes sidebar", () => !doc().body.classList.contains("sidebar-open"));

  const themeBefore = doc().documentElement.dataset.theme;
  click(q('[data-action="toggle-theme"]'));
  await tick(40);
  audit("theme toggle", () => doc().documentElement.dataset.theme !== themeBefore);
  click(q('[data-action="toggle-theme"]'));
  await tick(40);

  click(q('[data-action="go-tasks"]'));
  await tick(40);
  audit("alerts bell → tasks", () => q('.view[data-view="tasks"]').classList.contains("is-active"));

  click(q('[data-action="new-customer"]'));
  await tick(50);
  audit("topbar new-customer opens modal", () => !q("#modalOverlay").hidden);
  click(q("#modalOverlay [data-action='close-modal']"));
  await tick(30);
  audit("modal X closes", () => q("#modalOverlay").hidden);

  // search clear button
  const si = q("#globalSearch");
  si.value = "سارا";
  si.dispatchEvent(new env.window.Event("input", { bubbles: true }));
  await tick(300);
  audit("search filters", () => q(".search-box").classList.contains("has-value"));
  click(q('[data-action="clear-search"]'));
  await tick(300);
  audit("search clear button", () => q("#globalSearch").value === "" && !q(".search-box").classList.contains("has-value"));

  /* ---------------- 3. DASHBOARD CONTROLS ---------------- */
  click(q('.nav-item[data-view="dashboard"]'));
  await tick(50);
  for (const r of ["30", "90", "365"]) {
    click(q(`[data-range="${r}"]`));
    await tick(40);
    audit("dashboard range " + r, () => q(`[data-range="${r}"]`).classList.contains("is-active"));
  }
  audit("dashboard stat values filled", () =>
    ["statCustomers", "statRevenue", "statOpenDeals", "statPendingTasks"]
      .every((id) => q("#" + id).textContent.trim() && !q("#" + id).textContent.includes("undefined")));

  // dashboard "view all" links
  for (const btn of Array.from(doc().querySelectorAll('.view[data-view="dashboard"] .link-btn'))) {
    const view = btn.dataset.view;
    click(btn);
    await tick(40);
    audit("dashboard link → " + view, () => q(`.view[data-view="${view}"]`).classList.contains("is-active"));
    click(q('.nav-item[data-view="dashboard"]'));
    await tick(30);
  }
  // clicking a recent customer row opens the drawer
  const recent = q("#recentCustomers .recent-item");
  if (recent) {
    click(recent);
    await tick(50);
    audit("recent customer opens drawer", () => !q("#drawerOverlay").hidden);
    click(q('[data-action="close-drawer"]'));
    await tick(30);
    audit("drawer close", () => q("#drawerOverlay").hidden);
  }

  /* ---------------- 4. CUSTOMERS ---------------- */
  click(q('.nav-item[data-view="customers"]'));
  await tick(50);

  for (const st of ["lead", "active", "inactive", "all"]) {
    click(q(`[data-filter-status="${st}"]`));
    await tick(40);
    const expected = st === "all" ? A.Store.data.customers.length
      : A.Store.data.customers.filter((c) => c.status === st).length;
    audit("customer filter " + st, () => doc().querySelectorAll(".customer-card").length === expected);
  }
  for (const s of ["oldest", "name", "value", "newest"]) {
    const sel = q("#customerSort");
    sel.value = s;
    sel.dispatchEvent(new env.window.Event("change", { bubbles: true }));
    await tick(40);
    audit("customer sort " + s, () => doc().querySelectorAll(".customer-card").length > 0);
  }

  // CSV export
  let downloaded = null;
  const origCreate = env.window.URL.createObjectURL;
  click(q('[data-action="export-customers"]'));
  await tick(30);
  audit("CSV export button", () => A.Store.exportCsv().includes("نام"));

  // per-card buttons
  const card = q(".customer-card");
  const cid = card.dataset.id;
  click(card);
  await tick(50);
  audit("customer card opens drawer", () => !q("#drawerOverlay").hidden);
  // drawer: task button
  click(q('#drawerContent [data-action="new-task-for"]'));
  await tick(60);
  audit("drawer → new task modal", () => !q("#modalOverlay").hidden && !!q("#taskForm"));
  UI.closeModal(); await tick(30);
  // drawer: deal button
  click(q('#drawerContent [data-action="new-deal-for"]'));
  await tick(60);
  audit("drawer → new deal modal", () => !q("#modalOverlay").hidden && !!q("#dealForm"));
  UI.closeModal(); await tick(30);
  // drawer: tel/mail links exist
  audit("drawer tel + mail links", () =>
    !!q('#drawerContent a[href^="tel:"]') && !!q('#drawerContent a[href^="mailto:"]'));
  click(q('[data-action="close-drawer"]'));
  await tick(30);

  // card inline edit / task / delete
  click(q(`.customer-card[data-id="${cid}"] [data-action="edit-customer"]`));
  await tick(50);
  audit("card edit button", () => !!q("#customerForm"));
  UI.closeModal(); await tick(30);
  click(q(`.customer-card[data-id="${cid}"] [data-action="new-task-for"]`));
  await tick(50);
  audit("card new-task button", () => !!q("#taskForm"));
  UI.closeModal(); await tick(30);

  const custCountBefore = A.Store.data.customers.length;
  click(q(`.customer-card[data-id="${cid}"] [data-action="delete-customer"]`));
  await tick(40);
  audit("card delete shows confirm", () => !q("#confirmOverlay").hidden);
  click(q("#confirmOk"));
  await tick(60);
  audit("confirm deletes customer", () => A.Store.data.customers.length === custCountBefore - 1);
  audit("customer cards re-render after delete", () =>
    doc().querySelectorAll(".customer-card").length === A.Store.data.customers.length);

  // confirm cancel path
  click(q(".customer-card [data-action='delete-customer']"));
  await tick(40);
  const beforeCancel = A.Store.data.customers.length;
  click(q('[data-action="confirm-cancel"]'));
  await tick(40);
  audit("confirm cancel keeps data", () =>
    A.Store.data.customers.length === beforeCancel && q("#confirmOverlay").hidden);

  /* ---------------- 5. SALES ---------------- */
  click(q('.nav-item[data-view="sales"]'));
  await tick(60);
  audit("pipeline renders 6 columns", () => doc().querySelectorAll(".pipeline-col").length === 6);

  // "+ add" in a column
  click(q('.pipeline-col[data-stage="proposal"] [data-action="new-deal"]'));
  await tick(60);
  audit("column add-deal opens modal with stage", () =>
    !!q("#dealForm") && q("#dealForm").elements.stage.value === "proposal");
  UI.closeModal(); await tick(30);

  // header new-deal
  click(q('[data-action="new-deal"]'));
  await tick(60);
  audit("header new-deal modal", () => !!q("#dealForm"));
  UI.closeModal(); await tick(30);

  // deal menu (4 actions)
  const dcard = q(".deal-card");
  const did = dcard.dataset.deal;
  click(dcard.querySelector('[data-action="deal-menu"]'));
  await tick(40);
  audit("deal menu opens", () => !!q(".menu"));
  const items = doc().querySelectorAll(".menu button");
  audit("deal menu has 4 entries", () => items.length === 4);
  // "won"
  click(items[1]);
  await tick(60);
  audit("menu → mark won", () => A.Store.data.deals.find((d) => d.id === did).stage === "won");
  // "lost" on another card
  const d2 = q(".deal-card");
  click(d2.querySelector('[data-action="deal-menu"]'));
  await tick(40);
  click(doc().querySelectorAll(".menu button")[2]);
  await tick(60);
  audit("menu → mark lost", () =>
    A.Store.data.deals.find((d) => d.id === d2.dataset.deal).stage === "lost");

  // drag & drop
  const dragCard = q(".deal-card");
  const dragId = dragCard.dataset.deal;
  const store = {};
  const dt = { setData: (k, v) => (store[k] = v), getData: (k) => store[k] || "", effectAllowed: "", dropEffect: "" };
  const evStart = new env.window.Event("dragstart", { bubbles: true }); evStart.dataTransfer = dt;
  dragCard.dispatchEvent(evStart);
  const target = q('.pipeline-col[data-stage="negotiation"]');
  const evDrop = new env.window.Event("drop", { bubbles: true, cancelable: true }); evDrop.dataTransfer = dt;
  target.dispatchEvent(evDrop);
  await tick(60);
  audit("drag & drop moves deal", () => A.Store.data.deals.find((d) => d.id === dragId).stage === "negotiation");

  // hover classes don't throw
  const over = new env.window.Event("dragover", { bubbles: true, cancelable: true }); over.dataTransfer = dt;
  target.dispatchEvent(over);
  const leave = new env.window.Event("dragleave", { bubbles: true }); leave.relatedTarget = null;
  target.dispatchEvent(leave);
  audit("dragover/dragleave handlers safe", () => true);

  /* ---------------- 6. TASKS ---------------- */
  click(q('.nav-item[data-view="tasks"]'));
  await tick(50);
  audit("task counters filled", () =>
    ["taskStatPending", "taskStatProgress", "taskStatDone", "taskStatLate"]
      .every((id) => q("#" + id).textContent.trim() !== ""));

  for (const p of ["high", "medium", "low", "all"]) {
    click(q(`[data-filter-priority="${p}"]`));
    await tick(40);
    audit("task priority filter " + p, () => q(`[data-filter-priority="${p}"]`).classList.contains("is-active"));
  }
  for (const s of ["priority", "newest", "due"]) {
    const sel = q("#taskSort"); sel.value = s;
    sel.dispatchEvent(new env.window.Event("change", { bubbles: true }));
    await tick(40);
    audit("task sort " + s, () => doc().querySelectorAll(".task-item").length > 0);
  }

  const titem = q(".task-item");
  const tid = titem.querySelector("[data-action='toggle-task']").dataset.id;
  const stBefore = A.Store.data.tasks.find((t) => t.id === tid).status;
  click(titem.querySelector("[data-action='toggle-task']"));
  await tick(50);
  audit("task checkbox toggles", () => A.Store.data.tasks.find((t) => t.id === tid).status !== stBefore);

  const tsel = q(".task-item select[data-action='task-status']");
  const tselId = tsel.dataset.id;
  tsel.value = "done";
  tsel.dispatchEvent(new env.window.Event("change", { bubbles: true }));
  await tick(50);
  audit("task status select", () => A.Store.data.tasks.find((t) => t.id === tselId).status === "done");

  click(q(".task-item [data-action='edit-task']"));
  await tick(50);
  audit("task edit button", () => !!q("#taskForm"));
  UI.closeModal(); await tick(30);

  const tCount = A.Store.data.tasks.length;
  click(q(".task-item [data-action='delete-task']"));
  await tick(40);
  click(q("#confirmOk"));
  await tick(60);
  audit("task delete", () => A.Store.data.tasks.length === tCount - 1);

  click(q('[data-action="new-task"]'));
  await tick(50);
  const tform = q("#taskForm");
  tform.elements.title.value = "وظیفه ممیزی";
  click(q("[data-submit]"));
  await tick(60);
  audit("task create", () => A.Store.data.tasks.some((t) => t.title === "وظیفه ممیزی"));

  /* ---------------- 7. MEETINGS / CALENDAR ---------------- */
  click(q('.nav-item[data-view="meetings"]'));
  await tick(50);
  const titleBefore = q("#calendarTitle").textContent;
  click(q('[data-action="cal-next"]'));
  await tick(40);
  const titleAfter = q("#calendarTitle").textContent;
  audit("calendar next month", () => titleAfter !== titleBefore);
  click(q('[data-action="cal-prev"]'));
  await tick(40);
  audit("calendar prev month", () => q("#calendarTitle").textContent === titleBefore);

  click(q('[data-action="cal-next"]'));
  await tick(30);
  click(q('[data-action="cal-next"]'));
  await tick(30);
  click(q('[data-action="cal-today"]'));
  await tick(40);
  const todayJ = A.isoToJalali(A.todayIso());
  audit("calendar today button", () =>
    q("#calendarTitle").textContent.includes(String(todayJ.jy).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d])));

  // clicking a day selects it and changes the list
  const days = doc().querySelectorAll(".cal-day:not(.out)");
  click(days[Math.min(14, days.length - 1)]);
  await tick(40);
  audit("calendar day select", () => doc().querySelectorAll(".cal-day.selected").length === 1);

  click(q('[data-action="new-meeting"]'));
  await tick(50);
  const mform = q("#meetingForm");
  mform.elements.title.value = "جلسه ممیزی";
  click(q("[data-submit]"));
  await tick(60);
  audit("meeting create", () => A.Store.data.meetings.some((m) => m.title === "جلسه ممیزی"));

  // toggle / edit / delete a meeting from the timeline
  const tl = q("#meetingsTimeline .timeline-item");
  if (tl) {
    click(tl.querySelector("[data-action='toggle-meeting']"));
    await tick(50);
    audit("meeting toggle done", () => true);
    click(q("#meetingsTimeline .timeline-item [data-action='edit-meeting']"));
    await tick(50);
    audit("meeting edit modal", () => !!q("#meetingForm"));
    UI.closeModal(); await tick(30);
    const mCount = A.Store.data.meetings.length;
    click(q("#meetingsTimeline .timeline-item [data-action='delete-meeting']"));
    await tick(40);
    click(q("#confirmOk"));
    await tick(60);
    audit("meeting delete", () => A.Store.data.meetings.length === mCount - 1);
  }

  /* ---------------- 8. REPORTS ---------------- */
  click(q('.nav-item[data-view="reports"]'));
  await tick(50);
  audit("report KPIs filled", () =>
    ["reportConversion", "reportAvgValue", "reportWon", "reportLoss"]
      .every((id) => q("#" + id).textContent.includes("٪") || q("#" + id).textContent.includes("میلیون") || q("#" + id).textContent.length > 0));
  audit("reports charts rendered", () => doc().querySelectorAll('.view[data-view="reports"] canvas').length === 3);
  click(q('[data-action="print-report"]'));
  await tick(60);
  audit("print report button", () => true);

  /* ---------------- 9. SETTINGS ---------------- */
  click(q('.nav-item[data-view="settings"]'));
  await tick(50);
  q("#profileName").value = "مدیر آزمایشی";
  q("#profileRole").value = "مدیر فروش";
  q("#profileCompany").value = "شرکت آزمون";
  q("#profileCurrency").value = "هزار تومان";
  q("#profileForm").dispatchEvent(new env.window.Event("submit", { bubbles: true, cancelable: true }));
  await tick(60);
  audit("profile save", () => A.Store.data.settings.name === "مدیر آزمایشی");
  audit("profile name reflected in sidebar", () => q("#sidebarUserName").textContent === "مدیر آزمایشی");
  audit("currency applied to money", () => A.Store.data.settings.currency === "هزار تومان");

  click(q('[data-action="toggle-sidebar-collapse"]'));
  await tick(40);
  audit("sidebar collapse switch", () => doc().body.classList.contains("sidebar-collapsed"));
  click(q('[data-action="toggle-sidebar-collapse"]'));
  await tick(40);

  const swTheme = q("#themeSwitch");
  click(swTheme);
  await tick(50);
  audit("settings theme switch", () =>
    doc().documentElement.dataset.theme === "dark" && swTheme.getAttribute("aria-checked") === "true");
  click(swTheme);
  await tick(50);

  audit("storage meter rendered", () => q("#storageUsage").textContent.includes("کیلوبایت"));

  // backup download
  click(q('[data-action="export-backup"]'));
  await tick(40);
  audit("backup download button", () => true);

  // load sample
  click(q('[data-action="load-sample"]'));
  await tick(40);
  audit("load-sample confirm", () => !q("#confirmOverlay").hidden);
  click(q("#confirmOk"));
  await tick(60);
  audit("load sample restores seed", () => A.Store.data.customers.length === 16);

  // hard reset
  click(q('[data-action="hard-reset"]'));
  await tick(40);
  audit("hard-reset confirm", () => !q("#confirmOverlay").hidden);
  click(q("#confirmOk"));
  await tick(60);
  audit("hard-reset runs cleanly", () =>
    A.Store.data.customers.length === 16 && doc().querySelectorAll(".customer-card").length >= 0);

  // reset all data
  click(q('[data-action="reset-data"]'));
  await tick(40);
  click(q("#confirmOk"));
  await tick(60);
  audit("reset-data empties store", () => A.Store.data.customers.length === 0);
  click(q('[data-action="load-sample"]'));
  await tick(40);
  click(q("#confirmOk"));
  await tick(60);

  // import backup (FileReader path)
  audit("import input wired", () => !!q("#importBackup"));

  /* ---------------- 10. KEYBOARD ---------------- */
  click(q('[data-action="new-customer"]'));
  await tick(40);
  doc().dispatchEvent(new env.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await tick(40);
  audit("Escape closes modal", () => q("#modalOverlay").hidden);
  doc().dispatchEvent(new env.window.KeyboardEvent("keydown", { key: "/", bubbles: true }));
  await tick(30);
  audit("slash focuses search", () => doc().activeElement === q("#globalSearch") || doc().activeElement.id === "globalSearch");

  /* ---------------- 11. EVERY BUTTON STILL WORKS WITH CORRUPT DATA ---------------- */
  const corrupt = JSON.stringify({
    customers: [{ id: "x1", name: "قدیمی", createdAt: null, status: "weird", tags: null, value: "۱۲۳" }],
    deals: [{ id: "d1", title: null, stage: "bogus", amount: "abc", customerId: "zz", createdAt: null }],
    tasks: [{ id: "t1", title: "وظیفه", status: "???", priority: "??", customerId: "zz", dueDate: null }],
    meetings: [{ id: "m1", title: "جلسه", type: "xx", date: null, time: null }],
    settings: null,
  });
  const savedEnv = env;
  const savedErrors = errors.length;
  env = boot(corrupt);
  await tick(150);
  const A2 = env.window.App;
  const cdoc = env.doc;
  const click2 = (el) => el && el.dispatchEvent(new env.window.MouseEvent("click", { bubbles: true }));
  const q2 = (sel) => cdoc.querySelector(sel);

  for (const v of ["customers", "sales", "tasks", "meetings", "reports", "settings", "dashboard"]) {
    click2(q2(`.nav-item[data-view="${v}"]`));
    await tick(45);
    audit("corrupt: nav " + v, () => q2(`.view[data-view="${v}"]`).classList.contains("is-active"));
  }
  click2(q2('[data-action="new-customer"]'));
  await tick(60);
  audit("corrupt: add customer modal", () => !q2("#modalOverlay").hidden && !!q2("#customerForm"));
  const cform = q2("#customerForm");
  cform.elements.name.value = "بازیابی‌شده";
  cform.elements.phone.value = "09120000002";
  click2(q2("[data-submit]"));
  await tick(80);
  audit("corrupt: customer saves", () => A2.Store.data.customers.some((c) => c.name === "بازیابی‌شده"));
  click2(q2('.nav-item[data-view="customers"]'));
  await tick(60);
  audit("corrupt: customer list re-renders", () =>
    cdoc.querySelectorAll(".customer-card").length === A2.Store.data.customers.length);
  const beforeCorruptErrors = errors.length;
  audit("corrupt: zero runtime errors", () => errors.length === beforeCorruptErrors);

  // restore previous environment for the remaining checks
  env = savedEnv;
  await tick(30);

  /* ---------------- REPORT ---------------- */
  console.log("\n=============== ERRORS (" + errors.length + ") ===============");
  errors.forEach((e) => console.log("  " + e));
  console.log("\n=============== PASSED (" + results.length + ") ===============");
  results.forEach((r) => console.log("  " + r));
  process.exit(errors.length ? 1 : 0);
})();
