// ============================================================
//  templates.js — قوالب رسايل جاهزة (دفع، غياب، امتحان، عام)
//  كل قالب بيتعبّى باسم الطالب تلقائيًا، والبعث واتساب بضغطة.
//  القوالب بتتحفظ في إعدادات الكارت، فبتفضل مع الباك أب.
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const S = Store;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const MONTH = CFG.currentMonth || "";

  const DEFAULTS = [
    { id: "t-pay", cat: "دفع", name: "تذكير بالدفع",
      text: "أهلاً {اسم}، فاضل {المبلغ} على شهر {الشهر} في كارت {المادة}.\nلو حوّلت، ابعتلي صورة التحويل وأنا أعلّمه في الحال." },
    { id: "t-abs", cat: "غياب", name: "غياب النهارده",
      text: "{اسم} كان غايب النهارده في حصة {المادة}.\nالحصة اللي فاتت اتراجعت، ولو حابب أعيدله اللي فاته كلمني." },
    { id: "t-exam", cat: "امتحان", name: "تنبيه امتحان",
      text: "امتحان {المادة} جاي على اللي خدناه في آخر باب.\nراجع الأمثلة كويس، وأي حاجة واقفة معاك اكتبها هنا." },
    { id: "t-wel", cat: "عام", name: "ترحيب بطالب جديد",
      text: "أهلاً {اسم} في كارت {المادة} — {المدرس}.\nمواعيد الحصص هتوصلك هنا، وأي حاجة محتاجها كلمني في أي وقت." },
    { id: "t-top", cat: "عام", name: "تشجيع على نتيجة حلوة",
      text: "برافو {اسم}! نتيجتك في {المادة} كانت من أحسن النتائج.\nكمّل كده." },
    { id: "t-late", cat: "غياب", name: "متابعة تأخير",
      text: "{اسم} اتأخر النهارده، حبيت أطمن إنه بخير." }
  ];

  function saved() {
    const st = S.settings();
    return Array.isArray(st.templates) ? st.templates : null;
  }
  function all() {
    const s = saved();
    if (!s) return DEFAULTS.map(t => Object.assign({}, t));
    // القوالب الافتراضية اللي المستخدم ممسحهاش + اللي كتبه
    return s;
  }
  function persist(list) { S.saveSettings({ templates: list }); }

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1700);
  }

  function card() { return S.card ? S.card() : {}; }
  function fill(text, st) {
    const c = card();
    const fee = Number(c.fee) || 0;
    const cur = (CFG.prices && CFG.prices.currency) || "ج.م";
    const out = String(text)
      .replace(/\{اسم\}/g, st ? st.name : "الطالب")
      .replace(/\{المادة\}/g, c.subject || c.name || "")
      .replace(/\{الصف\}/g, c.grade || "")
      .replace(/\{الكارت\}/g, c.name || "")
      .replace(/\{المدرس\}/g, c.teacher || "")
      .replace(/\{الشهر\}/g, MONTH)
      .replace(/\{المبلغ\}/g, fee ? fee.toLocaleString("en-US") + " " + cur : cur);
    return out;
  }

  let filter = "الكل";
  let editing = null;

  function render() {
    const list = all();
    const cats = ["الكل"].concat([...new Set(list.map(t => t.cat || "عام"))]);
    const shown = filter === "الكل" ? list : list.filter(t => (t.cat || "عام") === filter);

    screen.innerHTML = `
      <div class="chips2">${cats.map(c => `<div class="chip2 ${c === filter ? "on" : ""}" data-cat="${c}">${c}</div>`).join("")}</div>

      <div class="sect" style="margin:14px 20px 8px 20px"><h3>جاهزة للإرسال</h3><span class="more">${shown.length} قالب</span></div>

      ${shown.map(t => `<div class="tpl" data-id="${t.id}">
        <div class="h">
          <div class="n">${t.name}</div>
          <div style="font-size:8.5px;font-weight:800;color:#F0DCA6;background:rgba(231,201,126,.13);border:1px solid rgba(231,201,126,.3);padding:2px 8px;border-radius:7px">${t.cat || "عام"}</div>
        </div>
        ${editing === t.id
          ? `<textarea data-edit="${t.id}">${t.text.replace(/</g, "&lt;")}</textarea>
             <div class="acts"><div class="mini gold" data-save="${t.id}">حفظ</div><div class="mini" data-cancel="1">إلغاء</div></div>`
          : `<div class="b">${fill(t.text, S.students()[0] || null).replace(/</g, "&lt;")}</div>
             <div class="acts">
               <div class="mini gold" data-wa="${t.id}">واتساب</div>
               <div class="mini" data-copy="${t.id}">نسخ</div>
               <div class="mini" data-editbtn="${t.id}">تعديل</div>
               <div class="mini del" data-del="${t.id}">حذف</div>
             </div>`}
      </div>`).join("")}

      <div style="margin:12px 16px 20px">
        <div class="btn btn-ghost" id="new" style="height:44px;border-radius:14px"><span>+ قالب جديد</span></div>
        <div style="font-size:8.5px;color:#7E948B;margin-top:8px;line-height:1.9;text-align:center">
          المتغيرات اللي بتتعبّى لوحدها: {اسم} · {المادة} · {الصف} · {الشهر} · {المبلغ} · {المدرس}
        </div>
      </div>`;

    screen.querySelectorAll("[data-cat]").forEach(el => el.onclick = () => { filter = el.dataset.cat; render(); });
    screen.querySelectorAll("[data-wa]").forEach(el => el.onclick = () => pick(el.dataset.wa));
    screen.querySelectorAll("[data-copy]").forEach(el => el.onclick = () => copy(el.dataset.copy));
    screen.querySelectorAll("[data-editbtn]").forEach(el => el.onclick = () => { editing = el.dataset.editbtn; render(); });
    screen.querySelectorAll("[data-cancel]").forEach(el => el.onclick = () => { editing = null; render(); });
    screen.querySelectorAll("[data-save]").forEach(el => el.onclick = () => {
      const ta = screen.querySelector(`[data-edit="${el.dataset.save}"]`);
      const list2 = all().map(t => t.id === el.dataset.save ? Object.assign({}, t, { text: ta.value }) : t);
      persist(list2); editing = null; render(); toast("اتحفظ القالب");
    });
    screen.querySelectorAll("[data-del]").forEach(el => el.onclick = () => {
      persist(all().filter(t => t.id !== el.dataset.del)); render(); toast("اتمسح القالب");
    });
    $("#new").onclick = () => {
      const id = "t-" + Date.now().toString(36);
      persist(all().concat([{ id, cat: "عام", name: "قالب جديد", text: "اكتب رسالتك هنا… {اسم}" }]));
      editing = id; filter = "الكل"; render(); toast("اكتب القالب واحفظه");
    };
  }

  function copy(id) {
    const t = all().find(x => x.id === id); if (!t) return;
    const txt = fill(t.text, S.students()[0] || null);
    try {
      navigator.clipboard.writeText(txt).then(() => toast("اتنسخ"), () => fallbackCopy(txt));
    } catch (e) { fallbackCopy(txt); }
  }
  function fallbackCopy(txt) {
    const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta);
    ta.select(); try { document.execCommand("copy"); toast("اتنسخ"); } catch (e) { toast("مش قادر ينسخ"); }
    document.body.removeChild(ta);
  }

  // اختيار الطالب بعدين واتساب
  function pick(id) {
    const t = all().find(x => x.id === id); if (!t) return;
    const list = S.students();
    if (!list.length) return toast("مفيش طلاب في الكارت ده");
    $("#sheetbox").innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
        <div style="font-size:12.5px;font-weight:800;color:#FFF6DE">ابعت لمين؟</div>
        <div class="mini" id="shclose">إلغاء</div>
      </div>
      <div style="font-size:8.5px;color:#8CA69C;margin-bottom:10px">«${t.name}» — الرسالة بتتعبّى باسم كل طالب لوحده</div>
      ${list.map(s => {
        const ph = String(s.phone || "").replace(/\D/g, "");
        const ok = ph.length >= 10;
        return `<div class="row" data-send="${s.id}" style="display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:13px;margin-bottom:7px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);cursor:pointer">
          <div style="flex:1"><div style="font-size:11px;font-weight:700;color:#EAF3EE">${s.name}</div>
          <div class="num" dir="ltr" style="font-size:8.5px;color:${ok ? "#8CA69C" : "#F0A48C"};margin-top:2px">${ok ? ph : "مفيش رقم"}</div></div>
          <div class="mini ${ok ? "gold" : ""}" style="padding:5px 10px">${ok ? "واتساب" : "مش متاح"}</div>
        </div>`;
      }).join("")}`;
    $("#sheet").classList.add("on");
    $("#shclose").onclick = () => $("#sheet").classList.remove("on");
    $("#sheet").onclick = e => { if (e.target.id === "sheet") $("#sheet").classList.remove("on"); };
    $("#sheetbox").querySelectorAll("[data-send]").forEach(el => el.onclick = () => {
      const st = list.find(s => s.id === el.dataset.send);
      const ph = String(st.phone || "").replace(/\D/g, "");
      if (ph.length < 10) return toast("الطالب ملوش رقم");
      const num = ph.replace(/^0/, "");
      const url = "https://wa.me/2" + num + "?text=" + encodeURIComponent(fill(t.text, st));
      $("#sheet").classList.remove("on");
      window.open(url, "_blank");
    });
  }

  render();
  S.subscribe(render);
})();
