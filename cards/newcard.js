// ============================================================
//  newcard.js — إنشاء كارت جديد
//  كل كارت بياخد صفه ومواده ومدرسه وطلابه وفلوسه لوحده.
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const S = Store.settings();
  const cur = S.prices.currency || "ج.م";

  const GRADES = ["أولى إعدادي", "تانية إعدادي", "تالتة إعدادي", "أولى ثانوي", "تانية ثانوي", "تالتة ثانوي"];
  let grade = "أولى ثانوي";
  let fee = S.prices.cardMonthly;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }

  function render() {
    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>بيانات الكارت</h3><span class="more">${Store.cards().length + 1} كارت</span></div>
      <div class="panel" style="margin:0 16px;padding:13px">
        <label style="display:block;font-size:9.5px;color:#8CA69C;margin:0 4px 6px">الصف</label>
        <div style="display:flex;flex-wrap:wrap;gap:7px">
          ${GRADES.map(g => `<div class="chip ${g === grade ? "on" : ""}" data-g="${g}" style="flex:0 0 auto;padding:8px 11px">${g}</div>`).join("")}
        </div>

        <div class="fld" style="margin-top:12px"><label>المادة</label>
          <div class="in"><input id="sub" placeholder="مثال: رياضيات"></div></div>
        <div class="fld"><label>اسم المدرس</label>
          <div class="in"><input id="tch" value="${S.branding && S.branding.teacher ? S.branding.teacher : ""}" placeholder="اسمك زي ما الطلبة يعرفوك"></div></div>
        <div class="fld"><label>لينك جروب الواتس (اختياري)</label>
          <div class="in"><input id="grp" dir="ltr" placeholder="https://chat.whatsapp.com/..."></div></div>
        <div class="fld"><label>سعر الشهر للطالب (${cur})</label>
          <div class="in"><input id="fee" dir="ltr" inputmode="numeric" value="${fee}"></div></div>

        <div style="font-size:9px;color:#8CA69C;line-height:1.9;margin-top:4px;padding:9px 11px;border-radius:12px;background:rgba(231,201,126,.08);border:1px solid rgba(231,201,126,.25);color:#F0DCA6">
          الكارت الجديد مستقل تمامًا: طلابه، مدفوعاته، منشوراته، وطلبات الشحن بتاعته لوحدها. مفيش حاجة بتتشارك بين الكروت.
        </div>

        <div class="btn btn-gold" id="mk" style="margin-top:12px;height:44px;border-radius:13px">
          <span class="i i-check"></span><span>أنشئ الكارت</span>
        </div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>كروتك الحالية</h3><span class="more">${Store.cards().length}</span></div>
      <div style="margin:0 16px 18px;display:flex;flex-direction:column;gap:8px">
        ${Store.cards().map(c => `<div class="panel" style="padding:11px 12px;display:flex;align-items:center;gap:9px">
          <div style="flex:1">
            <div style="font-size:11px;font-weight:800;color:#FFF6DE">${c.grade} — ${c.subject}</div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">${c.teacher} · ${c.students} طالب · ${Number(c.fee).toLocaleString("en-US")} ${cur}</div>
          </div>
          <span class="num" style="font-size:9px;color:#7E948B">${c.id}</span>
        </div>`).join("")}
      </div>`;

    screen.querySelectorAll("[data-g]").forEach(el => el.onclick = () => { grade = el.dataset.g; render(); });
    $("#mk").onclick = () => {
      const sub = ($("#sub").value || "").trim();
      const tch = ($("#tch").value || "").trim();
      const f = Number(($("#fee").value || "").replace(/[^\d]/g, ""));
      if (sub.length < 3) return toast("اكتب اسم المادة");
      if (tch.length < 3) return toast("اكتب اسم المدرس");
      if (!f) return toast("اكتب سعر الشهر");
      const grp = ($("#grp").value || "").trim();
      const card = Store.addCard({ grade, subject: sub, teacher: tch, fee: f, groupLink: grp });
      toast("اتعمل كارت " + card.id + " — بقى مفتوح");
      setTimeout(() => { location.href = "index.html"; }, 900);
    };
  }
  render();
})();
