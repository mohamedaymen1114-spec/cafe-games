// ============================================================
//  share.js — تصدير واستيراد الكارت (بدون أي سيرفر)
//  · ملف الطلاب: من غير أسماء ولا أرقام — حالة الدفع بالكود بس
//  · نسخة المدرس الكاملة: كل حاجة (باك أب / نقل جهاز) — متبعتش لحد
// ============================================================
const CardShare = (() => {
  const SKEY = "educards.shared.v1";

  const load = () => { try { const r = localStorage.getItem(SKEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } };
  const save = v => { try { localStorage.setItem(SKEY, JSON.stringify(v)); } catch (e) {} };
  const dstr = d => new Date(d).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long" });

  // ---------- بناء الملفات ----------
  function studentFile() {
    const card = Store.card();
    const students = Store.students();
    const codes = students.map(s => s.id);                 // الأكواد بس — من غير أسماء
    const payments = {};
    students.forEach(s => {
      const m = {};
      Store.MONTHS.forEach(x => { if (Store.isPaid(s.id, x)) m[x] = true; });
      payments[s.id] = m;
    });
    // رسايل الجروب: اسم الطالب بيتحوّل لكوده — مفيش أسماء في الملف
    const nameToCode = {};
    students.forEach(s => { nameToCode[s.name] = s.id; });
    const gc = Store.groupChat();
    const safeChat = {
      open: gc.open, studentsCanTalk: gc.studentsCanTalk,
      messages: (gc.messages || []).map(m => Object.assign({}, m, {
        from: m.role === "student" ? (nameToCode[m.from] || "طالب") : m.from
      }))
    };
    const attendance = Store.attendanceLog().map(r => ({ date: r.date, lesson: r.lesson, absent: (r.absent || []).slice() }));
    return {
      v: 1, kind: "card-share", exportedAt: new Date().toISOString(),
      card: { id: card.id, name: card.name, grade: card.grade, subject: card.subject, teacher: card.teacher, fee: card.fee, currency: card.currency, groupLink: Store.groupLink() },
      posts: Store.posts(), quizzes: Store.quizzes(), attendance, payments, codes,
      groupChat: safeChat
    };
  }

  function teacherBackup() {
    return {
      v: 1, kind: "teacher-backup", exportedAt: new Date().toISOString(),
      settings: Store.settings(),
      cards: Store.exportCards()
    };
  }

  function download(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  // مشاركة الملف نفسه (لو الجهاز بيدعم) — وإلا بينزل ويتفتح واتساب
  async function share(obj, filename) {
    try {
      const blob = new Blob([JSON.stringify(obj, null, 1)], { type: "application/json" });
      const file = new File([blob], filename, { type: "application/json" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "كارت حسابي", text: "كارتك على حسابي" });
        return { shared: true };
      }
    } catch (e) { /* المستخدم قفل المشاركة */ }
    download(obj, filename);
    return { shared: false };
  }

  function readFile(file, cb) {
    const r = new FileReader();
    r.onload = () => {
      try { cb(null, JSON.parse(r.result)); } catch (e) { cb("الملف مش مقروء"); }
    };
    r.readAsText(file);
  }

  // ---------- استيراد عند الطالب ----------
  function openShared(json, code) {
    if (!json || json.kind !== "card-share") return { error: "الملف ده مش ملف كارت" };
    const c = String(code || "").trim();
    if (json.codes && json.codes.indexOf(c) < 0) return { error: "الكود مش موجود في الملف — راجع المدرس" };
    save({ data: json, code: c, at: new Date().toISOString() });
    return { ok: true, code: c };
  }

  function current() { return load(); }

  // ---------- واجهة زي Store للطالب ----------
  function api() {
    const sh = load(); if (!sh) return null;
    const d = sh.data, my = sh.code;
    const paidMonths = (d.payments && d.payments[my]) || {};
    const fee = d.card.fee || 0;
    const cur = d.card.currency || "ج.م";
    return {
      MONTHS: Store.MONTHS,
      isShared: true,
      code: my,
      card() { return Object.assign({}, d.card, { currency: cur }); },
      me() { return { id: my, name: "", phone: "" }; },
      students() { return []; },
      isPaid(month) { return !!paidMonths[month]; },
      paidCount() { return Store.MONTHS.filter(m => paidMonths[m]).length; },
      postsFor() { return (d.posts || []).slice(); },
      quizzes() { return (d.quizzes || []).slice(); },
      attendanceOf() { return (d.attendance || []).filter(r => (r.absent || []).indexOf(my) >= 0); },
      groupLink() { return d.card.groupLink || ""; },
      groupChat() { return d.groupChat || { open: true, studentsCanTalk: false, messages: [] }; },
      sendGroupMessage() { return { error: "التعديل بيجي من ملف جديد من المدرس" }; },
      isBlocked() { return false; },
      settings() { return Store.settings(); },
      paidMonthsMap() { return paidMonths; }
    };
  }

  return { studentFile, teacherBackup, download, share, readFile, openShared, current, api, dstr };
})();
