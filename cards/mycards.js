// ============================================================
//  mycards.js — «كروتي»: كل الكروت مربعات بالترتيب + بياناتها كاملة
//  + باسورد الكارت + طلبات الانضمام
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const K = window.CardKit;
  const money = K.money, esc = K.esc, nP = K.nP;
  let openPass = false;

  function head() {
    const cards = Store.cards();
    const students = cards.reduce((a, c) => a + c.students, 0);
    const collected = cards.reduce((a, c) => a + c.collected, 0);
    return `<div class="panel" style="margin:0 16px 14px;padding:11px 13px;display:flex;gap:8px;text-align:center">
      <div style="flex:1"><div class="num" style="font-size:16px;font-weight:900;color:#F4E2AE">${cards.length}</div><div style="font-size:8px;color:#8CA69C;margin-top:2px">كارت</div></div>
      <div style="width:1px;background:rgba(231,201,126,.18)"></div>
      <div style="flex:1"><div class="num" style="font-size:16px;font-weight:900;color:#9FE7C0">${students}</div><div style="font-size:8px;color:#8CA69C;margin-top:2px">طالب</div></div>
      <div style="width:1px;background:rgba(231,201,126,.18)"></div>
      <div style="flex:1"><div class="num" style="font-size:16px;font-weight:900;color:#FFF3D2">${money(collected)}</div><div style="font-size:8px;color:#8CA69C;margin-top:2px">محصّل الكل</div></div>
    </div>`;
  }

  function render() {
    const cards = Store.cards();
    const reqs = Store.joinRequests().filter(r => r.status === "pending");
    const activeId = Store.activeId();

    if (!cards.length) {
      screen.innerHTML = `
        <div style="padding:26px 22px 6px;text-align:center">
          <div class="medal" style="width:74px;height:74px;border-radius:22px;margin:0 auto">${K.ico("card", 34)}</div>
          <div style="font-size:16px;font-weight:900;color:#FFF6DE;margin-top:14px">لسه مفيش كروت</div>
          <div style="font-size:10px;color:#8CA69C;line-height:2;margin-top:7px">اعمل أول كارت: الصف والمادة واسمك، وبعدها ضيف طلابك.</div>
        </div>
        <div style="margin:16px">
          <a href="newcard.html" style="display:block;text-decoration:none">
            <div class="btn btn-gold"><span>+ إنشاء كارت زيادة</span></div>
          </a>
        </div>`;
      return;
    }

    screen.innerHTML = `
      ${head()}
      <div class="sect" style="margin:2px 20px 9px 20px"><h3>كروتي</h3><span class="more">بالترتيب اللي عملتها</span></div>
      ${cards.map((c, i) => `
        <div style="margin:0 16px 18px">
          ${K.tile(c, { index: i })}
          ${K.infoRows(c)}
          ${K.quick(c)}
          ${c.id === activeId ? `<div style="margin-top:7px;font-size:8px;color:#9FE7C0;text-align:center">الكارت المفتوح دلوقتي</div>` : ""}
        </div>`).join("")}

      <div style="margin:2px 16px 16px">
        <a href="newcard.html" style="display:block;text-decoration:none">
          <div class="btn btn-gold"><span style="font-size:13px">+ إنشاء كارت زيادة</span></div>
        </a>
      </div>

      <div class="sect" style="margin:16px 20px 9px 20px"><h3>باسورد الكارت</h3><span class="more">${Store.hasCardPass() ? "محدد" : "مفيش"}</span></div>
      <div class="panel" style="margin:0 16px;padding:12px 13px">
        <div style="font-size:8.5px;color:#8CA69C;line-height:1.9">الباسورد ده للكارت المفتوح (${esc(Store.card().id)}) — الطالب بيدخله مع الكود عشان يدخل. بيتخزن مشفّر.</div>
        ${openPass ? `<div class="in" style="margin-top:9px"><input id="pw" type="password" placeholder="باسورد الكارت (6 حروف على الأقل)"></div>
          <div class="btn btn-gold" id="save-pw" style="margin-top:8px;height:38px;border-radius:12px"><span>حفظ الباسورد</span></div>`
        : `<div style="display:flex;gap:8px;margin-top:9px">
            <div class="mini" id="set-pw" style="flex:1;text-align:center;padding:9px">${Store.hasCardPass() ? "تغيير الباسورد" : "حدد باسورد"}</div>
            ${Store.hasCardPass() ? `<div class="mini" id="del-pw" style="padding:9px">شيله</div>` : ""}
          </div>`}
      </div>

      <div class="sect" style="margin:16px 20px 9px 20px"><h3>طلبات الانضمام</h3><span class="more">${reqs.length} مستني</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:4px 13px">
        ${reqs.length ? reqs.map(r => `<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div style="flex:1"><div style="font-size:10.5px;font-weight:700;color:#E4EEE8">${esc(r.name || "طالب")}</div>
          <div class="num" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${esc(r.code)}</div></div>
          <div class="mini" data-ok="${esc(r.id)}" style="border-color:rgba(127,211,168,.45);color:#9FE7C0">موافق</div>
          <div class="mini" data-no="${esc(r.id)}" style="border-color:rgba(226,96,63,.45);color:#F0A48C">رفض</div>
        </div>`).join("") : `<div style="padding:12px;text-align:center;font-size:9.5px;color:#8CA69C">مفيش طلبات</div>`}
      </div>`;

    const sp = $("#set-pw");
    if (sp) sp.onclick = () => { openPass = true; render(); };
    const dp = $("#del-pw");
    if (dp) dp.onclick = () => { Store.clearCardPass(); K.toast("اتشال"); render(); };
    const sv = $("#save-pw");
    if (sv) sv.onclick = () => {
      const v = ($("#pw").value || "").trim();
      if (v.length < 6) return K.toast("6 حروف على الأقل");
      Store.setCardPass(v); openPass = false; K.toast("اتحفظ باسورد الكارت"); render();
    };
    screen.querySelectorAll("[data-ok]").forEach(el => el.onclick = () => { Store.setJoinRequest(el.dataset.ok, "approved"); K.toast("اتقبل"); render(); });
    screen.querySelectorAll("[data-no]").forEach(el => el.onclick = () => { Store.setJoinRequest(el.dataset.no, "rejected"); K.toast("اترفض"); render(); });
  }

  render();
  K.bind(render);
})();
