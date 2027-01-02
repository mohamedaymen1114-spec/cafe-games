// ============================================================
//  settings.js — الإعدادات: الوضع · الإشعارات · اللغة · عن التطبيق · الدعم · خروج
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const VERSION = "1.0.15";

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.style.filter = theme === "light" ? "invert(1) hue-rotate(180deg)" : "none";
  }

  function render() {
    const p = Store.prefs();
    const card = Store.card ? Store.card() : null;
    const teacher = Store.settings().branding.teacherPhone;

    const grp = (window.appGroupLink ? window.appGroupLink() : "");
    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>الإعدادات السريعة</h3><span class="more">٣ خيارات</span></div>
      <div style="margin:0 16px 6px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
        <a class="opt" href="settings.html#logo" data-jump="logo">
          <span style="display:block;width:22px;height:22px;margin:0 auto 6px">${ICO.svg("award", 22)}</span>
          <span class="l">إعدادات اللوجو</span></a>
        <a class="opt" href="settings.html#app" data-jump="app">
          <span style="display:block;width:22px;height:22px;margin:0 auto 6px">${ICO.svg("gear", 22)}</span>
          <span class="l">إعدادات التطبيق</span></a>
        <a class="opt" href="${grp || "#group"}" id="grp-tile" ${grp ? 'target="_blank" rel="noopener"' : ""}>
          <span style="display:block;width:22px;height:22px;margin:0 auto 6px">${ICO.svg("whats", 22)}</span>
          <span class="l">جروب وحل المشكلة</span></a>
      </div>

      <div id="group" class="panel" style="margin:6px 16px 10px;padding:12px 13px">
        <div style="display:flex;align-items:center;gap:9px">
          <span style="display:block;width:20px;height:20px">${ICO.svg("whats", 20)}</span>
          <div style="flex:1">
            <div style="font-size:11px;font-weight:800;color:#FFF6DE">جروب التطبيق على واتساب</div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:2px;line-height:1.8">كل تحديثات التطبيق بتنزل في الجروب — والمدرس والطالب يقدروا ينضموا.</div>
          </div>
        </div>
        <div id="grp-btn" class="btn ${grp ? "btn-gold" : "btn-ghost"}" style="margin-top:10px;height:40px;border-radius:12px"><span>${grp ? "افتح الجروب" : "اللينك قريب — هيتحدد هنا"}</span></div>
      </div>

      <div class="sect" style="margin:6px 20px 8px 20px"><h3>حذف الحساب</h3><span class="more">مش بيرجع</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:12px 13px;border-color:rgba(240,167,167,.3)">
        <div style="font-size:8.5px;color:#F0A7A7;line-height:1.9">بيتمسح الكارت وطلابه ومدفوعاته ورسايله. سطر دفع واحد بيفضل مجهول الهوية عند الإدارة للحسابات. مفيش رجوع.</div>
        <div class="in" style="margin-top:9px"><input id="del-code" dir="ltr" placeholder="اكتب كود كارتك للتأكيد"></div>
        <div class="btn btn-danger" id="del-acc" style="margin-top:9px;height:42px;border-radius:12px"><span>امسح حسابي</span></div>
      </div>

      <div id="logo" class="sect" style="margin:6px 20px 8px 20px"><h3>لوجو الكارت</h3><span class="more">${card && card.logo ? "محدد" : "مفيش"}</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:12px 13px">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:46px;height:46px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(231,201,126,.3);display:grid;place-items:center;overflow:hidden;flex:0 0 auto">
            ${card && card.logo ? `<img src="${card.logo}" style="width:100%;height:100%;object-fit:cover">` : `<span style="display:block;width:20px;height:20px">${ICO.svg("award", 20)}</span>`}
          </div>
          <div style="flex:1;font-size:8.5px;color:#8CA69C;line-height:1.9">ده لوجو مدرستك اللي الطالب بيشوفه على كارته (مش لوجو التطبيق).</div>
        </div>
        <input type="file" id="logo-file" accept="image/jpeg,image/png,image/webp" style="display:none">
        <div class="btn btn-gold" id="logo-pick" style="margin-top:10px;height:40px;border-radius:12px"><span>${card && card.logo ? "غيّر اللوجو" : "ارفع لوجو"}</span></div>
      </div>

      <div class="sect" style="margin:6px 20px 8px 20px"><h3>لون الكارت</h3><span class="more">شكله عند الطالب</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:12px 13px">
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${Store.palette().map(p => `<div data-color="${p.main}" style="width:38px;height:38px;border-radius:12px;cursor:pointer;background:linear-gradient(150deg,${p.main},${p.deep});border:${card && card.color === p.main ? "2px solid #FFF6DE" : "1px solid rgba(255,255,255,.2)"}"></div>`).join("")}
        </div>
      </div>

      <div class="sect" style="margin:6px 20px 8px 20px"><h3>استرجاع الكارت</h3><span class="more">لو غيّرت التليفون</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:12px 13px">
        <div style="font-size:8.5px;color:#8CA69C;line-height:1.9">كلّم الأدمن وقوله كود كارتك ورقمك، وهو هيديك مفتاح جديد. اكتبه هنا وهيرجع كل حاجة.</div>
        <div class="in" style="margin-top:9px"><input id="rk" dir="ltr" placeholder="المفتاح الجديد"></div>
        <div class="btn btn-ghost" id="rk-go" style="margin-top:9px;height:40px;border-radius:12px"><span>استرجع الكارت</span></div>
      </div>

      <div id="app" class="sect" style="margin:14px 20px 8px 20px"><h3>الشكل</h3><span class="more">${p.theme === "light" ? "نهاري" : "ليلي"}</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:13px">
        <div style="display:flex;gap:8px">
          <div class="btn ${p.theme === "dark" ? "btn-gold" : "btn-ghost"}" data-theme="dark" style="flex:1;height:42px;border-radius:12px"><span>الوضع الليلي</span></div>
          <div class="btn ${p.theme === "light" ? "btn-gold" : "btn-ghost"}" data-theme="light" style="flex:1;height:42px;border-radius:12px"><span>الوضع النهاري</span></div>
        </div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>الإشعارات</h3><span class="more">${p.notify ? "شغالة" : "مقفولة"}</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:13px">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="flex:1;font-size:10px;color:#CFE0D8;line-height:1.9">تنبيهات الاشتراك والدفع المتأخر</div>
          <div id="ntoggle" style="width:52px;height:28px;border-radius:20px;position:relative;cursor:pointer;background:${p.notify ? "rgba(127,211,168,.35)" : "rgba(255,255,255,.12)"};border:1px solid ${p.notify ? "rgba(127,211,168,.6)" : "rgba(255,255,255,.2)"}">
            <div style="position:absolute;top:3px;${p.notify ? "right:3px" : "left:3px"};width:20px;height:20px;border-radius:50%;background:${p.notify ? "#9FE7C0" : "#9DB3A9"}"></div>
          </div>
        </div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>اللغة</h3><span class="more">${p.lang === "en" ? "English" : "العربية"}</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:13px">
        <div style="display:flex;gap:8px">
          <div class="btn ${p.lang === "ar" ? "btn-gold" : "btn-ghost"}" data-lang="ar" style="flex:1;height:42px;border-radius:12px"><span>العربية</span></div>
          <div class="btn ${p.lang === "en" ? "btn-gold" : "btn-ghost"}" data-lang="en" style="flex:1;height:42px;border-radius:12px"><span>English</span></div>
        </div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>الكارت</h3><span class="more">${card ? card.id : ""}</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:13px">
        <div class="between"><span style="font-size:9.5px;color:#8CA69C">الرصيد</span><span class="num" style="font-size:12px;font-weight:900;color:#F4E2AE">${(Number(Store.wallet()) || 0).toLocaleString("en-US")} ج.م</span></div>
        <div class="between" style="margin-top:8px"><span style="font-size:9.5px;color:#8CA69C">الاشتراك</span><span style="font-size:9.5px;color:#CFE0D8">${Store.sub().active ? "شغال" : "محتاج دفع"}</span></div>
        <a href="mycards.html" style="display:block;text-decoration:none;margin-top:10px">
          <div class="btn btn-ghost" style="height:40px;border-radius:12px"><span>كروتي</span></div></a>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>عن التطبيق</h3><span class="more">الإصدار ${VERSION}</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:13px">
        <div style="font-size:12px;font-weight:900;color:#FFF6DE">${window.EDU_CONFIG.APP_NAME_AR}</div>
        <div style="font-size:9px;color:#8CA69C;margin-top:4px;line-height:1.9">إدارة كروت المدرسين: طلاب، دفع، غياب، درجات، كتب، وشهادات. الدخول والبيانات على الجهاز، والسيرفر طبقة زيادة.</div>
        <div class="between" style="margin-top:10px"><span style="font-size:9px;color:#8CA69C">الإصدار</span><span class="num" style="font-size:9px;color:#CFE0D8">${VERSION}</span></div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>الدعم</h3><span class="more">واتساب</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:13px">
        <a href="https://wa.me/2${String(teacher).replace(/\D/g, "")}?text=${encodeURIComponent("محتاج مساعدة في تطبيق " + window.EDU_CONFIG.APP_NAME_AR)}" target="_blank" rel="noopener" style="text-decoration:none;display:block">
          <div class="btn btn-gold" style="height:42px;border-radius:12px"><span class="i i-whats"></span><span>كلّم الدعم على واتساب</span></div>
        </a>
      </div>

      <div style="margin:14px 16px 24px">
        <div class="btn btn-ghost" id="logout" style="height:44px;border-radius:13px"><span>تسجيل الخروج</span></div>
      </div>`;

    const lp = $("#logo-pick"), lf = $("#logo-file");
    if (lp && lf) {
      lp.onclick = () => lf.click();
      lf.onchange = async () => {
        const f = lf.files && lf.files[0];
        if (!f) return;
        lp.classList.add("is-busy");
        try {
          if (typeof Hisabi !== "undefined" && Hisabi.uploadCardLogo) {
            const up = await Hisabi.uploadCardLogo(f);
            if (up && up.ok) {
              const r = await Hisabi.setCardLogo(up.path);
              const url = (r && (r.logo_url || r.logo)) || "";
              if (url) Store.updateCard({ logo: url });
              toast("اتحفظ اللوجو"); render(); return;
            }
            toast(up && up.error === "TOO_LARGE" ? "الصورة كبيرة — ٢ ميجا بحد أقصى" : "مش قادر أرفع الصورة");
          } else toast("الرفع محتاج نت");
        } catch (e) { toast("مش قادر أرفع الصورة"); }
        lp.classList.remove("is-busy");
      };
    }
    screen.querySelectorAll("[data-color]").forEach(el => el.onclick = () => {
      Store.updateCard({ color: el.dataset.color });
      toast("اتغيّر لون الكارت"); render();
    });
    const da = $("#del-acc");
    if (da) da.onclick = async () => {
      const typed = ($("#del-code").value || "").trim().toUpperCase();
      const code = String(Store.card().id || "").toUpperCase();
      if (!typed) return toast("اكتب كود الكارت");
      if (typed !== code) return toast("الكود مش مطابق");
      if (!confirm("متأكد؟ الحساب والكارت هيتمسحوا خلاص.")) return;
      da.classList.add("is-busy");
      try {
        const r = (typeof Hisabi !== "undefined" && Hisabi.deleteMyCard) ? await Hisabi.deleteMyCard(true) : { error: "no-server" };
        const c = String((r && (r.error || r.code)) || "");
        da.classList.remove("is-busy");
        if (c.indexOf("BALANCE_REMAINING") >= 0) return toast("عندك رصيد متبقي — كلّم الأدمن الأول");
        if (c.indexOf("CONFIRM_REQUIRED") >= 0) return toast("محتاج تأكيد — جرّب تاني");
        if (c && c.indexOf("no-server") < 0) return toast("مش قادر أمسح دلوقتي");
        try { localStorage.clear(); } catch (e) {}
        location.replace("start.html");
      } catch (e) { da.classList.remove("is-busy"); toast("مش قادر أمسح دلوقتي"); }
    };
    const rk = $("#rk-go");
    if (rk) rk.onclick = () => {
      const k = ($("#rk").value || "").trim();
      if (k.length < 20) return toast("المفتاح مش كامل");
      const c = Store.card();
      if (typeof Hisabi !== "undefined" && Hisabi.restoreCard) Hisabi.restoreCard({ code: c.id, key: k, subject: c.subject, stage: c.grade, color: c.color });
      if (Store.enableSync) Store.enableSync();
      toast("اتحفظ المفتاح — بسحب البيانات دلوقتي");
      setTimeout(() => { if (Store.syncNow) Store.syncNow(); }, 300);
    };
    const gb = $("#grp-btn");
    if (gb) gb.onclick = () => {
      const g = (window.appGroupLink ? window.appGroupLink() : "");
      if (g) location.href = g; else toast("اللينك لسه ماوصلش — هيتحدد هنا أول ما يتبعت");
    };
    screen.querySelectorAll("[data-jump]").forEach(el => el.onclick = (e) => {
      e.preventDefault();
      const t = document.getElementById(el.dataset.jump);
      if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    screen.querySelectorAll("[data-theme]").forEach(el => el.onclick = () => {
      Store.setPref("theme", el.dataset.theme); applyTheme(el.dataset.theme); toast("اتحفظ"); render();
    });
    screen.querySelectorAll("[data-lang]").forEach(el => el.onclick = () => {
      Store.setPref("lang", el.dataset.lang); toast("اتحفظ"); render();
    });
    $("#ntoggle").onclick = () => { Store.setPref("notify", !Store.prefs().notify); render(); };
    $("#logout").onclick = () => {
      if (typeof Auth !== "undefined") Auth.logout();
      location.href = "login.html";
    };
  }

  applyTheme(Store.prefs().theme);
  render();
})();
