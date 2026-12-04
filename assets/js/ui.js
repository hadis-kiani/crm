/* =========================================================
   مِهرسی‌اِم — UI primitives + lightweight canvas charts
   ========================================================= */
(function (global) {
  "use strict";

  var A = global.App;
  var fa = A.toFa;

  /* ---------------- Toast ---------------- */
  var ICONS = {
    success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16v-4M12 8h.01"/><circle cx="12" cy="12" r="9"/></svg>'
  };

  function toast(message, type) {
    type = type || "success";
    var stack = document.getElementById("toastStack");
    if (!stack) {
      console.warn("[MehrCRM]", message);
      return;
    }
    var el = document.createElement("div");
    el.className = "toast toast-" + type;
    el.innerHTML = '<span class="toast-icon">' + (ICONS[type] || ICONS.info) + "</span><span class=\"toast-msg\"></span>";
    el.querySelector(".toast-msg").textContent = message;
    stack.appendChild(el);
    setTimeout(function () {
      el.classList.add("removing");
      setTimeout(function () { el.remove(); }, 240);
    }, 3200);
  }

  /* ---------------- Modal ---------------- */
  var overlay = null, modalEl = null, modalTitle, modalSub, modalBody, modalFoot;
  var lastFocus = null;
  var currentOnSubmit = null;

  function initModal() {
    overlay = document.getElementById("modalOverlay");
    modalEl = document.getElementById("modal");
    modalTitle = document.getElementById("modalTitle");
    modalSub = document.getElementById("modalSubtitle");
    modalBody = document.getElementById("modalBody");
    modalFoot = document.getElementById("modalFoot");

    overlay.addEventListener("mousedown", function (e) {
      if (e.target === overlay) closeModal();
    });
  }

  /**
   * openModal({title, subtitle, body, footer, size, onSubmit})
   */
  function openModal(opts) {
    if (!overlay) initModal();
    lastFocus = document.activeElement;
    modalTitle.textContent = opts.title || "";
    modalSub.textContent = opts.subtitle || "";
    modalSub.style.display = opts.subtitle ? "" : "none";
    modalBody.innerHTML = opts.body || "";
    modalFoot.innerHTML = opts.footer || "";
    modalEl.style.maxWidth = opts.size === "lg" ? "780px" : (opts.size === "sm" ? "440px" : "660px");
    overlay.hidden = false;
    document.body.classList.add("no-scroll");
    currentOnSubmit = opts.onSubmit || null;

    var form = modalBody.querySelector("form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (currentOnSubmit) currentOnSubmit(form);
      });
    }

    if (!modalFoot) modalFoot = document.createElement("div");
    modalFoot.querySelectorAll("[data-submit]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = modalBody.querySelector("form");
        if (f) {
          if (typeof f.requestSubmit === "function") f.requestSubmit();
          else f.dispatchEvent(new Event("submit", { cancelable: true }));
        }
      });
    });

    modalFoot.querySelectorAll("[data-cancel]").forEach(function (btn) {
      btn.addEventListener("click", closeModal);
    });

    setTimeout(function () {
      var focusTarget = modalBody.querySelector("input:not([type=hidden]), select, textarea");
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }, 80);
  }

  function closeModal() {
    if (!overlay) return;
    overlay.hidden = true;
    document.body.classList.remove("no-scroll");
    modalBody.innerHTML = "";
    modalFoot.innerHTML = "";
    currentOnSubmit = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function isModalOpen() { return overlay && !overlay.hidden; }

  /* ---------------- Confirm ---------------- */
  var confirmOverlay, confirmTitle, confirmText, confirmOk, confirmCancelBtn;
  var confirmCallback = null;

  function initConfirm() {
    confirmOverlay = document.getElementById("confirmOverlay");
    confirmTitle = document.getElementById("confirmTitle");
    confirmText = document.getElementById("confirmText");
    confirmOk = document.getElementById("confirmOk");
    confirmOverlay.addEventListener("mousedown", function (e) {
      if (e.target === confirmOverlay) closeConfirm();
    });
    confirmOverlay.querySelector('[data-action="confirm-cancel"]').addEventListener("click", closeConfirm);
    confirmOk.addEventListener("click", function () {
      var cb = confirmCallback;
      closeConfirm();
      if (cb) cb();
    });
  }

  function confirm(opts) {
    if (!confirmOverlay) initConfirm();
    confirmTitle.textContent = opts.title || "آیا مطمئن هستید؟";
    confirmText.textContent = opts.text || "این عملیات قابل بازگشت نیست.";
    confirmOk.textContent = opts.okText || "تأیید و حذف";
    confirmOk.className = "btn " + (opts.danger === false ? "btn-primary" : "btn-danger");
    confirmCallback = opts.onConfirm || null;
    confirmOverlay.hidden = false;
    document.body.classList.add("no-scroll");
    setTimeout(function () { confirmOk.focus({ preventScroll: true }); }, 60);
  }

  function closeConfirm() {
    if (!confirmOverlay) return;
    confirmOverlay.hidden = true;
    if (!isModalOpen()) document.body.classList.remove("no-scroll");
    confirmCallback = null;
  }

  /* ---------------- Drawer ---------------- */
  var drawerOverlay, drawer, drawerContent;

  function initDrawer() {
    drawerOverlay = document.getElementById("drawerOverlay");
    drawer = document.getElementById("drawer");
    drawerContent = document.getElementById("drawerContent");
    drawerOverlay.addEventListener("mousedown", function (e) {
      if (e.target === drawerOverlay) closeDrawer();
    });
  }

  function openDrawer(html) {
    if (!drawerOverlay) initDrawer();
    drawerContent.innerHTML = html;
    drawerOverlay.hidden = false;
    document.body.classList.add("no-scroll");
  }

  function closeDrawer() {
    if (!drawerOverlay) return;
    drawerOverlay.hidden = true;
    if (!isModalOpen()) document.body.classList.remove("no-scroll");
  }

  function isDrawerOpen() { return drawerOverlay && !drawerOverlay.hidden; }

  /* ---------------- Popup menu ---------------- */
  var openMenuEl = null;

  function closeMenu() {
    if (openMenuEl) { openMenuEl.remove(); openMenuEl = null; }
  }

  /**
   * items: [{label, icon, danger, onClick}]
   */
  function showMenu(anchor, items) {
    closeMenu();
    var menu = document.createElement("div");
    menu.className = "menu";
    items.forEach(function (item, i) {
      if (item.divider) { menu.appendChild(document.createElement("hr")); return; }
      var b = document.createElement("button");
      if (item.danger) b.className = "danger";
      b.type = "button";
      b.innerHTML = (item.icon || "") + "<span></span>";
      b.querySelector("span").textContent = item.label;
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        closeMenu();
        if (item.onClick) item.onClick();
      });
      menu.appendChild(b);
    });
    document.body.appendChild(menu);
    openMenuEl = menu;

    var rect = anchor.getBoundingClientRect();
    var mw = menu.offsetWidth, mh = menu.offsetHeight;
    var top = rect.bottom + 6;
    var left = rect.left;
    if (top + mh > window.innerHeight - 8) top = Math.max(8, rect.top - mh - 6);
    if (left + mw > window.innerWidth - 8) left = window.innerWidth - mw - 8;
    if (left < 8) left = 8;
    menu.style.top = top + "px";
    menu.style.left = left + "px";

    setTimeout(function () {
      document.addEventListener("mousedown", onDocClick, true);
    }, 0);
    function onDocClick(ev) {
      if (!menu.contains(ev.target)) {
        closeMenu();
        document.removeEventListener("mousedown", onDocClick, true);
      }
    }
  }

  /* =========================================================
     CHARTS
     ========================================================= */
  var registry = [];
  var themeColors = {};

  function readTheme() {
    var cs;
    try { cs = getComputedStyle(document.documentElement); } catch (e) { cs = null; }
    if (!cs || typeof cs.getPropertyValue !== "function") cs = { getPropertyValue: function () { return ""; } };
    themeColors = {
      text: cs.getPropertyValue("--text").trim() || "#16203a",
      text3: cs.getPropertyValue("--text-3").trim() || "#8590a8",
      border: cs.getPropertyValue("--border").trim() || "#e6eaf3",
      surface: cs.getPropertyValue("--surface").trim() || "#fff",
      indigo: "#6366f1",
      violet: "#8b5cf6",
      emerald: "#10b981",
      amber: "#f59e0b",
      rose: "#f43f5e",
      sky: "#0ea5e9",
      teal: "#14b8a6"
    };
  }

  function setupCanvas(canvas) {
    if (!canvas || typeof canvas.getContext !== "function") return null;
    var ctxTest = null;
    try { ctxTest = canvas.getContext("2d"); } catch (e) { ctxTest = null; }
    if (!ctxTest) return null;
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(rect.width, 10);
    var h = Math.max(rect.height, 10);
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  }

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function font(size, weight) {
    return (weight || 500) + " " + size + "px Vazirmatn, Tahoma, sans-serif";
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function niceMax(v) {
    if (v <= 0) return 10;
    var exp = Math.floor(Math.log10(v));
    var base = Math.pow(10, exp);
    var n = v / base;
    var mult = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return mult * base;
  }

  function shortNum(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return fa(trimNum(n / 1e9)) + " میلیارد";
    if (n >= 1e6) return fa(trimNum(n / 1e6)) + " میلیون";
    if (n >= 1e3) return fa(trimNum(n / 1e3)) + " هزار";
    return fa(Math.round(n));
  }

  function trimNum(v) {
    var r = Math.round(v * 10) / 10;
    return String(r).replace(".", "٫").replace("٫0", "");
  }

  function fitLabel(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    var t = String(text);
    while (t.length > 2 && ctx.measureText(t + "…").width > maxWidth) t = t.slice(0, -1);
    return t + "…";
  }

  var tooltipEl = null;

  function ensureTooltip() {
    if (!tooltipEl) {
      tooltipEl = document.createElement("div");
      tooltipEl.className = "chart-tip";
      tooltipEl.style.cssText = "position:fixed;pointer-events:none;z-index:150;background:var(--text);color:var(--surface);font:600 11.5px Vazirmatn,sans-serif;padding:6px 10px;border-radius:8px;opacity:0;transition:opacity .12s;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.25)";
      document.body.appendChild(tooltipEl);
    }
    return tooltipEl;
  }

  function moveTip(x, y, html) {
    var tip = ensureTooltip();
    tip.innerHTML = html;
    tip.style.opacity = "1";
    var r = tip.getBoundingClientRect();
    var left = A.clamp(x - r.width / 2, 8, window.innerWidth - r.width - 8);
    var top = y - r.height - 12;
    if (top < 8) top = y + 16;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }

  function hideTip() { if (tooltipEl) tooltipEl.style.opacity = "0"; }

  /* ---- area + bars combo ---- */
  function comboChart(canvas, cfg) {
    var c = setupCanvas(canvas);
    if (!c) return;
    var ctx = c.ctx, W = c.w, H = c.h;
    var n = cfg.labels.length;
    var maxBar = niceMax(Math.max.apply(null, cfg.bars.concat([1])));
    var maxLine = niceMax(Math.max.apply(null, cfg.line.concat([1])));

    ctx.font = font(10, 500);
    var tickW = 0;
    for (var t = 0; t <= 4; t++) tickW = Math.max(tickW, ctx.measureText(shortNum(maxBar * (t / 4))).width);
    var padL = Math.min(Math.round(tickW) + 16, Math.max(46, W * 0.3));
    var padR = 10, padT = 14, padB = 30;
    var plotW = W - padR - padL, plotH = H - padT - padB;
    canvas._padL = padL;

    ctx.font = font(10.5, 500);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // grid
    for (var g = 0; g <= 4; g++) {
      var gy = padT + (plotH / 4) * g;
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(W - padR, gy);
      ctx.strokeStyle = themeColors.border;
      ctx.lineWidth = 1;
      ctx.setLineDash(g === 4 ? [] : [4, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = themeColors.text3;
      ctx.textAlign = "right";
      ctx.fillText(shortNum(maxBar * (1 - g / 4)), padL - 7, gy);
    }

    var step = plotW / n;
    var barW = Math.min(30, step * 0.42);

    // bars
    cfg.bars.forEach(function (v, i) {
      var bh = (v / maxBar) * plotH;
      var x = padL + step * i + (step - barW) / 2;
      var y = padT + plotH - bh;
      var grad = ctx.createLinearGradient(0, y, 0, padT + plotH);
      grad.addColorStop(0, cfg.barColor || themeColors.indigo);
      grad.addColorStop(1, (cfg.barColor || themeColors.indigo) + "55");
      ctx.fillStyle = grad;
      roundRect(ctx, x, Math.max(y, padT), barW, Math.max(bh, 2), 6);
      ctx.fill();
    });

    // line
    if (cfg.line && cfg.line.length) {
      var pts = cfg.line.map(function (v, i) {
        var cx = padL + step * i + step / 2;
        var cy = padT + plotH - (v / maxLine) * plotH;
        return [cx, cy];
      });
      // area fill
      var gradL = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      gradL.addColorStop(0, (cfg.lineColor || themeColors.emerald) + "40");
      gradL.addColorStop(1, (cfg.lineColor || themeColors.emerald) + "00");
      ctx.beginPath();
      ctx.moveTo(pts[0][0], padT + plotH);
      pts.forEach(function (p, i) {
        if (i === 0) ctx.lineTo(p[0], p[1]);
        else {
          var prev = pts[i - 1];
          var mx = (prev[0] + p[0]) / 2;
          ctx.bezierCurveTo(mx, prev[1], mx, p[1], p[0], p[1]);
        }
      });
      ctx.lineTo(pts[pts.length - 1][0], padT + plotH);
      ctx.closePath();
      ctx.fillStyle = gradL;
      ctx.fill();

      ctx.beginPath();
      pts.forEach(function (p, i) {
        if (i === 0) ctx.moveTo(p[0], p[1]);
        else {
          var prev = pts[i - 1];
          var mx = (prev[0] + p[0]) / 2;
          ctx.bezierCurveTo(mx, prev[1], mx, p[1], p[0], p[1]);
        }
      });
      ctx.strokeStyle = cfg.lineColor || themeColors.emerald;
      ctx.lineWidth = 2.4;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();

      pts.forEach(function (p) {
        ctx.beginPath();
        ctx.arc(p[0], p[1], 3.4, 0, Math.PI * 2);
        ctx.fillStyle = themeColors.surface;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = cfg.lineColor || themeColors.emerald;
        ctx.stroke();
      });
    }

    // x labels
    ctx.fillStyle = themeColors.text3;
    ctx.font = font(10, 500);
    ctx.textAlign = "center";
    cfg.labels.forEach(function (lab, i) {
      var fitted = fitLabel(ctx, lab, step - 4);
      ctx.fillText(fitted, padL + step * i + step / 2, H - padB / 2 + 2);
    });

    attachHover(canvas, n, function (i, ev) {
      var cust = ev.clientX - canvas.getBoundingClientRect().left;
      moveTip(ev.clientX, ev.clientY - 6,
        "<b>" + cfg.labels[i] + "</b><br>درآمد: " + A.compact(cfg.bars[i], "تومان") + "<br>معامله: " + fa(cfg.line[i]) + " مورد");
    });
  }

  /* ---- vertical bars ---- */
  function barChart(canvas, cfg) {
    var c = setupCanvas(canvas);
    if (!c) return;
    var ctx = c.ctx, W = c.w, H = c.h;
    var n = cfg.values.length;
    var max = niceMax(Math.max.apply(null, cfg.values.concat([1])));

    ctx.font = font(10, 500);
    var tickW = 0;
    for (var t = 0; t <= 4; t++) tickW = Math.max(tickW, ctx.measureText(shortNum(max * (t / 4))).width);
    var padL = Math.min(Math.round(tickW) + 16, Math.max(44, W * 0.3));
    var padR = 10, padT = 12, padB = 28;
    var plotW = W - padR - padL, plotH = H - padT - padB;
    canvas._padL = padL;

    for (var g = 0; g <= 4; g++) {
      var gy = padT + (plotH / 4) * g;
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(W - padR, gy);
      ctx.strokeStyle = themeColors.border;
      ctx.setLineDash(g === 4 ? [] : [4, 5]);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = themeColors.text3;
      ctx.font = font(10, 500);
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(shortNum(max * (1 - g / 4)), padL - 7, gy);
    }

    var step = plotW / n;
    var bw = Math.min(42, step * 0.55);

    var grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, cfg.color || themeColors.indigo);
    grad.addColorStop(1, (cfg.color || themeColors.indigo) + "55");

    cfg.values.forEach(function (v, i) {
      var bh = (v / max) * plotH;
      var x = padL + step * i + (step - bw) / 2;
      var y = padT + plotH - bh;
      ctx.fillStyle = grad;
      roundRect(ctx, x, Math.max(y, padT), bw, Math.max(bh, 2), 6);
      ctx.fill();

      ctx.fillStyle = themeColors.text3;
      ctx.font = font(9.5, 500);
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(fitLabel(ctx, cfg.labels[i], step - 3), x + bw / 2, padT + plotH + 8);
    });

    attachHover(canvas, n, function (i, ev) {
      moveTip(ev.clientX, ev.clientY - 6, "<b>" + cfg.labels[i] + "</b><br>" + (cfg.tipLabel || "مقدار") + ": " + A.compact(cfg.values[i]) + (cfg.suffix ? " " + cfg.suffix : ""));
    });
  }

  /* ---- doughnut ---- */
  function doughnutChart(canvas, cfg) {
    var c = setupCanvas(canvas);
    if (!c) return;
    var ctx = c.ctx, W = c.w, H = c.h;
    var cx = W / 2, cy = H / 2;
    var R = Math.min(W, H) / 2 - 10;
    var r = R * 0.62;
    var total = cfg.data.reduce(function (s, d) { return s + d.value; }, 0) || 1;
    var start = -Math.PI / 2;

    cfg.data.forEach(function (d) {
      var angle = (d.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, start + 0.012, start + angle - 0.012);
      ctx.arc(cx, cy, r, start + angle - 0.012, start + 0.012, true);
      ctx.closePath();
      ctx.fillStyle = d.color;
      ctx.fill();
      start += angle;
    });

    if (cfg.centerLabel) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = themeColors.text;
      ctx.font = font(Math.min(22, R * 0.42), 800);
      ctx.fillText(cfg.centerLabel, cx, cy - 4);
      ctx.fillStyle = themeColors.text3;
      ctx.font = font(10.5, 500);
      ctx.fillText(cfg.centerSub || "", cx, cy + 16);
    }

    // hover by angle
    if (canvas._hoverHandler) canvas.removeEventListener("mousemove", canvas._hoverHandler);
    canvas._hoverHandler = function (ev) {
      var rect = canvas.getBoundingClientRect();
      var x = ev.clientX - rect.left - cx;
      var y = ev.clientY - rect.top - cy;
      var dist = Math.sqrt(x * x + y * y);
      if (dist < r - 2 || dist > R + 4) { hideTip(); return; }
      var ang = Math.atan2(y, x);
      ang = (ang + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2);
      var acc = 0;
      for (var i = 0; i < cfg.data.length; i++) {
        var seg = (cfg.data[i].value / total) * Math.PI * 2;
        if (ang >= acc && ang < acc + seg) {
          var pct = Math.round((cfg.data[i].value / total) * 100);
          moveTip(ev.clientX, ev.clientY, "<b>" + cfg.data[i].label + "</b><br>" + fa(cfg.data[i].value) + " مورد · " + fa(pct) + "٪");
          return;
        }
        acc += seg;
      }
      hideTip();
    };
    canvas.addEventListener("mousemove", canvas._hoverHandler);
    canvas.addEventListener("mouseleave", hideTip);
  }

  /* ---- sparkline ---- */
  function sparkline(canvas, values, color) {
    if (!values || values.length < 2) return;
    var c = setupCanvas(canvas);
    if (!c) return;
    var ctx = c.ctx, W = c.w, H = c.h;
    var max = Math.max.apply(null, values);
    var min = Math.min.apply(null, values);
    var range = max - min || 1;
    var pad = 4;
    var pts = values.map(function (v, i) {
      return [pad + (i / (values.length - 1)) * (W - pad * 2), H - pad - ((v - min) / range) * (H - pad * 2)];
    });

    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, color + "45");
    grad.addColorStop(1, color + "00");

    ctx.beginPath();
    ctx.moveTo(pts[0][0], H);
    pts.forEach(function (p, i) {
      if (i === 0) ctx.lineTo(p[0], p[1]);
      else {
        var prev = pts[i - 1], mx = (prev[0] + p[0]) / 2;
        ctx.bezierCurveTo(mx, prev[1], mx, p[1], p[0], p[1]);
      }
    });
    ctx.lineTo(pts[pts.length - 1][0], H);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    pts.forEach(function (p, i) {
      if (i === 0) ctx.moveTo(p[0], p[1]);
      else {
        var prev = pts[i - 1], mx = (prev[0] + p[0]) / 2;
        ctx.bezierCurveTo(mx, prev[1], mx, p[1], p[0], p[1]);
      }
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }

  function attachHover(canvas, n, cb) {
    if (canvas._hoverHandler) canvas.removeEventListener("mousemove", canvas._hoverHandler);
    canvas._hoverHandler = function (ev) {
      var rect = canvas.getBoundingClientRect();
      var padL = canvas._padL || 50, padR = 10;
      var plotW = rect.width - padR - padL;
      var x = ev.clientX - rect.left - padL;
      var i = Math.floor(x / (plotW / n));
      if (i < 0 || i >= n) { hideTip(); return; }
      cb(i, ev);
    };
    canvas.addEventListener("mousemove", canvas._hoverHandler);
    canvas.addEventListener("mouseleave", hideTip);
  }

  function renderAllCharts() {
    readTheme();
    registry.slice().forEach(function (entry) {
      try { entry.fn(entry.canvas, entry.cfg); } catch (e) { console.warn("chart error", e); }
    });
  }

  function register(canvas, cfg, fn) {
    if (!canvas) return;
    registry = registry.filter(function (r) { return r.canvas !== canvas; });
    registry.push({ canvas: canvas, cfg: cfg, fn: fn });
    try { fn(canvas, cfg); } catch (e) { console.warn("chart draw error", e); }
  }

  function clearRegistry() { registry = []; }

  window.addEventListener("resize", A.debounce(function () {
    renderAllCharts();
  }, 180));

  /* ---------------- Form helpers ---------------- */
  function fieldError(input, message) {
    var field = input && input.closest ? input.closest(".field") : null;
    if (!field) return;
    field.classList.add("has-error");
    var err = field.querySelector(".field-error");
    if (!err) {
      err = document.createElement("span");
      err.className = "field-error";
      field.appendChild(err);
    }
    err.textContent = message;
  }

  function clearFieldError(input) {
    var field = input.closest ? input.closest(".field") : null;
    if (field) field.classList.remove("has-error");
  }

  function validate(form, rules) {
    var ok = true;
    Object.keys(rules).forEach(function (name) {
      var input = form.elements[name];
      if (!input) return;
      if (Array.isArray(input)) input = input[0];
      clearFieldError(input);
      var value = String(input.value || "").trim();
      var rule = rules[name];
      if (rule.required && !value) { fieldError(input, rule.required === true ? "این فیلد الزامی است." : rule.required); ok = false; return; }
      if (value && rule.pattern && !rule.pattern.test(value)) { fieldError(input, rule.message || "مقدار وارد شده معتبر نیست."); ok = false; return; }
      if (value && rule.min && Number(A.toEn(value)) < rule.min) { fieldError(input, rule.message || "مقدار وارد شده معتبر نیست."); ok = false; }
    });
    if (!ok) {
      var firstErr = form.querySelector(".has-error input, .has-error select, .has-error textarea");
      if (firstErr) firstErr.focus({ preventScroll: false });
    }
    return ok;
  }

  function formValues(form) {
    var out = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.type === "submit") return;
      out[el.name] = typeof el.value === "string" ? el.value.trim() : el.value;
    });
    return out;
  }

  global.UI = {
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    isModalOpen: isModalOpen,
    confirm: confirm,
    closeConfirm: closeConfirm,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    isDrawerOpen: isDrawerOpen,
    showMenu: showMenu,
    closeMenu: closeMenu,
    charts: {
      combo: comboChart,
      bar: barChart,
      doughnut: doughnutChart,
      sparkline: sparkline,
      register: register,
      clear: clearRegistry,
      renderAll: renderAllCharts,
      theme: function () { return themeColors; }
    },
    form: {
      validate: validate,
      values: formValues,
      clearError: clearFieldError
    },
    init: function () {
      initModal();
      initConfirm();
      initDrawer();
      readTheme();
    }
  };
})(window);
