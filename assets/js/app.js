/* =========================================================
   مِهرسی‌اِم — Application layer
   ========================================================= */
(function () {
  "use strict";

  var A = window.App;
  var S = A.Store;
  var UI = window.UI;
  var fa = A.toFa;
  var esc = A.escapeHtml;

  var state = {
    view: "dashboard",
    search: "",
    customerStatus: "all",
    customerSort: "newest",
    taskPriority: "all",
    taskSort: "due",
    dashboardRange: 90,
    cal: null,
    selectedDate: A.todayIso(),
    drawerCustomer: null
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ================= ICONS ================= */
  var I = {
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 7l10 6 10-6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M9 6h.01M15 6h.01M9 10h.01M15 10h.01M9 14h.01M15 14h.01"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    task: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    deal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4L13.4 20.6a2 2 0 0 1-2.8 0l-7.2-7.2A2 2 0 0 1 3 12V4a1 1 0 0 1 1-1h8a2 2 0 0 1 1.4.6l7.2 7.2a2 2 0 0 1 0 2.6z"/><circle cx="7.5" cy="7.5" r="1.2"/></svg>'
  };

  /* ================= HELPERS ================= */
  function money(n) { return A.num(n) + " " + (S.data.settings.currency || "تومان"); }
  function moneyShort(n) { return A.compact(n, S.data.settings.currency || "تومان"); }
  function customerName(id) {
    var c = S.customer(id);
    return c ? c.name : "مشتری حذف‌شده";
  }
  function avatarHtml(name, cls, size) {
    return '<div class="avatar ' + (cls || "") + '" style="' + A.avatarStyle(name) + '">' + esc(A.initials(name)) + "</div>";
  }
  function statusBadge(status) {
    var st = A.customerStatusOf(status);
    return '<span class="badge ' + st.cls + '">' + st.label + "</span>";
  }
  function todayIso() { return A.todayIso(); }

  function setDir() {}

  /* ================= CHROME ================= */
  function updateChrome() {
    var d = S.data;
    var pend = d.tasks.filter(function (t) { return t.status !== "done"; }).length;
    var today = todayIso();
    var upcomingMeetings = d.meetings.filter(function (m) { return !m.done && m.date >= today; }).length;
    var overdue = d.tasks.filter(function (t) { return t.status !== "done" && t.dueDate && t.dueDate < today; }).length;
    var dueToday = d.meetings.filter(function (m) { return !m.done && m.date === today; }).length;

    $("#navCustomersCount").textContent = fa(d.customers.length);
    $("#navTasksCount").textContent = fa(pend);
    $("#navMeetingsCount").textContent = fa(upcomingMeetings);

    var alerts = overdue + dueToday;
    var badge = $("#alertsBadge");
    badge.textContent = fa(alerts);
    badge.style.display = alerts ? "grid" : "none";

    var s = d.settings;
    $("#sidebarUserName").textContent = s.name || "مدیر سیستم";
    $("#sidebarAvatar").textContent = A.initials(s.name || "مدیر سیستم");
    $("#sidebarAvatar").style.cssText = A.avatarStyle(s.name || "مدیر");

    var j = A.isoToJalali(today);
    $("#topbarDate").textContent = A.WEEKDAYS[A.isoWeekday(today)] + "، " + fa(j.jd) + " " + A.JALALI_MONTHS[j.jm - 1] + " " + fa(j.jy);
  }

  /* ================= ROUTER ================= */
  function navigate(view) {
    if (!$('.view[data-view="' + view + '"]')) return;
    state.view = view;
    $$(".nav-item").forEach(function (b) { b.classList.toggle("is-active", b.dataset.view === view); });
    $$(".view").forEach(function (v) { v.classList.toggle("is-active", v.dataset.view === view); });
    document.body.classList.remove("sidebar-open");
    renderCurrent();
    var main = $("#content");
    if (main) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* A single failing section must never freeze the whole interface:
     each step is isolated, and errors are reported once per message. */
  var lastErrorShown = "";
  function guard(label, fn) {
    try {
      fn();
      return true;
    } catch (err) {
      var msg = label + ": " + (err && err.message ? err.message : err);
      if (msg !== lastErrorShown) {
        lastErrorShown = msg;
        console.error("[MehrCRM]", msg, err);
        try {
          UI.toast("خطایی در بخش " + label + " رخ داد؛ سایر بخش‌ها فعال هستند.", "error");
        } catch (e) { /* UI may not be ready */ }
      }
      return false;
    }
  }

  function renderCurrent() {
    try { UI.charts.clear(); } catch (e) { /* ignore */ }
    var renderers = {
      dashboard: renderDashboard,
      customers: renderCustomers,
      sales: renderSales,
      tasks: renderTasks,
      meetings: renderMeetings,
      reports: renderReports,
      settings: renderSettings
    };
    guard(state.view, renderers[state.view] || function () {});
    guard("نوار وضعیت", updateChrome);
  }

  function renderAll() {
    renderCurrent();
    if (state.drawerCustomer) guard("کشوی مشتری", refreshDrawer);
  }

  /* Last-resort recovery: wipe storage and reload the app with seed data. */
  function hardReset() {
    try { localStorage.removeItem("mehrcrm.v2"); } catch (e) { /* ignore */ }
    S.data = A.buildSeed();
    try { S.save(); } catch (e) { /* ignore: storage blocked */ }
    state.drawerCustomer = null;
    try { UI.closeDrawer(); UI.closeModal(); } catch (e) { /* ignore */ }
    document.documentElement.dataset.theme = "light";
    document.body.classList.remove("sidebar-collapsed", "sidebar-open", "no-scroll");
    renderAll();
    UI.toast("داده‌ها بازنشانی شد؛ همه بخش‌ها دوباره فعال شدند.", "success");
  }


  /* ================= MONEY / SERIES HELPERS ================= */
  function lastJalaliMonths(count) {
    var now = A.isoToJalali(todayIso());
    var out = [];
    var y = now.jy, m = now.jm;
    for (var i = 0; i < count; i++) {
      out.unshift({ jy: y, jm: m, key: y + "-" + (m < 10 ? "0" : "") + m, label: A.JALALI_MONTHS[m - 1].slice(0, 4) });
      m--;
      if (m < 1) { m = 12; y--; }
    }
    return out;
  }

  // returns drawn (RTL) order: newest first
  function rtl(arr) { return arr.slice().reverse(); }

  /* ================= DASHBOARD ================= */
  function greeting() {
    var h = new Date().getHours();
    if (h < 12) return "صبح بخیر";
    if (h < 17) return "بعدازظهر بخیر";
    return "شب بخیر";
  }

  function renderDashboard() {
    var d = S.data;
    var today = todayIso();
    var range = state.dashboardRange;
    var from = A.addDays(today, -range);
    var prevFrom = A.addDays(today, -range * 2);

    $("#dashboardGreeting").textContent = greeting() + "، " + (d.settings.name || "کاربر عزیز") + " 👋 — نگاهی سریع به وضعیت کسب‌وکار شما";

    var customers = d.customers;
    var newInRange = customers.filter(function (c) { return c.createdAt >= from; }).length;
    var newPrev = customers.filter(function (c) { return c.createdAt >= prevFrom && c.createdAt < from; }).length;

    var wonDeals = d.deals.filter(function (x) { return x.stage === "won"; });
    var revenue = wonDeals.reduce(function (s, x) { return s + x.amount; }, 0);
    var revenuePrev = wonDeals.filter(function (x) { return (x.closedAt || x.createdAt) < from && (x.closedAt || x.createdAt) >= prevFrom; })
      .reduce(function (s, x) { return s + x.amount; }, 0);
    var revenueNow = wonDeals.filter(function (x) { return (x.closedAt || x.createdAt) >= from; })
      .reduce(function (s, x) { return s + x.amount; }, 0);

    var openDeals = d.deals.filter(function (x) { return ["new", "contacted", "proposal", "negotiation"].indexOf(x.stage) !== -1; });
    var pendingTasks = d.tasks.filter(function (t) { return t.status !== "done"; });

    $("#statCustomers").textContent = fa(customers.length);
    $("#statRevenue").textContent = moneyShort(revenue);
    $("#statOpenDeals").textContent = fa(openDeals.length);
    $("#statPendingTasks").textContent = fa(pendingTasks.length);

    setTrendText($("#statCustomersTrend"),
      newInRange ? fa(newInRange) + " مشتری جدید در " + fa(range) + " روز گذشته" : "مشتری جدیدی در بازه نیست",
      newInRange ? "up" : "flat");
    var revDelta = revenuePrev ? Math.round(((revenueNow - revenuePrev) / revenuePrev) * 100) : (revenueNow ? 100 : 0);
    setTrendPct($("#statRevenueTrend"), revDelta, "درآمد بازه انتخابی");
    var newDeals = openDeals.filter(function (x) { return x.createdAt >= from; }).length;
    var openValue = openDeals.reduce(function (s2, x) { return s2 + x.amount; }, 0);
    setTrendText($("#statOpenDealsTrend"),
      newDeals ? "+" + fa(newDeals) + " فرصت جدید · " + moneyShort(openValue) : moneyShort(openValue) + " ارزش قیف",
      newDeals ? "up" : "flat");
    var lateTasks = pendingTasks.filter(function (t) { return t.dueDate && t.dueDate < today; }).length;
    setTrendText($("#statPendingTasksTrend"), lateTasks ? fa(lateTasks) + " مورد دارای تأخیر" : "همه در زمان‌بندی", lateTasks ? "down" : "flat");

    // sparklines
    var months = lastJalaliMonths(6);
    var sparkCustomers = months.map(function (m) { return d.customers.filter(function (c) { return A.jalaliMonthKey(c.createdAt) === m.key; }).length; });
    var sparkRevenue = months.map(function (m) {
      return wonDeals.filter(function (x) { return x.closedAt && A.jalaliMonthKey(x.closedAt) === m.key; }).reduce(function (s, x) { return s + x.amount; }, 0);
    });
    var sparkDeals = months.map(function (m) { return d.deals.filter(function (x) { return A.jalaliMonthKey(x.createdAt) === m.key; }).length; });
    var sparkTasks = months.map(function (m) { return d.tasks.filter(function (x) { return A.jalaliMonthKey(x.createdAt) === m.key; }).length; });

    drawSpark("customers", sparkCustomers, "#6366f1");
    drawSpark("revenue", sparkRevenue, "#10b981");
    drawSpark("deals", sparkDeals, "#f59e0b");
    drawSpark("tasks", sparkTasks, "#f43f5e");

    // combo chart
    var labels = rtl(months.map(function (m) { return m.label; }));
    var revSeries = rtl(months.map(function (m) {
      return wonDeals.filter(function (x) { return x.closedAt && A.jalaliMonthKey(x.closedAt) === m.key; }).reduce(function (s, x) { return s + x.amount; }, 0);
    }));
    var cntSeries = rtl(months.map(function (m) {
      return wonDeals.filter(function (x) { return x.closedAt && A.jalaliMonthKey(x.closedAt) === m.key; }).length;
    }));

    UI.charts.register($("#revenueChart"), {
      labels: labels, bars: revSeries, line: cntSeries,
      barColor: "#6366f1", lineColor: "#10b981"
    }, UI.charts.combo);

    // pipeline doughnut
    var stageColors = { new: "#818cf8", contacted: "#38bdf8", proposal: "#a78bfa", negotiation: "#fbbf24", won: "#34d399", lost: "#fb7185" };
    var pipelineData = A.STAGES.map(function (st) {
      return { label: st.label, value: d.deals.filter(function (x) { return x.stage === st.id; }).length, color: stageColors[st.id] };
    }).filter(function (x) { return x.value > 0; });

    UI.charts.register($("#pipelineChart"), {
      data: pipelineData.length ? pipelineData : [{ label: "بدون معامله", value: 1, color: "#e5e7eb" }],
      centerLabel: fa(d.deals.length), centerSub: "معامله"
    }, UI.charts.doughnut);

    var total = d.deals.length || 1;
    $("#pipelineSummary").innerHTML = A.STAGES.map(function (st) {
      var n = d.deals.filter(function (x) { return x.stage === st.id; }).length;
      var pct = Math.round((n / total) * 100);
      return '<li><span class="mini-dot" style="background:' + st.dot + '"></span>' +
        '<span class="mini-label">' + st.label + '</span>' +
        '<span class="mini-bar"><span style="width:' + pct + '%;background:' + st.dot + '"></span></span>' +
        '<span class="mini-value">' + fa(n) + "</span></li>";
    }).join("");

    // recent customers
    var recent = customers.slice().sort(function (a, b) { return b.createdAt.localeCompare(a.createdAt); }).slice(0, 5);
    var rc = $("#recentCustomers");
    var recentHtml = recent.length ? recent.map(function (c) {
      return '<button class="recent-item" data-action="open-customer" data-id="' + c.id + '">' +
        avatarHtml(c.name) +
        '<span class="recent-item-main"><strong>' + esc(c.name) + '</strong><span>' + esc(c.company || "—") + '</span></span>' +
        statusBadge(c.status) + "</button>";
    }).join("") : '<div class="empty-inline">هنوز مشتری‌ای ثبت نشده است.</div>';

    var thisMonthKey = A.jalaliMonthKey(today);
    var monthNew = customers.filter(function (c) { return A.jalaliMonthKey(c.createdAt) === thisMonthKey; }).length;
    var wonC = d.deals.filter(function (x) { return x.stage === "won"; }).length;
    var lostC = d.deals.filter(function (x) { return x.stage === "lost"; }).length;
    var conv = wonC + lostC ? Math.round((wonC / (wonC + lostC)) * 100) : 0;
    var leads = customers.filter(function (c) { return c.status === "lead"; }).length;

    rc.innerHTML = recentHtml +
      '<div class="card-foot-stats">' +
        '<div><span>مشتری جدید این ماه</span><strong>' + fa(monthNew) + "</strong></div>" +
        '<div><span>نرخ تبدیل</span><strong>' + fa(conv) + "٪</strong></div>" +
        '<div><span>سرنخ‌های فعال</span><strong>' + fa(leads) + "</strong></div>" +
      "</div>";

    // upcoming tasks
    var tlist = d.tasks.filter(function (t) { return t.status !== "done"; })
      .sort(function (a, b) { return (a.dueDate || "9999").localeCompare(b.dueDate || "9999"); }).slice(0, 5);
    $("#upcomingTasks").innerHTML = tlist.length ? tlist.map(function (t) {
      var late = t.dueDate && t.dueDate < today;
      return '<li class="task-mini"><span class="priority-dot ' + (A.priorityOf(t.priority) && t.priority) + '"></span>' +
        '<span class="task-mini-main"><strong>' + esc(t.title) + '</strong><span>' + esc(customerName(t.customerId)) + "</span></span>" +
        '<span class="badge badge-no-dot ' + (late ? "badge-rose" : "badge-indigo") + '">' + A.relativeDay(t.dueDate) + "</span></li>";
    }).join("") : '<li class="empty-inline">وظیفه‌ای در انتظار نیست. آفرین!</li>';

    // upcoming meetings
    var mlist = d.meetings.filter(function (m) { return !m.done; })
      .sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); })
      .filter(function (m) { return m.date >= today; }).slice(0, 4);
    $("#upcomingMeetings").innerHTML = mlist.length ? mlist.map(function (m) {
      var t = A.meetingTypeOf(m.type);
      return '<li class="meeting-mini ' + (m.date === today ? "warn" : "") + '">' +
        '<span class="badge badge-no-dot badge-' + t.cls + '">' + t.label + "</span>" +
        '<span class="meeting-mini-main"><strong>' + esc(m.title) + '</strong><span>' + esc(customerName(m.customerId)) + "</span></span>" +
        '<time>' + A.relativeDay(m.date) + " · " + A.formatTime(m.time) + "</time></li>";
    }).join("") : '<li class="empty-inline">جلسه‌ای در پیش نیست.</li>';
  }

  function drawSpark(name, values, color) {
    var canvas = $('.sparkline[data-spark="' + name + '"]');
    if (canvas) UI.charts.register(canvas, values, function (c, v) { UI.charts.sparkline(c, v, color); });
  }

  function setTrendPct(el, pct, label) {
    var arrow = pct > 0 ? "▲" : pct < 0 ? "▼" : "•";
    setTrendText(el, arrow + " " + fa(Math.abs(pct)) + "٪ " + label, pct > 0 ? "up" : pct < 0 ? "down" : "flat");
  }

  function setTrendText(el, text, cls) {
    if (!el) return;
    el.textContent = text;
    el.className = "stat-trend " + cls;
  }

  /* ================= CUSTOMERS ================= */
  function filteredCustomers() {
    var list = S.data.customers.slice();
    if (state.customerStatus !== "all") {
      list = list.filter(function (c) { return c.status === state.customerStatus; });
    }
    var q = state.search.trim().toLowerCase();
    if (q) {
      list = list.filter(function (c) {
        return [c.name, c.company, c.phone, c.email, c.city, c.role, (c.tags || []).join(" ")]
          .join(" ").toLowerCase().indexOf(q) !== -1;
      });
    }
    var sort = state.customerSort;
    list.sort(function (a, b) {
      if (sort === "newest") return b.createdAt.localeCompare(a.createdAt);
      if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
      if (sort === "name") return a.name.localeCompare(b.name, "fa");
      if (sort === "value") return customerTotal(b.id) - customerTotal(a.id);
      return 0;
    });
    return list;
  }

  function refreshDrawer() {
    if (state.drawerCustomer && S.customer(state.drawerCustomer)) {
      openCustomerDrawer(state.drawerCustomer);
    }
  }

  function customerTotal(id) {
    var won = S.data.deals.filter(function (d) { return d.customerId === id && d.stage === "won"; })
      .reduce(function (s, d) { return s + d.amount; }, 0);
    if (won) return won;
    var c = S.customer(id);
    return c ? c.value || 0 : 0;
  }

  function customerDealStats(id) {
    var deals = S.data.deals.filter(function (d) { return d.customerId === id; });
    return {
      total: deals.length,
      open: deals.filter(function (d) { return ["new", "contacted", "proposal", "negotiation"].indexOf(d.stage) !== -1; }).length,
      won: deals.filter(function (d) { return d.stage === "won"; }).length
    };
  }

  function renderCustomers() {
    var list = filteredCustomers();
    var grid = $("#customersGrid");
    var empty = $("#customersEmpty");
    $("#customersSubtitle").textContent = "مدیریت کامل اطلاعات مشتریان و راه‌های ارتباطی";
    $("#customersCountLabel").textContent = "نمایش " + fa(list.length) + " از " + fa(S.data.customers.length) + " مشتری";

    grid.innerHTML = list.map(function (c, i) {
      var st = A.customerStatusOf(c.status);
      var stats = customerDealStats(c.id);
      return '<article class="customer-card" data-action="open-customer" data-id="' + c.id + '" style="animation-delay:' + Math.min(i * 22, 320) + 'ms">' +
        '<div class="customer-top">' +
          avatarHtml(c.name) +
          '<div class="customer-id"><strong>' + esc(c.name) + "</strong><span>" + esc(c.company || "—") + (c.role ? " · " + esc(c.role) : "") + "</span></div>" +
          '<span class="badge ' + st.cls + '">' + st.label + "</span>" +
        "</div>" +
        '<div class="customer-meta">' +
          (c.phone ? '<div class="meta-row">' + I.phone + "<span>" + fa(c.phone) + "</span></div>" : "") +
          (c.email ? '<div class="meta-row">' + I.mail + "<span style=\"direction:ltr;text-align:right\">" + esc(c.email) + "</span></div>" : "") +
          (c.city ? '<div class="meta-row">' + I.pin + "<span>" + esc(c.city) + "</span></div>" : "") +
        "</div>" +
        '<div class="customer-foot">' +
          '<div class="customer-value"><span>ارزش کل معاملات</span><strong>' + money(customerTotal(c.id)) + "</strong></div>" +
          '<div class="card-actions">' +
            '<button class="mini-btn" data-action="edit-customer" data-id="' + c.id + '" title="ویرایش">' + I.edit + "</button>" +
            '<button class="mini-btn" data-action="new-task-for" data-id="' + c.id + '" title="وظیفه جدید">' + I.task + "</button>" +
            '<button class="mini-btn danger" data-action="delete-customer" data-id="' + c.id + '" title="حذف">' + I.trash + "</button>" +
          "</div>" +
        "</div>" +
      "</article>";
    }).join("");

    empty.hidden = list.length > 0;
    grid.style.display = list.length ? "" : "none";
  }

  /* ---- customer detail drawer ---- */
  function openCustomerDrawer(id) {
    var c = S.customer(id);
    if (!c) return;
    state.drawerCustomer = id;
    var stats = customerDealStats(id);
    var deals = S.data.deals.filter(function (d) { return d.customerId === id; })
      .sort(function (a, b) { return b.createdAt.localeCompare(a.createdAt); });
    var tasks = S.data.tasks.filter(function (t) { return t.customerId === id && t.status !== "done"; });
    var meetings = S.data.meetings.filter(function (m) { return m.customerId === id && !m.done; })
      .sort(function (a, b) { return a.date.localeCompare(b.date); });
    var st = A.customerStatusOf(c.status);

    var html =
      '<div class="drawer-head">' +
        '<button class="icon-btn close-drawer" data-action="close-drawer">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
        "</button>" +
        avatarHtml(c.name, "avatar-lg") +
        '<div class="drawer-head-info"><h2>' + esc(c.name) + "</h2><span>" + esc(c.company || "—") + (c.role ? " · " + esc(c.role) : "") + "</span></div>" +
      "</div>" +
      '<div class="drawer-body">' +
        '<div class="detail-grid">' +
          '<div class="detail-item"><span>' + I.phone + "تلفن</span><strong>" + fa(c.phone || "—") + "</strong></div>" +
          '<div class="detail-item ltr"><span>' + I.mail + "ایمیل</span><strong>" + esc(c.email || "—") + "</strong></div>" +
          '<div class="detail-item"><span>' + I.pin + "شهر</span><strong>" + esc(c.city || "—") + "</strong></div>" +
          '<div class="detail-item"><span>' + I.tag + "منبع آشنایی</span><strong>" + esc(c.source || "—") + "</strong></div>" +
          '<div class="detail-item full"><span>' + I.building + "آدرس</span><strong>" + esc(c.address || "—") + "</strong></div>" +
          '<div class="detail-item"><span>وضعیت</span><strong><span class="badge ' + st.cls + '">' + st.label + "</span></strong></div>" +
          '<div class="detail-item"><span>تاریخ ثبت</span><strong>' + A.formatJalali(c.createdAt) + "</strong></div>" +
        "</div>" +

        '<div class="detail-section">' +
          '<div class="detail-section-title">خلاصه معاملات</div>' +
          '<div class="detail-grid">' +
            '<div class="detail-item"><span>ارزش کل (موفق)</span><strong>' + money(customerTotal(id)) + "</strong></div>" +
            '<div class="detail-item"><span>تعداد معاملات</span><strong>' + fa(stats.total) + " · " + fa(stats.open) + " باز</strong></div>" +
          "</div>" +
        "</div>" +

        (c.tags && c.tags.length ? '<div class="detail-section"><div class="detail-section-title">برچسب‌ها</div><div class="tags">' +
          c.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div></div>" : "") +

        (c.notes ? '<div class="detail-section"><div class="detail-section-title">یادداشت</div><div class="note-box">' + esc(c.notes) + "</div></div>" : "") +

        '<div class="detail-section">' +
          '<div class="detail-section-title">معاملات (' + fa(deals.length) + ")</div>" +
          (deals.length ? deals.map(function (d) {
            var s2 = A.stageById(d.stage);
            return '<div class="related-item">' +
              '<span class="mini-dot" style="width:8px;height:8px;border-radius:50%;background:' + s2.dot + '"></span>' +
              '<span class="related-main"><strong>' + esc(d.title) + "</strong><span>" + money(d.amount) + " · " + s2.label + "</span></span>" +
              '<span class="badge badge-no-dot badge-sky">' + A.relativeDay(d.dueDate) + "</span></div>";
          }).join("") : '<div class="empty-inline">معامله‌ای ثبت نشده است.</div>') +
        "</div>" +

        '<div class="detail-section">' +
          '<div class="detail-section-title">وظایف باز (' + fa(tasks.length) + ")</div>" +
          (tasks.length ? tasks.map(function (t) {
            return '<div class="related-item"><span class="priority-dot ' + (A.priorityOf(t.priority) && t.priority) + '"></span>' +
              '<span class="related-main"><strong>' + esc(t.title) + "</strong><span>" + A.relativeDay(t.dueDate) + "</span></span>" +
              '<button class="mini-btn" data-action="complete-task" data-id="' + t.id + '" title="انجام شد">' + I.check + "</button></div>";
          }).join("") : '<div class="empty-inline">وظیفه بازی وجود ندارد.</div>') +
        "</div>" +

        '<div class="detail-section">' +
          '<div class="detail-section-title">جلسات پیش‌رو (' + fa(meetings.length) + ")</div>" +
          (meetings.length ? meetings.map(function (m) {
            return '<div class="related-item"><span class="tm-dot" style="width:8px;height:8px;border-radius:50%;background:' + A.meetingTypeOf(m.type).color + '"></span>' +
              '<span class="related-main"><strong>' + esc(m.title) + "</strong><span>" + A.formatJalali(m.date) + " · " + A.formatTime(m.time) + "</span></span></div>";
          }).join("") : '<div class="empty-inline">جلسه‌ای برنامه‌ریزی نشده است.</div>') +
        "</div>" +

        '<div class="drawer-actions">' +
          '<button class="btn btn-ghost" data-action="edit-customer" data-id="' + c.id + '">' + I.edit + "ویرایش</button>" +
          '<button class="btn btn-soft" data-action="new-task-for" data-id="' + c.id + '">' + I.task + "وظیفه</button>" +
          '<button class="btn btn-primary" data-action="new-deal-for" data-id="' + c.id + '">' + I.deal + "فرصت فروش</button>" +
        "</div>" +
        '<div class="drawer-actions">' +
          '<a class="btn btn-ghost" href="tel:' + esc(c.phone || "") + '"' + (c.phone ? "" : ' aria-disabled="true"') + ">" + I.phone + "تماس</a>" +
          '<a class="btn btn-ghost" href="mailto:' + esc(c.email || "") + '">' + I.mail + "ایمیل</a>" +
          '<button class="btn btn-danger" data-action="delete-customer" data-id="' + c.id + '">' + I.trash + "حذف</button>" +
        "</div>" +
      "</div>";

    UI.openDrawer(html);
  }

  /* ---- customer form ---- */
  function customerFormHtml(c) {
    c = c || {};
    var statusOpts = Object.keys(A.CUSTOMER_STATUS).map(function (k) {
      return '<option value="' + k + '"' + (c.status === k ? " selected" : "") + ">" + A.customerStatusOf(k).label + "</option>";
    }).join("");
    var sourceOpts = A.SOURCES.map(function (s) {
      return '<option value="' + esc(s) + '"' + (c.source === s ? " selected" : "") + ">" + esc(s) + "</option>";
    }).join("");
    return '<form id="customerForm" novalidate>' +
      '<div class="form-grid">' +
        field("name", "نام و نام خانوادگی", '<input type="text" id="f-name" name="name" maxlength="60" placeholder="مثال: سارا احمدی" value="' + esc(c.name || "") + '" />', true) +
        field("company", "نام شرکت / کسب‌وکار", '<input type="text" id="f-company" name="company" maxlength="80" placeholder="مثال: نوآوران داده پارس" value="' + esc(c.company || "") + '" />') +
        field("role", "سمت", '<input type="text" id="f-role" name="role" maxlength="60" placeholder="مثال: مدیر بازاریابی" value="' + esc(c.role || "") + '" />') +
        field("phone", "شماره تماس", '<input type="tel" id="f-phone" name="phone" inputmode="tel" maxlength="20" placeholder="09121234567" value="' + esc(c.phone || "") + '" />', true) +
        field("email", "ایمیل", '<input type="email" id="f-email" name="email" maxlength="90" dir="ltr" placeholder="name@company.ir" value="' + esc(c.email || "") + '" />') +
        field("city", "شهر", '<input type="text" id="f-city" name="city" maxlength="40" placeholder="مثال: تهران" value="' + esc(c.city || "") + '" />') +
        field("status", "وضعیت", '<select id="f-status" name="status">' + statusOpts + "</select>") +
        field("source", "منبع آشنایی", '<select id="f-source" name="source">' + sourceOpts + "</select>") +
        field("value", "ارزش تخمینی (تومان)", '<input type="number" id="f-value" name="value" min="0" step="100000" placeholder="0" value="' + (c.value || "") + '" />') +
        field("tags", "برچسب‌ها", '<input type="text" id="f-tags" name="tags" maxlength="120" placeholder="با ویرگول جدا کنید: VIP، شرکتی" value="' + esc((c.tags || []).join("، ")) + '" />') +
        field("address", "آدرس", '<textarea id="f-address" name="address" maxlength="220" placeholder="آدرس کامل...">' + esc(c.address || "") + "</textarea>", false, true) +
        field("notes", "یادداشت", '<textarea id="f-notes" name="notes" maxlength="400" placeholder="نکات مهم درباره این مشتری...">' + esc(c.notes || "") + "</textarea>", false, true) +
      "</div>" +
    "</form>";
  }

  function field(name, label, control, required, full) {
    return '<div class="field' + (full ? " field-full" : "") + '">' +
      '<label for="f-' + name + '">' + label + (required ? ' <span class="req">*</span>' : "") + "</label>" +
      control +
      "</div>";
  }

  function openCustomerForm(id) {
    var existing = id ? S.customer(id) : null;
    UI.openModal({
      title: existing ? "ویرایش مشتری" : "افزودن مشتری جدید",
      subtitle: existing ? "اطلاعات " + existing.name + " را به‌روز کنید" : "اطلاعات تماس و مشخصات مشتری را وارد کنید",
      size: "lg",
      body: customerFormHtml(existing || {}),
      footer: '<button class="btn btn-ghost" data-cancel>انصراف</button><div class="spacer"></div><button class="btn btn-primary" data-submit>' + (existing ? "ذخیره تغییرات" : "افزودن مشتری") + "</button>",
      onSubmit: function (form) {
        var ok = UI.form.validate(form, {
          name: { required: "نام مشتری الزامی است." },
          phone: { required: "شماره تماس الزامی است.", pattern: /^[0-9+\-()\s۰-۹]{7,20}$/, message: "شماره تماس معتبر نیست." },
          email: { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: "ایمیل معتبر نیست." }
        });
        if (!ok) return;
        var v = UI.form.values(form);
        var tags = v.tags ? v.tags.split(/[،,]/).map(function (t) { return t.trim(); }).filter(Boolean) : [];
        var payload = {
          name: v.name,
          company: v.company,
          role: v.role,
          phone: A.toEn(v.phone),
          email: v.email,
          city: v.city,
          address: v.address,
          status: v.status,
          source: v.source,
          value: Number(A.toEn(v.value)) || 0,
          tags: tags,
          notes: v.notes
        };
        if (existing) {
          Object.assign(existing, payload);
          UI.toast("اطلاعات مشتری به‌روزرسانی شد.", "success");
        } else {
          payload.id = A.uid("cus");
          payload.createdAt = todayIso();
          S.data.customers.push(payload);
          UI.toast("مشتری جدید با موفقیت افزوده شد.", "success");
        }
        S.save();
        UI.closeModal();
        renderAll();
        if (existing && state.drawerCustomer === existing.id) refreshDrawer();
        else UI.closeDrawer();
      }
    });
  }

  function deleteCustomer(id) {
    var c = S.customer(id);
    if (!c) return;
    var relatedDeals = S.data.deals.filter(function (d) { return d.customerId === id; }).length;
    UI.confirm({
      title: "حذف مشتری",
      text: "«" + c.name + "» و " + fa(relatedDeals) + " معامله مرتبط حذف خواهد شد. این عملیات قابل بازگشت نیست.",
      okText: "حذف مشتری",
      onConfirm: function () {
        S.data.customers = S.data.customers.filter(function (x) { return x.id !== id; });
        S.data.deals = S.data.deals.filter(function (d) { return d.customerId !== id; });
        S.data.tasks.forEach(function (t) { if (t.customerId === id) t.customerId = null; });
        S.data.meetings.forEach(function (m) { if (m.customerId === id) m.customerId = null; });
        S.save();
        state.drawerCustomer = null;
        UI.closeDrawer();
        renderAll();
        UI.toast("مشتری حذف شد.", "info");
      }
    });
  }

  /* ================= SALES / PIPELINE ================= */
  function renderSales() {
    var board = $("#pipelineBoard");
    var d = S.data;
    var openValue = d.deals.filter(function (x) { return ["new", "contacted", "proposal", "negotiation"].indexOf(x.stage) !== -1; })
      .reduce(function (s, x) { return s + x.amount; }, 0);
    $("#pipelineValue").textContent = money(openValue);

    board.innerHTML = A.STAGES.map(function (st) {
      var deals = d.deals.filter(function (x) { return x.stage === st.id; })
        .sort(function (a, b) { return b.amount - a.amount; });
      var sum = deals.reduce(function (s, x) { return s + x.amount; }, 0);
      var cards = deals.map(function (x) {
        return '<div class="deal-card" draggable="true" data-deal="' + x.id + '" data-action="edit-deal" data-id="' + x.id + '">' +
          '<div class="deal-card-top"><strong>' + esc(x.title) + "</strong>" +
            '<button class="mini-btn" data-action="deal-menu" data-id="' + x.id + '" title="گزینه‌ها">' + I.more + "</button></div>" +
          '<div class="deal-card-customer">' + I.building + "<span>" + esc(customerName(x.customerId)) + "</span></div>" +
          '<div class="deal-card-foot"><span class="deal-amount">' + moneyShort(x.amount) + "</span>" +
            '<span class="deal-prob">' + fa(x.probability) + "٪</span></div>" +
          '<div class="deal-card-customer">' + I.clock + "<span>" + A.relativeDay(x.dueDate) + "</span></div>" +
        "</div>";
      }).join("");

      return '<section class="pipeline-col" data-stage="' + st.id + '">' +
        '<div class="pipeline-col-head"><span class="col-dot" style="background:' + st.dot + '"></span>' +
          "<strong>" + st.label + '</strong><span class="col-count">' + fa(deals.length) + "</span></div>" +
        '<div class="pipeline-col-sum">' + (sum ? moneyShort(sum) : "—") + "</div>" +
        cards +
        '<button class="deal-add-btn" data-action="new-deal" data-stage="' + st.id + '">' + I.plus + "افزودن فرصت</button>" +
      "</section>";
    }).join("");

    bindDragDrop();
  }

  function bindDragDrop() {
    $$(".deal-card").forEach(function (card) {
      card.addEventListener("dragstart", function (e) {
        e.dataTransfer.setData("text/plain", card.dataset.deal);
        e.dataTransfer.effectAllowed = "move";
        card.classList.add("dragging");
      });
      card.addEventListener("dragend", function () {
        card.classList.remove("dragging");
        $$(".pipeline-col").forEach(function (c) { c.classList.remove("drag-over"); });
      });
    });
    $$(".pipeline-col").forEach(function (col) {
      col.addEventListener("dragover", function (e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        col.classList.add("drag-over");
      });
      col.addEventListener("dragleave", function (e) {
        if (!col.contains(e.relatedTarget)) col.classList.remove("drag-over");
      });
      col.addEventListener("drop", function (e) {
        e.preventDefault();
        col.classList.remove("drag-over");
        var id = e.dataTransfer.getData("text/plain");
        var deal = S.data.deals.filter(function (x) { return x.id === id; })[0];
        if (!deal) return;
        var stage = col.dataset.stage;
        if (deal.stage === stage) return;
        deal.stage = stage;
        deal.probability = A.stageById(stage).probability;
        deal.closedAt = (stage === "won" || stage === "lost") ? todayIso() : null;
        S.save();
        renderSales();
        updateChrome();
        UI.toast("معامله به «" + A.stageById(stage).label + "» منتقل شد.", "success");
      });
    });
  }

  function dealFormHtml(dl) {
    dl = dl || {};
    var custOptions = S.data.customers.map(function (c) {
      return '<option value="' + c.id + '"' + (dl.customerId === c.id ? " selected" : "") + ">" + esc(c.name) + (c.company ? " — " + esc(c.company) : "") + "</option>";
    }).join("");
    var stageOptions = A.STAGES.map(function (st) {
      return '<option value="' + st.id + '"' + (dl.stage === st.id ? " selected" : "") + ">" + st.label + " · " + fa(st.probability) + "٪</option>";
    }).join("");
    return '<form id="dealForm" novalidate><div class="form-grid">' +
      field("title", "عنوان فرصت فروش", '<input type="text" id="f-title" name="title" maxlength="80" placeholder="مثال: تمدید قرارداد سالانه" value="' + esc(dl.title || "") + '" />', true) +
      field("customerId", "مشتری", '<select id="f-customerId" name="customerId">' + custOptions + "</select>", true) +
      field("amount", "مبلغ (تومان)", '<input type="number" id="f-amount" name="amount" min="0" step="100000" placeholder="0" value="' + (dl.amount || "") + '" />', true) +
      field("stage", "مرحله", '<select id="f-stage" name="stage">' + stageOptions + "</select>") +
      field("dueDate", "تاریخ بستن", '<input type="date" id="f-dueDate" name="dueDate" value="' + (dl.dueDate || A.addDays(todayIso(), 14)) + '" dir="ltr" /><span class="field-hint" data-jalali-for="dueDate"></span>') +
      field("notes", "یادداشت", '<textarea id="f-notes" name="notes" maxlength="400" placeholder="جزئیات مذاکره...">' + esc(dl.notes || "") + "</textarea>", false, true) +
      "</div></form>";
  }

  function openDealForm(id, presetStage, presetCustomer) {
    if (!S.data.customers.length) {
      UI.toast("برای ثبت فرصت فروش ابتدا یک مشتری اضافه کنید.", "error");
      return;
    }
    var existing = id ? S.data.deals.filter(function (x) { return x.id === id; })[0] : null;
    var draft = existing ? A.clone(existing) : { stage: presetStage || "new", customerId: presetCustomer || S.data.customers[0].id };
    UI.openModal({
      title: existing ? "ویرایش فرصت فروش" : "فرصت فروش جدید",
      subtitle: "معاملات را در قیف فروش پیگیری کنید",
      body: dealFormHtml(draft),
      footer: '<button class="btn btn-ghost" data-cancel>انصراف</button><div class="spacer"></div><button class="btn btn-primary" data-submit>' + (existing ? "ذخیره" : "افزودن") + "</button>",
      onSubmit: function (form) {
        var ok = UI.form.validate(form, {
          title: { required: "عنوان الزامی است." },
          amount: { required: "مبلغ را وارد کنید." }
        });
        if (!ok) return;
        var v = UI.form.values(form);
        var payload = {
          title: v.title,
          customerId: v.customerId,
          amount: Number(A.toEn(v.amount)) || 0,
          stage: v.stage,
          probability: A.stageById(v.stage).probability,
          dueDate: v.dueDate,
          notes: v.notes
        };
        if (existing) {
          Object.assign(existing, payload);
          if (existing.stage === "won" || existing.stage === "lost") {
            existing.closedAt = existing.closedAt || todayIso();
          } else {
            existing.closedAt = null;
          }
          UI.toast("فرصت فروش به‌روزرسانی شد.", "success");
        } else {
          payload.id = A.uid("deal");
          payload.createdAt = todayIso();
          payload.closedAt = (payload.stage === "won" || payload.stage === "lost") ? todayIso() : null;
          S.data.deals.push(payload);
          UI.toast("فرصت فروش جدید ثبت شد.", "success");
        }
        S.save();
        UI.closeModal();
        renderAll();
        refreshDrawer();
      }
    });
    wireJalaliHints();
  }

  function wireJalaliHints() {
    $$('[data-jalali-for]').forEach(function (hint) {
      var input = $("#f-" + hint.dataset.jalaliFor);
      if (!input) return;
      var update = function () {
        var iso = input.value;
        if (!iso) { hint.textContent = ""; return; }
        hint.textContent = "معادل شمسی: " + A.formatJalali(iso) + " (" + A.WEEKDAYS[A.isoWeekday(iso)] + ")";
      };
      input.addEventListener("change", update);
      update();
    });
  }

  /* ================= TASKS ================= */
  function renderTasks() {
    var d = S.data;
    var today = todayIso();
    var pend = d.tasks.filter(function (t) { return t.status === "pending"; }).length;
    var prog = d.tasks.filter(function (t) { return t.status === "progress"; }).length;
    var done = d.tasks.filter(function (t) { return t.status === "done"; }).length;
    var late = d.tasks.filter(function (t) { return t.status !== "done" && t.dueDate && t.dueDate < today; }).length;

    $("#taskStatPending").textContent = fa(pend);
    $("#taskStatProgress").textContent = fa(prog);
    $("#taskStatDone").textContent = fa(done);
    $("#taskStatLate").textContent = fa(late);

    var list = d.tasks.slice();
    if (state.taskPriority !== "all") list = list.filter(function (t) { return t.priority === state.taskPriority; });
    var q = state.search.trim().toLowerCase();
    if (q) {
      list = list.filter(function (t) {
        return (t.title + " " + customerName(t.customerId) + " " + (t.notes || "")).toLowerCase().indexOf(q) !== -1;
      });
    }
    var pOrder = { high: 0, medium: 1, low: 2 };
    list.sort(function (a, b) {
      if (state.taskSort === "priority") return pOrder[a.priority] - pOrder[b.priority];
      if (state.taskSort === "newest") return b.createdAt.localeCompare(a.createdAt);
      return (a.dueDate || "9999").localeCompare(b.dueDate || "9999");
    });
    // done last
    list.sort(function (a, b) { return (a.status === "done" ? 1 : 0) - (b.status === "done" ? 1 : 0); });

    var wrap = $("#taskList");
    wrap.innerHTML = list.map(function (t, i) {
      var due = t.dueDate;
      var cls = "", note = "";
      if (t.status !== "done" && due) {
        var diff = A.diffDays(today, due);
        if (diff < 0) { cls = "due-late"; note = " · " + fa(Math.abs(diff)) + " روز تأخیر"; }
        else if (diff === 0) { cls = "due-soon"; note = " · امروز"; }
        else if (diff <= 2) { cls = "due-soon"; note = " · " + A.relativeDay(due); }
      }
      return '<li class="task-item' + (t.status === "done" ? " is-done" : "") + '" style="animation-delay:' + Math.min(i * 18, 260) + 'ms">' +
        '<button class="check" data-action="toggle-task" data-id="' + t.id + '" title="تغییر وضعیت">' + I.check + "</button>" +
        '<div class="task-main">' +
          '<span class="task-title">' + esc(t.title) + "</span>" +
          '<span class="task-sub">' +
            '<span class="priority-dot ' + (A.priorityOf(t.priority) && t.priority) + '" style="display:inline-block;vertical-align:middle"></span>' +
            A.priorityOf(t.priority).label +
            '<span class="sep"></span>' + esc(customerName(t.customerId)) +
            '<span class="sep"></span><span class="' + cls + '">' + (due ? A.formatJalali(due) + note : "بدون موعد") + "</span>" +
          "</span>" +
        "</div>" +
        '<select class="select status-select" data-action="task-status" data-id="' + t.id + '" title="وضعیت">' +
          Object.keys(A.TASK_STATUS).map(function (k) {
            return '<option value="' + k + '"' + (t.status === k ? " selected" : "") + ">" + A.taskStatusOf(k).label + "</option>";
          }).join("") +
        "</select>" +
        '<div class="task-actions">' +
          '<button class="mini-btn" data-action="edit-task" data-id="' + t.id + '" title="ویرایش">' + I.edit + "</button>" +
          '<button class="mini-btn danger" data-action="delete-task" data-id="' + t.id + '" title="حذف">' + I.trash + "</button>" +
        "</div>" +
      "</li>";
    }).join("");

    $("#tasksEmpty").hidden = list.length > 0;
  }

  function taskFormHtml(tk) {
    tk = tk || {};
    var custOptions = '<option value="">— بدون مشتری —</option>' + S.data.customers.map(function (c) {
      return '<option value="' + c.id + '"' + (tk.customerId === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
    }).join("");
    var prioOptions = Object.keys(A.PRIORITY).map(function (k) {
      return '<option value="' + k + '"' + (tk.priority === k ? " selected" : "") + ">" + A.priorityOf(k).label + "</option>";
    }).join("");
    var statusOptions = Object.keys(A.TASK_STATUS).map(function (k) {
      return '<option value="' + k + '"' + (tk.status === k ? " selected" : "") + ">" + A.taskStatusOf(k).label + "</option>";
    }).join("");
    return '<form id="taskForm" novalidate><div class="form-grid">' +
      field("title", "عنوان وظیفه", '<input type="text" id="f-title" name="title" maxlength="90" placeholder="مثال: ارسال پیش‌فاکتور نهایی" value="' + esc(tk.title || "") + '" />', true, true) +
      field("customerId", "مشتری مرتبط", '<select id="f-customerId" name="customerId">' + custOptions + "</select>") +
      field("dueDate", "موعد انجام", '<input type="date" id="f-dueDate" name="dueDate" value="' + (tk.dueDate || A.addDays(todayIso(), 3)) + '" dir="ltr" /><span class="field-hint" data-jalali-for="dueDate"></span>') +
      field("priority", "اولویت", '<select id="f-priority" name="priority">' + prioOptions + "</select>") +
      field("status", "وضعیت", '<select id="f-status" name="status">' + statusOptions + "</select>") +
      field("notes", "توضیحات", '<textarea id="f-notes" name="notes" maxlength="400" placeholder="جزئیات وظیفه...">' + esc(tk.notes || "") + "</textarea>", false, true) +
      "</div></form>";
  }

  function openTaskForm(id, presetCustomer) {
    var existing = id ? S.data.tasks.filter(function (t) { return t.id === id; })[0] : null;
    var draft = existing || { priority: "medium", status: "pending", customerId: presetCustomer || "" };
    UI.openModal({
      title: existing ? "ویرایش وظیفه" : "وظیفه جدید",
      subtitle: "کارها را اولویت‌بندی و پیگیری کنید",
      body: taskFormHtml(draft),
      footer: '<button class="btn btn-ghost" data-cancel>انصراف</button><div class="spacer"></div><button class="btn btn-primary" data-submit>' + (existing ? "ذخیره" : "افزودن وظیفه") + "</button>",
      onSubmit: function (form) {
        if (!UI.form.validate(form, { title: { required: "عنوان وظیفه الزامی است." } })) return;
        var v = UI.form.values(form);
        var payload = {
          title: v.title,
          customerId: v.customerId || null,
          dueDate: v.dueDate,
          priority: v.priority,
          status: v.status,
          notes: v.notes
        };
        if (existing) {
          Object.assign(existing, payload);
          UI.toast("وظیفه به‌روزرسانی شد.", "success");
        } else {
          payload.id = A.uid("task");
          payload.createdAt = todayIso();
          S.data.tasks.push(payload);
          UI.toast("وظیفه جدید افزوده شد.", "success");
        }
        S.save();
        UI.closeModal();
        renderAll();
        refreshDrawer();
      }
    });
    wireJalaliHints();
  }

  function toggleTask(id) {
    var t = S.data.tasks.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    t.status = t.status === "done" ? "pending" : "done";
    S.save();
    renderAll();
    UI.toast(t.status === "done" ? "وظیفه انجام شد. ✅" : "وظیفه به حالت در انتظار بازگشت.", "success");
  }

  /* ================= MEETINGS ================= */
  function ensureCal() {
    if (!state.cal) {
      var j = A.isoToJalali(todayIso());
      state.cal = { jy: j.jy, jm: j.jm };
    }
  }

  function renderMeetings() {
    ensureCal();
    renderCalendar();
    renderMeetingsList();
  }

  function renderCalendar() {
    var cal = state.cal;
    var grid = $("#calendarGrid");
    $("#calendarTitle").textContent = A.JALALI_MONTHS[cal.jm - 1] + " " + fa(cal.jy);

    var firstIso = A.jalaliToIso(cal.jy, cal.jm, 1);
    var startWeekday = A.isoWeekday(firstIso);
    var len = A.jalaliMonthLength(cal.jy, cal.jm);
    var today = todayIso();

    var meetingsByDate = {};
    S.data.meetings.forEach(function (m) {
      (meetingsByDate[m.date] = meetingsByDate[m.date] || []).push(m);
    });

    var cells = [];
    // prev month tail
    var prevM = cal.jm === 1 ? 12 : cal.jm - 1;
    var prevY = cal.jm === 1 ? cal.jy - 1 : cal.jy;
    var prevLen = A.jalaliMonthLength(prevY, prevM);
    for (var i = startWeekday - 1; i >= 0; i--) {
      var dnum = prevLen - i;
      var iso = A.jalaliToIso(prevY, prevM, dnum);
      cells.push(cellHtml(dnum, iso, true, today, meetingsByDate));
    }
    for (var d = 1; d <= len; d++) {
      var iso2 = A.jalaliToIso(cal.jy, cal.jm, d);
      cells.push(cellHtml(d, iso2, false, today, meetingsByDate));
    }
    var remaining = (7 - (cells.length % 7)) % 7;
    var nextM = cal.jm === 12 ? 1 : cal.jm + 1;
    var nextY = cal.jm === 12 ? cal.jy + 1 : cal.jy;
    for (var n = 1; n <= remaining; n++) {
      var iso3 = A.jalaliToIso(nextY, nextM, n);
      cells.push(cellHtml(n, iso3, true, today, meetingsByDate));
    }

    grid.innerHTML = cells.join("");
  }

  function cellHtml(dayNum, iso, out, today, byDate) {
    var cls = ["cal-day"];
    if (out) cls.push("out");
    if (iso === today) cls.push("today");
    if (iso === state.selectedDate) cls.push("selected");
    if (A.isoWeekday(iso) === 6) cls.push("friday");
    var items = byDate[iso] || [];
    var dots = items.slice(0, 3).map(function (m) {
      return '<i style="background:' + A.meetingTypeOf(m.type).color + '"></i>';
    }).join("");
    return '<button class="' + cls.join(" ") + '" data-action="cal-select" data-date="' + iso + '">' +
      "<span>" + fa(dayNum) + "</span>" +
      '<span class="cal-dots">' + dots + "</span>" +
    "</button>";
  }

  function renderMeetingsList() {
    var date = state.selectedDate;
    var today = todayIso();
    var isSelToday = date === today;
    var list = S.data.meetings.slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });

    var filtered;
    var title, sub;
    if (isSelToday) {
      filtered = list.filter(function (m) { return m.date >= date && !m.done; }).slice(0, 12);
      title = "برنامه‌های پیش‌رو";
      sub = "از امروز تا آینده";
    } else {
      filtered = list.filter(function (m) { return m.date === date; });
      title = "برنامه " + A.formatJalali(date);
      sub = A.WEEKDAYS[A.isoWeekday(date)] + " · " + fa(filtered.length) + " مورد";
    }
    $("#meetingsListTitle").textContent = title;
    $("#meetingsListSubtitle").textContent = sub;

    var wrap = $("#meetingsTimeline");
    wrap.innerHTML = filtered.map(function (m, i) {
      var t = A.meetingTypeOf(m.type);
      var dotCls = m.done ? "done" : (m.date < today ? "over" : (m.date === today ? "warn" : ""));
      return '<li class="timeline-item" style="animation-delay:' + Math.min(i * 25, 300) + 'ms">' +
        '<span class="tl-dot ' + dotCls + '"></span>' +
        '<div class="tl-body">' +
          '<div class="tl-top"><strong>' + esc(m.title) + "</strong>" +
            '<span class="badge badge-no-dot badge-' + t.cls + '">' + t.label + "</span></div>" +
          "<span>" + esc(customerName(m.customerId)) + " · " + A.formatJalali(m.date) + " · ساعت " + A.formatTime(m.time) + (m.done ? " · انجام شد" : "") + "</span>" +
          (m.notes ? '<span style="color:var(--text-2)">' + esc(m.notes) + "</span>" : "") +
          '<div class="tl-actions">' +
            '<button class="link-btn" data-action="edit-meeting" data-id="' + m.id + '">ویرایش</button>' +
            '<button class="link-btn" data-action="toggle-meeting" data-id="' + m.id + '">' + (m.done ? "بازگردانی" : "انجام شد") + "</button>" +
            '<button class="link-btn" style="color:var(--rose-500)" data-action="delete-meeting" data-id="' + m.id + '">حذف</button>' +
          "</div>" +
        "</div>" +
      "</li>";
    }).join("");

    var empty = $("#meetingsEmpty");
    empty.hidden = filtered.length > 0;
    if (!filtered.length) {
      empty.querySelector("h3").textContent = isSelToday ? "برنامه‌ای در پیش نیست" : "در این روز برنامه‌ای نیست";
    }
  }

  function meetingFormHtml(mt) {
    mt = mt || {};
    var custOptions = '<option value="">— بدون مشتری —</option>' + S.data.customers.map(function (c) {
      return '<option value="' + c.id + '"' + (mt.customerId === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
    }).join("");
    var typeOptions = Object.keys(A.MEETING_TYPES).map(function (k) {
      return '<option value="' + k + '"' + (mt.type === k ? " selected" : "") + ">" + A.meetingTypeOf(k).label + "</option>";
    }).join("");
    return '<form id="meetingForm" novalidate><div class="form-grid">' +
      field("title", "عنوان جلسه / یادآوری", '<input type="text" id="f-title" name="title" maxlength="90" placeholder="مثال: جلسه ارائه پیشنهاد" value="' + esc(mt.title || "") + '" />', true, true) +
      field("customerId", "مشتری مرتبط", '<select id="f-customerId" name="customerId">' + custOptions + "</select>") +
      field("type", "نوع", '<select id="f-type" name="type">' + typeOptions + "</select>") +
      field("date", "تاریخ", '<input type="date" id="f-date" name="date" value="' + (mt.date || state.selectedDate) + '" dir="ltr" /><span class="field-hint" data-jalali-for="date"></span>', true) +
      field("time", "ساعت", '<input type="time" id="f-time" name="time" value="' + (mt.time || "10:00") + '" dir="ltr" />', true) +
      field("notes", "توضیحات", '<textarea id="f-notes" name="notes" maxlength="400" placeholder="دستور جلسه یا نکات مهم...">' + esc(mt.notes || "") + "</textarea>", false, true) +
      "</div></form>";
  }

  function openMeetingForm(id) {
    var existing = id ? S.data.meetings.filter(function (m) { return m.id === id; })[0] : null;
    var draft = existing || { type: "meeting", date: state.selectedDate };
    UI.openModal({
      title: existing ? "ویرایش جلسه" : "جلسه / یادآوری جدید",
      subtitle: "جلسات و تماس‌های خود را برنامه‌ریزی کنید",
      body: meetingFormHtml(draft),
      footer: '<button class="btn btn-ghost" data-cancel>انصراف</button><div class="spacer"></div><button class="btn btn-primary" data-submit>' + (existing ? "ذخیره" : "افزودن") + "</button>",
      onSubmit: function (form) {
        var ok = UI.form.validate(form, {
          title: { required: "عنوان جلسه الزامی است." },
          date: { required: "تاریخ را انتخاب کنید." },
          time: { required: "ساعت را انتخاب کنید." }
        });
        if (!ok) return;
        var v = UI.form.values(form);
        var payload = {
          title: v.title,
          customerId: v.customerId || null,
          type: v.type,
          date: v.date,
          time: v.time,
          notes: v.notes
        };
        if (existing) {
          Object.assign(existing, payload);
          UI.toast("جلسه به‌روزرسانی شد.", "success");
        } else {
          payload.id = A.uid("meet");
          payload.done = false;
          payload.createdAt = todayIso();
          S.data.meetings.push(payload);
          UI.toast("جلسه جدید ثبت شد.", "success");
        }
        state.selectedDate = payload.date;
        var j = A.isoToJalali(payload.date);
        state.cal = { jy: j.jy, jm: j.jm };
        S.save();
        UI.closeModal();
        renderAll();
      }
    });
    wireJalaliHints();
  }

  /* ================= REPORTS ================= */
  function renderReports() {
    var d = S.data;
    var won = d.deals.filter(function (x) { return x.stage === "won"; });
    var lost = d.deals.filter(function (x) { return x.stage === "lost"; });
    var closed = won.length + lost.length;
    var conversion = closed ? Math.round((won.length / closed) * 100) : 0;
    var lossRate = closed ? Math.round((lost.length / closed) * 100) : 0;
    var totalRev = won.reduce(function (s, x) { return s + x.amount; }, 0);
    var avg = won.length ? Math.round(totalRev / won.length) : 0;

    $("#reportConversion").textContent = fa(conversion) + "٪";
    $("#reportAvgValue").textContent = moneyShort(avg);
    $("#reportWon").textContent = fa(won.length);
    $("#reportLoss").textContent = fa(lossRate) + "٪";

    // status doughnut
    var statusColors = { active: "#10b981", lead: "#f59e0b", inactive: "#94a3b8" };
    var statusData = Object.keys(A.CUSTOMER_STATUS).map(function (k) {
      return {
        label: A.customerStatusOf(k).label,
        value: d.customers.filter(function (c) { return c.status === k; }).length,
        color: statusColors[k]
      };
    }).filter(function (x) { return x.value > 0; });

    UI.charts.register($("#statusChart"), {
      data: statusData.length ? statusData : [{ label: "بدون داده", value: 1, color: "#e5e7eb" }],
      centerLabel: fa(d.customers.length), centerSub: "مشتری"
    }, UI.charts.doughnut);

    // sources bar
    var sources = {};
    A.SOURCES.forEach(function (s) { sources[s] = 0; });
    d.customers.forEach(function (c) { if (c.source) sources[c.source] = (sources[c.source] || 0) + 1; });
    var srcLabels = Object.keys(sources).filter(function (k) { return sources[k] > 0; });
    if (!srcLabels.length) srcLabels = ["بدون داده"];

    UI.charts.register($("#sourceChart"), {
      labels: rtl(srcLabels),
      values: rtl(srcLabels.map(function (k) { return sources[k] || 0; })),
      color: "#8b5cf6",
      tipLabel: "مشتری",
      suffix: "نفر"
    }, UI.charts.bar);

    // monthly revenue
    var months = lastJalaliMonths(8);
    var rev = months.map(function (m) {
      return won.filter(function (x) { return x.closedAt && A.jalaliMonthKey(x.closedAt) === m.key; })
        .reduce(function (s, x) { return s + x.amount; }, 0);
    });
    UI.charts.register($("#monthlyRevenueChart"), {
      labels: rtl(months.map(function (m) { return m.label; })),
      values: rtl(rev),
      color: "#10b981",
      tipLabel: "درآمد",
      suffix: "تومان"
    }, UI.charts.bar);

    // top customers
    var tops = d.customers.map(function (c) {
      return { c: c, total: customerTotal(c.id) };
    }).sort(function (a, b) { return b.total - a.total; }).slice(0, 6);
    var max = tops.length ? tops[0].total || 1 : 1;

    $("#topCustomers").innerHTML = tops.map(function (t, i) {
      return '<div class="top-customer">' +
        '<span class="rank">' + fa(i + 1) + "</span>" +
        '<div class="top-customer-main">' +
          '<div class="top-customer-line"><strong>' + esc(t.c.name) + "</strong><span>" + moneyShort(t.total) + "</span></div>" +
          '<div class="top-bar-track"><span style="width:' + Math.round((t.total / max) * 100) + '%"></span></div>' +
        "</div>" +
      "</div>";
    }).join("") || '<div class="empty-inline">داده‌ای برای نمایش نیست.</div>';
  }

  /* ================= SETTINGS ================= */
  function renderSettings() {
    var s = S.data.settings;
    $("#profileName").value = s.name || "";
    $("#profileRole").value = s.role || "";
    $("#profileCompany").value = s.company || "";
    $("#profileCurrency").value = s.currency || "تومان";

    $("#themeSwitch").setAttribute("aria-checked", document.documentElement.dataset.theme === "dark" ? "true" : "false");
    $("#sidebarSwitch").setAttribute("aria-checked", document.body.classList.contains("sidebar-collapsed") ? "true" : "false");

    var usage = S.usage();
    var pct = Math.min(100, (usage.bytes / usage.limit) * 100);
    $("#storageUsage").textContent = (Math.round(usage.bytes / 1024 * 10) / 10).toString().replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }) + " کیلوبایت";
    $("#storageBar").style.width = Math.max(pct, 1.5) + "%";
  }

  /* ================= DATA ACTIONS ================= */
  function download(filename, content, type) {
    var blob = new Blob([content], { type: type || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function exportBackup() {
    download("mehrcrm-backup-" + todayIso() + ".json", JSON.stringify(S.data, null, 2), "application/json");
    UI.toast("نسخه پشتیبان دانلود شد.", "success");
  }

  function importBackup(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.customers)) throw new Error("bad");
        S.replace(parsed);
        S.data.settings = Object.assign({ name: "مدیر سیستم", role: "مدیر ارشد", company: "مِهرسی‌اِم", currency: "تومان", theme: "light", sidebarCollapsed: false }, S.data.settings || {});
        S.save();
        applyTheme(S.data.settings.theme);
        renderAll();
        UI.toast("داده‌ها با موفقیت بازیابی شد.", "success");
      } catch (e) {
        UI.toast("فایل پشتیبان معتبر نیست.", "error");
      }
    };
    reader.readAsText(file);
  }

  /* ================= THEME ================= */
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
    S.data.settings.theme = theme === "dark" ? "dark" : "light";
    try { S.save(); } catch (e) {}
    setTimeout(function () {
      UI.charts.renderAll();
      var sw = $("#themeSwitch");
      if (sw) sw.setAttribute("aria-checked", theme === "dark" ? "true" : "false");
    }, 30);
  }

  function toggleTheme() {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    UI.toast(next === "dark" ? "پوسته تاریک فعال شد." : "پوسته روشن فعال شد.", "info");
  }

  function toggleSidebarCollapse() {
    document.body.classList.toggle("sidebar-collapsed");
    S.data.settings.sidebarCollapsed = document.body.classList.contains("sidebar-collapsed");
    S.save();
    var sw = $("#sidebarSwitch");
    if (sw) sw.setAttribute("aria-checked", S.data.settings.sidebarCollapsed ? "true" : "false");
    setTimeout(function () { UI.charts.renderAll(); }, 340);
  }

  /* ================= EVENTS ================= */
  var ACTIONS = {
    navigate: function (el) { navigate(el.dataset.view); },
    "go-tasks": function () { navigate("tasks"); },
    "open-sidebar": function () { document.body.classList.add("sidebar-open"); },
    "close-sidebar": function () { document.body.classList.remove("sidebar-open"); },
    "toggle-theme": function () { toggleTheme(); },
    "toggle-sidebar-collapse": function () { toggleSidebarCollapse(); },
    "new-customer": function () { openCustomerForm(); },
    "edit-customer": function (el) { openCustomerForm(el.dataset.id); },
    "delete-customer": function (el) { deleteCustomer(el.dataset.id); },
    "open-customer": function (el) { openCustomerDrawer(el.dataset.id); },
    "close-drawer": function () { state.drawerCustomer = null; UI.closeDrawer(); },
    "close-modal": function () { UI.closeModal(); },
    "new-deal": function (el) { openDealForm(null, el.dataset.stage); },
    "new-deal-for": function (el) { openDealForm(null, "new", el.dataset.id); },
    "edit-deal": function (el) { openDealForm(el.dataset.id); },
    "new-task": function () { openTaskForm(); },
    "new-task-for": function (el) { openTaskForm(null, el.dataset.id); },
    "edit-task": function (el) { openTaskForm(el.dataset.id); },
    "toggle-task": function (el) { toggleTask(el.dataset.id); },
    "complete-task": function (el) {
      var t = S.data.tasks.filter(function (x) { return x.id === el.dataset.id; })[0];
      if (t) t.status = "done";
      S.save();
      renderAll();
      refreshDrawer();
      UI.toast("وظیفه انجام شد.", "success");
    },
    "delete-task": function (el) {
      var t = S.data.tasks.filter(function (x) { return x.id === el.dataset.id; })[0];
      UI.confirm({
        title: "حذف وظیفه",
        text: "آیا از حذف «" + (t ? t.title : "") + "» اطمینان دارید؟",
        okText: "حذف وظیفه",
        onConfirm: function () {
          S.data.tasks = S.data.tasks.filter(function (x) { return x.id !== el.dataset.id; });
          S.save();
          renderAll();
          UI.toast("وظیفه حذف شد.", "info");
        }
      });
    },
    "new-meeting": function () { openMeetingForm(); },
    "edit-meeting": function (el) { openMeetingForm(el.dataset.id); },
    "toggle-meeting": function (el) {
      var m = S.data.meetings.filter(function (x) { return x.id === el.dataset.id; })[0];
      if (!m) return;
      m.done = !m.done;
      S.save();
      renderAll();
      UI.toast(m.done ? "جلسه انجام‌شده علامت خورد." : "جلسه به حالت پیش‌رو بازگشت.", "success");
    },
    "delete-meeting": function (el) {
      var m = S.data.meetings.filter(function (x) { return x.id === el.dataset.id; })[0];
      UI.confirm({
        title: "حذف جلسه",
        text: "آیا از حذف «" + (m ? m.title : "") + "» اطمینان دارید؟",
        okText: "حذف جلسه",
        onConfirm: function () {
          S.data.meetings = S.data.meetings.filter(function (x) { return x.id !== el.dataset.id; });
          S.save();
          renderAll();
          UI.toast("جلسه حذف شد.", "info");
        }
      });
    },
    "cal-prev": function () {
      state.cal.jm--;
      if (state.cal.jm < 1) { state.cal.jm = 12; state.cal.jy--; }
      renderCalendar();
    },
    "cal-next": function () {
      state.cal.jm++;
      if (state.cal.jm > 12) { state.cal.jm = 1; state.cal.jy++; }
      renderCalendar();
    },
    "cal-today": function () {
      var j = A.isoToJalali(todayIso());
      state.cal = { jy: j.jy, jm: j.jm };
      state.selectedDate = todayIso();
      renderCalendar();
      renderMeetingsList();
    },
    "cal-select": function (el) {
      state.selectedDate = el.dataset.date;
      var j = A.isoToJalali(el.dataset.date);
      if (j.jy !== state.cal.jy || j.jm !== state.cal.jm) state.cal = { jy: j.jy, jm: j.jm };
      renderCalendar();
      renderMeetingsList();
    },
    "clear-search": function () { setSearch(""); },
    "export-customers": function () {
      download("customers-" + todayIso() + ".csv", S.exportCsv(), "text/csv;charset=utf-8");
      UI.toast("فایل CSV مشتریان دانلود شد.", "success");
    },
    "export-backup": function () { exportBackup(); },
    "load-sample": function () {
      UI.confirm({
        title: "بارگذاری داده نمونه",
        text: "داده‌های فعلی با مجموعه‌ای از داده‌های نمونه جایگزین می‌شوند. ادامه می‌دهید؟",
        okText: "جایگزینی داده‌ها",
        danger: false,
        onConfirm: function () {
          S.reset();
          applyTheme(S.data.settings.theme);
          renderAll();
          UI.toast("داده‌های نمونه بارگذاری شد.", "success");
        }
      });
    },
    "hard-reset": function () {
      UI.confirm({
        title: "بازنشانی کامل برنامه",
        text: "داده‌های ذخیره‌شده پاک و مجموعه داده نمونه بازگردانی می‌شود. اگر بخشی از برنامه درست کار نمی‌کند، این گزینه آن را برطرف می‌کند.",
        okText: "بازنشانی",
        danger: false,
        onConfirm: hardReset
      });
    },
    "reset-data": function () {
      UI.confirm({
        title: "پاک کردن همه داده‌ها",
        text: "تمام مشتریان، معاملات، وظایف و جلسات حذف می‌شوند. این عملیات قابل بازگشت نیست.",
        okText: "پاک کردن همه",
        onConfirm: function () {
          S.clearAll();
          renderAll();
          UI.toast("همه داده‌ها پاک شد.", "info");
        }
      });
    },
    "print-report": function () {
      if (state.view !== "reports") navigate("reports");
      setTimeout(function () { window.print(); }, 260);
    },
    "deal-menu": function (el) {
      var id = el.dataset.id;
      UI.showMenu(el, [
        { label: "ویرایش", icon: I.edit, onClick: function () { openDealForm(id); } },
        { label: "برنده شد", icon: I.check, onClick: function () { moveDeal(id, "won"); } },
        { label: "از دست رفت", icon: I.clock, onClick: function () { moveDeal(id, "lost"); } },
        { divider: true },
        { label: "حذف", icon: I.trash, danger: true, onClick: function () { deleteDeal(id); } }
      ]);
    }
  };

  function moveDeal(id, stage) {
    var deal = S.data.deals.filter(function (x) { return x.id === id; })[0];
    if (!deal) return;
    deal.stage = stage;
    deal.probability = A.stageById(stage).probability;
    deal.closedAt = (stage === "won" || stage === "lost") ? todayIso() : null;
    S.save();
    renderAll();
    UI.toast("معامله به «" + A.stageById(stage).label + "» منتقل شد.", "success");
  }

  function deleteDeal(id) {
    var deal = S.data.deals.filter(function (x) { return x.id === id; })[0];
    UI.confirm({
      title: "حذف فرصت فروش",
      text: "آیا از حذف «" + (deal ? deal.title : "") + "» اطمینان دارید؟",
      okText: "حذف",
      onConfirm: function () {
        S.data.deals = S.data.deals.filter(function (x) { return x.id !== id; });
        S.save();
        renderAll();
        UI.toast("فرصت فروش حذف شد.", "info");
      }
    });
  }

  function setSearch(value) {
    state.search = value;
    var input = $("#globalSearch");
    if (input && input.value !== value) input.value = value;
    var box = input ? input.closest(".search-box") : null;
    if (box) box.classList.toggle("has-value", !!value);
    if (state.view === "customers" || state.view === "tasks") {
      renderCurrent();
    } else if (value) {
      navigate("customers");
    }
  }

  function bindEvents() {
    // delegated clicks
    document.addEventListener("click", function (e) {
      var el = e.target.closest ? e.target.closest("[data-action]") : null;
      if (!el) return;
      var action = el.dataset.action;
      var fn = ACTIONS[action];
      if (!fn) return;

      // ignore clicks that land on inline controls while a select is handled
      if (el.tagName === "SELECT") return;
      e.preventDefault();
      e.stopPropagation();
      fn(el, e);
    });

    // task status select
    document.addEventListener("change", function (e) {
      var sel = e.target;
      if (sel.matches && sel.matches('select[data-action="task-status"]')) {
        var t = S.data.tasks.filter(function (x) { return x.id === sel.dataset.id; })[0];
        if (t) {
          t.status = sel.value;
          S.save();
          renderAll();
          UI.toast("وضعیت وظیفه به «" + A.taskStatusOf(sel.value).label + "» تغییر کرد.", "success");
        }
      }
    });

    // nav
    $$(".nav-item").forEach(function (btn) {
      btn.addEventListener("click", function () { navigate(btn.dataset.view); });
    });

    // dashboard range
    $$("[data-range-switch] .range-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$("[data-range-switch] .range-btn").forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        state.dashboardRange = Number(btn.dataset.range);
        if (state.view === "dashboard") renderDashboard();
      });
    });

    // customer status filter
    $$("#customerStatusFilter .chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        $$("#customerStatusFilter .chip").forEach(function (c) { c.classList.remove("is-active"); });
        chip.classList.add("is-active");
        state.customerStatus = chip.dataset.filterStatus;
        renderCustomers();
      });
    });

    $("#customerSort").addEventListener("change", function (e) {
      state.customerSort = e.target.value;
      renderCustomers();
    });

    // task priority filter
    $$("#taskPriorityFilter .chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        $$("#taskPriorityFilter .chip").forEach(function (c) { c.classList.remove("is-active"); });
        chip.classList.add("is-active");
        state.taskPriority = chip.dataset.filterPriority;
        renderTasks();
      });
    });

    $("#taskSort").addEventListener("change", function (e) {
      state.taskSort = e.target.value;
      renderTasks();
    });

    // search
    var searchInput = $("#globalSearch");
    searchInput.addEventListener("input", A.debounce(function () {
      var box = searchInput.closest(".search-box");
      box.classList.toggle("has-value", !!searchInput.value);
      setSearch(searchInput.value);
    }, 220));

    // profile
    $("#profileForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#profileName").value.trim();
      if (!name) {
        UI.toast("نام نمی‌تواند خالی باشد.", "error");
        $("#profileName").focus();
        return;
      }
      S.data.settings.name = name;
      S.data.settings.role = $("#profileRole").value.trim();
      S.data.settings.company = $("#profileCompany").value.trim();
      S.data.settings.currency = $("#profileCurrency").value;
      S.save();
      updateChrome();
      renderCurrent();
      UI.toast("پروفایل با موفقیت ذخیره شد.", "success");
    });

    // import file
    $("#importBackup").addEventListener("change", function (e) {
      var file = e.target.files && e.target.files[0];
      if (file) importBackup(file);
      e.target.value = "";
    });

    // keyboard
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        UI.closeMenu();
        if (UI.isModalOpen()) { UI.closeModal(); return; }
        if (UI.isDrawerOpen()) { state.drawerCustomer = null; UI.closeDrawer(); return; }
        if ($("#confirmOverlay") && !$("#confirmOverlay").hidden) { UI.closeConfirm(); return; }
        document.body.classList.remove("sidebar-open");
      }
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        searchInput.focus();
      }
    });

    // close menus on scroll
    window.addEventListener("scroll", function () { UI.closeMenu(); }, { passive: true });
  }

  function injectFab() {
    if ($("#fab")) return;
    var fab = document.createElement("button");
    fab.id = "fab";
    fab.className = "fab";
    fab.dataset.action = "fab-new";
    fab.setAttribute("aria-label", "افزودن سریع");
    fab.innerHTML = I.plus;
    document.body.appendChild(fab);
    ACTIONS["fab-new"] = function () {
      if (state.view === "sales") openDealForm();
      else if (state.view === "tasks") openTaskForm();
      else if (state.view === "meetings") openMeetingForm();
      else openCustomerForm();
    };
  }

  /* ================= GLOBAL SAFETY NET ================= */
  var reportedErrors = {};
  window.addEventListener("error", function (e) {
    var key = (e && e.message) || "unknown";
    if (reportedErrors[key]) return;
    reportedErrors[key] = true;
    console.error("[MehrCRM] uncaught:", key, e && e.error);
  });
  window.addEventListener("unhandledrejection", function (e) {
    console.error("[MehrCRM] unhandled rejection:", e && e.reason);
  });

  /* ================= INIT ================= */
  function init() {
    try {
      S.load();
    } catch (e) {
      console.error("[MehrCRM] load failed, starting fresh", e);
      S.data = A.buildSeed();
    }
    if (!S.data) S.data = A.buildSeed();
    try {
      S.data = A.sanitize(S.data);
      S.save();
    } catch (e) {
      console.error("[MehrCRM] sanitize failed, starting fresh", e);
      S.data = A.buildSeed();
      S.save();
    }

    UI.init();
    var s = S.data.settings;
    document.documentElement.dataset.theme = s.theme === "dark" ? "dark" : "light";
    if (s.sidebarCollapsed && window.innerWidth > 968) document.body.classList.add("sidebar-collapsed");

    try {
      ensureCal();
    } catch (e) { /* calendar state is created lazily too */ }

    try {
      bindEvents();
    } catch (e) {
      console.error("[MehrCRM] event binding failed", e);
    }

    guard("راه‌اندازی", injectFab);
    renderAll();

    // Watchdog: if the first paint produced nothing (e.g. a stale/corrupt bundle
    // state or a third-party script clash), recover automatically instead of
    // leaving the user with a dead, unclickable interface.
    setTimeout(function () {
      var stat = $("#statCustomers");
      var cards = document.querySelectorAll(".customer-card").length;
      var dead = !stat || !stat.textContent || (stat.textContent === "۰" && cards === 0);
      if (dead) {
        console.warn("[MehrCRM] empty first paint — recovering");
        try { hardReset(); } catch (e) { console.error("[MehrCRM] recovery failed", e); }
        var overlay = document.getElementById("modalOverlay");
        if (overlay && !overlay.hidden) UI.closeModal();
        document.body.classList.remove("no-scroll");
      }
    }, 800);

    // welcome hint on first visit
    // first-visit hint — storage may be blocked entirely (private mode), so never assume it works
    var firstVisit = false;
    try {
      firstVisit = !localStorage.getItem("mehrcrm.seen");
      localStorage.setItem("mehrcrm.seen", "1");
    } catch (e) {
      firstVisit = false;
    }
    if (firstVisit) {
      setTimeout(function () {
        UI.toast("به مِهرسی‌اِم خوش آمدید! داده‌های نمونه آماده بررسی است.", "info");
      }, 600);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
