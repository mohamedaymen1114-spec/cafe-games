// ============================================================
//  attendance.js — سجل الغياب لكل كارت (تاريخ + حصة)
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const d2 = d => new Date(d).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });

  function render() {
    const log = Store.attendanceLog();
    const students = Store.students();
    const counts = students.map(s => ({ s, n: Store.attendanceOf(s.id).length })).sort((a, b) => b.n - a.n);
    const total = log.reduce((n, r) => n + (r.absent || []).length, 0);

    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>ملخص</h3><span class="more">${log.length} حصة</span></div>
      <div class="panel" style="margin:0 16px;padding:13px;display:flex;gap:10px">
        <div style="flex:1;text-align:center">
          <div class="num" style="font-size:18px;font-weight:900;color:#F0DCA6">${log.length}</div>
          <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">حصة متسجلة</div></div>
        <div style="width:1px;background:rgba(255,255,255,.08)"></div>
        <div style="flex:1;text-align:center">
          <div class="num" style="font-size:18px;font-weight:900;color:#F0DCA6">${total}</div>
          <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">غياب</div></div>
        <div style="width:1px;background:rgba(255,255,255,.08)"></div>
        <div style="flex:1;text-align:center">
          <div class="num" style="font-size:18px;font-weight:900;color:#F0DCA6">${counts[0] && counts[0].n ? counts[0].s.name.split(" ")[0] : "—"}</div>
          <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">أكتر غياب</div></div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>الحصص</h3><span class="more">${Store.card().name}</span></div>
      <div style="margin:0 16px 16px">
        ${log.length ? log.map(r => `<div class="rec">
          <div class="d">${d2(r.date)}</div>
          <div class="l">${r.lesson || "حصة"}</div>
          ${(r.absent || []).length ? (r.absent || []).map(id => {
            const s = students.find(x => x.id === id);
            return s ? `<div class="nm2"><span style="flex:1">${s.name}</span>
              <a href="https://wa.me/2${String(s.phone).replace(/\D/g, "")}?text=${encodeURIComponent("أهلاً " + s.name.split(" ")[0] + "، غيبت حصة " + (r.lesson || "") + " — نحدد تعويض؟")}" target="_blank" rel="noopener"
                 style="text-decoration:none;font-size:8px;padding:3px 8px;border-radius:7px;background:rgba(37,211,102,.14);border:1px solid rgba(37,211,102,.4);color:#9BE8BC">واتساب</a></div>` : "";
          }).join("") : `<div class="nm2" style="color:#7FD3A8">مفيش غياب في الحصة دي</div>`}
        </div>`).join("") : `<div class="panel" style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش حصص متسجلة — سجّل من شاشة «يومك»</div>`}
      </div>

      <div class="sect" style="margin:0 20px 9px 20px"><h3>غياب كل طالب</h3><span class="more">${students.length}</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:2px 13px">
        ${counts.map(c => `<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          ${avatarHTML(c.s, 30)}
          <div style="flex:1;font-size:10.5px;font-weight:700;color:#E4EEE8">${c.s.name}</div>
          <span style="font-size:8.5px;padding:3px 8px;border-radius:20px;${c.n ? "background:rgba(226,96,63,.16);border:1px solid rgba(226,96,63,.4);color:#F0A08B" : "background:rgba(127,211,168,.14);border:1px solid rgba(127,211,168,.35);color:#9FE7C0"}">${c.n ? c.n + " غياب" : "منتظم"}</span>
        </div>`).join("")}
      </div>`;
  }
  render();
  Store.subscribe(render);
})();
