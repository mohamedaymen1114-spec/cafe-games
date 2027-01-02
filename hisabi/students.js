// ============================================================
//  students.js — إدارة طلاب الكارت (إضافة / حذف)
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + (Store.settings().prices.currency || "ج.م");

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1700);
  }

  function render() {
    const card = Store.card();
    const students = Store.students();
    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>طالب جديد</h3><span class="more">${students.length} طالب</span></div>
      <div class="panel" style="margin:0 16px;padding:13px">
        <div class="fld"><label>الاسم</label><div class="in"><input id="nm" placeholder="اسم الطالب"></div></div>
        <div class="fld"><label>رقم الواتساب</label><div class="in"><input id="ph" dir="ltr" inputmode="numeric" placeholder="01xxxxxxxxx"></div></div>
        <div class="btn btn-gold" id="add" style="margin-top:6px;height:42px;border-radius:13px"><span class="i i-plus"></span><span>ضيف للكارت</span></div>
        <div style="font-size:8.5px;color:#7E948B;margin-top:7px;text-align:center">الطالب الجديد بيبدأ من غير أي شهور مدفوعة — إنت اللي بتعلّم الدفع</div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>طلاب ${card.name}</h3><span class="more">${money(card.fee)} الشهر</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:2px 13px">
        ${students.map(s => `<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div class="mono">${s.name.trim()[0]}</div>
          <div style="flex:1"><div style="font-size:11px;font-weight:700;color:#E4EEE8">${s.name}</div>
            <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${fmtPhone(s.phone)}</div></div>
          <div style="text-align:left"><div class="num" style="font-size:9px;color:#F0DCA6">${Store.paidCount(s.id)}/12</div>
            <div style="font-size:7.5px;color:#7E948B">مدفوع</div></div>
          <div class="mini ${s.blocked ? "" : "del"}" data-block="${s.id}" style="${s.blocked ? "border-color:rgba(127,211,168,.45);color:#9FE7C0" : ""}">${s.blocked ? "فك الحظر" : "حظر"}</div>
          <div class="mini del" data-del="${s.id}">حذف</div>
        </div>`).join("") || `<div style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش طلاب في الكارت ده</div>`}
      </div>`;

    $("#add").onclick = () => {
      const nm = ($("#nm").value || "").trim();
      const ph = ($("#ph").value || "").replace(/\D/g, "");
      if (nm.length < 3) return toast("اكتب اسم الطالب");
      if (ph.length < 10) return toast("اكتب رقم واتساب صحيح");
      Store.addStudent(nm, fmtPhone(ph));
      toast("اتضاف " + nm);
      render();
    };
    screen.querySelectorAll("[data-block]").forEach(el => el.onclick = () => {
      const st = Store.students().find(x => x.id === el.dataset.block);
      Store.setBlocked(el.dataset.block, !(st && st.blocked));
      toast(st && st.blocked ? "اتفك الحظر" : "اتحظر — مش هيقدر يتكلم في الجروب");
      render();
    });
    screen.querySelectorAll("[data-del]").forEach(el => el.onclick = () => {
      const s = Store.students().find(x => x.id === el.dataset.del);
      if (confirm("تحذف " + (s ? s.name : "الطالب") + "؟ مدفوعاته وتقييمه هيتمسحوا كمان.")) {
        Store.removeStudent(el.dataset.del); toast("اتحذف"); render();
      }
    });
  }
  render();
  Store.subscribe(render);
})();
