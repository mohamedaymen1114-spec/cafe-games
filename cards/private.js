// ============================================================
//  private.js — كلام خاص مع كل طالب (زي واتساب، جوه الكارت)
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const isTeacher = document.body.getAttribute("data-role") === "teacher";
  let openId = null;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }
  const hhmm = at => {
    const d = new Date(at);
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  };
  const wa = phone => String(phone || "").replace(/\D/g, "");

  function thread(st) {
    const rows = Store.privateOf(st.id);
    return `
      <div style="display:flex;align-items:center;gap:9px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.06)">
        <div class="mini" id="back">‹ رجوع</div>
        ${avatarHTML(st, 32)}
        <div style="flex:1">
          <div style="font-size:11.5px;font-weight:800;color:#FFF6DE">${st.name}</div>
          <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C">${fmtPhone(st.phone)}</div>
        </div>
        <a href="https://wa.me/2${wa(st.phone)}?text=${encodeURIComponent("أهلاً " + st.name.split(" ")[0] + "،")}" target="_blank" rel="noopener" style="text-decoration:none">
          <div class="mini" style="border-color:rgba(37,211,102,.4);color:#9BE8BC">واتساب</div></a>
      </div>
      <div style="max-height:340px;overflow-y:auto;padding:12px 0">
        ${rows.length ? rows.map(m => `<div style="display:flex;justify-content:${m.from === "teacher" ? "flex-start" : "flex-end"};margin-bottom:7px">
          <div style="max-width:78%;border-radius:13px;padding:8px 11px;font-size:10.5px;line-height:1.8;${m.from === "teacher" ? "background:rgba(231,201,126,.13);border:1px solid rgba(231,201,126,.3);color:#FFF3D2" : "background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#E4EEE8"}">
            ${m.text}
            <div class="num" style="font-size:7.5px;color:#7E948B;margin-top:3px;text-align:left">${hhmm(m.at)}</div>
          </div></div>`).join("") : `<div style="text-align:center;font-size:9.5px;color:#8CA69C;padding:18px">مفيش رسايل — ابدأ إنت</div>`}
      </div>
      <div style="display:flex;gap:7px;align-items:center;border-top:1px solid rgba(255,255,255,.08);padding-top:10px">
        <div class="in" style="flex:1"><input id="msg" placeholder="اكتب رسالة لـ${st.name.split(" ")[0]}"></div>
        <div class="mini" id="send" style="height:38px;display:grid;place-items:center;padding:0 14px">ابعت</div>
      </div>`;
  }

  function render() {
    const students = Store.students();
    const unread = Store.unreadPrivate();
    const st = openId ? students.find(x => x.id === openId) : null;

    screen.innerHTML = st ? `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>كلام خاص</h3><span class="more">بينك وبينه بس</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:13px">${thread(st)}</div>`
      : `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>اختار طالب</h3><span class="more">${students.length} طالب</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:2px 13px">
        ${students.length ? students.map(s2 => {
          const rows = Store.privateOf(s2.id);
          const last = rows.slice(-1)[0];
          return `<div style="display:flex;align-items:center;gap:9px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06);cursor:pointer" data-open="${s2.id}">
            ${avatarHTML(s2, 32)}
            <div style="flex:1;min-width:0">
              <div style="font-size:11px;font-weight:700;color:#E4EEE8">${s2.name}</div>
              <div style="font-size:8.5px;color:#8CA69C;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${last ? (last.from === "teacher" ? "إنت: " : "") + last.text : "مفيش رسايل"}</div>
            </div>
            ${unread[s2.id] ? `<div style="width:7px;height:7px;border-radius:50%;background:#7FD3A8"></div>` : ""}
            <div class="mini">افتح</div>
          </div>`;
        }).join("") : `<div style="padding:16px;text-align:center;font-size:10px;color:#8CA69C">مفيش طلاب في الكارت</div>`}
      </div>`;

    screen.querySelectorAll("[data-open]").forEach(el => el.onclick = () => { openId = el.dataset.open; render(); });
    const back = $("#back");
    if (back) back.onclick = () => { openId = null; render(); };
    const send = $("#send");
    if (send) send.onclick = () => {
      const v = ($("#msg").value || "").trim();
      if (!v) return toast("اكتب رسالة");
      Store.sendPrivate(st.id, "teacher", v);
      render();
    };
  }

  render();
})();
