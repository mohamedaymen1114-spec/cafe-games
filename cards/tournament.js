// ============================================================
//  tournament.js — تورنمنت: قائمة المسابقات + الترتيب
//  السيرفر بيرجع أسماء مختصرة ونِسَب بس — مفيش أكواد كارت ولا أرقام طلاب.
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const S = Store;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const isStudent = document.body.getAttribute("data-role") !== "teacher";

  let list = null;        // null = لسه بيحمّل
  let open = null;        // { t, rows, mine }
  let busy = false;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1700);
  }
  const pct = n => (Number(n) || 0).toFixed(0) + "%";
  const dstr = d => d ? new Date(d).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long" }) : "";

  function myCode() {
    try {
      if (S.isShared && S.me && S.me()) return S.me().id;
      const me = S.students && S.students()[0];
      return me ? me.id : "";
    } catch (e) { return ""; }
  }

  async function loadList() {
    if (busy) return;
    busy = true;
    try { list = await S.tournaments(); } catch (e) { list = []; }
    busy = false;
    render();
  }

  async function openT(t) {
    open = { t, rows: null, mine: null };
    render();
    const [rows, mine] = await Promise.all([
      S.tournamentRanking(t.id).catch(() => []),
      (isStudent && myCode()) ? S.tournamentMyRank(t.id, myCode()).catch(() => null) : Promise.resolve(null)
    ]);
    open = { t, rows: rows || [], mine };
    render();
  }

  function renderList() {
    if (list === null) {
      screen.innerHTML = `<div class="panel" style="margin:16px;padding:22px;text-align:center">
        <div style="font-size:11px;color:#9DB3A9">بجيب المسابقات…</div></div>`;
      return;
    }
    if (!list.length) {
      screen.innerHTML = `<div class="panel" style="margin:16px;padding:22px 14px;text-align:center">
        <div style="width:36px;height:36px;margin:0 auto 9px">${ICO.svg("trophy", 36)}</div>
        <div style="font-size:12px;font-weight:800;color:#FFF6DE">مفيش مسابقة شغالة دلوقتي</div>
        <div style="font-size:9.5px;color:#8CA69C;margin-top:5px;line-height:1.9">لما الإدارة تفتح تورنمنت، هيظهر هنا بالترتيب — انت والطلاب تشوفوه من غير أي أكواد.</div>
      </div>`;
      return;
    }
    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>المسابقات الشغالة</h3><span class="more">${list.length}</span></div>
      ${list.map(t => `<div class="tr" data-t="${t.id}">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:32px;height:32px;flex:0 0 auto">${ICO.svg("trophy", 32)}</div>
          <div style="flex:1">
            <div class="n">${t.name || t.title || "مسابقة"}</div>
            <div class="s">${[t.subject, t.stage, t.ends_at ? "بينتهي " + dstr(t.ends_at) : ""].filter(Boolean).join(" · ")}</div>
          </div>
          <div style="font-size:15px;color:#E7C97E">‹</div>
        </div>
      </div>`).join("")}
      <div style="height:14px"></div>`;
    screen.querySelectorAll("[data-t]").forEach(el => el.onclick = () => {
      const t = list.find(x => String(x.id) === el.dataset.t);
      if (t) openT(t);
    });
  }

  function renderRanking() {
    const { t, rows, mine } = open;
    if (rows === null) {
      screen.innerHTML = `<div class="panel" style="margin:16px;padding:22px;text-align:center">
        <div style="font-size:11px;color:#9DB3A9">بجيب الترتيب…</div></div>`;
      return;
    }
    const top = rows.slice(0, 3);
    const podium = top.length ? `
      <div style="margin:0 16px 14px;border-radius:16px;padding:12px 10px 0;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);overflow:hidden">
      <div class="podium">
        ${[1, 0, 2].map(i => {
          const r = top[i]; if (!r) return `<div class="col"></div>`;
          const h = i === 0 ? 62 : i === 1 ? 46 : 38;
          return `<div class="col">
            <div style="font-size:8.5px;color:#9DB3A9;margin-bottom:3px">${r.name || r.short_name || ""}</div>
            <div class="num" style="font-size:11px;font-weight:900;color:#FFF3D2;margin-bottom:4px">${pct(r.percent)}</div>
            <div class="bar" style="height:${h}px;border-radius:10px 10px 0 0"><span class="num" style="font-size:10px;font-weight:900;color:#F4E2AE">${r.rank || i + 1}</span></div>
          </div>`;
        }).join("")}
      </div>
      </div>` : "";

    const myRank = mine && (mine.rank || mine.my_rank) ? (mine.rank || mine.my_rank) : null;
    const myPct = mine && (mine.percent !== undefined ? mine.percent : mine.my_percent);

    screen.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;margin:0 16px 10px">
        <div class="mini" id="bk" style="padding:6px 12px;border-radius:10px;font-size:9px;font-weight:700;border:1px solid rgba(255,255,255,.14);color:#CFE0D8;background:rgba(255,255,255,.05);cursor:pointer">‹ كل المسابقات</div>
        <div style="flex:1;text-align:left;font-size:10px;color:#8CA69C">${t.name || "مسابقة"}</div>
      </div>

      ${isStudent && myRank ? `<div class="panel" style="margin:0 16px 12px;padding:12px 13px;border-color:rgba(231,201,126,.35)">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="flex:1"><div style="font-size:8.5px;color:#8CA69C">مركزك</div>
            <div class="num" style="font-size:19px;font-weight:900;color:#FFF3D2;margin-top:2px">#${myRank}</div></div>
          ${myPct !== undefined ? `<div style="text-align:left"><div style="font-size:8.5px;color:#8CA69C">نسبتك</div>
            <div class="num" style="font-size:15px;font-weight:900;color:#9FE7C0;margin-top:2px">${pct(myPct)}</div></div>` : ""}
        </div>
      </div>` : ""}

      ${rows.length ? podium : ""}

      <div class="sect" style="margin:8px 20px 8px 20px"><h3>الترتيب</h3><span class="more">${rows.length}</span></div>
      ${rows.length ? rows.map(r => {
        const isMe = isStudent && myRank && Number(r.rank) === Number(myRank);
        const cls = "rank" + (r.rank <= 3 ? " g" + r.rank : "") + (isMe ? " me" : "");
        return `<div class="${cls}">
          <div class="p">${r.rank}</div>
          <div style="flex:1">
            <div style="font-size:11px;font-weight:700;color:#EAF3EE">${r.name || r.short_name || "طالب"}</div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">${r.subject || ""}</div>
          </div>
          <div class="num" style="font-size:11px;font-weight:800;color:#F0DCA6">${pct(r.percent)}</div>
        </div>`;
      }).join("") : `<div class="panel" style="margin:0 16px;padding:18px;text-align:center">
        <div style="font-size:11px;color:#9DB3A9">لسه محدش دخل — أول ما تتحسب درجات هتظهر هنا.</div></div>`}
      <div style="height:14px"></div>`;

    $("#bk").onclick = () => { open = null; render(); };
  }

  function render() { open ? renderRanking() : renderList(); }

  render();
  loadList();
})();
