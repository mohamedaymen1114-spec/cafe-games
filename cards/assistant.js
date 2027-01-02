// ============================================================
//  assistant.js — المساعد الذكي
//  كل إجابة محسوبة من بيانات الكارت نفسه (مفيش API مدفوع ولا مفتاح).
//  قاعدة صارمة: مفيش رسالة بتطلع من غير ضغطة «ابعت» من المدرس.
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const K = window.CardKit || {};
  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + ((CFG.prices && CFG.prices.currency) || "ج.م");
  const nP = n => n === 1 ? "طالب واحد" : n === 2 ? "طالبين" : (n >= 3 && n <= 10) ? n + " طلاب" : n + " طالب";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = Store.MONTHS;
  const cur = CFG.currentMonth;

  let thread = [];        // { who: "me"|"bot", html }
  let pickMode = null;    // { ids:Set, draft } لشاشة إرسال المتأخرين
  let text = "";

  function toast(t) {
    const el = $("#toast"); if (!el) return;
    el.textContent = t; el.classList.add("on");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 2000);
  }

  // ---------- أدوات حسابية ----------
  const students = () => Store.students();
  const fee = () => Number(Store.card().fee) || 0;
  const unpaid = () => students().filter(s => !Store.isPaid(s.id, cur));
  const absents = () => {
    const lessons = (Store.attendanceLog ? Store.attendanceLog().length : 0);
    return students().map(s => ({ s, n: Store.attendanceOf(s.id).length, lessons }))
      .filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  };
  const gradesAvg = (sid) => {
    const gs = Store.grades();
    let got = 0, max = 0;
    gs.forEach(g => { const v = g.scores ? g.scores[sid] : undefined; if (typeof v === "number" && g.max) { got += v; max += Number(g.max); } });
    return max ? { pct: Math.round(got / max * 100), got, max } : null;
  };

  // ---------- ١) خطة النهارده ----------
  function answerPlan() {
    const st = students();
    if (!st.length) return `<div>لسه مفيش طلاب على الكارت. ضيف أول طالب وبعدها هبدأ أرتّب لك يومك.</div>`;
    const late = unpaid();
    const gs = Store.grades();
    const missing = gs.filter(g => Object.keys(g.scores || {}).length < st.length);
    const ab = absents().slice(0, 2);
    const top = Store.ranking().slice(0, 1)[0];
    const step = Store.prefs().curriculumStep || "";
    const items = [];
    if (late.length) items.push(`كلّم <b>${nP(late.length)}</b> لسه مدفعوش ${cur} — إجمالي ${money(late.length * fee())}.`);
    if (missing.length) items.push(`سجّل درجات <b>${missing.length}</b> امتحان ناقص (${missing.slice(0, 2).map(g => esc(g.title)).join(" · ")}).`);
    if (ab.length) items.push(`تابع <b>${esc(ab.map(x => x.s.name).join(" و "))}</b> — أكتر غياب.`);
    if (top && top.ex.total) items.push(`اطمن على <b>${esc(top.name)}</b> — الأول بمؤشر ${top.ex.total}%.`);
    if (step) items.push(`المنهج: إنت واقف عند <b>${esc(step)}</b>.`);
    if (!items.length) items.push("كل حاجة متسجلة — مفيش حاجة ناقصة النهارده.");
    return `<div style="font-weight:800;color:#FFF6DE;margin-bottom:6px">خطة النهارده</div>
      <ol style="margin:0;padding-inline-start:16px;line-height:2">${items.map(i => `<li>${i}</li>`).join("")}</ol>`;
  }

  // ---------- ٢) المتأخرين ----------
  function answerLate() {
    const late = unpaid();
    if (!late.length) return `<div>مفيش حد متأخر في ${cur} — كل الطلاب مدفوعين.</div>`;
    const rows = late.map(s => `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06)">
      <div style="flex:1;min-width:0"><div style="font-size:10px;font-weight:700;color:#E4EEE8">${esc(s.name)}</div>
      <div class="num" dir="ltr" style="font-size:8px;color:#8CA69C">${esc(s.phone || "")}</div></div>
      <div class="num" style="font-size:9px;color:#F0A7A7">${money(fee())}</div></div>`).join("");
    return `<div style="font-weight:800;color:#FFF6DE;margin-bottom:6px">${nP(late.length)} لسه مدفعوش ${cur} — ${money(late.length * fee())}</div>
      ${rows}
      <div style="margin-top:8px"><span class="mini" data-act="late-send" style="display:inline-block;padding:8px 12px;border-radius:11px;background:linear-gradient(160deg,#FCEBC2,#E4BC66 45%,#B5852F);color:#12261D;font-weight:900">جهّز رسالة للمتأخرين</span></div>`;
  }

  // ---------- ٣) تحليل الامتحانات ----------
  function answerExams() {
    const gs = Store.grades();
    if (!gs.length) return `<div>مفيش امتحانات متسجلة لسه. من «التفوق» تقدر تضيف امتحان وتكتب درجات الطلاب، وبعدها أحلّلك النتايج هنا.</div>`;
    const blocks = gs.map(g => {
      const vals = Object.keys(g.scores || {}).map(k => ({ id: k, v: Number(g.scores[k]) }))
        .filter(x => typeof x.v === "number").sort((a, b) => b.v - a.v);
      if (!vals.length) return `<div style="margin-bottom:8px"><b>${esc(g.title)}</b> — لسه مفيش درجات.</div>`;
      const avg = Math.round(vals.reduce((a, x) => a + x.v, 0) / vals.length);
      const pct = Math.round(avg / Number(g.max) * 100);
      const name = id => (students().find(s => s.id === id) || {}).name || "طالب";
      const weak = vals.slice(-2).reverse();
      return `<div style="margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.07)">
        <div><b>${esc(g.title)}</b> · من ${g.max} · ${vals.length}/${students().length} درجة</div>
        <div style="margin-top:4px">المتوسط <b>${avg}</b> (${pct}%) · أعلى ${vals[0].v} (${esc(name(vals[0].id))}) · أقل ${vals[vals.length - 1].v}</div>
        <div style="margin-top:3px;color:#F0DCA6">محتاجين متابعة: ${weak.map(x => esc(name(x.id)) + " " + x.v).join(" · ")}</div>
      </div>`;
    }).join("");
    return `<div style="font-weight:800;color:#FFF6DE;margin-bottom:6px">تحليل الامتحانات</div>${blocks}`;
  }

  // ---------- ٤) وقفت فين ----------
  function answerWhere() {
    const step = Store.prefs().curriculumStep || "";
    const lessons = Store.attendanceLog ? Store.attendanceLog().length : 0;
    return `<div style="font-weight:800;color:#FFF6DE;margin-bottom:6px">المنهج — وقفت فين</div>
      <div>${step ? `إنت واقف عند: <b>${esc(step)}</b>` : "لسه مسجلتش وقفت فين."}</div>
      <div style="margin-top:4px;color:#8CA69C">حصص مسجلة: ${lessons}</div>
      <div style="margin-top:8px;display:flex;gap:6px">
        <input id="step-in" value="${esc(step)}" placeholder="مثلاً: الوحدة ٣ — الدرس ٢" style="flex:1;height:34px;border-radius:10px;padding:0 10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#EAF3EE;font-family:inherit;font-size:10px">
        <span class="mini" data-act="step-save" style="padding:8px 12px;border-radius:10px">حفظ</span>
      </div>`;
  }

  // ---------- ٥) سؤال عن طالب ----------
  function findStudent(q) {
    const t = String(q || "").trim();
    if (!t) return null;
    return students().find(s => s.name && s.name.indexOf(t) >= 0)
      || students().find(s => String(s.phone || "").indexOf(t) >= 0)
      || students().find(s => String(s.id || "").toUpperCase().indexOf(t.toUpperCase()) >= 0)
      || null;
  }
  function answerStudent(s) {
    if (!s) return `<div>مش لاقي الطالب ده. اكتب أول حروف من اسمه أو رقمه.</div>`;
    const paid = MONTHS.filter(m => Store.isPaid(s.id, m)).length;
    const abs = Store.attendanceOf(s.id).length;
    const g = gradesAvg(s.id);
    const ex = Store.excellence(s.id);
    const r = Store.ratings()[s.id];
    const due = MONTHS.slice(0, MONTHS.indexOf(cur) + 1).filter(m => !Store.isPaid(s.id, m));
    return `<div style="font-weight:800;color:#FFF6DE;margin-bottom:6px">${esc(s.name)}</div>
      <div>مدفوع <b>${paid}/12</b> · ${due.length ? `<span style="color:#F0A7A7">متأخر: ${due.join(" · ")}</span>` : `<span style="color:#9FE7C0">مفيش متأخرات</span>`}</div>
      <div style="margin-top:3px">غياب: <b>${abs}</b> · الدرجات: <b>${g ? g.pct + "%" : "لسه"}</b> · التقييم: <b>${r && r.stars ? r.stars + "/5" : "—"}</b></div>
      <div style="margin-top:3px">مؤشر التفوق: <b style="color:${ex.level.color}">${ex.total}% — ${ex.level.name}</b></div>
      <div style="margin-top:8px"><a class="mini" href="https://wa.me/2${String(s.phone || "").replace(/\D/g, "")}?text=${encodeURIComponent("أهلاً " + s.name + "،")}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block;padding:7px 11px;border-radius:10px">كلّمه واتساب</a></div>`;
  }

  // ---------- ٦) الاشتراك ----------
  function answerSub() {
    const s = Store.sub();
    const days = s.days_left;
    const st = Store.card();
    let line;
    if (!s.known || s.active === null) line = "الكارت لسه مش متفعّل على السيرفر.";
    else if (s.active && (days === null || days > s.grace_days)) line = `الكارت شغال — فاضل <b>${days}</b> يوم.`;
    else if (s.active) line = `فاضل <b>${Math.max(0, days)}</b> يوم مهلة — جدّد ${money(s.price)}.`;
    else line = `الاشتراك خلص — محتاج ${money(s.price)} عشان يشتغل تاني.`;
    return `<div style="font-weight:800;color:#FFF6DE;margin-bottom:6px">اشتراك الكارت</div>
      <div>${line}</div>
      <div style="margin-top:3px;color:#8CA69C">الكارت ${esc(st.id)} · ${money(s.price)} في الشهر · مهلة ${s.grace_days} يوم</div>
      <div style="margin-top:8px"><a class="mini" href="topup.html" style="text-decoration:none;display:inline-block;padding:7px 11px;border-radius:10px">اشحن رصيدك</a></div>`;
  }

  // ---------- توجيه السؤال ----------
  function route(q) {
    const t = String(q || "").trim();
    if (!t) return answerPlan();
    const low = t.toLowerCase();
    if (/خطة|يومي|النهارده|اعمل ايه/.test(t)) return answerPlan();
    if (/متأخر|مدفعوش|فلوس|تحصيل|دفع/.test(t)) return answerLate();
    if (/امتحان|درجات|نتايج|تحليل/.test(t)) return answerExams();
    if (/منهج|وقفت|وصلت فين/.test(t)) return answerWhere();
    if (/اشتراك|تجديد|رصيد|شهر/.test(t)) return answerSub();
    if (/اوائل|أوائل|ترتيب|متفوق/.test(t)) {
      const top = Store.ranking().slice(0, 3);
      return top.length ? `<div style="font-weight:800;color:#FFF6DE;margin-bottom:6px">أوائل الكارت</div>` +
        top.map((r, i) => `<div>${i + 1}. <b>${esc(r.name)}</b> — ${r.ex.total}% (${r.ex.level.name})</div>`).join("") +
        `<div style="margin-top:6px"><a class="mini" href="top.html" style="text-decoration:none">شوف الترتيب كله</a></div>`
        : `<div>لسه مفيش بيانات كفاية للترتيب.</div>`;
    }
    const s = findStudent(t);
    if (s) return answerStudent(s);
    return `<div>مش فاهم السؤال ده. جرّب: «خطة النهارده» · «مين متأخر» · «حلّل الامتحانات» · «وقفت فين» · «اشتراكي» — أو اكتب اسم طالب.</div>`;
  }

  // ---------- إرسال المتأخرين (بموافقة) ----------
  function sendScreen() {
    const late = unpaid();
    const picked = new Set(late.map(s => s.id));
    const phone = (Store.settings().payments && Store.settings().payments.vodafone) || Store.settings().branding.teacherPhone || "";
    const draft = `أهلاً، فاضل اشتراك ${cur} (${money(fee())}). تقدر تحوّله فودافون كاش على ${phone} وتبعتلي صورة التحويل، وأنا أسجّله على طول. شكراً!`;
    screen.innerHTML = `
      <div class="sect" style="margin:2px 20px 8px 20px"><h3>رسالة للمتأخرين</h3><span class="more">${late.length}</span></div>
      <div style="margin:0 16px">
        <div class="msgbox" contenteditable="true" id="draft">${draft}</div>
        <div class="gate" style="display:flex;align-items:center;gap:9px;padding:10px 12px;border-radius:13px;margin-top:9px;background:rgba(231,201,126,.1);border:1px solid rgba(231,201,126,.32);font-size:9.5px;color:#F0DCA6">مفيش رسالة بتطلع لوحدها — لازم تدوس «ابعت» لكل واحد.</div>
      </div>
      <div class="panel" style="margin:10px 16px;padding:4px 13px">
        ${late.map(s => `<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div style="flex:1"><div style="font-size:10.5px;font-weight:700;color:#E4EEE8">${esc(s.name)}</div>
          <div class="num" dir="ltr" style="font-size:8px;color:#8CA69C">${esc(s.phone || "")}</div></div>
          <a class="mini" data-one="${esc(s.id)}" style="text-decoration:none;border-color:rgba(127,211,168,.5);color:#9FE7C0">ابعت له</a>
        </div>`).join("")}
      </div>
      <div style="display:flex;gap:9px;margin:0 16px 20px">
        <div class="btn btn-ghost" style="flex:1" id="back"><span>رجوع</span></div>
        <div class="btn btn-gold" style="flex:1.4" id="all"><span>افتح واتساب للكل</span></div>
      </div>`;

    const body = () => ($("#draft").innerText || "").trim();
    screen.querySelectorAll("[data-one]").forEach(el => el.onclick = () => {
      const s = late.find(x => x.id === el.dataset.one);
      if (!s) return;
      window.open(K.wa ? K.wa(s.phone, body()) : "https://wa.me/2" + String(s.phone || "").replace(/\D/g, ""), "_blank");
      toast("اتفتح واتساب — ابعت من عندك");
    });
    $("#all").onclick = () => {
      late.forEach((s, i) => setTimeout(() => {
        window.open(K.wa ? K.wa(s.phone, body()) : "https://wa.me/2" + String(s.phone || "").replace(/\D/g, ""), "_blank");
      }, i * 350));
      toast("بيتفتح واتساب لكل واحد — كل واحد بضغطة إرسال منك");
    };
    $("#back").onclick = () => render();
  }

  // ---------- الرسم ----------
  function render() {
    const st = Store.card();
    const chips = [["خطة النهارده", "plan"], ["مين متأخر", "late"], ["حلّل الامتحانات", "exams"],
      ["وقفت فين", "where"], ["اشتراكي", "sub"], ["أوائل الكارت", "top"]];
    screen.innerHTML = `
      <div class="panel" style="margin:0 16px 10px;padding:12px 13px">
        <div style="display:flex;align-items:center;gap:9px">
          <span style="display:block;width:18px;height:18px">${K.ico ? K.ico("spark", 18) : ""}</span>
          <div style="flex:1;font-size:11px;font-weight:800;color:#FFF6DE">أهلاً${st.teacher ? " يا " + esc(st.teacher) : ""} — إيه اللي تحبه النهارده؟</div>
        </div>
        <div style="font-size:8.5px;color:#8CA69C;margin-top:4px">كل اللي تحت محسوب من بيانات الكارت نفسه — مش تخمين.</div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px">
        ${chips.map(([label, act]) => `<span class="mini" data-act="${act}" style="flex:0 0 auto;padding:7px 11px;border-radius:11px">${label}</span>`).join("")}
      </div>

      <div id="thread" style="margin:0 16px">
        ${thread.length ? thread.map(m => `<div class="bub ${m.who === "me" ? "me" : "them"}" style="${m.who === "bot" ? "max-width:100%;margin-left:0" : ""}">${m.html}</div>`).join("")
          : `<div class="bub them" style="max-width:100%;margin-left:0">${answerPlan()}</div>`}
      </div>

      <div style="margin:12px 16px 20px">
        <div class="in" style="min-height:42px"><input id="q" placeholder="اسأل عن طالب أو حاجة في الكارت"></div>
        <div class="btn btn-gold" id="ask" style="margin-top:8px"><span>اسأل المساعد</span></div>
      </div>`;

    const ask = (q, act, label) => {
      const question = q || label || "";
      let html;
      if (act === "late-send") { sendScreen(); return; }
      if (act) html = act === "plan" ? answerPlan() : act === "late" ? answerLate() : act === "exams" ? answerExams()
        : act === "where" ? answerWhere() : act === "sub" ? answerSub() : route(question || "اوائل");
      else html = route(question);
      thread.push({ who: "me", html: esc(question || "خطة النهارده") });
      thread.push({ who: "bot", html });
      render();
      const t = $("#thread"); if (t) t.scrollIntoView({ block: "end" });
    };

    screen.querySelectorAll("[data-act]").forEach(el => el.onclick = () => ask("", el.dataset.act, el.textContent.trim()));
    const q = $("#q");
    const submit = () => {
      const v = (q.value || "").trim();
      if (!v) return;
      ask(v);
    };
    $("#ask").onclick = submit;
    q.onkeydown = e => { if (e.key === "Enter") submit(); };

    // أزرار جوه الإجابات
    screen.querySelectorAll("[data-act='late-send']").forEach(el => el.onclick = () => sendScreen());
    screen.querySelectorAll("[data-act='step-save']").forEach(el => el.onclick = () => {
      const v = ($("#step-in").value || "").trim();
      Store.setPref("curriculumStep", v);
      toast(v ? "اتحفظ — إنت واقف عند " + v : "اتشال");
    });
  }

  render();
  if (Store.subscribe) Store.subscribe(() => { if (!pickMode) render(); });
})();
