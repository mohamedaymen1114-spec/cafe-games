// ============================================================
//  ratings.js — تقييم الطالب (نجوم + ملاحظة) بضغطة المدرس
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  let editing = null;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1700);
  }

  function render() {
    const students = Store.students();
    const ratings = Store.ratings();
    const vals = students.map(s => (ratings[s.id] || {}).stars).filter(Boolean);
    const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length) : 0;

    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>المتوسط</h3><span class="more">${vals.length} مقيّم</span></div>
      <div class="panel" style="margin:0 16px;padding:13px;display:flex;align-items:center;gap:11px">
        <div class="num" style="font-size:24px;font-weight:900;color:#F0DCA6">${avg ? avg.toFixed(1) : "—"}</div>
        <div style="flex:1">
          <div class="stars">${[1,2,3,4,5].map(i => `<span class="star ${i <= Math.round(avg) ? "on" : ""}">★</span>`).join("")}</div>
          <div style="font-size:8.5px;color:#8CA69C;margin-top:4px">من ${students.length} طالب في ${Store.card().name}</div>
        </div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>الطلاب</h3><span class="more">${students.length}</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:2px 13px">
        ${students.map(s => {
          const r = ratings[s.id] || {};
          return `<div style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)">
            <div style="display:flex;align-items:center;gap:9px">
              <div class="mono">${s.name.trim()[0]}</div>
              <div style="flex:1"><div style="font-size:11px;font-weight:700;color:#E4EEE8">${s.name}</div>
                <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">${r.note || "من غير ملاحظة"}</div></div>
              <div class="stars" data-rate="${s.id}">${[1,2,3,4,5].map(i => `<span class="star ${i <= (r.stars || 0) ? "on" : ""}" data-v="${i}">★</span>`).join("")}</div>
            </div>
            ${editing === s.id ? `<div style="margin-top:9px;display:flex;gap:7px">
              <input id="note" value="${(r.note || "").replace(/"/g, "&quot;")}" placeholder="ملاحظة قصيرة عن الطالب"
                style="flex:1;height:38px;border-radius:11px;padding:0 11px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#EAF3EE;font-family:'IBM Plex Sans Arabic',Cairo;font-size:10.5px">
              <div class="btn btn-gold" id="save" style="width:auto;height:38px;padding:0 14px;font-size:10px;border-radius:11px"><span>حفظ</span></div>
            </div>` : `<div style="margin-top:6px"><span style="font-size:8.5px;color:#F2D796;cursor:pointer" data-note="${s.id}">${r.note ? "تعديل الملاحظة" : "+ ملاحظة"}</span></div>`}
          </div>`;
        }).join("")}
      </div>`;

    screen.querySelectorAll("[data-rate]").forEach(box => {
      box.querySelectorAll("[data-v]").forEach(st => st.onclick = () => {
        const id = box.dataset.rate, v = Number(st.dataset.v);
        const cur = Store.ratings()[id] || {};
        Store.setRating(id, v, cur.note);
        toast("اتقيّم " + v + " نجوم");
        render();
      });
    });
    screen.querySelectorAll("[data-note]").forEach(el => el.onclick = () => { editing = el.dataset.note; render(); });
    const sv = $("#save");
    if (sv) sv.onclick = () => {
      const cur = Store.ratings()[editing] || { stars: 0 };
      Store.setRating(editing, cur.stars || 0, ($("#note").value || "").trim());
      editing = null; toast("اتحفظت الملاحظة"); render();
    };
  }

  render();
  Store.subscribe(render);
})();
