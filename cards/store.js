// ============================================================
//  store.js — طبقة البيانات (كل كارت مستقل تمامًا)
//  أوفلاين على localStorage، وبتزامن Supabase لما يبقى متظبط.
//
//  قواعد ثابتة في الكود:
//  · التطبيق عمره ما بيعلّم حد «دفع» من نفسه. الحالة بتتغيّر
//    بضغطة من المدرس/الأدمن بس (toggle / collectAll / approveRequest).
//  · مفيش مؤقت ولا استنتاج ولا مزامنة بتغيّر حالة دفع.
//  · كل كارت: طلابه، مدفوعاتهم، فلوسه، منشوراته، طلباته لوحده.
// ============================================================
const Store = (() => {
  const CFG = window.EDU_CONFIG;
  const MONTHS = ["سبتمبر","أكتوبر","نوفمبر","ديسمبر","يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس"];
  const remote = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);

  const DKEY = "educards.cards.v2";      // الكروت + الكارت المفتوح
  const SKEY = "educards.settings.v2";   // إعدادات عامة (أسعار، أرقام دفع، رسائل)

  function loadJSON(k, def) {
    try { const r = localStorage.getItem(k); if (r) return JSON.parse(r); } catch (e) {}
    return def;
  }
  function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  // ---------- ألوان الكروت (كل كارت بلونه) ----------
  const PALETTE = [
    { id: "gold",    main: "#E7C97E", deep: "#8C6320" },
    { id: "emerald", main: "#7FD3A8", deep: "#0F7A4C" },
    { id: "sky",     main: "#8FB8F0", deep: "#1F5C9E" },
    { id: "rose",    main: "#F2A0BC", deep: "#9B2E56" },
    { id: "amber",   main: "#F0B57A", deep: "#9A5A17" },
    { id: "violet",  main: "#BBA6F0", deep: "#55349B" },
    { id: "teal",    main: "#7FD5D8", deep: "#0E6B70" }
  ];
  const colorAt = i => PALETTE[(Number(i) || 0) % PALETTE.length];

  // ---------- seed ----------
  const SUF = ["K7QX","M2RT","P9WD","Q4LN","R8YZ","T3HB","V6KC","W2PF","X9DM","Y5GN","Z7QA","B4RC"];
  const slotCode = (cardId, seat, i) => String(cardId).replace(/[^0-9]/g, "") + "S" + seat + "-" + (SUF[i] || "AAAA");

  function mkCard(id, grade, subject, teacher, fee, names) {
    const students = names.map((n, i) => ({ id: slotCode(id, i + 1, i), legacy: id.slice(-4) + "S" + (i + 1), name: n[0], phone: n[1], paidCount: n[2] }));
    const payments = {};
    students.forEach(s => {
      payments[s.id] = {};
      MONTHS.forEach((m, i) => { payments[s.id][m] = i < s.paidCount; });
    });
    const card = {
      id, grade, subject, teacher, fee, seats: 10, cost: Math.round(fee * 0.76),
      name: grade + " — " + subject,
      color: colorAt(db.cards.length).main,
      createdAt: new Date().toISOString(),
      students, payments, posts: [], requests: [],
      absent: [], ratings: {}, attendance: [],
      groupChat: { open: true, studentsCanTalk: true, messages: [] }, quizzes: [], grades: []
    };
    // ترحيل الأكواد القديمة (1001S3) للأكواد الجديدة (1001S3-K7QX)
    const map = {};
    students.forEach(st => { map[st.legacy] = st.id; });
    const fixId = x => map[x] || x;
    card.absent = (card.absent || []).map(fixId);
    card.attendance = (card.attendance || []).map(r => Object.assign({}, r, { absent: (r.absent || []).map(fixId) }));
    card.requests = (card.requests || []).map(r => Object.assign({}, r, { studentId: fixId(r.studentId) }));
    const rk = {};
    Object.keys(card.ratings || {}).forEach(k => { rk[fixId(k)] = card.ratings[k]; });
    card.ratings = rk;
    return card;
  }

  function remapCard(card) {
    const map = {};
    (card.students || []).forEach(st => { if (st.legacy) map[st.legacy] = st.id; });
    const fix = x => map[x] || x;
    card.absent = (card.absent || []).map(fix);
    card.attendance = (card.attendance || []).map(r => Object.assign({}, r, { absent: (r.absent || []).map(fix) }));
    card.requests = (card.requests || []).map(r => Object.assign({}, r, { studentId: fix(r.studentId) }));
    const rk = {};
    Object.keys(card.ratings || {}).forEach(k => { rk[fix(k)] = card.ratings[k]; });
    card.ratings = rk;
    return card;
  }

  // كود الكارت: عشوائي ٨ خانات (حروف كابيتال + أرقام) — السيرفر بيقبل EDU- + ٤ لـ٨
  function newCardCode() {
    const used = new Set(db.cards.map(c => c.id));
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // من غير الحروف اللي بتتلخبط
    const rnd = (n) => {
      if (window.crypto && crypto.getRandomValues) {
        const b = new Uint32Array(1); crypto.getRandomValues(b); return b[0] % n;
      }
      return Math.floor(Math.random() * n);
    };
    let code = "";
    do {
      code = "EDU-";
      for (let i = 0; i < 8; i++) code += A[rnd(A.length)];
    } while (used.has(code));
    return code;
  }

  // حساب جديد بيبدأ فاضي خالص — مفيش أي بيانات وهمية
  function seed() {
    return { version: 2, activeId: null, cards: [] };
  }
  let db = loadJSON(DKEY, null) || seed();
  // ترحيل ناعم: أي كارت قديم بياخد لونه وتاريخه لو مش موجودين
  (function migrateCards() {
    let touched = false;
    (db.cards || []).forEach((c, i) => {
      if (!c.color) { c.color = colorAt(i).main; touched = true; }
      if (!c.createdAt) { c.createdAt = new Date().toISOString(); touched = true; }
      if (!c.grades) { c.grades = []; touched = true; }
    });
    if (touched) { try { localStorage.setItem(DKEY, JSON.stringify(db)); } catch (e) {} }
  })();

  const settings = loadJSON(SKEY, JSON.parse(JSON.stringify({
    prices: CFG.prices,
    payments: CFG.payments,
    branding: { appName: CFG.APP_NAME_AR, teacherPhone: "01112494998", primary: CFG.primary, gold: CFG.gold, font: "Cairo", logo: "ح", homeText: "كل كارت لوحده", lang: "ar" },
    methods: { vodafone: true, etisalat: true, instapay: false },
    messages: { pending: "تم إرسال الطلب، انتظر من يوم لثلاثة أيام", rejected: "التحويل مش واضح، ابعت صورة تانية" },
    security: { backupDaily: true }
  })));

  // ---------- المزامنة (السيرفر طبقة زيادة — التطبيق شغال من غيره) ----------
  const SY = (typeof Hisabi !== "undefined") ? Hisabi : null;
  function syncRec(op) { try { if (SY) SY.record(op); } catch (e) {} }
  function monthDate(m) {
    const i = MONTHS.indexOf(m);
    if (i < 0) return null;
    const year = i <= 3 ? 2026 : 2027;      // سبتمبر..ديسمبر 2026 · يناير..أغسطس 2027
    const mm = ((i + 8) % 12) + 1;          // سبتمبر=9 ... ديسمبر=12 · يناير=1
    return year + "-" + String(mm).padStart(2, "0") + "-01";
  }
  // العكس: 2027-01-01 → يناير (عشان الطالب يقرا اللي جاي من السيرفر)
  function dateMonth(iso) {
    const mm = Number(String(iso || "").slice(5, 7));
    if (!mm) return null;
    return MONTHS[(mm + 3) % 12];
  }

  // تسجيل الكارت على السيرفر — لازم قبل أول رفع، وإلا bulk_sync بيرجع BAD_KEY
  async function ensureCardOnServer() {
    const c = active();
    if (!SY || !CFG.sync || !c || !c.syncKey) return false;
    try {
      const res = await fetch(CFG.sync.url + "/rest/v1/rpc/create_card", {
        method: "POST",
        headers: { apikey: CFG.sync.key, Authorization: "Bearer " + CFG.sync.key, "Content-Type": "application/json" },
        body: JSON.stringify({ p_code: c.id, p_key: c.syncKey, p_subject: c.subject || "", p_stage: c.grade || "", p_color: CFG.primary })
      });
      return res.ok || res.status === 409;   // 204 = اتسجل · 409 = موجود
    } catch (e) { return false; }
  }
  try {
    if (SY && CFG.sync) {
      SY.config(CFG.sync);
      const c0 = active();
      if (c0 && c0.syncKey) SY.setCard({ code: c0.id, key: c0.syncKey, subject: c0.subject, stage: c0.grade, color: CFG.primary });
    }
  } catch (e) {}

  // ---------- الاشتراك الشهري ----------
  // السيرفر هو الحكم: paid_until · grace_until · active · days_left
  function subOf() {
    const c = active();
    const st = c.subState || {};
    return {
      paid_until: st.paid_until || null,
      grace_until: st.grace_until || null,
      active: st.active === undefined ? null : !!st.active,
      days_left: (typeof st.days_left === "number") ? st.days_left : null,
      price: Number(st.price_piasters) ? Number(st.price_piasters) / 100 : (Number(settings.prices.cardMonthly) || 50),
      grace_days: (typeof st.grace_days === "number") ? st.grace_days : 3,
      orders: st.orders || [],
      known: !!c.subState,
      balance: (Number(st.balance_piasters) || 0) / 100,
      next_due_date: st.next_due_date || null,
      days_to_due: (typeof st.days_to_due === "number") ? st.days_to_due : null,
      lock_on: st.lock_on || null,
      can_renew: !!st.can_renew,
      shortfall: (Number(st.shortfall_piasters) || 0) / 100,
      topup_packages: st.topup_packages || null,
      logo_url: st.logo_url || null,
      status: st.status || null
    };
  }
  async function refreshSub() {
    if (!SY) return null;
    await ensureCardOnServer();
    const st = await SY.status();
    if (st && !st.error) { const c = active(); c.subState = st; save(); }
    return st;
  }
  const dstr = d => d ? new Date(d).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }) : "";

  // ---------- شريط الاشتراك فوق كل شاشات المدرس ----------
  // الكارت مش بيقف: الطالب بيفضل شايف كل حاجة. المدرس بس هو اللي بيتقفل.
  let subSuspended = false;
  function subToast(msg) {
    const el = document.querySelector("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("on"); el.classList.add("show");
    clearTimeout(el._t); el._t = setTimeout(() => { el.classList.remove("on"); el.classList.remove("show"); }, 2200);
  }
  function paintSubBar() {
    if (document.body.getAttribute("data-role") !== "teacher") return;
    const s = subOf();
    const phone = document.querySelector(".phone");
    if (!phone) return;
    let bar = document.querySelector("#subbar");
    const days = s.days_left;
    subSuspended = (s.known && s.active === false);
    if (subSuspended) {                      // التوقف له بانر واحد بس (اللي فيه زرار الشحن)
      const old = document.querySelector("#subbar");
      if (old) old.remove();
      return;
    }
    let text, bg, fg, clickable = true;
    if (!s.known || s.active === null) { text = "الكارت لسه مش مفعّل — ادفع أول شهر"; bg = "rgba(231,201,126,.16)"; fg = "#F0DCA6"; }
    else if (s.active && (days === null || days > s.grace_days)) { text = "الكارت شغال — فاضل " + days + " يوم"; bg = "rgba(127,211,168,.14)"; fg = "#9FE7C0"; }
    else if (s.active) { text = "فاضل " + Math.max(0, days) + " يوم مهلة — ادفع " + s.price + " ج.م"; bg = "rgba(231,201,126,.2)"; fg = "#F0DCA6"; }
    else { text = "الاشتراك خلص — ادفع " + s.price + " ج.م عشان ترجع تشتغل"; bg = "rgba(240,167,167,.16)"; fg = "#F0A7A7"; }
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "subbar";
      bar.style.cssText = "position:sticky;top:0;z-index:40;margin:0 12px 8px;border-radius:12px;padding:9px 12px;display:flex;align-items:center;gap:8px;font-size:9.5px;font-weight:800;cursor:pointer;backdrop-filter:blur(8px)";
      bar.onclick = () => { location.href = "sub.html"; };
      const sb = phone.querySelector(".sb");
      if (sb && sb.nextSibling) phone.insertBefore(bar, sb.nextSibling); else phone.insertBefore(bar, phone.firstChild);
    }
    bar.style.background = bg;
    bar.style.border = "1px solid " + fg + "55";
    bar.style.color = fg;
    bar.innerHTML = `<span style="flex:1;text-align:right">${text}</span><span style="font-size:8px;opacity:.8">التفاصيل ›</span>`;
  }
  // ---------- حالة التوقف: بتمنع الكتابة على الكارت، ومش بتمنع الدفع ----------
  // قاعدة ثابتة: شاشات الدفع والرصيد والاشتراك والإعدادات والتنقل شغالة دايمًا.
  const PAY_PAGES = ["topup.html", "sub.html", "settings.html", "index.html", "mycards.html",
    "card.html", "start.html", "login.html", "admin.html", "admin-ai.html", "assistant.html", "addcard.html"];
  const pageName = () => (location.pathname.split("/").pop() || "index.html");
  const payOpen = () => PAY_PAGES.indexOf(pageName()) >= 0;
  function lockBanner() {
    if (!subSuspended || payOpen()) return;
    const phone = document.querySelector(".phone");
    if (!phone || document.querySelector("#lockbar")) return;
    const s = subOf();
    const bar = document.createElement("div");
    bar.id = "lockbar";
    bar.style.cssText = "position:sticky;top:0;z-index:45;margin:0 12px 8px;border-radius:12px;padding:9px 11px;display:flex;align-items:center;gap:8px;font-size:9.5px;font-weight:800;background:rgba(240,167,167,.16);border:1px solid rgba(240,167,167,.45);color:#F6C4C4";
    bar.innerHTML = `<span style="flex:1">الكارت متوقف — اشحن رصيدك${s.days_left !== null && s.days_left < 0 ? "" : ""}</span>
      <span style="background:linear-gradient(160deg,#FCEBC2,#E4BC66 45%,#B5852F);color:#12261D;border-radius:9px;padding:5px 10px;font-weight:900;cursor:pointer" id="lock-go">اشحن رصيدك</span>`;
    const sb = phone.querySelector(".sb");
    if (sb && sb.nextSibling) phone.insertBefore(bar, sb.nextSibling); else phone.insertBefore(bar, phone.firstChild);
    const go = bar.querySelector("#lock-go");
    if (go) go.onclick = () => { location.href = "topup.html"; };
  }
  document.addEventListener("DOMContentLoaded", () => {
    if (!SY) return;
    if (document.body.getAttribute("data-role") !== "teacher") return;
    paintSubBar();
    lockBanner();
    refreshSub().then(() => { paintSubBar(); lockBanner(); }).catch(() => {});
    setInterval(() => { refreshSub().then(() => { paintSubBar(); lockBanner(); }).catch(() => {}); }, 10 * 60 * 1000);
  });

  // بوابة الكتابة: لما الكارت متوقف، القراءة شغالة والكتابة بتتقفل برسالة فيها طريق الحل
  function blockedWrite() {
    if (!subSuspended) return false;
    subToast("الكارت متوقف — اشحن رصيدك");
    return true;
  }

  const subs = [];
  function save() { saveJSON(DKEY, db); subs.forEach(fn => fn()); }

  const EMPTY_CARD = {
    id: "", name: "", grade: "", subject: "", teacher: "", fee: 0, seats: 0, cost: 0, empty: true,
    color: "#E7C97E", createdAt: "",
    students: [], payments: {}, posts: [], requests: [], absent: [], ratings: {}, attendance: [],
    expenses: [], books: [], private: {}, comments: [], groupChat: { open: true, studentsCanTalk: false, messages: [] }, quizzes: [], grades: []
  };
  function active() {
    return db.cards.find(c => c.id === db.activeId) || db.cards[0] || EMPTY_CARD;
  }
  function hasCard() { return db.cards.length > 0; }

  // ---------- API ----------
  const api = {
    MONTHS, remote, monthDate, dateMonth, ensureCardOnServer, hasCard,
    subscribe(fn) { subs.push(fn); return () => subs.splice(subs.indexOf(fn), 1); },

    // الكروت
    cards() {
      return db.cards.map((c, i) => ({
        id: c.id, name: c.name, grade: c.grade, subject: c.subject, teacher: c.teacher, fee: c.fee,
        color: c.color || colorAt(i).main, createdAt: c.createdAt || "", index: i,
        students: c.students.length,
        paidNow: c.students.filter(s => c.payments && c.payments[s.id] && c.payments[s.id][CFG.currentMonth]).length,
        collected: c.students.reduce((sum, s) => sum + MONTHS.filter(m => c.payments && c.payments[s.id] && c.payments[s.id][m]).length * (Number(c.fee) || 0), 0),
        grades: (c.grades || []).length,
        posts: (c.posts || []).length,
        chat: ((c.groupChat && c.groupChat.messages) || []).length,
        open: !c.groupChat || c.groupChat.open !== false
      }));
    },
    palette() { return PALETTE.slice(); },
    colorOf(id) { const i = db.cards.findIndex(c => c.id === id); return colorAt(i < 0 ? 0 : i); },
    updateCard(patch) {
      if (blockedWrite()) return null;
      const c = active();
      Object.keys(patch || {}).forEach(k => {
        if (["subject", "grade", "teacher", "groupLink", "color", "logo"].indexOf(k) >= 0) c[k] = String(patch[k] || "").trim();
      });
      if (patch && patch.fee !== undefined) c.fee = Math.max(0, Number(patch.fee) || 0);
      c.name = (c.grade || "") + " — " + (c.subject || "");
      save();
      syncRec({
        t: "card", code: c.id, subject: c.subject, stage: c.grade, color: c.color,
        teacher_name: c.teacher || "", teacher_phone: (settings.branding && settings.branding.teacherPhone) || ""
      });
      return api.card();
    },
    activeId() { return active().id; },
    switchCard(id) {
      const c = db.cards.find(x => x.id === id);
      if (!c) return;
      db.activeId = id; save();
      try {
        if (SY && c.syncKey) SY.setCard({ code: c.id, key: c.syncKey, subject: c.subject, stage: c.grade, color: CFG.primary });
        else if (SY) SY.setCard({ code: c.id, key: "", subject: c.subject, stage: c.grade, color: CFG.primary });
      } catch (e) {}
    },
    // تشغيل المزامنة لكارت موجود (بيولّد مفتاح)
    enableSync() {
      if (!SY) return null;
      const c = active();
      if (!c.syncKey) c.syncKey = SY.newCardKey();
      save();
      SY.setCard({ code: c.id, key: c.syncKey, subject: c.subject, stage: c.grade, color: CFG.primary });
      syncRec({ t: "card", code: c.id, subject: c.subject, stage: c.grade, color: CFG.primary });
      ensureCardOnServer().then(() => SY.sync()).catch(() => {});
      return { key: c.syncKey, text: SY.cardKeyForSharing() };
    },
    syncPending() { try { return SY ? SY.pending() : 0; } catch (e) { return 0; } },
    syncNow() {
      if (!SY) return null;
      return (async () => {
        await ensureCardOnServer();
        let r = await SY.sync();
        if (r && r.error === "BAD_KEY") { await ensureCardOnServer(); r = await SY.sync(); }
        // لو السيرفر قال الكارت موقوف، حدّث الحالة عشان البانر يظهر
        if (r && ((r.errors || []).some(e => e && e.code === "CARD_SUSPENDED") || r.error === "CARD_SUSPENDED")) {
          refreshSub();
        }
        return r;
      })().catch(e => ({ error: e.message }));
    },
    syncCard() { try { return SY ? SY.card() : null; } catch (e) { return null; } },
    addCard({ grade, subject, teacher, fee }) {
      const n = db.cards.length + 1;
      const card = mkCard(newCardCode(), grade, subject, teacher, Number(fee) || settings.prices.cardMonthly, []);
      card.groupLink = arguments[0] && arguments[0].groupLink ? arguments[0].groupLink : "";
      if (SY) {
        const key = SY.newCardKey();
        card.syncKey = key;
        SY.setCard({ code: card.id, key, subject: card.subject, stage: card.grade, color: CFG.primary });
      }
      db.cards.push(card); db.activeId = card.id; save();
      syncRec({ t: "card", code: card.id, subject: card.subject, stage: card.grade, color: CFG.primary });
      ensureCardOnServer().then(() => SY && SY.sync()).catch(() => {});
      return card;
    },
    card() {
      const c = active();
      const fee = Number(c.fee) || settings.prices.cardMonthly;
      const profit = Number(settings.prices.profitDefault);
      const cost = profit >= 0 && profit < 100 ? Math.round(fee * (1 - profit / 100)) : c.cost;
      return { id: c.id, name: c.name, grade: c.grade, subject: c.subject, teacher: c.teacher, seats: c.seats, fee, cost, currency: settings.prices.currency };
    },

    // الطلاب
    students() { return active().students.slice(); },
    isPaid(studentId, month) { const p = active().payments[studentId]; return !!(p && p[month]); },
    paidCount(studentId) { return MONTHS.filter(m => api.isPaid(studentId, m)).length; },
    paidInMonth(month) { return active().students.filter(s => api.isPaid(s.id, month)).length; },
    collectedInMonth(month) { return api.paidInMonth(month) * api.card().fee; },
    totalCollected() { return active().students.reduce((sum, s) => sum + api.paidCount(s.id) * api.card().fee, 0); },
    ytdMonths() { return MONTHS.slice(0, MONTHS.indexOf(CFG.currentMonth) + 1); },
    collectedYtd() {
      const y = api.ytdMonths();
      return active().students.reduce((sum, s) => sum + y.filter(m => api.isPaid(s.id, m)).length * api.card().fee, 0);
    },
    expectedYtd() { return active().students.length * api.card().fee * api.ytdMonths().length; },
    totalExpected() { return active().students.length * api.card().fee * MONTHS.length; },
    collectionRate() { const e = api.expectedYtd(); return e ? Math.round(api.collectedYtd() / e * 100) : 0; },
    profitRate() {
      const fee = api.card().fee, cost = api.card().cost;
      const margin = fee ? (fee - cost) / fee : 0;
      return { profit: Math.round(margin * 100), loss: 100 - api.collectionRate() };
    },
    debtors(month) { return active().students.filter(s => !api.isPaid(s.id, month)); },

    // ⚠️ الوحيد اللي بيغيّر حالة الدفع — لازم يتنادى من ضغطة مدرس
    toggle(studentId, month) {
      if (blockedWrite()) return null;
      const c = active();
      c.payments[studentId] = c.payments[studentId] || {};
      c.payments[studentId][month] = !c.payments[studentId][month];
      save();
      syncRec({ t: "payment", slot: studentId, month: monthDate(month), paid: !!c.payments[studentId][month] });
      return c.payments[studentId][month];
    },
    collectAll(month) {
      if (blockedWrite()) return 0;
      const c = active(); let n = 0;
      c.students.forEach(s => {
        c.payments[s.id] = c.payments[s.id] || {};
        if (!c.payments[s.id][month]) { c.payments[s.id][month] = true; n++; syncRec({ t: "payment", slot: s.id, month: monthDate(month), paid: true }); }
      });
      save(); return n;
    },
    removeStudent(id) {
      if (blockedWrite()) return null;
      const c = active();
      syncRec({ t: "slot_delete", slot: id });
      c.students = c.students.filter(s => s.id !== id);
      delete c.payments[id]; delete (c.ratings || {})[id];
      c.absent = (c.absent || []).filter(x => x !== id);
      save();
    },
    setStudentAvatar(studentId, avatar) {
      const c = active();
      const st = c.students.find(x => x.id === studentId);
      if (!st) return null;
      st.avatar = avatar; save(); return st;
    },
    studentByPhone(phone) {
      const d = String(phone || "").replace(/\D/g, "");
      return active().students.find(s => String(s.phone).replace(/\D/g, "") === d) || null;
    },
    addStudent(name, phone) {
      if (blockedWrite()) return null;
      const c = active();
      const seat = c.students.length + 1;
      const id = (window.Hisabi ? Hisabi.newSlotCode(c.id, seat) : slotCode(c.id, seat, seat - 1));
      c.students.push({ id, name, phone, paidCount: 0 });
      c.payments[id] = {};
      MONTHS.forEach(m => c.payments[id][m] = false);
      save();
      syncRec({ t: "slot", slot: id, seat: seat, name: String(name || "").trim(), phone: String(phone || "").trim() });
      return id;
    },

    sub() { return subOf(); },
    payFromBalance(planId) {
      if (!SY || !SY.payFromBalance) return Promise.resolve({ error: "no-server" });
      return SY.payFromBalance(planId).then(r => { refreshSub(); return r; }).catch(e => ({ error: e.message }));
    },
    async tournaments() { return (SY && SY.tournaments) ? await SY.tournaments() : []; },
    async tournamentRanking(id) { return (SY && SY.tournamentRanking) ? await SY.tournamentRanking(id) : []; },
    async tournamentMyRank(id, slotCode) { return (SY && SY.tournamentMyRank) ? await SY.tournamentMyRank(id, slotCode) : null; },
    async plans() {
      if (!SY || !SY.plans) return [];
      const list = await SY.plans();
      // نفس ترتيب السيرفر، بس نضمن إن الافتراضية الأول
      return (list || []).slice().sort((a, b) => (b.is_default ? 1 : 0) - (a.is_default ? 1 : 0));
    },
    requestTopup(amount, note, proof) {
      if (!SY || !SY.requestTopup) return Promise.resolve({ error: "no-server" });
      return SY.requestTopup(amount, note, proof).catch(e => ({ error: e.message }));
    },
    subDate(d) { return dstr(d); },
    refreshSub() { return refreshSub(); },
    async requestMonth(note, proofPath) {
      if (!SY) return { error: "المزامنة مش متاحة" };
      await ensureCardOnServer();
      const r = await SY.requestMonthly(note || "", proofPath || null);
      if (r && !r.error) await refreshSub();
      return r;
    },

    // ---------- الرصيد (محفظة المدرس) ----------
    wallet() { return Number(settings.wallet) || 0; },
    setWallet(n) { settings.wallet = Math.max(0, Number(n) || 0); save(); return settings.wallet; },
    creditWallet(n) { return api.setWallet(api.wallet() + (Number(n) || 0)); },
    spendWallet(n) {
      const v = Number(n) || 0;
      if (api.wallet() < v) return { error: "الرصيد مش كافي" };
      api.setWallet(api.wallet() - v); return { ok: true, balance: api.wallet() };
    },
    // تفضيلات التطبيق (وضع ليلي · إشعارات · لغة)
    prefs() {
      settings.prefs = settings.prefs || { theme: "dark", notify: true, lang: "ar" };
      return settings.prefs;
    },
    setPref(k, v) { const p = api.prefs(); p[k] = v; save(); return p; },

    // ---------- مصاريف الكارت ----------
    expenses() { return (active().expenses || []).slice().sort((a, b) => (b.at || "").localeCompare(a.at || "")); },
    addExpense(title, amount) {
      if (blockedWrite()) return null;
      const c = active();
      c.expenses = c.expenses || [];
      const row = { id: "EX-" + Date.now(), title: String(title || "").trim(), amount: Number(amount) || 0, at: new Date().toISOString() };
      c.expenses.push(row); save();
      syncRec({ t: "expense", title: row.title, amount: row.amount, spent_at: row.at });
      return row;
    },
    removeExpense(id) {
      const c = active(); c.expenses = (c.expenses || []).filter(x => x.id !== id); save();
      syncRec({ t: "expense_delete", id: id });
    },
    finance() {
      const c = active();
      const collected = MONTHS.reduce((n, m) => n + api.collectedInMonth(m), 0);
      const expected = (c.students || []).length * (Number(c.fee) || 0) * MONTHS.length;
      const spent = (c.expenses || []).reduce((n, x) => n + (Number(x.amount) || 0), 0);
      return {
        collected, expected, spent, net: collected - spent,
        rate: expected ? Math.round(collected / expected * 100) : 0,
        students: (c.students || []).length, fee: Number(c.fee) || 0
      };
    },

    // ---------- كتب PDF جوه الكارت ----------
    books() { return (active().books || []).slice(); },
    addBook(title, note, data, size) {
      if (blockedWrite()) return null;
      const c = active();
      c.books = c.books || [];
      const row = { id: "BK-" + Date.now(), title: String(title || "").trim() || "كتاب", note: String(note || "").trim(), data, size: size || 0, at: new Date().toISOString() };
      c.books.push(row);
      try { save(); } catch (e) { c.books.pop(); return { error: "المساحة على الجهاز خلصت — امسح كتاب قديم" }; }
      if (row.path) syncRec({ t: "book", title: row.title, path: row.path, size: row.size });
      return row;
    },
    removeBook(id) { const c = active(); c.books = (c.books || []).filter(x => x.id !== id); save(); syncRec({ t: "book_delete", id: id }); },

    // ---------- كلام خاص مع كل طالب ----------
    privateOf(studentId) { return ((active().private || {})[studentId] || []).slice(); },
    sendPrivate(studentId, from, text) {
      if (blockedWrite()) return null;
      const c = active();
      c.private = c.private || {};
      c.private[studentId] = c.private[studentId] || [];
      const row = { at: new Date().toISOString(), from: from || "teacher", text: String(text || "").trim() };
      if (!row.text) return { error: "اكتب رسالة" };
      c.private[studentId].push(row); save();
      syncRec({ t: "chat", slot: studentId, body: row.text });
      return row;
    },
    unreadPrivate() {
      const c = active(); const out = {};
      Object.keys(c.private || {}).forEach(k => {
        const last = (c.private[k] || []).slice(-1)[0];
        if (last && last.from === "student") out[k] = true;
      });
      return out;
    },

    // ---------- تقييمات وتعليقات ----------
    comments() { return (active().comments || []).slice().sort((a, b) => (b.at || "").localeCompare(a.at || "")); },
    addComment(by, stars, text) {
      if (blockedWrite()) return null;
      const c = active();
      c.comments = c.comments || [];
      const row = { id: "CM-" + Date.now(), by: String(by || "طالب"), stars: Number(stars) || 0, text: String(text || "").trim(), at: new Date().toISOString() };
      if (!row.text) return { error: "اكتب تعليق" };
      c.comments.push(row); save(); return row;
    },
    removeComment(id) { const c = active(); c.comments = (c.comments || []).filter(x => x.id !== id); save(); },
    ratingAvg() {
      const r = active().ratings || {};
      const vals = Object.values(r).filter(v => Number(v) > 0).map(Number);
      const cm = (active().comments || []).filter(x => Number(x.stars) > 0).map(x => Number(x.stars));
      const all = vals.concat(cm);
      return { avg: all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length * 10) / 10 : 0, count: all.length };
    },

    // باسورد الكارت (المدرس بيحدده) — hash + salt، مش نص صريح
    setCardPass(pass) {
      const c = active();
      const salt = Auth.rnd(16);
      c.pass = { salt, hash: Auth.hashPass(pass, salt) };
      save(); return true;
    },
    hasCardPass() { return !!active().pass; },
    checkCardPass(pass) {
      const c = active();
      if (!c.pass) return true;
      return Auth.hashPass(pass, c.pass.salt) === c.pass.hash;
    },
    clearCardPass() { const c = active(); delete c.pass; save(); },

    // طلبات الانضمام (الطالب بيبعت، المدرس بيقبل/يرفض)
    joinRequests() { return (active().joinRequests || []).slice().sort((a, b) => (a.at < b.at ? 1 : -1)); },
    addJoinRequest({ code, name }) {
      const c = active();
      c.joinRequests = c.joinRequests || [];
      if (c.joinRequests.some(r => r.code === code && r.status === "pending")) return { error: "الطلب موجود بالفعل" };
      const row = { id: "J-" + (100 + c.joinRequests.length), code, name: name || "", at: new Date().toISOString(), status: "pending" };
      c.joinRequests.push(row); save(); return { request: row };
    },
    setJoinRequest(id, status) {
      if (blockedWrite()) return null;
      const c = active();
      c.joinRequests = (c.joinRequests || []).map(r => r.id === id ? Object.assign({}, r, { status }) : r);
      save();
      const row = (c.joinRequests || []).find(r => r.id === id) || {};
      syncRec(status === "approved"
        ? { t: "join_approve", request: id }
        : { t: "join_reject", request: id });
      return row;
    },
    approvedCodes() { return (active().joinRequests || []).filter(r => r.status === "approved").map(r => r.code); },

    // لينك جروب الواتس بتاع الكارت
    groupLink() { return active().groupLink || ""; },
    setGroupLink(url) {
      const c = active();
      c.groupLink = String(url || "").trim();
      save(); return c.groupLink;
    },

    // سعر الكارت (بيتغيّر من الأدمن أو المساعد)
    setCardFee(fee) {
      const c = active(); c.fee = Math.max(0, Math.round(Number(fee) || 0));
      save(); return c.fee;
    },

    // الغياب النهارده (بيتسجّل بضغطة المدرس — مفيش استنتاج)
    absentToday() {
      const c = active();
      return (c.absent || []).map(id => c.students.find(s => s.id === id)).filter(Boolean);
    },
    setAbsent(studentId, isAbsent) {
      if (blockedWrite()) return null;
      const c = active();
      c.absent = (c.absent || []).filter(x => x !== studentId);
      if (isAbsent) c.absent.push(studentId);
      save();
    },
    topStudents() { return active().students.filter(s => api.paidCount(s.id) >= 4); },

    // سجل الغياب: كل حصة بتاريخها
    attendanceLog() {
      const c = active();
      return (c.attendance || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    },
    logAttendance({ date, lesson, absent }) {
      if (blockedWrite()) return null;
      const c = active();
      c.attendance = c.attendance || [];
      const id = "A-" + (100 + c.attendance.length);
      const rec = { id, date, lesson: lesson || "", absent: (absent || []).slice() };
      c.attendance.unshift(rec);
      c.absent = rec.absent.slice();     // النهارده = آخر تسجيل
      save();
      c.students.forEach(st => syncRec({ t: "attendance", slot: st.id, day: date, status: (absent || []).indexOf(st.id) >= 0 ? "absent" : "present" }));
      return rec;
    },
    attendanceOf(studentId) {
      const c = active();
      return (c.attendance || []).filter(r => (r.absent || []).indexOf(studentId) >= 0);
    },

    // حظر / فك حظر طالب (المدرس بس)
    setBlocked(studentId, blocked) {
      const c = active();
      const st = c.students.find(x => x.id === studentId);
      if (!st) return null;
      st.blocked = !!blocked; save(); return st;
    },
    isBlocked(studentId) {
      const st = active().students.find(x => x.id === studentId);
      return !!(st && st.blocked);
    },

    // الجروب العام — المدرس بيتحكم فيه
    groupChat() {
      const c = active();
      c.groupChat = c.groupChat || { open: true, studentsCanTalk: true, messages: [] };
      return JSON.parse(JSON.stringify(c.groupChat));
    },
    setChatSettings(patch) {
      const c = active();
      c.groupChat = Object.assign({ open: true, studentsCanTalk: true, messages: [] }, c.groupChat, patch);
      save(); return c.groupChat;
    },
    sendGroupMessage({ from, role, text }) {
      if (blockedWrite()) return ({ error: "الكارت متوقف — اشحن رصيدك" });
      const c = active();
      c.groupChat = c.groupChat || { open: true, studentsCanTalk: true, messages: [] };
      if (!c.groupChat.open) return { error: "الجروب مقفول" };
      if (role === "student" && !c.groupChat.studentsCanTalk) return { error: "المدرس قافل الكلام للطلاب" };
      const msg = { id: "G-" + (Date.now() % 100000), at: new Date().toISOString(), from, role, text };
      c.groupChat.messages.push(msg); save(); return { message: msg };
    },

    // ---------- الدرجات (امتحانات بدرجة لكل طالب) ----------
    grades() { return (active().grades || []).slice().sort((a, b) => String(a.at || "").localeCompare(String(b.at || ""))); },
    addGrade(title, max, at) {
      if (blockedWrite()) return null;
      const c = active();
      c.grades = c.grades || [];
      const g = {
        id: "EX-" + Date.now().toString(36).toUpperCase().slice(-5),
        title: String(title || "").trim() || "امتحان",
        max: Math.max(1, Number(max) || 20),
        at: at || new Date().toISOString(),
        scores: {}
      };
      c.grades.push(g); save(); return g;
    },
    removeGrade(id) { const c = active(); c.grades = (c.grades || []).filter(g => g.id !== id); save(); },
    setScore(gradeId, studentId, score) {
      if (blockedWrite()) return null;
      const c = active();
      const g = (c.grades || []).find(x => x.id === gradeId);
      if (!g) return null;
      g.scores = g.scores || {};
      if (score === "" || score === null || score === undefined) { delete g.scores[studentId]; }
      else {
        const v = Math.max(0, Math.min(Number(g.max) || 0, Number(score) || 0));
        g.scores[studentId] = v;
        syncRec({ t: "grade", slot: studentId, title: g.title, score: v, max_score: g.max });
      }
      save(); return g.scores[studentId];
    },
    scoreOf(studentId, gradeId) {
      const g = (active().grades || []).find(x => x.id === gradeId);
      return g && g.scores ? g.scores[studentId] : undefined;
    },
    // مؤشر التفوق: الحضور ٣٠ · الدرجات ٤٠ · الالتزام ٢٠ · التقييم ١٠ (بيتوزن على المتاح)
    excellence(studentId) {
      const c = active();
      const lessons = (c.attendance || []).length;
      const absent = api.attendanceOf(studentId).length;
      const attendance = lessons ? Math.round((lessons - absent) / lessons * 100) : null;
      const gs = api.grades();
      let got = 0, maxTot = 0;
      gs.forEach(g => {
        const v = g.scores ? g.scores[studentId] : undefined;
        if (typeof v === "number" && Number(g.max) > 0) { got += v; maxTot += Number(g.max); }
      });
      const grades = maxTot ? Math.round(got / maxTot * 100) : null;
      const ytd = api.ytdMonths();
      const paid = ytd.filter(m => api.isPaid(studentId, m)).length;
      const commit = ytd.length ? Math.round(paid / ytd.length * 100) : null;
      const r = (c.ratings || {})[studentId];
      const rating = r && r.stars ? Math.round(Number(r.stars) / 5 * 100) : null;
      const parts = [
        { key: "attendance", name: "الحضور", value: attendance, weight: 30 },
        { key: "grades", name: "الدرجات", value: grades, weight: 40 },
        { key: "commit", name: "الالتزام", value: commit, weight: 20 },
        { key: "rating", name: "التقييم", value: rating, weight: 10 }
      ];
      let wsum = 0, acc = 0;
      parts.forEach(p => { if (p.value !== null) { wsum += p.weight; acc += p.value * p.weight; } });
      const total = wsum ? Math.round(acc / wsum) : 0;
      const level = total >= 85 ? { name: "متفوق", color: "#7FD3A8" }
        : total >= 70 ? { name: "جيد جدًا", color: "#8FB8F0" }
        : total >= 55 ? { name: "جيد", color: "#F0DCA6" }
        : { name: "محتاج متابعة", color: "#F0A7A7" };
      return { total, level, parts, known: wsum > 0, got, maxTot };
    },
    ranking() {
      return active().students
        .map(s => ({ id: s.id, name: s.name, phone: s.phone, ex: api.excellence(s.id) }))
        .sort((a, b) => b.ex.total - a.ex.total || String(a.name).localeCompare(String(b.name)));
    },

    // دمج آمن للي جاي من السيرفر: بنضيف بس، مش بنمسح ومش بنعدّل
    mergeRemote(data) {
      const c = active();
      if (!c || !data) return false;
      let touched = false;
      const msgs = data.messages || data.chat || (data.groupChat && data.groupChat.messages) || [];
      if (Array.isArray(msgs) && msgs.length) {
        c.groupChat = c.groupChat || { open: true, studentsCanTalk: true, messages: [] };
        const have = new Set((c.groupChat.messages || []).map(m => m && m.id));
        msgs.forEach(m => { if (m && m.id && !have.has(m.id)) { c.groupChat.messages.push(m); touched = true; } });
        c.groupChat.messages.sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")));
      }
      if (data.status && typeof data.status === "object") { c.subState = data.status; touched = true; }
      if (touched) save();
      return touched;
    },

    // الاختبارات
    quizzes() { return (active().quizzes || []).slice(); },

    // التقييمات (نجوم + ملاحظة) — بضغطة المدرس
    ratings() { return Object.assign({}, active().ratings || {}); },
    setRating(studentId, stars, note) {
      if (blockedWrite()) return null;
      const c = active(); c.ratings = c.ratings || {};
      c.ratings[studentId] = { stars, note: note || "" };
      save();
      syncRec({ t: "grade", slot: studentId, title: "تقييم المدرس", score: stars, max_score: 5 });
      return c.ratings[studentId];
    },
    // الشهادات: اللي خلّص كل شهور السنة لحد الشهر الحالي
    certificateDue() {
      const n = api.ytdMonths().length;
      return active().students.filter(s => api.paidCount(s.id) >= n);
    },

    // إعدادات عامة
    settings() { return JSON.parse(JSON.stringify(settings)); },
    saveSettings(patch) { Object.assign(settings, patch); saveJSON(SKEY, settings); subs.forEach(fn => fn()); return settings; },
    resetSettings() { try { localStorage.removeItem(SKEY); } catch (e) {} subs.forEach(fn => fn()); },

    // طلبات الشحن — لكل كارت
    requests() { return active().requests.slice().sort((a, b) => (a.at < b.at ? 1 : -1)); },
    addRequest(r) {
      const c = active();
      const id = "RQ-" + (1043 + c.requests.length);
      const req = Object.assign({ id, at: new Date().toISOString(), status: "pending", card: c.id }, r);
      c.requests.push(req); save();
      return req;
    },
    setRequest(id, status, reason) {
      const r = active().requests.find(x => x.id === id);
      if (!r) return;
      r.status = status; if (reason) r.reason = reason;
      save();
    },
    // القبول: بيعلّم الشهر مدفوع — بضغطة المدرس + الشهر اللي هو اختاره
    approveRequest(id, month) {
      const r = active().requests.find(x => x.id === id);
      if (!r) return null;
      r.status = "paid"; r.month = month; r.approvedAt = new Date().toISOString();
      if (r.studentId && month) {
        const c = active();
        c.payments[r.studentId] = c.payments[r.studentId] || {};
        c.payments[r.studentId][month] = true;
      }
      // الفلوس اللي دخلت بتتضاف لرصيد الكارت
      settings.wallet = (Number(settings.wallet) || 0) + (Number(r.amount) || 0);
      save(); return r;
    },
    duplicateProof(proof) { return active().requests.filter(r => r.proof === proof).length; },

    // المنشورات (الجروب العام للكارت)
    posts() { return active().posts.slice(); },
    addPost(p) {
      const c = active();
      const id = "P-" + (300 + c.posts.length);
      const row = Object.assign({ id, at: new Date().toISOString(), pinned: false, kind: "اعلان", audience: "all" }, p);
      c.posts = [row].concat(c.posts); save();
      const kind = /واجب|homework/i.test(String(row.kind || "")) ? "homework" : "announcement";
      syncRec({ t: "post", kind: kind, title: row.title || "", body: row.body || "", due_at: row.due_at || null });
      return row;
    },
    removePost(id) { const c = active(); c.posts = c.posts.filter(p => p.id !== id); save(); syncRec({ t: "post_delete", id: id }); },
    pinPost(id) { const c = active(); c.posts = c.posts.map(p => p.id === id ? Object.assign({}, p, { pinned: !p.pinned }) : p); save(); },
    postsFor(student) {
      return active().posts.filter(p => !student || p.audience === "all" || p.audience === student.id || p.audience === (student.month || ""));
    },

    exportCards() { return JSON.parse(JSON.stringify(db.cards)); },
    importCards(cards) {
      if (!Array.isArray(cards) || !cards.length) return false;
      db.cards = cards; db.activeId = cards[0].id; save(); return true;
    },
    reset() { db = seed(); save(); }
  };

  // ---------- إعدادات السيرفر: السعر والاسم واللون واللوجو ----------
  // السعر والحقوق بتيجي من app_config، مش من الكود.
  (function pullAppConfig() {
    if (!SY || !SY.appConfig) return;
    let lastSig = "";
    async function pull(force) {
      try {
        const c = await SY.appConfig(!!force);
        if (!c) return;
        const sig = JSON.stringify(c);
        if (sig === lastSig) return;      // نفس الحاجة — مفيش داعي نلمس حاجة
        lastSig = sig;
        let touched = false;
        const piasters = Number(c.card_price_piasters);
        if (piasters > 0) {
          const egp = piasters / 100;
          if (Number(settings.prices.cardMonthly) !== egp) { settings.prices.cardMonthly = egp; touched = true; }
        }
        if (c.grace_days !== undefined && Number(c.grace_days) !== Number(settings.prices.graceDays)) {
          settings.prices.graceDays = Number(c.grace_days); touched = true;
        }
        if (c.app_name && settings.branding.appName !== c.app_name) { settings.branding.appName = c.app_name; touched = true; }
        if (c.primary_color && settings.branding.primary !== c.primary_color) { settings.branding.primary = c.primary_color; touched = true; }
        if (c.app_logo_url) settings.branding.logoUrl = c.app_logo_url;
        // نسخة أحدث؟ (اختياري — بيظهر بار بس لما الأدمن يحطها)
        const latest = c.latest_version || c.app_version || "";
        const relUrl = c.release_url || c.app_url || "";
        if (latest && relUrl) {
          const prev = settings.appUpdate || {};
          if (prev.latest !== latest || prev.url !== relUrl) {
            settings.appUpdate = { latest: String(latest), url: String(relUrl), notes: c.release_notes || "" };
            touched = true;
          }
        }
        if (touched) {
          saveJSON(SKEY, settings);
          try { document.documentElement.style.setProperty("--primary", settings.branding.primary); } catch (e) {}
          subs.forEach(fn => fn());
        }
      } catch (e) {}
    }
    Promise.resolve().then(() => pull(false));
    // قناة app:config: أي تغيير من الأدمن بيوصل هنا ويُسحب الإعداد تاني — من غير ما التطبيق يتقفل
    try { if (SY.liveConfig) SY.liveConfig(() => { pull(true); }); } catch (e) {}
  })();

  // الثيم والاسم من إعدادات الأدمن (بتتغيّر من غير تحديث التطبيق)
  try {
    const b = settings.branding || {};
    if (b.primary) document.documentElement.style.setProperty("--primary", b.primary);
    if (b.gold) document.documentElement.style.setProperty("--gold", b.gold);
  } catch (e) {}

  return api;
})();
