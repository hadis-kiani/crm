/* =========================================================
   مِهرسی‌اِم — Core: utilities, Jalali calendar, storage, seed
   ========================================================= */
(function (global) {
  "use strict";

  /* ---------------- Utilities ---------------- */
  var FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

  function toFa(value) {
    return String(value).replace(/\d/g, function (d) { return FA_DIGITS[+d]; });
  }

  function toEn(value) {
    return String(value)
      .replace(/[۰-۹]/g, function (d) { return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); });
  }

  function group(n) {
    var num = Math.round(Number(n) || 0);
    return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  /** 1250000 -> ۱,۲۵۰,۰۰۰ */
  function num(n) { return toFa(group(n)); }

  function compact(n, currency) {
    var abs = Math.abs(n);
    var out;
    if (abs >= 1e9) out = trim((n / 1e9)) + " میلیارد";
    else if (abs >= 1e6) out = trim((n / 1e6)) + " میلیون";
    else if (abs >= 1e3) out = trim((n / 1e3)) + " هزار";
    else out = group(n);
    return toFa(out) + (currency ? " " + currency : "");
  }

  function trim(n) {
    var v = Math.round(n * 10) / 10;
    return String(v).replace(/\.0$/, "").replace(".", "٫");
  }

  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function initials(name) {
    var parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "؟";
    if (parts.length === 1) return parts[0].charAt(0);
    return parts[0].charAt(0) + parts[parts.length - 1].charAt(0);
  }

  var AVATAR_COLORS = [
    ["#6366f1", "#8b5cf6"],
    ["#0ea5e9", "#2563eb"],
    ["#10b981", "#059669"],
    ["#f59e0b", "#ea580c"],
    ["#f43f5e", "#e11d48"],
    ["#14b8a6", "#0d9488"],
    ["#a855f7", "#7c3aed"],
    ["#ec4899", "#db2777"]
  ];

  function avatarStyle(seed) {
    var s = String(seed || "");
    var hash = 0;
    for (var i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) % 100000;
    var pair = AVATAR_COLORS[hash % AVATAR_COLORS.length];
    return "background:linear-gradient(140deg," + pair[0] + "," + pair[1] + ")";
  }

  function debounce(fn, wait) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  /* ---------------- Jalali calendar ---------------- */
  var JALALI_MONTHS = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
  var WEEKDAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];

  function pdiv(a, b) { return ~~(a / b); }
  function pmod(a, b) { return a - ~~(a / b) * b; }

  function jalCal(jy, withoutLeap) {
    var breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
    var bl = breaks.length, gy = jy + 621, leapJ = -14, jp = breaks[0], jm, jump = 0, leap, n, i;
    if (jy < jp || jy >= breaks[bl - 1]) throw new Error("Invalid Jalaali year " + jy);
    for (i = 1; i < bl; i += 1) {
      jm = breaks[i];
      jump = jm - jp;
      if (jy < jm) break;
      leapJ = leapJ + pdiv(jump, 33) * 8 + pdiv(pmod(jump, 33), 4);
      jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + pdiv(n, 33) * 8 + pdiv(pmod(n, 33) + 3, 4);
    if (pmod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
    var leapG = pdiv(gy, 4) - pdiv((pdiv(gy, 100) + 1) * 3, 4) - 150;
    var march = 20 + leapJ - leapG;
    if (!withoutLeap) {
      if (jump - n < 6) n = n - jump + pdiv(jump + 4, 33) * 33;
      leap = pmod(pmod(n + 1, 33) - 1, 4);
      if (leap === -1) leap = 4;
    }
    return { leap: leap, gy: gy, march: march };
  }

  function g2d(gy, gm, gd) {
    var d = pdiv((gy + pdiv(gm - 8, 6) + 100100) * 1461, 4) + pdiv(153 * pmod(gm + 9, 12) + 2, 5) + gd - 34840408;
    d = d - pdiv(pdiv(gy + 100100 + pdiv(gm - 8, 6), 100) * 3, 4) + 752;
    return d;
  }

  function d2g(jdn) {
    var j = 4 * jdn + 139361631;
    j = j + pdiv(pdiv(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    var i = pdiv(pmod(j, 1461), 4) * 5 + 308;
    var gd = pdiv(pmod(i, 153), 5) + 1;
    var gm = pmod(pdiv(i, 153), 12) + 1;
    var gy = pdiv(j, 1461) - 100100 + pdiv(8 - gm, 6);
    return { gy: gy, gm: gm, gd: gd };
  }

  function j2d(jy, jm, jd) {
    var r = jalCal(jy, true);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - pdiv(jm, 7) * (jm - 7) + jd - 1;
  }

  function d2j(jdn) {
    var gy = d2g(jdn).gy, jy = gy - 621, r = jalCal(jy, false), jdn1f = g2d(gy, 3, r.march), jd, jm, k;
    k = jdn - jdn1f;
    if (k >= 0) {
      if (k <= 185) {
        jm = 1 + pdiv(k, 31);
        jd = pmod(k, 31) + 1;
        return { jy: jy, jm: jm, jd: jd };
      }
      k -= 186;
    } else {
      jy -= 1;
      k += 179;
      if (r.leap === 1) k += 1;
    }
    jm = 7 + pdiv(k, 30);
    jd = pmod(k, 30) + 1;
    return { jy: jy, jm: jm, jd: jd };
  }

  function isLeapJalaliYear(jy) { return jalCal(jy, false).leap === 0; }

  function jalaliMonthLength(jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return isLeapJalaliYear(jy) ? 30 : 29;
  }

  /** ISO (yyyy-mm-dd) -> {jy,jm,jd} */
  function isoToJalali(iso) {
    if (!iso) return null;
    var p = String(iso).slice(0, 10).split("-");
    var gy = +p[0], gm = +p[1], gd = +p[2];
    if (!gy || !gm || !gd) return null;
    return d2j(g2d(gy, gm, gd));
  }

  function jalaliToIso(jy, jm, jd) {
    var g = d2g(j2d(jy, jm, jd));
    return g.gy + "-" + pad2(g.gm) + "-" + pad2(g.gd);
  }

  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  /** Saturday = 0 ... Friday = 6, for a given ISO date */
  function isoWeekday(iso) {
    var p = String(iso).slice(0, 10).split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return (d.getDay() + 1) % 7;
  }

  function isoToDate(iso) {
    var p = String(iso).slice(0, 10).split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function addDays(iso, days) {
    var d = isoToDate(iso);
    d.setDate(d.getDate() + days);
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function diffDays(fromIso, toIso) {
    var a = isoToDate(fromIso), b = isoToDate(toIso);
    return Math.round((b - a) / 86400000);
  }

  /** 1405-09-08 → ۸ آذر ۱۴۰۵ */
  function formatJalali(iso, opts) {
    opts = opts || {};
    var j = isoToJalali(iso);
    if (!j) return "—";
    var out = toFa(j.jd) + " " + JALALI_MONTHS[j.jm - 1];
    if (opts.withYear !== false) out += " " + toFa(j.jy);
    return out;
  }

  function formatJalaliShort(iso) {
    var j = isoToJalali(iso);
    if (!j) return "—";
    return toFa(j.jd) + " " + JALALI_MONTHS[j.jm - 1].slice(0, 4);
  }

  function relativeDay(iso) {
    if (!iso) return "بدون موعد";
    var d = diffDays(todayIso(), iso);
    if (d === 0) return "امروز";
    if (d === 1) return "فردا";
    if (d === -1) return "دیروز";
    if (d > 1 && d <= 6) return toFa(d) + " روز بعد";
    if (d < -1) return toFa(Math.abs(d)) + " روز پیش";
    return formatJalali(iso);
  }

  function formatTime(hhmm) {
    if (!hhmm) return "—";
    return toFa(String(hhmm).replace(":", ":"));
  }

  function monthKey(iso) { return String(iso).slice(0, 7); }

  function jalaliMonthKey(iso) {
    var j = isoToJalali(iso);
    return j ? j.jy + "-" + pad2(j.jm) : "";
  }

  var STAGES = [
    { id: "new", label: "شناسایی", color: "#818cf8", dot: "#6366f1", probability: 15 },
    { id: "contacted", label: "تماس گرفته شد", color: "#38bdf8", dot: "#0ea5e9", probability: 35 },
    { id: "proposal", label: "ارائه پیشنهاد", color: "#a78bfa", dot: "#8b5cf6", probability: 55 },
    { id: "negotiation", label: "مذاکره نهایی", color: "#fbbf24", dot: "#f59e0b", probability: 75 },
    { id: "won", label: "برنده شد", color: "#34d399", dot: "#10b981", probability: 100 },
    { id: "lost", label: "از دست رفت", color: "#fb7185", dot: "#f43f5e", probability: 0 }
  ];

  function stageById(id) {
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return STAGES[i];
    return STAGES[0];
  }

  function priorityOf(id) { return PRIORITY[id] || PRIORITY.medium; }
  function taskStatusOf(id) { return TASK_STATUS[id] || TASK_STATUS.pending; }
  function customerStatusOf(id) { return CUSTOMER_STATUS[id] || CUSTOMER_STATUS.lead; }
  function meetingTypeOf(id) { return MEETING_TYPES[id] || MEETING_TYPES.meeting; }

  var CUSTOMER_STATUS = {
    active: { label: "فعال", cls: "badge-active" },
    lead: { label: "سرنخ", cls: "badge-lead" },
    inactive: { label: "غیرفعال", cls: "badge-inactive" }
  };

  var SOURCES = ["وب‌سایت", "اینستاگرام", "معرفی مشتری", "نمایشگاه", "تماس ورودی", "کمپین تبلیغاتی", "لینکدین"];
  var MEETING_TYPES = {
    meeting: { label: "جلسه", color: "#6366f1", cls: "indigo" },
    call: { label: "تماس", color: "#0ea5e9", cls: "sky" },
    demo: { label: "دمو محصول", color: "#8b5cf6", cls: "violet" },
    followup: { label: "پیگیری", color: "#f59e0b", cls: "amber" }
  };
  var PRIORITY = {
    high: { label: "بالا", cls: "high" },
    medium: { label: "متوسط", cls: "medium" },
    low: { label: "پایین", cls: "low" }
  };
  var TASK_STATUS = {
    pending: { label: "در انتظار", cls: "badge-rose" },
    progress: { label: "در حال انجام", cls: "badge-amber" },
    done: { label: "انجام شد", cls: "badge-emerald" }
  };

  /* ---------------- Seed data ---------------- */
  function seeded(seed) {
    var s = seed;
    return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }

  function buildSeed() {
    var rnd = seeded(20241129);
    var today = todayIso();

    var people = [
      ["سارا احمدی", "نوآوران داده پارس", "مدیر بازاریابی", "تهران"],
      ["محمد رضایی", "شرکت آریا سیستم", "مدیرعامل", "اصفهان"],
      ["نرگس کریمی", "فروشگاه مهر", "مالک", "شیراز"],
      ["امیرحسین توکلی", "استارتاپ پیام‌گستر", "بنیان‌گذار", "تهران"],
      ["فاطمه موسوی", "کلینیک نیلوفر", "مدیر کلینیک", "مشهد"],
      ["علی شریفی", "گروه صنعتی البرز", "مدیر فنی", "کرج"],
      ["مریم نجفی", "آتلیه هنر", "طراح ارشد", "تبریز"],
      ["رضا قاسمی", "پخش سراسر راد", "مدیر فروش", "تهران"],
      ["زهرا ابراهیمی", "آموزشگاه اندیشه", "مدیر آموزش", "قم"],
      ["حسین کاظمی", "فناوران موج", "مدیر IT", "تهران"],
      ["شیما فراهانی", "بازرگانی فراهان", "کارشناس خرید", "همدان"],
      ["بابک صادقی", "دکوراسیون چوب و رنگ", "مدیر پروژه", "رشت"],
      ["الهه نوری", "مرکز زیبایی آوا", "مدیر", "کرمان"],
      ["کیوان جعفری", "لجستیک باریران", "مدیر عملیات", "بندرعباس"],
      ["پریسا یوسفی", "کافه دنج", "مالک", "یزد"],
      ["سعید مرادی", "پتروشیمی خلیج", "مهندس فرآیند", "ماهشهر"]
    ];

    var statuses = ["active", "active", "active", "lead", "lead", "inactive"];

    var customers = people.map(function (p, i) {
      var createdAt = addDays(today, -(Math.round(rnd() * rnd() * 330) + 2));
      return {
        id: "cus_" + (1000 + i),
        name: p[0],
        company: p[1],
        role: p[2],
        phone: "0912" + String(1000000 + Math.round(rnd() * 8999999)).slice(0, 7),
        email: "contact" + (i + 1) + "@" + ["parsdata", "ariasys", "mehrshop", "payamgostar", "niloofar", "alborz", "honar", "radpakhsh", "andishe", "mowj", "farahan", "choborang", "avabeauty", "bariran", "denj", "khalij"][i] + ".ir",
        city: p[3],
        address: p[3] + "، خیابان " + ["ولیعصر", "آزادی", "سعدی", "کارگر", "امام رضا", "چمران", "بلوار فردوس", "شریعتی"][i % 8] + "، پلاک " + Math.round(10 + rnd() * 180),
        status: statuses[i % statuses.length],
        source: SOURCES[i % SOURCES.length],
        value: Math.round(20 + rnd() * 260) * 1000000,
        tags: [["وفادار", "شرکتی", "حقوقی", "پرمصرف"], ["تازه", "سرنخ گرم", "شخصی"], ["VIP", "تکرار خرید"]][i % 3],
        notes: i % 3 === 0 ? "مشتری کلیدی؛ در تماس‌های ماهانه حتماً پیگیری شود." : "",
        createdAt: createdAt
      };
    });

    var dealTitles = ["تمدید قرارداد سالانه", "خرید بسته حرفه‌ای", "پیاده‌سازی ماژول گزارش", "اشتراک ماهانه", "سرویس نگهداری", "آموزش تیم فروش", "توسعه سفارشی", "بسته پشتیبانی طلایی", "خرید لایسنس اضافه", "مشاوره استراتژی"];
    var deals = [];
    var dealStages = ["won", "won", "negotiation", "lost", "proposal", "contacted", "new", "won",
                      "proposal", "negotiation", "won", "new", "contacted", "won", "lost", "proposal",
                      "negotiation", "won", "contacted", "new", "won", "proposal", "won", "lost",
                      "negotiation", "contacted"];
    for (var di = 0; di < 26; di++) {
      var cust = customers[Math.floor(rnd() * customers.length)];
      var stage = dealStages[di % dealStages.length];
      var isClosed = stage === "won" || stage === "lost";
      var closedAt = null, created, dueDate;
      if (isClosed) {
        // distribute closed deals across the last ~5 months so charts have history
        closedAt = addDays(today, -Math.round(Math.pow(rnd(), 1.35) * 240));
        created = addDays(closedAt, -(Math.round(rnd() * 35) + 8));
        dueDate = closedAt;
      } else {
        created = addDays(today, -Math.round(rnd() * 45));
        dueDate = addDays(today, Math.round(rnd() * 45) - 4);
      }
      deals.push({
        id: "deal_" + (2000 + di),
        title: dealTitles[di % dealTitles.length],
        customerId: cust.id,
        amount: Math.round(15 + rnd() * 120) * 1000000,
        stage: stage,
        probability: stageById(stage).probability,
        dueDate: dueDate,
        createdAt: created,
        closedAt: closedAt,
        notes: ""
      });
    }

    var taskTitles = [
      "ارسال پیش‌فاکتور نهایی", "تماس پیگیری پیشنهاد", "آماده‌سازی قرارداد", "هماهنگی جلسه دمو",
      "بررسی فیدبک مشتری", "ارسال فایل آموزش", "پیگیری تسویه حساب", "به‌روزرسانی اطلاعات مشتری",
      "تهیه گزارش ماهانه فروش", "دعوت به وبینار محصول"
    ];
    var tasks = [];
    for (var ti = 0; ti < 14; ti++) {
      var tc = customers[Math.floor(rnd() * customers.length)];
      var st = ti < 3 ? "done" : (ti < 8 ? "pending" : "progress");
      tasks.push({
        id: "task_" + (3000 + ti),
        title: taskTitles[ti % taskTitles.length],
        customerId: tc.id,
        priority: ["high", "medium", "low"][ti % 3],
        status: st,
        dueDate: addDays(today, Math.round(rnd() * 20) - 6),
        notes: "",
        createdAt: addDays(today, -Math.round(rnd() * 30))
      });
    }

    var meetingTitles = [
      "جلسه ارائه پیشنهاد", "تماس معرفی محصول", "دمو آنلاین سامانه", "بازدید از دفتر مشتری",
      "پیگیری قرارداد", "جلسه بررسی نیازها", "تماس تبریک سالگرد همکاری", "جلسه آموزش تیم مشتری"
    ];
    var types = ["meeting", "call", "demo", "meeting", "followup", "meeting", "call", "demo"];
    var meetings = [];
    for (var mi = 0; mi < 11; mi++) {
      var mc = customers[Math.floor(rnd() * customers.length)];
      var dayOffset = Math.round(rnd() * 24) - 5;
      meetings.push({
        id: "meet_" + (4000 + mi),
        title: meetingTitles[mi % meetingTitles.length],
        customerId: mc.id,
        type: types[mi % types.length],
        date: addDays(today, dayOffset),
        time: pad2(9 + Math.floor(rnd() * 9)) + ":" + ["00", "15", "30", "45"][Math.floor(rnd() * 4)],
        notes: mi % 4 === 0 ? "لطفاً گزارش عملکرد هفته گذشته همراه داشته باشید." : "",
        done: dayOffset < 0 && rnd() > 0.65,
        createdAt: addDays(today, -Math.round(rnd() * 18))
      });
    }

    return {
      version: 2,
      settings: {
        name: "مدیر سیستم",
        role: "مدیر ارشد",
        company: "مِهرسی‌اِم",
        currency: "تومان",
        theme: "light",
        sidebarCollapsed: false
      },
      customers: customers,
      deals: deals,
      tasks: tasks,
      meetings: meetings,
      updatedAt: new Date().toISOString()
    };
  }

  /* ---------------- Sanitizer ----------------
     Guarantees that whatever is in storage (old versions, hand-edited JSON,
     third-party imports) can never break rendering. */
  function str(v, fallback) {
    return typeof v === "string" ? v : (v == null ? (fallback || "") : String(v));
  }

  function numOr(v, fallback) {
    var n = Number(v);
    return isFinite(n) ? n : (fallback || 0);
  }

  function isoOr(v, fallback) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || "").slice(0, 10));
    if (!m) return fallback;
    var j = isoToJalali(m[1] + "-" + m[2] + "-" + m[3]);
    return j ? m[1] + "-" + m[2] + "-" + m[3] : fallback;
  }

  function timeOr(v, fallback) {
    return /^\d{1,2}:\d{2}$/.test(String(v || "")) ? String(v) : fallback;
  }

  function sanitize(data) {
    var today = todayIso();
    data = data && typeof data === "object" ? data : {};

    data.settings = Object.assign({
      name: "مدیر سیستم", role: "مدیر ارشد", company: "مِهرسی‌اِم",
      currency: "تومان", theme: "light", sidebarCollapsed: false
    }, (data.settings && typeof data.settings === "object") ? data.settings : {});

    data.settings.name = str(data.settings.name, "مدیر سیستم").trim() || "مدیر سیستم";
    data.settings.role = str(data.settings.role, "مدیر ارشد");
    data.settings.company = str(data.settings.company, "مِهرسی‌اِم");
    data.settings.currency = str(data.settings.currency, "تومان") || "تومان";
    data.settings.theme = data.settings.theme === "dark" ? "dark" : "light";

    var seenCustomers = {};

    data.customers = (Array.isArray(data.customers) ? data.customers : []).filter(function (c) {
      return c && typeof c === "object" && (c.name || c.company);
    }).map(function (c, i) {
      var id = str(c.id) || ("cus_" + i + "_" + Math.random().toString(36).slice(2, 6));
      if (seenCustomers[id]) id = id + "_" + i;
      seenCustomers[id] = true;
      return {
        id: id,
        name: str(c.name, "بدون نام").trim() || "بدون نام",
        company: str(c.company),
        role: str(c.role),
        phone: str(c.phone),
        email: str(c.email),
        city: str(c.city),
        address: str(c.address),
        status: CUSTOMER_STATUS[c.status] ? c.status : "lead",
        source: str(c.source),
        value: numOr(c.value, 0),
        tags: Array.isArray(c.tags) ? c.tags.filter(function (t) { return typeof t === "string" && t.trim(); }).map(String) : [],
        notes: str(c.notes),
        createdAt: isoOr(c.createdAt, today)
      };
    });

    var validStages = STAGES.map(function (x) { return x.id; });
    var seenDeals = {};

    data.deals = (Array.isArray(data.deals) ? data.deals : []).filter(function (d) {
      return d && typeof d === "object";
    }).map(function (d, i) {
      var id = str(d.id) || ("deal_" + i + "_" + Math.random().toString(36).slice(2, 6));
      if (seenDeals[id]) id = id + "_" + i;
      seenDeals[id] = true;
      var stage = validStages.indexOf(d.stage) !== -1 ? d.stage : "new";
      var closed = stage === "won" || stage === "lost";
      return {
        id: id,
        title: str(d.title, "فرصت فروش").trim() || "فرصت فروش",
        customerId: d.customerId && seenCustomers[d.customerId] ? d.customerId : null,
        amount: Math.max(0, numOr(d.amount, 0)),
        stage: stage,
        probability: Math.max(0, Math.min(100, numOr(d.probability, stageById(stage).probability))),
        dueDate: isoOr(d.dueDate, addDays(today, 14)),
        createdAt: isoOr(d.createdAt, today),
        closedAt: closed ? isoOr(d.closedAt, today) : null,
        notes: str(d.notes)
      };
    });

    var seenTasks = {};
    data.tasks = (Array.isArray(data.tasks) ? data.tasks : []).filter(function (t) {
      return t && typeof t === "object" && t.title;
    }).map(function (t, i) {
      var id = str(t.id) || ("task_" + i + "_" + Math.random().toString(36).slice(2, 6));
      if (seenTasks[id]) id = id + "_" + i;
      seenTasks[id] = true;
      return {
        id: id,
        title: str(t.title, "وظیفه").trim() || "وظیفه",
        customerId: t.customerId && seenCustomers[t.customerId] ? t.customerId : null,
        priority: PRIORITY[t.priority] ? t.priority : "medium",
        status: TASK_STATUS[t.status] ? t.status : "pending",
        dueDate: isoOr(t.dueDate, null),
        notes: str(t.notes),
        createdAt: isoOr(t.createdAt, today)
      };
    });

    var seenMeetings = {};
    data.meetings = (Array.isArray(data.meetings) ? data.meetings : []).filter(function (m) {
      return m && typeof m === "object" && m.title;
    }).map(function (m, i) {
      var id = str(m.id) || ("meet_" + i + "_" + Math.random().toString(36).slice(2, 6));
      if (seenMeetings[id]) id = id + "_" + i;
      seenMeetings[id] = true;
      return {
        id: id,
        title: str(m.title, "جلسه").trim() || "جلسه",
        customerId: m.customerId && seenCustomers[m.customerId] ? m.customerId : null,
        type: MEETING_TYPES[m.type] ? m.type : "meeting",
        date: isoOr(m.date, today),
        time: timeOr(m.time, "10:00"),
        notes: str(m.notes),
        done: !!m.done,
        createdAt: isoOr(m.createdAt, today)
      };
    });

    data.version = 2;
    return data;
  }

  /* ---------------- Store ---------------- */
  var KEY = "mehrcrm.v2";

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var Store = {
    data: null,

    load: function () {
      var raw = null;
      try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
      if (raw) {
        try {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object" && (Array.isArray(parsed.customers) || Array.isArray(parsed.deals))) {
            this.data = sanitize(parsed);
            return this.data;
          }
        } catch (e) { /* fall through to seed */ }
      }
      this.data = buildSeed();
      this.save();
      return this.data;
    },

    save: function () {
      this.data.updatedAt = new Date().toISOString();
      try {
        localStorage.setItem(KEY, JSON.stringify(this.data));
        return true;
      } catch (e) {
        if (global.UI && global.UI.toast) {
          global.UI.toast("ذخیره‌سازی ناکام ماند؛ فضای مرورگر پر شده است.", "error");
        }
        return false;
      }
    },

    replace: function (data) {
      this.data = sanitize(data);
      return this.save();
    },

    reset: function () {
      this.data = buildSeed();
      return this.save();
    },

    clearAll: function () {
      this.data = {
        version: 2,
        settings: Object.assign({}, this.data.settings),
        customers: [], deals: [], tasks: [], meetings: [], updatedAt: new Date().toISOString()
      };
      return this.save();
    },

    customer: function (id) {
      return this.data.customers.filter(function (c) { return c.id === id; })[0] || null;
    },

    usage: function () {
      try {
        var raw = localStorage.getItem(KEY) || "";
        return { bytes: raw.length * 2, limit: 5 * 1024 * 1024 };
      } catch (e) { return { bytes: 0, limit: 5 * 1024 * 1024 }; }
    },

    exportCsv: function () {
      var head = ["نام", "شرکت", "سمت", "تلفن", "ایمیل", "شهر", "وضعیت", "منبع", "ارزش (تومان)", "تاریخ ثبت"];
      var rows = this.data.customers.map(function (c) {
        return [c.name, c.company, c.role, c.phone, c.email, c.city, (CUSTOMER_STATUS[c.status] || {}).label || c.status, c.source, c.value, isoToJalali(c.createdAt) ? formatJalali(c.createdAt) : ""];
      });
      var csv = "\uFEFF" + [head].concat(rows).map(function (r) {
        return r.map(function (cell) { return '"' + String(cell == null ? "" : cell).replace(/"/g, '""') + '"'; }).join(",");
      }).join("\r\n");
      return csv;
    }
  };

  global.App = {
    toFa: toFa,
    toEn: toEn,
    num: num,
    group: group,
    compact: compact,
    uid: uid,
    escapeHtml: escapeHtml,
    clamp: clamp,
    initials: initials,
    avatarStyle: avatarStyle,
    debounce: debounce,
    JALALI_MONTHS: JALALI_MONTHS,
    WEEKDAYS: WEEKDAYS,
    isoToJalali: isoToJalali,
    jalaliToIso: jalaliToIso,
    jalaliMonthLength: jalaliMonthLength,
    isLeapJalaliYear: isLeapJalaliYear,
    isoWeekday: isoWeekday,
    isoToDate: isoToDate,
    todayIso: todayIso,
    addDays: addDays,
    diffDays: diffDays,
    formatJalali: formatJalali,
    formatJalaliShort: formatJalaliShort,
    relativeDay: relativeDay,
    formatTime: formatTime,
    monthKey: monthKey,
    jalaliMonthKey: jalaliMonthKey,
    STAGES: STAGES,
    stageById: stageById,
    priorityOf: priorityOf,
    taskStatusOf: taskStatusOf,
    customerStatusOf: customerStatusOf,
    meetingTypeOf: meetingTypeOf,
    sanitize: sanitize,
    CUSTOMER_STATUS: CUSTOMER_STATUS,
    SOURCES: SOURCES,
    MEETING_TYPES: MEETING_TYPES,
    PRIORITY: PRIORITY,
    TASK_STATUS: TASK_STATUS,
    buildSeed: buildSeed,
    clone: clone,
    Store: Store
  };
})(window);
