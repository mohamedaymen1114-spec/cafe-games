// ============================================================
//  attendance.js — سجل الغياب لكل كارت (تاريخ + حصة)
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const d2 = d => new Date(d).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });

  let openId = null;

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
        ${counts.map(c => `<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06);cursor:pointer" data-st="${c.s.id}">
          ${avatarHTML(c.s, 30)}
          <div style="flex:1;font-size:10.5px;font-weight:700;color:#E4EEE8">${c.s.name}</div>
          <span style="font-size:8.5px;padding:3px 8px;border-radius:20px;${c.n ? "background:rgba(226,96,63,.16);border:1px solid rgba(226,96,63,.4);color:#F0A08B" : "background:rgba(127,211,168,.14);border:1px solid rgba(127,211,168,.35);color:#9FE7C0"}">${c.n ? c.n + " غياب" : "منتظم"}</span>
        </div>`).join("")}
      </div>

      ${openId ? (() => {
        const st = students.find(x => x.id === openId);
        if (!st) return "";
        const mine = log.filter(r => (r.absent || []).indexOf(openId) >= 0);
        const total = log.length, absent = mine.length, present = Math.max(0, total - absent);
        const pct = total ? Math.round(present / total * 100) : 0;
        return `<div class="sect" style="margin:0 20px 9px 20px"><h3>كارت غياب ${st.name.split(" ")[0]}</h3><span class="more">اضغط للقفل</span></div>
        <div class="panel" style="margin:0 16px 18px;padding:13px;border-color:rgba(231,201,126,.4)">
          <div style="display:flex;align-items:center;gap:9px">
            ${avatarHTML(st, 34)}
            <div style="flex:1">
              <div style="font-size:11.5px;font-weight:800;color:#FFF6DE">${st.name}</div>
              <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${st.id}</div>
            </div>
            <div class="mini" id="close-st">إغلاق</div>
          </div>
          <div style="display:flex;gap:8px;margin-top:12px">
            <div style="flex:1;text-align:center"><div class="num" style="font-size:16px;font-weight:900;color:#9FE7C0">${present}</div><div style="font-size:8px;color:#8CA69C">حضر</div></div>
            <div style="width:1px;background:rgba(255,255,255,.08)"></div>
            <div style="flex:1;text-align:center"><div class="num" style="font-size:16px;font-weight:900;color:#F0A08B">${absent}</div><div style="font-size:8px;color:#8CA69C">غاب</div></div>
            <div style="width:1px;background:rgba(255,255,255,.08)"></div>
            <div style="flex:1;text-align:center"><div class="num" style="font-size:16px;font-weight:900;color:#F4E2AE">${pct}%</div><div style="font-size:8px;color:#8CA69C">نسبة الحضور</div></div>
          </div>
          <div style="height:7px;border-radius:6px;background:rgba(255,255,255,.08);margin-top:11px;position:relative;overflow:hidden">
            <div style="position:absolute;right:0;top:0;bottom:0;width:${pct}%;background:linear-gradient(90deg,#8FE3B8,#5FC191)"></div>
          </div>
          <div style="margin-top:11px">
            ${mine.length ? mine.map(r => `<div style="display:flex;justify-content:space-between;font-size:9px;color:#F0A08B;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.05)">
              <span>${r.lesson || "حصة"}</span><span class="num">${d2(r.date)}</span></div>`).join("") : `<div style="font-size:9px;color:#7FD3A8">مفيش غياب — منتظم</div>`}
          </div>
          <a href="https://wa.me/2${String(st.phone).replace(/\D/g, "")}?text=${encodeURIComponent("أهلاً " + st.name.split(" ")[0] + "، حابين نتكلم عن حضورك في " + Store.card().subject)}" target="_blank" rel="noopener" style="text-decoration:none;display:block;margin-top:11px">
            <div class="btn btn-ghost" style="height:38px;border-radius:12px"><span class="i i-whats"></span><span>كلّمه على واتساب</span></div>
          </a>
        </div>`;
      })() : ""}`;
  }
  function wire() {
    screen.querySelectorAll("[data-st]").forEach(el => el.onclick = () => {
      openId = openId === el.dataset.st ? null : el.dataset.st;
      render();
    });
    const cs = $("#close-st");
    if (cs) cs.onclick = () => { openId = null; render(); };
  }
  const _render = render;
  render = function () { _render(); wire(); };

  render();
  Store.subscribe(render);
})();
