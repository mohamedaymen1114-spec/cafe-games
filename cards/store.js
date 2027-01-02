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
      students, payments, posts: [], requests: [],
      absent: [], ratings: {}, attendance: [],
      groupChat: { open: true, studentsCanTalk: true, messages: [] }, quizzes: []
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

  function seed() {
    // الكروت اللي بتيجي مع أول تشغيل = تجريبية (بتتشال من زرار واحد)
    const c1 = mkCard("EDU-1001", "أولى ثانوي", "رياضيات", "أ. محمود الشريف", 1200, [
      ["يوسف محمد", "010 1234 5678", 5],
      ["سارة مدحت", "011 2233 4455", 5],
      ["أحمد فتحي", "012 7788 9900", 4],
      ["مريم شريف", "015 5566 7788", 5],
      ["عمر جمال", "010 3344 5566", 4],
      ["نور الدين سامي", "010 9876 5432", 4],
      ["هالة عبد الرحمن", "011 9988 7766", 4],
      ["كريم مصطفى", "012 4455 6677", 3],
      ["ياسمين رأفت", "015 1122 3344", 3],
      ["زياد صلاح", "010 6655 4433", 2]
    ]);
    c1.demo = true;
    c1.posts = [
      { id: "P-201", kind: "اعلان", title: "امتحان الشهر", body: "امتحان يناير يوم السبت الجاي الساعة ٦ في السنتر. راجعوا الوحدة ٣ و٤.", audience: "all", at: "2027-01-01T20:15:00", pinned: true },
      { id: "P-200", kind: "واجب", title: "واجب الأسبوع", body: "٢٠ مسألة على قانون أوم، التسليم قبل الحصة الجاية.", audience: "all", at: "2026-12-30T18:00:00", pinned: false }
    ];
    c1.absent = ["1001S3", "1001S10"];
    c1.attendance = [
      { id: "A-1", date: "2027-01-02", lesson: "المتابعات — 4:00 م", absent: ["1001S3", "1001S10"] },
      { id: "A-2", date: "2026-12-26", lesson: "المتتابعات — 4:00 م", absent: ["1001S5"] },
      { id: "A-3", date: "2026-12-19", lesson: "المعادلات — 4:00 م", absent: ["1001S3", "1001S9"] }
    ];
    c1.groupLink = "https://chat.whatsapp.com/DEMO-GROUP-1001";
    c1.groupChat = { open: true, studentsCanTalk: true, messages: [
      { id: "G-1", at: "2027-01-01T19:30:00", from: "أ. محمود الشريف", role: "teacher", text: "مراجعة بكرة ٨ م — الحضور بالكارت." },
      { id: "G-2", at: "2027-01-01T19:44:00", from: "سارة مدحت", role: "student", text: "هي المراجعة في القاعة الكبيرة؟" }
    ]};
    c1.quizzes = [
      { id: "Q-1", title: "اختبار الوحدة 3", date: "2026-12-18", total: 20 },
      { id: "Q-2", title: "اختبار سريع — المتتابعات", date: "2026-12-24", total: 10 }
    ];
    c1.students[7].avatar = { type: "boy" };
    c1.students[1].avatar = { type: "girl" };
    c1.ratings = { "1001S1": { stars: 5, note: "ممتاز ومنظم" }, "1001S8": { stars: 3, note: "محتاج متابعة في الواجب" } };
    c1.requests = [
      { id: "RQ-1041", at: "2027-01-02T01:40:00", sender: "010 5555 1234", receiver: CFG.payments.vodafone, amount: 1200, method: "vodafone", student: "كريم مصطفى", studentId: "1001S8", status: "pending", proof: "receipt1.png" },
      { id: "RQ-1040", at: "2027-01-01T22:10:00", sender: "011 7777 8899", receiver: CFG.payments.etisalat, amount: 1200, method: "etisalat", student: "زياد صلاح", studentId: "1001S10", status: "pending", proof: "receipt2.png" },
      { id: "RQ-1039", at: "2027-01-01T18:02:00", sender: "012 1111 2222", receiver: CFG.payments.vodafone, amount: 1200, method: "vodafone", student: "ياسمين رأفت", studentId: "1001S9", status: "paid", proof: "receipt1.png", month: "نوفمبر" }
    ];

    const c2 = mkCard("EDU-1002", "تالتة ثانوي", "فيزياء", "أ. محمود الشريف", 1500, [
      ["مالك عادل", "010 2222 1111", 6],
      ["حبيبة طارق", "011 3333 2222", 5],
      ["أنس شوقي", "012 4444 3333", 4],
      ["روان سامح", "015 5555 4444", 3],
      ["طه إبراهيم", "010 6666 5555", 2],
      ["لمار وليد", "011 7777 6666", 1]
    ]);
    c2.posts = [
      { id: "P-101", kind: "اعلان", title: "مراجعة ليلة الامتحان", body: "المراجعة النهائية يوم الخميس ٨ م في القاعة الكبيرة. الحضور بالكارت.", audience: "all", at: "2027-01-01T19:00:00", pinned: true }
    ];
    c2.absent = ["1002S2"];
    c2.demo = true;
    c2.attendance = [{ id: "A-9", date: "2027-01-02", lesson: "مراجعة ليلة الامتحان", absent: ["1002S2"] }];
    c2.groupChat = { open: true, studentsCanTalk: false, messages: [
      { id: "G-9", at: "2027-01-01T19:00:00", from: "أ. محمود الشريف", role: "teacher", text: "المراجعة الخميس ٨ م — ممنوع الكلام في الجروب." }
    ]};
    c2.quizzes = [{ id: "Q-9", title: "اختبار الكهربية", date: "2026-12-20", total: 15 }];
    c2.ratings = { "1002S1": { stars: 5, note: "أقوى طالب في المجموعة" } };
    c2.requests = [
      { id: "RQ-1042", at: "2027-01-02T00:30:00", sender: "010 2222 1111", receiver: CFG.payments.vodafone, amount: 1500, method: "vodafone", student: "مالك عادل", studentId: "1002S1", status: "pending", proof: "receipt2.png" }
    ];

    [c1, c2].forEach(remapCard);
    return { cards: [c1, c2], activeId: c1.id, version: 2 };
  }

  let db = loadJSON(DKEY, null) || seed();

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
      price: (Number(st.price_piasters) || 5000) / 100,
      grace_days: (typeof st.grace_days === "number") ? st.grace_days : 3,
      orders: st.orders || [],
      known: !!c.subState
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
    let text, bg, fg, clickable = true;
    if (!s.known || s.active === null) { text = "الكارت لسه مش مفعّل — ادفع أول شهر"; bg = "rgba(231,201,126,.16)"; fg = "#F0DCA6"; }
    else if (s.active && (days === null || days > s.grace_days)) { text = "الكارت شغال — فاضل " + days + " يوم"; bg = "rgba(127,211,168,.14)"; fg = "#9FE7C0"; }
    else if (s.active) { text = "فاضل " + Math.max(0, days) + " يوم مهلة — ادفع " + s.price + " ج.م"; bg = "rgba(231,201,126,.2)"; fg = "#F0DCA6"; }
    else { text = "الاشتراك خلص — ادفع " + s.price + " ج.م عشان ترجع تشتغل"; bg = "rgba(240,167,167,.16)"; fg = "#F0A7A7"; }
    subSuspended = (s.known && s.active === false);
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
  // قفل المدرس لو الاشتراك خلص: أي دوسة تقول «تأكد من الاشتراك»
  document.addEventListener("click", (e) => {
    if (!subSuspended) return;
    if (e.target.closest("#subbar")) return;
    e.preventDefault(); e.stopPropagation();
    subToast("تأكد من الاشتراك — ادفع ٥٠ جنيه");
  }, true);
  document.addEventListener("DOMContentLoaded", () => {
    if (!SY) return;
    if (document.body.getAttribute("data-role") !== "teacher") return;
    paintSubBar();
    refreshSub().then(paintSubBar).catch(() => {});
    setInterval(() => { refreshSub().then(paintSubBar).catch(() => {}); }, 10 * 60 * 1000);
  });

  const subs = [];
  function save() { saveJSON(DKEY, db); subs.forEach(fn => fn()); }

  function active() {
    return db.cards.find(c => c.id === db.activeId) || db.cards[0];
  }

  // ---------- API ----------
  const api = {
    MONTHS, remote, monthDate, dateMonth, ensureCardOnServer,
    subscribe(fn) { subs.push(fn); return () => subs.splice(subs.indexOf(fn), 1); },

    // الكروت
    cards() { return db.cards.map(c => ({ id: c.id, name: c.name, grade: c.grade, subject: c.subject, teacher: c.teacher, fee: c.fee, students: c.students.length })); },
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
      const card = mkCard("EDU-" + (1000 + n), grade, subject, teacher, Number(fee) || settings.prices.cardMonthly, []);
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
      const c = active();
      c.payments[studentId] = c.payments[studentId] || {};
      c.payments[studentId][month] = !c.payments[studentId][month];
      save();
      syncRec({ t: "payment", slot: studentId, month: monthDate(month), paid: !!c.payments[studentId][month] });
      return c.payments[studentId][month];
    },
    collectAll(month) {
      const c = active(); let n = 0;
      c.students.forEach(s => {
        c.payments[s.id] = c.payments[s.id] || {};
        if (!c.payments[s.id][month]) { c.payments[s.id][month] = true; n++; syncRec({ t: "payment", slot: s.id, month: monthDate(month), paid: true }); }
      });
      save(); return n;
    },
    removeStudent(id) {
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
      const c = active();
      const seat = c.students.length + 1;
      const id = (window.Hisabi ? Hisabi.newSlotCode(c.id, seat) : slotCode(c.id, seat, seat - 1));
      c.students.push({ id, name, phone, paidCount: 0 });
      c.payments[id] = {};
      MONTHS.forEach(m => c.payments[id][m] = false);
      save();
      syncRec({ t: "slot", slot: id, seat_no: seat, active: true });
      return id;
    },

    sub() { return subOf(); },
    subDate(d) { return dstr(d); },
    refreshSub() { return refreshSub(); },
    async requestMonth(note, proofPath) {
      if (!SY) return { error: "المزامنة مش متاحة" };
      await ensureCardOnServer();
      const r = await SY.requestMonthly(note || "", proofPath || null);
      if (r && !r.error) await refreshSub();
      return r;
    },

    // ---------- الكارت التجريبي ----------
    isDemo() { return !!active().demo; },
    demoCount() { return db.cards.filter(c => c.demo).length; },
    removeDemo() {
      db.cards = db.cards.filter(c => !c.demo);
      if (!db.cards.length) {
        // نسيبه على كارت فاضي حقيقي بدل ما التطبيق يبقى من غير كارت
        const empty = mkCard("EDU-1001", "أولى ثانوي", "مادة", settings.branding.teacherPhone, settings.prices.cardMonthly, []);
        db.cards.push(empty);
      }
      db.activeId = db.cards[0].id;
      save();
      return { cards: db.cards.length };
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
      const c = active();
      c.expenses = c.expenses || [];
      const row = { id: "EX-" + Date.now(), title: String(title || "").trim(), amount: Number(amount) || 0, at: new Date().toISOString() };
      c.expenses.push(row); save(); return row;
    },
    removeExpense(id) {
      const c = active(); c.expenses = (c.expenses || []).filter(x => x.id !== id); save();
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
      const c = active();
      c.books = c.books || [];
      const row = { id: "BK-" + Date.now(), title: String(title || "").trim() || "كتاب", note: String(note || "").trim(), data, size: size || 0, at: new Date().toISOString() };
      c.books.push(row);
      try { save(); } catch (e) { c.books.pop(); return { error: "المساحة على الجهاز خلصت — امسح كتاب قديم" }; }
      return row;
    },
    removeBook(id) { const c = active(); c.books = (c.books || []).filter(x => x.id !== id); save(); },

    // ---------- كلام خاص مع كل طالب ----------
    privateOf(studentId) { return ((active().private || {})[studentId] || []).slice(); },
    sendPrivate(studentId, from, text) {
      const c = active();
      c.private = c.private || {};
      c.private[studentId] = c.private[studentId] || [];
      const row = { at: new Date().toISOString(), from: from || "teacher", text: String(text || "").trim() };
      if (!row.text) return { error: "اكتب رسالة" };
      c.private[studentId].push(row); save(); return row;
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
      const c = active();
      c.joinRequests = (c.joinRequests || []).map(r => r.id === id ? Object.assign({}, r, { status }) : r);
      save();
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
      const c = active();
      c.groupChat = c.groupChat || { open: true, studentsCanTalk: true, messages: [] };
      if (!c.groupChat.open) return { error: "الجروب مقفول" };
      if (role === "student" && !c.groupChat.studentsCanTalk) return { error: "المدرس قافل الكلام للطلاب" };
      const msg = { id: "G-" + (Date.now() % 100000), at: new Date().toISOString(), from, role, text };
      c.groupChat.messages.push(msg); save(); return { message: msg };
    },

    // الاختبارات
    quizzes() { return (active().quizzes || []).slice(); },

    // التقييمات (نجوم + ملاحظة) — بضغطة المدرس
    ratings() { return Object.assign({}, active().ratings || {}); },
    setRating(studentId, stars, note) {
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
      syncRec({ t: "message", body: row.title + ": " + row.body });
      return row;
    },
    removePost(id) { const c = active(); c.posts = c.posts.filter(p => p.id !== id); save(); },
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

  // الثيم والاسم من إعدادات الأدمن (بتتغيّر من غير تحديث التطبيق)
  try {
    const b = settings.branding || {};
    if (b.primary) document.documentElement.style.setProperty("--primary", b.primary);
    if (b.gold) document.documentElement.style.setProperty("--gold", b.gold);
  } catch (e) {}

  return api;
})();
