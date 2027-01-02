// ============================================================
//  mycards.js — كل كروت المدرس: تبديل + باسورد الكارت + طلبات الانضمام
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + (Store.settings().prices.currency || "ج.م");
  let openPass = false;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }

  function render() {
    const cards = Store.cards();
    const active = Store.activeId();
    const reqs = Store.joinRequests().filter(r => r.status === "pending");

    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>كروتك</h3><span class="more">${cards.length} كارت</span></div>
      <div style="margin:0 16px">
        ${cards.map(c => `<div class="card2 ${c.id === active ? "on" : ""}" data-card="${c.id}">
          <div style="display:flex;align-items:center;gap:9px">
            <div style="flex:1">
              <div style="font-size:11.5px;font-weight:800;color:#FFF6DE">${c.grade} — ${c.subject}</div>
              <div style="font-size:8.5px;color:#8CA69C;margin-top:3px">${c.teacher} · ${c.students} طالب · ${money(c.fee)}</div>
            </div>
            <div style="text-align:left">
              <div class="num" style="font-size:9px;color:#F2D796">${c.id}</div>
              ${c.id === active ? `<div style="font-size:7.5px;color:#7FD3A8;margin-top:2px">مفتوح دلوقتي</div>` : `<div style="font-size:7.5px;color:#7E948B;margin-top:2px">اضغط للدخول</div>`}
            </div>
          </div>
        </div>`).join("")}
        <a href="newcard.html" style="display:block;text-decoration:none;border-radius:16px;padding:12px;text-align:center;border:1px dashed rgba(231,201,126,.45);color:#F0DCA6;font-size:11px;font-weight:700">+ كارت جديد</a>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>باسورد الكارت</h3><span class="more">${Store.hasCardPass() ? "محدد" : "مفيش"}</span></div>
      <div class="panel" style="margin:0 16px;padding:12px 13px">
        <div style="font-size:8.5px;color:#8CA69C;line-height:1.9">الباسورد ده للكارت المفتوح (${Store.card().id}) — الطالب بيدخله مع الكود عشان يدخل. بيتخزن مشفّر.</div>
        ${openPass ? `<div class="in" style="margin-top:9px"><input id="pw" type="password" placeholder="باسورد الكارت (6 حروف على الأقل)"></div>
          <div class="btn btn-gold" id="save-pw" style="margin-top:8px;height:38px;border-radius:12px"><span>حفظ الباسورد</span></div>`
        : `<div style="display:flex;gap:8px;margin-top:9px">
            <div class="mini" id="set-pw" style="flex:1;text-align:center;padding:9px">${Store.hasCardPass() ? "تغيير الباسورد" : "حدد باسورد"}</div>
            ${Store.hasCardPass() ? `<div class="mini" id="del-pw" style="padding:9px">شيله</div>` : ""}
          </div>`}
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>طلبات الانضمام</h3><span class="more">${reqs.length} مستني</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:4px 13px">
        ${reqs.length ? reqs.map(r => `<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div style="flex:1"><div style="font-size:10.5px;font-weight:700;color:#E4EEE8">${r.name || "طالب"}</div>
          <div class="num" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${r.code}</div></div>
          <div class="mini" data-ok="${r.id}" style="border-color:rgba(127,211,168,.45);color:#9FE7C0">موافق</div>
          <div class="mini" data-no="${r.id}" style="border-color:rgba(226,96,63,.45);color:#F0A48C">رفض</div>
        </div>`).join("") : `<div style="padding:12px;text-align:center;font-size:9.5px;color:#8CA69C">مفيش طلبات</div>`}
      </div>`;

    screen.querySelectorAll("[data-card]").forEach(el => el.onclick = () => {
      Store.switchCard(el.dataset.card); toast("اتفتح " + el.dataset.card); render();
    });
    const sp = $("#set-pw");
    if (sp) sp.onclick = () => { openPass = true; render(); };
    const dp = $("#del-pw");
    if (dp) dp.onclick = () => { Store.clearCardPass(); toast("اتشال"); render(); };
    const sv = $("#save-pw");
    if (sv) sv.onclick = () => {
      const v = ($("#pw").value || "").trim();
      if (v.length < 6) return toast("6 حروف على الأقل");
      Store.setCardPass(v); openPass = false; toast("اتحفظ باسورد الكارت"); render();
    };
    screen.querySelectorAll("[data-ok]").forEach(el => el.onclick = () => { Store.setJoinRequest(el.dataset.ok, "approved"); toast("اتقبل"); render(); });
    screen.querySelectorAll("[data-no]").forEach(el => el.onclick = () => { Store.setJoinRequest(el.dataset.no, "rejected"); toast("اترفض"); render(); });
  }
  render();
  Store.subscribe(render);
})();
