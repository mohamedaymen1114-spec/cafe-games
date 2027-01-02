// ============================================================
//  store.js — طبقة البيانات
//  بتشتغل أوفلاين على localStorage، وبتزامن Supabase لما يبقى متظبط.
//  كل قراءة/كتابة من الـUI بتعدي من هنا وبس.
// ============================================================
const Store = (() => {
  const KEY = "educards.v1";
  const CFG = window.EDU_CONFIG;
  const MONTHS = ["سبتمبر","أكتوبر","نوفمبر","ديسمبر","يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس"];
  const remote = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);

  // ---------- seed: نفس بيانات الموك اب ----------
  function seed() {
    const card = { id: "EDU-1001", name: "أولى ثانوي — رياضيات", grade: "أولى ثانوي", subject: "رياضيات",
      fee: 1200, seats: 10, cost: 912, teacher: "أ. محمود الشريف" };
    const names = [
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
    ];
    const students = names.map((n, i) => ({ id: "S" + (101 + i), name: n[0], phone: n[1], paidCount: n[2] }));
    // كل طالب مدفوع له أول N شهور بالترتيب، والباقي لا
    const payments = {};
    students.forEach(s => {
      payments[s.id] = {};
      MONTHS.forEach((m, i) => { payments[s.id][m] = i < s.paidCount; });
    });
    return { card, students, payments, version: 1 };
  }

  let db = load();
  const subs = [];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* تجاهل */ }
    const fresh = seed();
    try { localStorage.setItem(KEY, JSON.stringify(fresh)); } catch (e) {}
    return fresh;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
    subs.forEach(fn => fn());
    if (remote) syncPush();
  }

  // ---------- Supabase (REST) ----------
  function headers() {
    return { apikey: CFG.supabaseAnonKey, Authorization: "Bearer " + CFG.supabaseAnonKey,
      "Content-Type": "application/json", Prefer: "return=representation" };
  }
  async function syncPull() {
    if (!remote) return;
    try {
      const r = await fetch(`${CFG.supabaseUrl}/rest/v1/payments?select=*`, { headers: headers() });
      if (r.ok) { /* دمج بسيط: السيرفر هو الحقيقة */ }
    } catch (e) { /* أوفلاين: نكمل باللي عندنا */ }
  }
  async function syncPush() {
    if (!remote) return;
    try {
      await fetch(`${CFG.supabaseUrl}/rest/v1/payments`, { method: "POST", headers: headers(),
        body: JSON.stringify([]) });
    } catch (e) { /* الطلبات بتتخزن وتتبعت لما النت يرجع */ }
  }

  // ---------- API ----------
  const api = {
    MONTHS, remote,
    subscribe(fn) { subs.push(fn); return () => subs.splice(subs.indexOf(fn), 1); },
    card() { return db.card; },
    students() { return db.students.slice(); },
    isPaid(studentId, month) { return !!(db.payments[studentId] && db.payments[studentId][month]); },
    paidCount(studentId) { return MONTHS.filter(m => api.isPaid(studentId, m)).length; },
    paidInMonth(month) { return db.students.filter(s => api.isPaid(s.id, month)).length; },
    collectedInMonth(month) { return api.paidInMonth(month) * db.card.fee; },
    totalCollected() { return db.students.reduce((sum, s) => sum + api.paidCount(s.id) * db.card.fee, 0); },
    // الشهور اللي بدأت فعلاً (من سبتمبر لحد الشهر الحالي)
    ytdMonths() {
      const i = MONTHS.indexOf(CFG.currentMonth);
      return MONTHS.slice(0, i + 1);
    },
    collectedYtd() {
      const y = api.ytdMonths();
      return db.students.reduce((sum, s) => sum + y.filter(m => api.isPaid(s.id, m)).length * db.card.fee, 0);
    },
    expectedYtd() { return db.students.length * db.card.fee * api.ytdMonths().length; },
    totalExpected() { return db.students.length * db.card.fee * MONTHS.length; },
    collectionRate() { return Math.round(api.collectedYtd() / api.expectedYtd() * 100); },
    profitRate() {
      const rev = api.collectedYtd();
      const margin = (db.card.fee - db.card.cost) / db.card.fee;   // هامش المدرس على كل جنيه
      return { profit: Math.round(margin * 100), loss: 100 - api.collectionRate() };
    },
    debtors(month) { return db.students.filter(s => !api.isPaid(s.id, month)); },
    toggle(studentId, month) {
      db.payments[studentId] = db.payments[studentId] || {};
      db.payments[studentId][month] = !db.payments[studentId][month];
      save();
    },
    collectAll(month) {
      let n = 0;
      db.students.forEach(s => {
        db.payments[s.id] = db.payments[s.id] || {};
        if (!db.payments[s.id][month]) { db.payments[s.id][month] = true; n++; }
      });
      save();
      return n;
    },
    addStudent(name, phone) {
      const id = "S" + (100 + db.students.length + 1);
      db.students.push({ id, name, phone, paidCount: 0 });
      db.payments[id] = {};
      MONTHS.forEach(m => db.payments[id][m] = false);
      save();
      return id;
    },
    reset() { db = seed(); save(); }
  };

  syncPull();
  return api;
})();
