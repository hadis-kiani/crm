// Resilience test: the app must keep every button working when browser
// storage is blocked, corrupt, or full, and when canvases are unavailable.
const fs = require("fs"), path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const scenarios = {
  "storage throws on read/write (private mode)": (window) => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: { getItem() { throw new Error("SecurityError"); },
               setItem() { throw new Error("QuotaExceededError"); },
               removeItem() { throw new Error("SecurityError"); } },
    });
  },
  "storage contains garbage": (window) => {
    window.localStorage.setItem("mehrcrm.v2", "{{{not json");
  },
  "storage contains wrong-shaped JSON": (window) => {
    window.localStorage.setItem("mehrcrm.v2", JSON.stringify({ customers: "nope", deals: 5 }));
  },
  "canvas 2d unavailable": (window) => {
    window.HTMLCanvasElement.prototype.getContext = function () { return null; };
  },
  "no localStorage at all": (window) => {
    Object.defineProperty(window, "localStorage", { configurable: true, get() { throw new Error("denied"); } });
  },
};

const noop = () => {};
function ctx(c) {
  const g = { addColorStop: noop };
  return new Proxy({ canvas: c, createLinearGradient: () => g, createRadialGradient: () => g,
    measureText: () => ({ width: 40 }), setTransform: noop, getImageData: () => ({ data: [] }) },
    { get(t, p) { return p in t ? t[p] : noop; }, set(t, p, v) { t[p] = v; return true; } });
}

(async () => {
  let failures = 0;
  for (const [name, setup] of Object.entries(scenarios)) {
    const errors = [];
    const vc = new VirtualConsole();
    vc.on("jsdomError", (e) => errors.push(e.message.split("\n")[0]));
    const dom = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"),
      { runScripts: "outside-only", pretendToBeVisual: true, url: "http://localhost/", virtualConsole: vc });
    const { window } = dom;
    const doc = window.document;
    window.HTMLCanvasElement.prototype.getContext = function () { return ctx(this); };
    Object.defineProperty(window.HTMLElement.prototype, "getBoundingClientRect",
      { value() { return { width: 500, height: 240, top: 0, left: 0, right: 500, bottom: 240, x: 0, y: 0 }; } });
    window.scrollTo = noop; window.print = noop;
    window.requestAnimationFrame = (cb) => setTimeout(cb, 0);
    window.URL.createObjectURL = () => "b"; window.URL.revokeObjectURL = noop;
    window.HTMLAnchorElement.prototype.click = noop;
    try { setup(window); } catch (e) { errors.push("setup: " + e.message); }

    for (const f of ["assets/js/core.js", "assets/js/ui.js", "assets/js/app.js"]) {
      try { window.eval(fs.readFileSync(path.join(__dirname, "..", f), "utf8")); }
      catch (e) { errors.push("EVAL " + f + ": " + e.message); }
    }
    await new Promise((r) => setTimeout(r, 180));

    const click = (el) => el && el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
    const q = (sel) => doc.querySelector(sel);
    const wait = (ms = 60) => new Promise((r) => setTimeout(r, ms));

    // every view must render and stay interactive
    let viewsOk = 0;
    for (const v of ["customers", "sales", "tasks", "meetings", "reports", "settings", "dashboard"]) {
      click(q(`.nav-item[data-view="${v}"]`));
      await wait(45);
      if (q(`.view[data-view="${v}"]`).classList.contains("is-active")) viewsOk++;
    }
    // a core write operation must still work
    click(q(".nav-item[data-view='customers']"));
    await wait(50);
    click(q('[data-action="new-customer"]'));
    await wait(80);
    const form = q("#customerForm");
    let created = false;
    if (form) {
      const before = window.App.Store.data.customers.length;
      form.elements.name.value = "کاربر مقاوم";
      form.elements.phone.value = "09120000003";
      click(q("[data-submit]"));
      await wait(120);
      created = window.App.Store.data.customers.length === before + 1;
    }
    const problems = [];
    if (viewsOk !== 7) problems.push("views rendered: " + viewsOk + "/7");
    if (!created) problems.push("customer create failed");
    const real = errors.filter((e) => !/Not implemented|navigation/i.test(e));
    if (real.length) problems.push("errors: " + real.slice(0, 2).join(" | "));

    if (problems.length) { failures++; console.log("  ✗ " + name + " → " + problems.join("; ")); }
    else console.log("  ✓ " + name);
    window.close();
  }
  console.log(failures ? "\nRESULT: " + failures + " scenario(s) failed" : "\nRESULT: all resilience scenarios passed");
  process.exit(failures ? 1 : 0);
})();
