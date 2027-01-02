// ============================================================
//  top.js — أوائل الطلاب: منصة أول ٣ + الترتيب الكامل
//  الترتيب بيتحسب من مؤشر التفوق (درجات + حضور + التزام + تقييم)
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const K = window.CardKit;
  const esc = K.esc, nP = K.nP;

  const MEDAL = ["#F7DFA6", "#D9DEE4", "#E0A97A"];

  function render() {
    if (!Store.hasCard()) { location.replace("mycards.html"); return; }
    const c = Store.card();
    const students = Store.students();
    const ranking = Store.ranking();
    $("#back-link").setAttribute("href", "card.html?c=" + encodeURIComponent(c.id));
    $("#sub").textContent = c.id + " · " + nP(students.length);

    const top3 = ranking.slice(0, 3);
    const rest = ranking.slice(3);
    const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);
    const heights = { 0: 58, 1: 76, 2: 46 };

    screen.innerHTML = `
      <div class="sect" style="margin:2px 20px 6px 20px"><h3>أوائل ${esc(c.subject || "الكارت")}</h3><span class="more">${students.length} طالب</span></div>

      ${top3.length ? `<div class="panel" style="margin:0 16px 12px;padding:14px 10px">
        <div class="podium">
          ${podiumOrder.map((r, i) => {
            const place = top3.indexOf(r);
            const color = MEDAL[place] || "#F7DFA6";
            return `<div class="p" style="min-height:${heights[i] + 34}px;border-color:${K.rgba(color, .5)};background:linear-gradient(180deg,${K.rgba(color, .22)},rgba(8,22,16,.96))">
              <span style="display:block;width:24px;height:24px;margin:0 auto 5px">${K.ico(place === 0 ? "trophy" : place === 1 ? "award" : "star", 24, color)}</span>
              <div class="nm">${esc(r.name)}</div>
              <div class="sc">${r.ex.total}%</div>
              <div class="pl">${place === 0 ? "الأول" : place === 1 ? "التاني" : "التالت"}</div>
            </div>`;
          }).join("")}
        </div>
        <div style="font-size:8px;color:#8CA69C;text-align:center;margin-top:9px;line-height:1.8">الترتيب من مؤشر التفوق — درجات + حضور + التزام + تقييم</div>
      </div>` : `<div class="panel" style="margin:0 16px 12px;padding:22px;text-align:center">
        <div style="font-size:11px;font-weight:800;color:#FFF6DE">لسه مفيش طلاب</div>
        <div style="font-size:9px;color:#8CA69C;margin-top:5px;line-height:1.9">ضيف طلاب وسجّل امتحانات — والأوائل هيطلعوا لوحدهم.</div>
      </div>`}

      ${rest.length ? `<div class="sect" style="margin:12px 20px 9px 20px"><h3>باقي الترتيب</h3><span class="more">من 4</span></div>
      <div class="panel" style="margin:0 16px 12px;padding:4px 13px">
        ${rest.map((r, i) => `<div style="display:flex;align-items:center;gap:9px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div class="num" style="width:18px;font-size:10px;font-weight:900;color:#8CA69C">${i + 4}</div>
          <div style="flex:1;min-width:0">
            <div style="font-size:10.5px;font-weight:700;color:#E4EEE8">${esc(r.name)}</div>
            <div class="exbar" style="margin-top:5px"><i style="width:${r.ex.total}%;background:${r.ex.level.color}"></i></div>
          </div>
          <div class="num" style="font-size:11px;font-weight:900;color:${r.ex.level.color};width:38px;text-align:left">${r.ex.total}%</div>
        </div>`).join("")}
      </div>` : ""}

      ${top3.length ? `<div class="sect" style="margin:12px 20px 9px 20px"><h3>ابعت للأوائل</h3><span class="more">واتساب</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:4px 13px">
        ${top3.map((r, i) => `<div style="display:flex;align-items:center;gap:9px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div class="num" style="width:18px;font-size:10px;font-weight:900;color:${MEDAL[i]}">${i + 1}</div>
          <div style="flex:1;font-size:10px;color:#E4EEE8">${esc(r.name)}</div>
          <a class="mini" href="${esc(K.wa(r.phone, "ألف مبروك يا " + (r.name || "") + " 🎉\nإنت من أوائل كارت " + (c.subject || "") + " — مؤشر التفوق " + r.ex.total + "%.\nكمّل كده."))}" target="_blank" rel="noopener" style="text-decoration:none;border-color:rgba(127,211,168,.5);color:#9FE7C0">هنّيه</a>
        </div>`).join("")}
      </div>` : ""}

      <div style="margin:0 16px 20px">
        <a href="excellence.html" style="display:block;text-decoration:none">
          <div class="btn btn-ghost"><span>افتح التفوق والدرجات</span></div>
        </a>
      </div>`;
  }

  render();
  K.bind(render);
})();
