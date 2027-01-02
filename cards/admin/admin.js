// ============================================================
//  admin.js — لوحة الأدمن (مفتاح الأدمن بيتحفظ على الجهاز بس)
//  مفيش أي مفتاح في الكود. المفتاح بيتكتب أول مرة ويحفظ هنا.
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const KKEY = "educards.admin.key.v1";
  const LOGKEY = "educards.admin.log.v1";
  const CFG = window.EDU_CONFIG;
  let tab = "cards";
  let data = null;
  let prices = null;

  const money = p => (Number(p || 0) / 100).toLocaleString("en-US") + " ج.م";
  const key = () => { try { return localStorage.getItem(KKEY) || ""; } catch (e) { return ""; } };
  const setKey = k => { try { k ? localStorage.setItem(KKEY, k) : localStorage.removeItem(KKEY); } catch (e) {} };
  const log = () => { try { return JSON.parse(localStorage.getItem(LOGKEY) || "[]"); } catch (e) { return []; } };
  const addLog = (what) => {
    const l = log(); l.unshift({ at: new Date().toISOString(), what });
    try { localStorage.setItem(LOGKEY, JSON.stringify(l.slice(0, 300))); } catch (e) {}
  };
  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 2000);
  }
  const STATUS_AR = { active: "شغال", grace: "مهلة", suspended: "موقوف", unpaid: "لسه مدفعش" };
  const STATUS_CLS = { active: "green", grace: "gold", suspended: "red", unpaid: "red" };
  const ORDER_AR = { pending: "بانتظار", approved: "اتوافق", rejected: "اترفض" };

  // ---------- شاشة الدخول ----------
  function login() {
    screen.innerHTML = `
      <div class="sect"><h3>مفتاح الأدمن</h3><span class="more">بيتحفظ على الجهاز بس</span></div>
      <div class="panel">
        <div style="font-size:9px;color:#8CA69C;line-height:1.9">اكتب مفتاح الأدمن اللي اتعمل بيه <b style="color:#F0DCA6">admin_claim</b>. المفتاح مش مكتوب في التطبيق ولا بيتبعت لحد.</div>
        <div class="in" style="margin-top:11px"><input id="k" type="password" dir="ltr" placeholder="admin key"></div>
        <button class="btn btn-gold" id="go" style="margin-top:10px">دخول</button>
        <div style="font-size:8px;color:#7E948B;margin-top:8px;text-align:center">لو المفتاح غلط، السيرفر بيرجع NOT_ADMIN</div>
      </div>`;
    $("#go").onclick = async () => {
      const k = ($("#k").value || "").trim();
      if (!k) return toast("اكتب المفتاح");
      const r = await Hisabi.admin.overview(k);
      if (!r || r.error) return toast(r && r.error === "NOT_ADMIN" ? "المفتاح غلط" : "مش قادر أوصل للسيرفر");
      setKey(k); addLog("دخول أدمن"); data = r; render();
    };
  }

  async function reload() {
    const r = await Hisabi.admin.overview(key());
    if (!r || r.error) { if (r && r.error === "NOT_ADMIN") { setKey(""); } return toast("مش قادر أحمّل البيانات"); }
    data = r; render();
  }

  // ---------- الكروت ----------
  function cardsTab() {
    const cards = (data.cards || []);
    const t = data.totals || {};
    return `
      <div class="sect"><h3>الإجماليات</h3><span class="more">${cards.length} كارت</span></div>
      <div class="panel" style="display:flex;gap:8px;text-align:center">
        <div style="flex:1"><div class="num" style="font-size:16px;font-weight:900;color:#9FE7C0">${t.active_cards || 0}</div><div style="font-size:8px;color:#8CA69C">شغال</div></div>
        <div style="flex:1"><div class="num" style="font-size:16px;font-weight:900;color:#F0A7A7">${t.suspended_cards || 0}</div><div style="font-size:8px;color:#8CA69C">موقوف</div></div>
        <div style="flex:1"><div class="num" style="font-size:16px;font-weight:900;color:#F0DCA6">${t.expiring_soon || 0}</div><div style="font-size:8px;color:#8CA69C">قرب يخلص</div></div>
      </div>
      <div class="sect"><h3>الكروت</h3><span class="more">اضغط على الكارت</span></div>
      ${cards.length ? cards.map(c => `<div class="panel" style="padding:11px 12px">
        <div style="display:flex;align-items:center;gap:9px">
          <div style="flex:1">
            <div style="font-size:11px;font-weight:800;color:#FFF6DE">${c.subject || "كارت"} ${c.stage ? "· " + c.stage : ""}</div>
            <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${c.code} · ${c.students || 0} طالب</div>
          </div>
          <span class="mini ${STATUS_CLS[c.status] || ""}">${STATUS_AR[c.status] || c.status || "—"}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:8.5px;color:#8CA69C;margin-top:8px">
          <span>مدفوع لحد: <span class="num">${c.paid_until || "—"}</span></span>
          <span class="num">${(c.days_left === null || c.days_left === undefined) ? "—" : c.days_left} يوم</span>
        </div>
      </div>`).join("") : `<div class="panel" style="text-align:center;font-size:10px;color:#8CA69C;padding:18px">مفيش كروت على السيرفر</div>`}`;
  }

  // ---------- الطلبات ----------
  function ordersTab() {
    const orders = (data.orders || []).filter(o => o.status === "pending");
    const decided = (data.orders || []).filter(o => o.status !== "pending");
    return `
      <div class="sect"><h3>طلبات بانتظار الموافقة</h3><span class="more">${orders.length}</span></div>
      ${orders.length ? orders.map(o => `<div class="panel">
        <div style="display:flex;align-items:center;gap:9px">
          <div style="flex:1">
            <div style="font-size:11px;font-weight:800;color:#FFF6DE">${o.kind === "monthly" ? "شهر اشتراك" : "كارت"} · <span class="num">${money(o.amount_piasters)}</span></div>
            <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${o.card_code || o.code || ""}</div>
            ${o.note ? `<div style="font-size:8.5px;color:#CFE0D8;margin-top:5px">مرجع: ${o.note}</div>` : ""}
          </div>
          <span class="mini gold">${ORDER_AR[o.status]}</span>
        </div>
        <div id="proof-${o.id}" style="margin-top:9px"></div>
        <div style="display:flex;gap:7px;margin-top:10px">
          <div class="mini green" data-ok="${o.id}" style="flex:1;text-align:center;padding:8px">موافقة</div>
          <div class="mini red" data-no="${o.id}" style="flex:1;text-align:center;padding:8px">رفض</div>
          ${o.proof_url ? `<div class="mini" data-proof="${o.id}" data-path="${o.proof_url}" style="flex:0 0 auto;padding:8px">صورة</div>` : ""}
        </div>
      </div>`).join("") : `<div class="panel" style="text-align:center;font-size:10px;color:#8CA69C;padding:18px">مفيش طلبات بانتظار</div>`}

      <div class="sect"><h3>سجل الطلبات</h3><span class="more">${decided.length}</span></div>
      <div class="panel" style="padding:2px 12px">
        ${decided.length ? decided.slice(0, 40).map(o => `<div style="display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div style="flex:1;font-size:10px;color:#E4EEE8">${o.kind === "monthly" ? "شهر" : "كارت"} · <span class="num">${money(o.amount_piasters)}</span></div>
          <span class="num" style="font-size:8px;color:#8CA69C">${(o.created_at || "").slice(0, 10)}</span>
          <span class="mini ${o.status === "approved" ? "green" : "red"}">${ORDER_AR[o.status] || o.status}</span>
        </div>`).join("") : `<div style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش سجل</div>`}
      </div>`;
  }

  // ---------- الأسعار ----------
  function pricesTab() {
    const s = data.settings || {};
    const p = prices || { card: Math.round((Number(s.card_price_piasters) || 5000) / 100), grace: Number(s.grace_days) || 3 };
    return `
      <div class="sect"><h3>الأسعار</h3><span class="more">بتتطبق على كل الكروت</span></div>
      <div class="panel">
        <div style="font-size:9px;color:#8CA69C;margin-bottom:6px">سعر الشهر للكارت (جنيه)</div>
        <div class="in"><input id="pr" dir="ltr" value="${p.card}" inputmode="numeric"></div>
        <div style="font-size:9px;color:#8CA69C;margin:11px 0 6px">أيام المهلة بعد آخر يوم مدفوع</div>
        <div class="in"><input id="gr" dir="ltr" value="${p.grace}" inputmode="numeric"></div>
        <button class="btn btn-gold" id="savepr" style="margin-top:11px">حفظ الأسعار</button>
        <div style="font-size:8px;color:#7E948B;margin-top:8px;text-align:center">السيرفر بياخد القروش، فـ٥٠ جنيه = ٥٠٠٠</div>
      </div>`;
  }

  // ---------- السجلات ----------
  function logsTab() {
    const l = log();
    return `
      <div class="sect"><h3>سجل التعديلات</h3><span class="more">على الجهاز ده</span></div>
      <div class="panel" style="padding:2px 12px">
        ${l.length ? l.slice(0, 60).map(x => `<div style="display:flex;gap:8px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <span class="num" style="font-size:8px;color:#8CA69C">${new Date(x.at).toLocaleString("ar-EG-u-nu-latn", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
          <span style="flex:1;font-size:10px;color:#E4EEE8">${x.what}</span>
        </div>`).join("") : `<div style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش سجل</div>`}
      </div>
      <div class="sect"><h3>نسخة احتياطية</h3><span class="more">ملف JSON</span></div>
      <div class="panel">
        <button class="btn btn-ghost" id="bak">نزّل نسخة من بيانات اللوحة</button>
        <div style="font-size:8px;color:#7E948B;margin-top:8px;text-align:center">البيانات نفسها على السيرفر — النسخة دي للسجل المحلي والإعدادات</div>
      </div>`;
  }

  function render() {
    if (!key()) return login();
    const tabs = [["cards", "الكروت"], ["orders", "الطلبات"], ["prices", "الأسعار"], ["logs", "السجل"]];
    const body = tab === "cards" ? cardsTab() : tab === "orders" ? ordersTab() : tab === "prices" ? pricesTab() : logsTab();
    screen.innerHTML = `<div class="tabs">${tabs.map(([id, label]) => `<div class="t ${tab === id ? "on" : ""}" data-tab="${id}">${label}</div>`).join("")}</div>` + body;

    screen.querySelectorAll("[data-tab]").forEach(el => el.onclick = () => { tab = el.dataset.tab; prices = null; render(); });

    screen.querySelectorAll("[data-ok]").forEach(el => el.onclick = () => decide(el.dataset.ok, true));
    screen.querySelectorAll("[data-no]").forEach(el => el.onclick = () => decide(el.dataset.no, false));
    screen.querySelectorAll("[data-proof]").forEach(el => el.onclick = async () => {
      const box = $("#proof-" + el.dataset.proof);
      box.innerHTML = `<div style="font-size:9px;color:#8CA69C">بيحمّل الصورة…</div>`;
      const url = await Hisabi.proofBlobUrl(key(), el.dataset.path);
      if (!url) { box.innerHTML = `<div style="font-size:9px;color:#F0A7A7">الصورة مش متاحة</div>`; return; }
      box.innerHTML = `<img src="${url}" style="width:100%;border-radius:12px;border:1px solid rgba(231,201,126,.3)">`;
    });

    const savepr = $("#savepr");
    if (savepr) savepr.onclick = async () => {
      const card = Math.round(Number(($("#pr").value || "").replace(/[^\d]/g, "")) || 0);
      const grace = Math.round(Number(($("#gr").value || "").replace(/[^\d]/g, "")) || 0);
      if (!card) return toast("اكتب السعر");
      const r = await Hisabi.admin.setPrices(key(), { p_card_price: card * 100, p_grace_days: grace });
      if (!r || r.error) return toast("مش قادر أحفظ — " + ((r && r.error) || "خطأ"));
      addLog("تعديل الأسعار: " + card + " ج.م · مهلة " + grace + " يوم");
      toast("اتحفظ"); await reload();
    };
    const bak = $("#bak");
    if (bak) bak.onclick = () => {
      const blob = new Blob([JSON.stringify({ at: new Date().toISOString(), log: log(), overview: data }, null, 1)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "kart-admin-backup.json";
      document.body.appendChild(a); a.click(); a.remove();
      addLog("نسخة احتياطية"); toast("اتنزّلت النسخة");
    };
  }

  async function decide(id, approve) {
    const r = await Hisabi.admin.decideOrder(key(), id, approve);
    if (!r || r.error) return toast(r && r.error === "ORDER_ALREADY_DECIDED" ? "الطلب اتحسم قبل كده" : "مش قادر — " + ((r && r.error) || "خطأ"));
    addLog((approve ? "موافقة" : "رفض") + " على طلب " + id);
    toast(approve ? "اتوافق — الشهر اتقدّم" : "اترفض");
    await reload();
  }

  $("#out").onclick = () => { setKey(""); data = null; login(); };

  if (key()) { reload(); } else { login(); }
})();
