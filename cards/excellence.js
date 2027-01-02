// ============================================================
//  excellence.js — التفوق: امتحانات ودرجات + مؤشر تفوق لكل طالب
//  المؤشر: الحضور ٣٠ · الدرجات ٤٠ · الالتزام بالدفع ٢٠ · التقييم ١٠
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const K = window.CardKit;
  const esc = K.esc, nP = K.nP, dstr = K.dstr;
  let scoreFor = null;      // كود الامتحان اللي بنسجّل درجاته
  let adding = false;

  function summary() {
    const st = Store.students();
    const rows = st.map(s => ({ s, ex: Store.excellence(s.id) }));
    const avg = rows.length ? Math.round(rows.reduce((a, r) => a + r.ex.total, 0) / rows.length) : 0;
    const dist = K.LEVELS.map(l => ({ ...l, n: rows.filter(r => r.ex.level.name === l.name).length }));
    return { rows, avg, dist };
  }

  function scoreScreen(g) {
    const students = Store.students();
    $("#sub").textContent = "درجات: " + g.title;
    screen.innerHTML = `
      <div class="sect" style="margin:2px 20px 9px 20px"><h3>${esc(g.title)}</h3><span class="more">من ${g.max}</span></div>
      <div class="panel" style="margin:0 16px 12px;padding:10px 13px">
        <div style="font-size:8.5px;color:#8CA69C;line-height:1.9">اكتب درجة كل طالب. الدرجة بتتحفظ لوحدها، والتفوق والأوائل بيتحدّثوا على طول.</div>
      </div>
      <div class="panel" style="margin:0 16px;padding:4px 13px">
        ${students.length ? students.map(s => `<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div style="flex:1;min-width:0">
            <div style="font-size:10.5px;font-weight:700;color:#E4EEE8">${esc(s.name)}</div>
            <div class="num" dir="ltr" style="font-size:8px;color:#8CA69C;margin-top:2px">${esc(s.id)}</div>
          </div>
          <div class="in" style="min-height:38px;width:88px;flex:0 0 auto"><input data-score="${esc(s.id)}" dir="ltr" inputmode="numeric" value="${Store.scoreOf(s.id, g.id) === undefined ? "" : Store.scoreOf(s.id, g.id)}" placeholder="—" style="text-align:center"></div>
          <div style="font-size:9px;color:#7E948B;width:26px;text-align:center">/${g.max}</div>
        </div>`).join("") : `<div style="padding:16px;text-align:center;font-size:9.5px;color:#8CA69C">مفيش طلاب في الكارت</div>`}
      </div>
      <div style="margin:12px 16px 20px">
        <div class="btn btn-gold" id="done"><span>خلصت — رجّعني للتفوق</span></div>
        <div class="btn btn-ghost" id="del-exam" style="margin-top:8px"><span>امسح الامتحان ده</span></div>
      </div>`;

    screen.querySelectorAll("[data-score]").forEach(el => {
      el.onchange = () => {
        Store.setScore(g.id, el.dataset.score, el.value === "" ? "" : Number(el.value));
        el.style.borderColor = "rgba(127,211,168,.6)";
        setTimeout(() => { el.style.borderColor = ""; }, 700);
      };
    });
    $("#done").onclick = () => { scoreFor = null; render(); };
    $("#del-exam").onclick = () => {
      Store.removeGrade(g.id); scoreFor = null; K.toast("الامتحان اتمسح"); render();
    };
  }

  function render() {
    if (!Store.hasCard()) { location.replace("mycards.html"); return; }
    const c = Store.card();
    $("#back-link").setAttribute("href", "card.html?c=" + encodeURIComponent(c.id));

    if (scoreFor) {
      const g = Store.grades().find(x => x.id === scoreFor);
      if (g) return scoreScreen(g);
      scoreFor = null;
    }

    const students = Store.students();
    const grades = Store.grades();
    const { rows, avg, dist } = summary();
    const level = K.levelOf(avg);
    $("#sub").textContent = c.id + " · " + nP(students.length) + " · " + grades.length + " امتحان";

    screen.innerHTML = `
      <div class="panel" style="margin:0 16px 12px;padding:14px 13px">
        <div style="display:flex;align-items:center;gap:14px">
          ${K.ring(avg, level.color, "متوسط التفوق", 64)}
          <div style="flex:1">
            <div style="font-size:13px;font-weight:900;color:#FFF6DE">مستوى الكارت: <span style="color:${level.color}">${level.name}</span></div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:4px;line-height:1.9">الحضور ٣٠٪ · الدرجات ٤٠٪ · الالتزام ٢٠٪ · التقييم ١٠٪</div>
            <div style="display:flex;gap:5px;margin-top:8px;flex-wrap:wrap">
              ${dist.map(d => `<span class="mini" style="border-color:${K.rgba(d.color, .45)};color:${d.color}">${d.name} ${d.n}</span>`).join("")}
            </div>
          </div>
        </div>
      </div>

      <div class="sect" style="margin:12px 20px 9px 20px"><h3>الامتحانات</h3><span class="more">${grades.length}</span></div>
      <div class="panel" style="margin:0 16px;padding:4px 13px">
        ${grades.length ? grades.map(g => {
          const entered = Object.keys(g.scores || {}).length;
          return `<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
            <div style="flex:1;min-width:0">
              <div style="font-size:10.5px;font-weight:700;color:#E4EEE8">${esc(g.title)}</div>
              <div style="font-size:8px;color:#8CA69C;margin-top:2px">${dstr(g.at)} · من ${g.max} · ${entered}/${students.length} درجة</div>
            </div>
            <div class="mini" data-exam="${esc(g.id)}" style="border-color:rgba(231,201,126,.45);color:#F4E2AE">الدرجات</div>
          </div>`;
        }).join("") : `<div style="padding:14px;text-align:center;font-size:9.5px;color:#8CA69C">مفيش امتحانات — ضيف أول واحد</div>`}
      </div>

      <div style="margin:10px 16px 0">
        ${adding ? `<div class="panel" style="padding:12px">
          <div style="font-size:8.5px;color:#8CA69C;margin-bottom:5px">اسم الامتحان</div>
          <div class="in" style="margin-bottom:8px"><input id="ex-title" placeholder="مثلاً: امتحان الشهر"></div>
          <div style="font-size:8.5px;color:#8CA69C;margin-bottom:5px">الدرجة من كام</div>
          <div class="in" style="margin-bottom:9px"><input id="ex-max" dir="ltr" inputmode="numeric" value="20" placeholder="20"></div>
          <div style="display:flex;gap:8px">
            <div class="btn btn-gold" id="ex-add" style="flex:1"><span>ضيف الامتحان</span></div>
            <div class="btn btn-ghost" id="ex-cancel" style="flex:0 0 96px"><span>إلغاء</span></div>
          </div>
        </div>` : `<div class="btn btn-ghost" id="ex-new"><span>+ ضيف امتحان</span></div>`}
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>ترتيب الطلاب</h3><span class="more"><a href="top.html" style="color:#F4E2AE;text-decoration:none">أوائل الطلاب ›</a></span></div>
      <div class="panel" style="margin:0 16px 18px;padding:6px 13px">
        ${rows.length ? rows.sort((a, b) => b.ex.total - a.ex.total).map((r, i) => `
          <div style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)">
            <div style="display:flex;align-items:center;gap:9px">
              <div class="num" style="font-size:10px;font-weight:900;color:${i < 3 ? "#F4E2AE" : "#7E948B"};width:16px">${i + 1}</div>
              <div style="flex:1;min-width:0">
                <div style="font-size:10.5px;font-weight:700;color:#E4EEE8">${esc(r.s.name)}</div>
                <div class="exbar" style="margin-top:5px"><i style="width:${r.ex.total}%;background:${r.ex.level.color}"></i></div>
              </div>
              <div style="text-align:left;flex:0 0 auto">
                <div class="num" style="font-size:12px;font-weight:900;color:${r.ex.level.color}">${r.ex.total}%</div>
                <div style="font-size:7.5px;color:#8CA69C">${r.ex.level.name}</div>
              </div>
            </div>
            <div style="display:flex;gap:9px;margin-top:6px;padding-right:25px">
              ${r.ex.parts.map(p => `<div style="flex:1;text-align:center">
                <div style="font-size:7px;color:#7E948B">${p.name}</div>
                <div class="num" style="font-size:8.5px;font-weight:800;color:${p.value === null ? "#5C6E66" : "#CFE0D8"}">${p.value === null ? "—" : p.value + "%"}</div>
              </div>`).join("")}
            </div>
          </div>`).join("") : `<div style="padding:14px;text-align:center;font-size:9.5px;color:#8CA69C">ضيف طلاب وامتحانات عشان المؤشر يتحسب</div>`}
      </div>`;

    screen.querySelectorAll("[data-exam]").forEach(el => el.onclick = () => { scoreFor = el.dataset.exam; render(); });
    const nx = $("#ex-new"); if (nx) nx.onclick = () => { adding = true; render(); };
    const cx = $("#ex-cancel"); if (cx) cx.onclick = () => { adding = false; render(); };
    const ad = $("#ex-add");
    if (ad) ad.onclick = () => {
      const t = ($("#ex-title").value || "").trim();
      const m = Number(($("#ex-max").value || "").replace(/[^\d]/g, "")) || 20;
      if (!t) return K.toast("اكتب اسم الامتحان");
      const g = Store.addGrade(t, m);
      adding = false; scoreFor = g.id; K.toast("الامتحان اتضاف — سجّل الدرجات"); render();
    };
  }

  render();
  K.bind(render);
})();
