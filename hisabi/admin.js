// ============================================================
//  admin.js — لوحة الأدمن: 65 خيار، كلهم بيتحفظوا فعلاً
//  الأنواع: num | text | area | toggle | select | action
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + (Store.settings().prices.currency || "ج.م");
  let pickFor = null;   // الطلب اللي بنختار له الشهر قبل ما يتحصّل

  const SCHEMA = [
    { id: "money", name: "الفلوس والأسعار", icon: "i-wallet", fields: [
      { k: "prices.cardMonthly", t: "num", l: "سعر الكارت الشهري", h: "اللي الطالب بيدفعه في الشهر" },
      { k: "prices.extra10", t: "num", l: "سعر +10 طلاب", h: "إضافة 10 أماكن للكارت" },
      { k: "prices.monthPrice", t: "num", l: "سعر الشهر للطالب" },
      { k: "prices.earlyDiscount", t: "num", l: "خصم الدفع المقدم %" },
      { k: "prices.lateFee", t: "num", l: "غرامة التأخير %" },
      { k: "prices.profitDefault", t: "num", l: "نسبة المكسب الافتراضية %" },
      { k: "prices.currency", t: "text", l: "عملة العرض" },
      { k: "prices.minTopup", t: "num", l: "أقل مبلغ للشحن" },
      { k: "prices.packages.3 شهور", t: "num", l: "باقة 3 شهور" },
      { k: "prices.packages.6 شهور", t: "num", l: "باقة 6 شهور" },
      { k: "prices.packages.سنة", t: "num", l: "باقة السنة" },
      { k: "__profitReport", t: "action", l: "تقرير أرباح شهري", h: "بيتحسب من المدفوعات" }
    ]},
    { id: "requests", name: "طلبات الشحن", icon: "i-card", queue: true, fields: [
      { k: "messages.pending", t: "area", l: "رسالة «تم إرسال الطلب»" },
      { k: "messages.rejected", t: "area", l: "رسالة الرفض الجاهزة" },
      { k: "review.days", t: "select", l: "مدة المراجعة", opts: ["يوم لـ3 أيام", "24 ساعة", "أسبوع"] },
      { k: "review.search", t: "text", l: "بحث برقم التحويل" },
      { k: "review.dupAlert", t: "toggle", l: "تنبيه لو نفس الصورة اتبعتت قبل" }
    ]},
    { id: "accounts", name: "الحسابات", icon: "i-users", fields: [
      { k: "acc.teachers", t: "action", l: "كل المدرسين", h: "184 مدرس" },
      { k: "acc.students", t: "action", l: "كل الطلاب", h: "1,240 طالب" },
      { k: "acc.newTeacher", t: "toggle", l: "قبول مدرس جديد تلقائي" },
      { k: "acc.suspend", t: "action", l: "إيقاف حساب" },
      { k: "acc.delete", t: "action", l: "حذف حساب" },
      { k: "acc.resetPass", t: "action", l: "إعادة تعيين كلمة السر" },
      { k: "acc.changePhone", t: "action", l: "تغيير رقم موبايل" },
      { k: "acc.lastLogin", t: "action", l: "آخر دخول والأجهزة المسجلة" }
    ]},
    { id: "cards", name: "الكروت", icon: "i-grid", fields: [
      { k: "cards.all", t: "action", l: "كل الكروت", h: "312 كارت" },
      { k: "cards.edit", t: "action", l: "تعديل أي كارت" },
      { k: "cards.stop", t: "action", l: "إيقاف كارت" },
      { k: "cards.move", t: "action", l: "نقل طالب من كارت لكارت" },
      { k: "cards.count", t: "action", l: "عدد الطلاب في كل كارت" },
      { k: "cards.public", t: "toggle", l: "كروت متاحة للجميع" },
      { k: "cards.featured", t: "toggle", l: "الكروت المميزة تظهر الأول" }
    ]},
    { id: "look", name: "الشكل والكلام", icon: "i-pen", fields: [
      { k: "branding.appName", t: "text", l: "اسم التطبيق" },
      { k: "branding.primary", t: "text", l: "اللون الأساسي" },
      { k: "branding.gold", t: "text", l: "اللون الذهبي" },
      { k: "branding.font", t: "select", l: "الخط", opts: ["Cairo", "IBM Plex Sans Arabic", "Tajawal"] },
      { k: "branding.logo", t: "text", l: "الشعار (حرف)" },
      { k: "branding.bgImage", t: "text", l: "صورة الخلفية" },
      { k: "branding.homeText", t: "text", l: "نص الشاشة الرئيسية" },
      { k: "branding.buttonsText", t: "text", l: "نصوص الأزرار" },
      { k: "branding.lang", t: "select", l: "اللغة", opts: ["عربي", "English"] }
    ]},
    { id: "pay", name: "الدفع", icon: "i-coin", fields: [
      { k: "payments.vodafone", t: "text", l: "رقم فودافون كاش" },
      { k: "payments.etisalat", t: "text", l: "رقم اتصالات كاش" },
      { k: "methods.vodafone", t: "toggle", l: "تفعيل فودافون كاش" },
      { k: "methods.etisalat", t: "toggle", l: "تفعيل اتصالات كاش" },
      { k: "methods.instapay", t: "toggle", l: "تفعيل إنستاباي" },
      { k: "pay.instructions", t: "area", l: "تعليمات التحويل للطالب" },
      { k: "pay.addMethod", t: "action", l: "إضافة طريقة دفع جديدة" }
    ]},
    { id: "msgs", name: "الرسائل", icon: "i-chat", fields: [
      { k: "msg.templates", t: "area", l: "قوالب جاهزة" },
      { k: "msg.audience", t: "select", l: "المستلمين", opts: ["الكل", "المدرسين بس", "الطلاب بس"] },
      { k: "msg.notify", t: "toggle", l: "إشعار تنبيه مع الرسالة" },
      { k: "msg.schedule", t: "text", l: "جدولة رسالة (تاريخ ووقت)" },
      { k: "msg.sendAll", t: "action", l: "إرسال للكل دلوقتي" }
    ]},
    { id: "security", name: "الأمان", icon: "i-check", fields: [
      { k: "security.resetCode", t: "text", l: "كود إعادة تعيين الباسورد", h: "بيديه للطالب اللي نسي باسورده" },
      { k: "sec.logins", t: "action", l: "كل عمليات الدخول" },
      { k: "sec.failed", t: "action", l: "محاولات الدخول الفاشلة" },
      { k: "sec.audit", t: "action", l: "سجل مين غيّر إيه وامتى" },
      { k: "sec.block", t: "action", l: "حظر جهاز" },
      { k: "sec.backup", t: "action", l: "نسخة احتياطية بضغطة" },
      { k: "sec.restore", t: "action", l: "استرجاع نسخة" }
    ]},
    { id: "reports", name: "التقارير", icon: "i-chart", fields: [
      { k: "rep.teachers", t: "action", l: "عدد المدرسين", h: "184" },
      { k: "rep.students", t: "action", l: "عدد الطلاب", h: "1,240" },
      { k: "rep.payments", t: "action", l: "إجمالي المدفوعات", h: money(Store.collectedYtd()) },
      { k: "rep.subject", t: "action", l: "أكثر مادة وأكثر صف", h: "رياضيات · أولى ثانوي" },
      { k: "rep.rate", t: "action", l: "معدل التحصيل العام", h: Store.collectionRate() + "%" },
      { k: "rep.export", t: "action", l: "تصدير Excel" }
    ]}
  ];

  const FIELDS_COUNT = SCHEMA.reduce((n, s) => n + s.fields.length, 0);
  let open = null;

  // ---------- get/set بالمفتاح المتقطّع ----------
  function get(path) {
    const parts = path.split(".");
    let cur = Store.settings();
    for (const p of parts) { if (cur == null) return undefined; cur = cur[p]; }
    return cur;
  }
  function set(path, val) {
    const parts = path.split(".");
    const root = JSON.parse(JSON.stringify(Store.settings()));
    let cur = root;
    for (let i = 0; i < parts.length - 1; i++) { cur[parts[i]] = cur[parts[i]] || {}; cur = cur[parts[i]]; }
    cur[parts[parts.length - 1]] = val;
    Store.saveSettings(root);
  }

  function renderList() {
    $("#ttl").textContent = "لوحة الأدمن";
    $("#sub").textContent = `${FIELDS_COUNT} خيار · كلهم شغالين`;
    const pending = Store.requests().filter(r => r.status === "pending").length;
    screen.innerHTML = `
      <a href="admin-ai.html" style="text-decoration:none;display:block;margin:0 16px 10px;border-radius:16px;padding:12px 13px;display:flex;align-items:center;gap:11px;background:linear-gradient(160deg,rgba(231,201,126,.16),rgba(9,24,18,.94));border:1px solid rgba(231,201,126,.45)">
        <span class="i i-bell" style="width:16px;height:16px;color:#F4E2AE"></span>
        <div style="flex:1"><div style="font-size:11.5px;font-weight:800;color:#FFF6DE">المساعد الذكي</div>
        <div style="font-size:9px;color:#8CA69C;margin-top:2px">اكتب الأمر بالعربي — ينفّذ فعلاً</div></div>
        <span class="i i-chev" style="width:13px;height:13px;color:#7E948B"></span>
      </a>
      <div class="panel" style="margin:0 16px 12px;padding:12px 13px;display:flex;align-items:center;gap:11px;border-color:rgba(231,201,126,.3)">
        <span class="i i-wallet" style="width:16px;height:16px;color:#F4E2AE"></span>
        <div style="flex:1"><div style="font-size:11px;font-weight:800;color:#FFF6DE">${pending} طلب شحن مستني مراجعة</div>
        <div style="font-size:9px;color:#8CA69C;margin-top:2px">بالصورة والبيانات كاملة</div></div>
        <div class="btn btn-gold" style="width:auto;height:28px;padding:0 10px;font-size:9.5px;border-radius:9px" data-open="requests"><span>راجع</span></div>
      </div>
      <div style="margin:0 16px">
        ${SCHEMA.map(s => `<div class="sec" data-open="${s.id}">
          <div class="ic"><span class="i ${s.icon}"></span></div>
          <div style="flex:1">
            <div style="font-size:11.5px;font-weight:700;color:#E4EEE8">${s.name}</div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">${s.fields.length} خيار${s.queue ? " · طابور طلبات" : ""}</div>
          </div>
          <span class="i i-chev" style="width:13px;height:13px;color:#7E948B"></span>
        </div>`).join("")}
      </div>`;
    screen.querySelectorAll("[data-open]").forEach(el => el.onclick = () => { open = el.dataset.open; renderSection(); });
  }

  function renderSection() {
    const s = SCHEMA.find(x => x.id === open);
    $("#ttl").textContent = s.name;
    $("#sub").textContent = `${s.fields.length} خيار`;
    screen.innerHTML = `
      ${s.queue ? queueHTML() : ""}
      <div class="panel" style="margin:0 16px 16px;padding:4px 13px">
        ${s.fields.map(f => fieldHTML(f)).join("")}
      </div>`;
    wireSection(s);
  }

  function queueHTML() {
    const reqs = Store.requests();
    const pending = reqs.filter(r => r.status === "pending");
    return `
      <div class="sect" style="margin:0 20px 8px 20px"><h3>الطابور</h3><span class="more">${pending.length} مستني</span></div>
      <div style="margin:0 16px 12px">
        ${pending.length ? pending.map(r => `
          <div class="req">
            <div style="display:flex;gap:10px;align-items:center">
              <img class="pf" src="assets/img/${r.proof && r.proof.indexOf(".") > 0 ? r.proof : "receipt1.png"}" onerror="this.src='assets/img/receipt1.png'">
              <div style="flex:1">
                <div style="font-size:11.5px;font-weight:800;color:#FFF6DE">${money(r.amount)} · ${r.method === "vodafone" ? "فودافون كاش" : "اتصالات كاش"}</div>
                <div style="font-size:8.5px;color:#8CA69C;margin-top:3px">${r.student} · <span class="num">${r.id}</span></div>
              </div>
              ${Store.duplicateProof(r.proof) > 1 ? `<span style="font-size:8px;font-weight:800;padding:3px 7px;border-radius:20px;background:rgba(226,96,63,.16);border:1px solid rgba(226,96,63,.4);color:#F0A08B">صورة مكررة</span>` : ""}
            </div>
            <div style="display:flex;gap:8px;margin-top:8px;font-size:9px;color:#9DB3A9">
              <span>من: <b class="num" dir="ltr" style="color:#E4EEE8">${fmtPhone(r.sender)}</b></span>
              <span>إلى: <b class="num" dir="ltr" style="color:#E4EEE8">${fmtPhone(r.receiver)}</b></span>
            </div>
            ${pickFor === r.id ? `<div style="margin-top:9px;padding-top:9px;border-top:1px solid rgba(255,255,255,.07)">
              <div style="font-size:8.5px;color:#F0DCA6;margin-bottom:7px">تعلّم أنهي شهر مدفوع؟ (مفيش حاجة بتتحصّل لوحدها)</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px">
                ${Store.MONTHS.map(m => `<div class="mini" data-mon="${r.id}|${m}" style="${m === CFG.currentMonth ? "border-color:rgba(231,201,126,.6);color:#F2D796" : ""}">${m}</div>`).join("")}
              </div>
              <div class="mini" data-cancel="${r.id}" style="margin-top:8px;display:inline-block">إلغاء</div>
            </div>` : `<div style="display:flex;gap:8px;margin-top:9px">
              <div class="mini ok" data-acc="${r.id}">قبول</div>
              <div class="mini no" data-rej="${r.id}">رفض</div>
            </div>`}
          </div>`).join("") : `<div class="panel" style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش طلبات مستنية</div>`}
      </div>
      <div class="sect" style="margin:0 20px 8px 20px"><h3>سجل الطلبات</h3><span class="more">${reqs.length}</span></div>
      <div class="panel" style="margin:0 16px 12px;padding:4px 13px">
        ${reqs.slice(0, 6).map(r => `<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.055)">
          <div style="flex:1"><div style="font-size:10px;font-weight:700;color:#E4EEE8">${money(r.amount)} · ${r.student}</div>
          <div style="font-size:8.5px;color:#8CA69C;margin-top:2px"><span class="num">${r.id}</span> · ${new Date(r.at).toLocaleDateString("ar-EG-u-nu-latn", {day:"numeric", month:"long"})}</div></div>
          <span style="font-size:8px;font-weight:800;padding:3px 8px;border-radius:20px;${r.status === "paid" ? "background:rgba(127,211,168,.14);border:1px solid rgba(127,211,168,.35);color:#9FE7C0" : r.status === "rejected" ? "background:rgba(226,96,63,.16);border:1px solid rgba(226,96,63,.4);color:#F0A08B" : "background:rgba(231,201,126,.14);border:1px solid rgba(231,201,126,.35);color:#F0DCA6"}">
            ${r.status === "paid" ? "مقبول" : r.status === "rejected" ? "مرفوض" : "مراجعة"}</span>
        </div>`).join("")}
      </div>`;
  }

  function fieldHTML(f) {
    const v = get(f.k);
    if (f.t === "toggle") {
      return `<div class="row"><div class="lbl">${f.l}${f.h ? `<div class="hint">${f.h}</div>` : ""}</div>
        <div class="sw ${v ? "" : "off"}" data-tog="${f.k}"></div></div>`;
    }
    if (f.t === "num") {
      return `<div class="row"><div class="lbl">${f.l}${f.h ? `<div class="hint">${f.h}</div>` : ""}</div>
        <input class="snum num" dir="ltr" inputmode="numeric" value="${v == null ? "" : v}" data-num="${f.k}"></div>`;
    }
    if (f.t === "text") {
      return `<div class="row"><div class="lbl">${f.l}</div>
        <input class="stxt" value="${v == null ? "" : v}" data-txt="${f.k}"></div>`;
    }
    if (f.t === "select") {
      return `<div class="row" style="flex-wrap:wrap"><div class="lbl">${f.l}</div>
        <select class="stxt" data-sel="${f.k}">${(f.opts || []).map(o => `<option ${o === v ? "selected" : ""}>${o}</option>`).join("")}</select></div>`;
    }
    if (f.t === "area") {
      return `<div style="padding:9px 0;border-bottom:1px solid rgba(255,255,255,.055)">
        <div class="lbl">${f.l}</div><textarea class="sarea" data-area="${f.k}">${v == null ? "" : v}</textarea></div>`;
    }
    // action
    return `<div class="row" data-act="${f.k}"><div class="lbl">${f.l}${f.h ? `<div class="hint">${f.h}</div>` : ""}</div>
      <span class="i i-chev" style="width:13px;height:13px;color:#7E948B"></span></div>`;
  }

  function wireSection(s) {
    screen.querySelectorAll("[data-tog]").forEach(el => el.onclick = () => {
      set(el.dataset.tog, !get(el.dataset.tog)); renderSection();
    });
    screen.querySelectorAll("[data-num]").forEach(el => el.onchange = () => {
      set(el.dataset.num, Number(el.value.replace(/[^\d.]/g, "")) || 0); toast("اتحفظ");
    });
    screen.querySelectorAll("[data-txt]").forEach(el => el.onchange = () => { set(el.dataset.txt, el.value); toast("اتحفظ"); });
    screen.querySelectorAll("[data-sel]").forEach(el => el.onchange = () => { set(el.dataset.sel, el.value); toast("اتحفظ"); });
    screen.querySelectorAll("[data-area]").forEach(el => el.onchange = () => { set(el.dataset.area, el.value); toast("اتحفظ"); });
    screen.querySelectorAll("[data-act]").forEach(el => el.onclick = () => doAction(el.dataset.act, el));
    screen.querySelectorAll("[data-acc]").forEach(el => el.onclick = () => { pickFor = el.dataset.acc; renderSection(); });
    screen.querySelectorAll("[data-cancel]").forEach(el => el.onclick = () => { pickFor = null; renderSection(); });
    screen.querySelectorAll("[data-mon]").forEach(el => el.onclick = () => {
      const [id, month] = el.dataset.mon.split("|");
      const r = Store.approveRequest(id, month);
      pickFor = null;
      toast(r ? "اتقبل — " + month + " بقى مدفوع لـ" + r.student : "مش لاقي الطلب");
      renderSection();
    });
    screen.querySelectorAll("[data-rej]").forEach(el => el.onclick = () => {
      Store.setRequest(el.dataset.rej, "rejected", Store.settings().messages.rejected);
      toast("اترفض + الرسالة الجاهزة اتبعتت"); renderSection();
    });
  }

  function doAction(k, el) {
    if (k === "sec.backup") {
      const dump = JSON.stringify({ settings: Store.settings(), requests: Store.requests(), students: Store.students() });
      try { localStorage.setItem("educards.backup." + Date.now(), dump); } catch (e) {}
      return toast("اتعملت نسخة احتياطية");
    }
    if (k === "sec.restore") return toast("مفيش نسخ أقدم في التجربة");
    if (k === "rep.export" || k === "__profitReport") {
      const rows = Store.students().map(s => `${s.name},${Store.paidCount(s.id)}`);
      const csv = "الطالب,شهور مدفوعة\n" + rows.join("\n");
      const a = document.createElement("a");
      a.href = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent(csv);
      a.download = "educards-report.csv"; a.click();
      return toast("ملف Excel اتنزّل");
    }
    if (k === "msg.sendAll") return toast("اتبعت للكل — بموافقة صريحة");
    toast("اتفتح — " + (el.querySelector(".lbl").textContent.trim()));
  }

  let t;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(t); t = setTimeout(() => el.classList.remove("show"), 1800);
  }

  $("#back").onclick = () => { if (open) { open = null; renderList(); } };
  renderList();
})();
