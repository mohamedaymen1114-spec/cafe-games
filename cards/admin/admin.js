// ============================================================
//  admin.js — لوحة الأدمن (مفتاح الأدمن على الجهاز بس)
//  كل الداتا من السيرفر. مفيش مفاتيح في الكود.
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const KKEY = "educards.admin.key.v1";
  const CFG = window.EDU_CONFIG;
  let tab = "overview";
  let busy = false;
  let cache = {};          // نتائج آخر نداءات
  let openCard = null;     // كارت مفتوح في التفاصيل
  let cardFilter = "";     // فلتر حالة الكروت

  const money = p => (Number(p || 0) / 100).toLocaleString("en-US") + " ج.م";
  const key = () => { try { return localStorage.getItem(KKEY) || ""; } catch (e) { return ""; } };
  const setKey = k => { try { k ? localStorage.setItem(KKEY, k) : localStorage.removeItem(KKEY); } catch (e) {} };

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 2200);
  }

  // ---------- نداء RPC ----------
  async function rpc(name, args) {
    const cfg = CFG.sync || {};
    const res = await fetch(cfg.url + "/rest/v1/rpc/" + name, {
      method: "POST",
      headers: { apikey: cfg.key, Authorization: "Bearer " + cfg.key, "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ p_key: key() }, args || {}))
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    if (!res.ok) {
      const err = new Error((data && (data.message || data.code)) || ("HTTP " + res.status));
      err.code = data && data.code; err.status = res.status;
      throw err;
    }
    return data;   // null = نجاح للدوال اللي مش بترجع حاجة
  }

  const STATUS_AR = { active: "شغال", grace: "مهلة", suspended: "موقوف", unpaid: "لسه مدفعش" };
  const STATUS_CLS = { active: "green", grace: "gold", suspended: "red", unpaid: "red" };
  const ORDER_AR = { pending: "بانتظار", approved: "اتوافق", rejected: "اترفض" };
  const days = n => (n === null || n === undefined) ? "—" : (Number(n) < 0 ? "متأخر " + Math.abs(Number(n)) + " يوم" : Number(n) + " يوم");

  // ---------- الدخول ----------
  function login(msg) {
    screen.innerHTML = `
      <div class="sect"><h3>مفتاح الأدمن</h3><span class="more">بيتحفظ على الجهاز بس</span></div>
      <div class="panel">
        <div style="font-size:9px;color:#8CA69C;line-height:1.9">اكتب مفتاح الأدمن. المفتاح مش مكتوب في التطبيق ولا بيتبعت لحد.</div>
        <div class="in" style="margin-top:11px"><input id="k" type="password" dir="ltr" placeholder="admin key"></div>
        <button class="btn btn-gold" id="go" style="margin-top:10px">دخول</button>
        <div style="font-size:8px;color:#7E948B;margin-top:8px;text-align:center">${msg || "مفتاح غلط → السيرفر بيرجع NOT_ADMIN"}</div>
      </div>`;
    $("#go").onclick = async () => {
      const k = ($("#k").value || "").trim();
      if (!k) return toast("اكتب المفتاح");
      setKey(k);
      try { cache.overview = await rpc("admin_overview"); tab = "overview"; render(); }
      catch (e) {
        setKey("");
        toast(e.code === "42501" || e.code === "NOT_ADMIN" ? "المفتاح غلط" : "مش قادر أوصل للسيرفر");
      }
    };
  }

  async function load(what) {
    try {
      if (what === "overview") cache.overview = await rpc("admin_overview");
      if (what === "cards") cache.cards = await rpc("admin_cards", cardFilter ? { p_status: cardFilter } : {});
      if (what === "detail") cache.detail = await rpc("admin_card_detail", { p_code: openCard });
      if (what === "revenue") cache.revenue = await rpc("admin_revenue", { p_months: 6 });
      if (what === "audit") cache.audit = await rpc("admin_audit", { p_limit: 100 });
      return true;
    } catch (e) {
      if (e.code === "42501" || e.code === "NOT_ADMIN") { setKey(""); login("المفتاح بقى غلط — ادخل تاني"); return false; }
      toast("مش قادر أحمّل: " + (e.code || e.message));
      return false;
    }
  }

  // ---------- نظرة عامة ----------
  function overviewTab() {
    const d = cache.overview || {};
    const t = d.totals || {};
    return `
      <div class="sect"><h3>الإجماليات</h3><span class="more">${(d.cards || []).length} كارت</span></div>
      <div class="panel" style="display:flex;gap:8px;text-align:center">
        <div style="flex:1"><div class="num" style="font-size:16px;font-weight:900;color:#9FE7C0">${t.active_cards || 0}</div><div style="font-size:8px;color:#8CA69C">شغال</div></div>
        <div style="flex:1"><div class="num" style="font-size:16px;font-weight:900;color:#F0A7A7">${t.suspended_cards || 0}</div><div style="font-size:8px;color:#8CA69C">موقوف</div></div>
        <div style="flex:1"><div class="num" style="font-size:16px;font-weight:900;color:#F0DCA6">${t.expiring_soon || 0}</div><div style="font-size:8px;color:#8CA69C">قرب يخلص</div></div>
      </div>
      <div class="sect"><h3>آخر الكروت</h3><span class="more">اضغط على الكارت للتفاصيل</span></div>
      ${(d.cards || []).slice(0, 6).map(c => cardRow(c)).join("") || `<div class="panel" style="text-align:center;font-size:10px;color:#8CA69C;padding:18px">مفيش كروت</div>`}
      <div class="sect"><h3>طلبات بانتظار</h3><span class="more">${(d.orders || []).filter(o => o.status === "pending").length}</span></div>
      ${(d.orders || []).filter(o => o.status === "pending").slice(0, 3).map(o => orderCard(o)).join("") || `<div class="panel" style="text-align:center;font-size:10px;color:#8CA69C;padding:16px">مفيش طلبات بانتظار</div>`}`;
  }

  function cardRow(c) {
    return `<div class="panel" style="padding:11px 12px;cursor:pointer" data-card="${c.code}">
      <div style="display:flex;align-items:center;gap:9px">
        <div style="flex:1">
          <div style="font-size:11px;font-weight:800;color:#FFF6DE">${c.subject || "كارت"} ${c.stage ? "· " + c.stage : ""}</div>
          <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${c.code} · ${c.students || 0} طالب${c.paid_students ? " · " + c.paid_students + " دافع" : ""}</div>
        </div>
        <span class="mini ${STATUS_CLS[c.status] || ""}">${STATUS_AR[c.status] || c.status || "—"}</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:8.5px;color:#8CA69C;margin-top:8px">
        <span>مدفوع لحد: <span class="num">${c.paid_until || "—"}</span></span>
        <span class="num">${days(c.days_left)}</span>
      </div>
    </div>`;
  }

  // ---------- الكروت ----------
  function cardsTab() {
    const list = cache.cards || [];
    const filters = [["", "الكل"], ["active", "شغال"], ["grace", "مهلة"], ["suspended", "موقوف"], ["unpaid", "مدفعش"]];
    return `
      <div class="tabs">${filters.map(([v, l]) => `<div class="t ${cardFilter === v ? "on" : ""}" data-filter="${v}">${l}</div>`).join("")}</div>
      <div class="sect"><h3>المدرسين والكروت</h3><span class="more">${list.length}</span></div>
      ${list.map(c => cardRow(c)).join("") || `<div class="panel" style="text-align:center;font-size:10px;color:#8CA69C;padding:18px">مفيش كروت في الفلتر ده</div>`}`;
  }

  function detailTab() {
    const d = cache.detail || {};
    const c = d.card || {}, s = d.subscription || {};
    return `
      <div class="sect"><h3>${c.subject || "كارت"} · ${c.stage || ""}</h3><span class="more" id="back-cards" style="cursor:pointer">‹ رجوع</span></div>
      <div class="panel">
        <div style="display:flex;justify-content:space-between;font-size:9px;color:#8CA69C">
          <span class="num" dir="ltr">${c.code || ""}</span>
          <span>${STATUS_AR[s.active ? "active" : "suspended"] || ""}</span>
        </div>
        <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:9.5px;color:#CFE0D8">
          <span>مدفوع لحد: <span class="num">${s.paid_until || "—"}</span></span>
          <span class="num">${days(s.days_left)}</span>
        </div>
        <div class="gold-line" style="margin:11px 0"></div>
        <div style="font-size:9px;color:#8CA69C;margin-bottom:6px">تعديل الكارت</div>
        <div class="in" style="margin-bottom:7px"><input id="e-sub" value="${c.subject || ""}" placeholder="المادة"></div>
        <div class="in" style="margin-bottom:7px"><input id="e-stage" value="${c.stage || ""}" placeholder="الصف"></div>
        <div class="in" style="margin-bottom:7px"><input id="e-until" dir="ltr" value="${s.paid_until || ""}" placeholder="مدفوع لحد (YYYY-MM-DD)"></div>
        <button class="btn btn-gold" id="save-card">حفظ تعديلات الكارت</button>
      </div>

      <div class="sect"><h3>الطلاب</h3><span class="more">${(d.students || []).length}</span></div>
      <div class="panel" style="padding:2px 12px">
        ${(d.students || []).length ? d.students.map(st => `<div style="padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div style="display:flex;align-items:center;gap:8px">
            <div style="flex:1">
              <div class="num" dir="ltr" style="font-size:9.5px;color:#E4EEE8">${st.slot_code}</div>
              <div style="font-size:8px;color:#8CA69C;margin-top:2px">مقعد ${st.seat_no || "—"} · ${st.paid_months || 0} شهر مدفوع · ${st.active ? "نشط" : "متوقف"}</div>
            </div>
            <div class="mini" data-slot="${st.slot_code}" data-active="${st.active ? "1" : "0"}">${st.active ? "أوقف" : "رجّعه"}</div>
          </div>
        </div>`).join("") : `<div style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش طلاب في الكارت</div>`}
      </div>

      <div class="sect"><h3>طلبات الكارت</h3><span class="more">${(d.orders || []).length}</span></div>
      ${(d.orders || []).slice(0, 8).map(o => orderCard(o)).join("") || `<div class="panel" style="text-align:center;font-size:10px;color:#8CA69C;padding:14px">مفيش طلبات</div>`}

      <div class="sect"><h3>آخر رسايل المدرس</h3><span class="more">${(d.messages || []).length}</span></div>
      <div class="panel" style="padding:2px 12px">
        ${(d.messages || []).slice(0, 6).map(m => `<div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div style="font-size:9.5px;color:#E4EEE8;line-height:1.8">${m.body}</div>
          <div class="num" style="font-size:7.5px;color:#7E948B;margin-top:3px">${(m.at || "").slice(0, 16).replace("T", " ")}</div>
        </div>`).join("") || `<div style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش رسايل</div>`}
      </div>`;
  }

  // ---------- الطلبات ----------
  function orderCard(o) {
    return `<div class="panel">
      <div style="display:flex;align-items:center;gap:9px">
        <div style="flex:1">
          <div style="font-size:11px;font-weight:800;color:#FFF6DE">${o.kind === "monthly" ? "شهر اشتراك" : "كارت"} · <span class="num">${money(o.amount_piasters)}</span></div>
          <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${o.card_code || o.code || ""}</div>
          ${o.note ? `<div style="font-size:8.5px;color:#CFE0D8;margin-top:5px">مرجع: ${o.note}</div>` : ""}
        </div>
        <span class="mini ${o.status === "approved" ? "green" : o.status === "rejected" ? "red" : "gold"}">${ORDER_AR[o.status] || o.status}</span>
      </div>
      <div id="proof-${o.id}" style="margin-top:9px"></div>
      ${o.status === "pending" ? `<div style="display:flex;gap:7px;margin-top:10px">
        <div class="mini green" data-ok="${o.id}" style="flex:1;text-align:center;padding:8px">موافقة</div>
        <div class="mini red" data-no="${o.id}" style="flex:1;text-align:center;padding:8px">رفض</div>
        ${o.proof_url ? `<div class="mini" data-proof="${o.id}" data-path="${o.proof_url}" style="flex:0 0 auto;padding:8px">صورة</div>` : ""}
      </div>` : (o.proof_url ? `<div style="margin-top:9px"><div class="mini" data-proof="${o.id}" data-path="${o.proof_url}" style="display:inline-block;padding:7px 10px">صورة التحويل</div></div>` : "")}
    </div>`;
  }

  function ordersTab() {
    const all = (cache.overview || {}).orders || [];
    const pending = all.filter(o => o.status === "pending");
    const decided = all.filter(o => o.status !== "pending");
    return `
      <div class="sect"><h3>بانتظار الموافقة</h3><span class="more">${pending.length}</span></div>
      ${pending.map(o => orderCard(o)).join("") || `<div class="panel" style="text-align:center;font-size:10px;color:#8CA69C;padding:18px">مفيش طلبات بانتظار</div>`}
      <div class="sect"><h3>السجل</h3><span class="more">${decided.length}</span></div>
      <div class="panel" style="padding:2px 12px">
        ${decided.slice(0, 40).map(o => `<div style="display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div style="flex:1;font-size:10px;color:#E4EEE8">${o.kind === "monthly" ? "شهر" : "كارت"} · <span class="num">${money(o.amount_piasters)}</span></div>
          <span class="num" style="font-size:8px;color:#8CA69C">${(o.created_at || "").slice(0, 10)}</span>
          <span class="mini ${o.status === "approved" ? "green" : "red"}">${ORDER_AR[o.status] || o.status}</span>
        </div>`).join("") || `<div style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش سجل</div>`}
      </div>`;
  }

  // ---------- التقارير ----------
  function revenueTab() {
    const r = cache.revenue || {};
    const months = (r.by_month || []).slice().reverse();
    const max = Math.max(1, ...months.map(m => Number(m.approved_piasters) || 0));
    const col = r.collection || {};
    return `
      <div class="sect"><h3>المدفوعات</h3><span class="more">آخر ${months.length} شهر</span></div>
      <div class="panel" style="display:flex;gap:8px;text-align:center">
        <div style="flex:1"><div class="num" style="font-size:14px;font-weight:900;color:#9FE7C0">${money(r.total_approved_piasters)}</div><div style="font-size:8px;color:#8CA69C">اتحصّل</div></div>
        <div style="flex:1"><div class="num" style="font-size:14px;font-weight:900;color:#F0DCA6">${money(r.total_pending_piasters)}</div><div style="font-size:8px;color:#8CA69C">بانتظار</div></div>
      </div>
      <div class="sect"><h3>معدل التحصيل</h3><span class="more">${col.cards_paying || 0} من ${col.cards_total || 0} كارت</span></div>
      <div class="panel">
        <div style="display:flex;align-items:flex-end;gap:10px">
          <div class="num" style="font-size:26px;font-weight:900;color:${(col.rate_percent || 0) >= 70 ? "#9FE7C0" : (col.rate_percent || 0) >= 40 ? "#F0DCA6" : "#F0A7A7"}">${col.rate_percent || 0}%</div>
          <div style="flex:1;font-size:8.5px;color:#8CA69C;padding-bottom:4px">نسبة الكروت اللي دفعت الشهر</div>
        </div>
        <div style="height:9px;border-radius:7px;background:rgba(255,255,255,.08);margin-top:10px;position:relative;overflow:hidden">
          <div style="position:absolute;right:0;top:0;bottom:0;width:${Math.min(100, col.rate_percent || 0)}%;background:linear-gradient(90deg,#E7C97E,#C9A25C)"></div>
        </div>
      </div>
      <div class="sect"><h3>شهر بشهر</h3><span class="more">اضغط شهر للتفاصيل</span></div>
      <div class="panel" style="padding:4px 12px">
        ${months.length ? months.map(m => `<div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div style="display:flex;justify-content:space-between;font-size:9.5px;color:#E4EEE8">
            <span class="num">${m.month}</span><span class="num">${money(m.approved_piasters)} · ${m.orders || 0} طلب</span>
          </div>
          <div style="height:6px;border-radius:5px;background:rgba(255,255,255,.07);margin-top:6px;position:relative;overflow:hidden">
            <div style="position:absolute;right:0;top:0;bottom:0;width:${Math.round((Number(m.approved_piasters) || 0) / max * 100)}%;background:linear-gradient(90deg,#8FE3B8,#5FC191)"></div>
          </div>
        </div>`).join("") : `<div style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش بيانات</div>`}
      </div>`;
  }

  // ---------- الرسايل ----------
  function broadcastTab() {
    const stages = [...new Set((cache.cards || (cache.overview || {}).cards || []).map(c => c.stage).filter(Boolean))];
    return `
      <div class="sect"><h3>رسالة جماعية</h3><span class="more">بتوصل لرسايل الكروت</span></div>
      <div class="panel">
        <div class="in"><input id="bc-body" placeholder="نص الرسالة (٣ حروف على الأقل)"></div>
        <div style="font-size:9px;color:#8CA69C;margin:11px 0 6px">لمين</div>
        <div class="in"><select id="bc-stage" style="flex:1;background:none;border:0;color:#EAF3EE;font-size:11px;outline:0">
          <option value="">كل الكروت</option>
          ${stages.map(st => `<option value="${st}">${st}</option>`).join("")}
        </select></div>
        <button class="btn btn-gold" id="bc-send" style="margin-top:11px">${busy ? "بيتبعت…" : "ابعت الرسالة"}</button>
        <div style="font-size:8px;color:#7E948B;margin-top:8px;line-height:1.9">الرسالة بتتسجل في «رسايل المدرس» جوه كل كارت، فالطلاب يشوفوها من كارتَهم.</div>
      </div>`;
  }

  // ---------- السجل ----------
  function auditTab() {
    const rows = cache.audit || [];
    const ACTION = { decide_order: "حسم طلب", set_prices: "تعديل أسعار", update_card: "تعديل كارت", update_slot: "تعديل طالب", broadcast: "رسالة جماعية" };
    return `
      <div class="sect"><h3>سجل التعديلات</h3><span class="more">من السيرفر · ${rows.length}</span></div>
      <div class="panel" style="padding:2px 12px">
        ${rows.length ? rows.map(r => `<div style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div style="display:flex;gap:8px;align-items:center">
            <span style="font-size:9.5px;font-weight:800;color:#F0DCA6">${ACTION[r.action] || r.action}</span>
            <span class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C">${r.target || ""}</span>
            <span style="flex:1"></span>
            <span class="num" style="font-size:7.5px;color:#7E948B">${(r.at || "").slice(0, 16).replace("T", " ")}</span>
          </div>
          ${r.details ? `<div style="font-size:8.5px;color:#9DB3A9;margin-top:3px">${typeof r.details === "string" ? r.details : JSON.stringify(r.details).slice(0, 120)}</div>` : ""}
        </div>`).join("") : `<div style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش سجل</div>`}
      </div>
      <div class="sect"><h3>نسخة احتياطية</h3><span class="more">من السيرفر</span></div>
      <div class="panel">
        <button class="btn btn-ghost" id="bak">نزّل نسخة كاملة من السيرفر</button>
        <div style="font-size:8px;color:#7E948B;margin-top:8px;text-align:center">الكروت + الطلبات + التقارير + السجل — JSON</div>
      </div>`;
  }

  // ---------- الأسعار ----------
  function pricesTab() {
    const s = (cache.overview || {}).settings || {};
    return `
      <div class="sect"><h3>الأسعار</h3><span class="more">بتتطبق على كل الكروت</span></div>
      <div class="panel">
        <div style="font-size:9px;color:#8CA69C;margin-bottom:6px">سعر الشهر للكارت (جنيه)</div>
        <div class="in"><input id="pr" dir="ltr" value="${Math.round((Number(s.card_price_piasters) || 5000) / 100)}" inputmode="numeric"></div>
        <div style="font-size:9px;color:#8CA69C;margin:11px 0 6px">أيام المهلة بعد آخر يوم مدفوع</div>
        <div class="in"><input id="gr" dir="ltr" value="${Number(s.grace_days) || 3}" inputmode="numeric"></div>
        <button class="btn btn-gold" id="savepr" style="margin-top:11px">حفظ الأسعار</button>
        <div style="font-size:8px;color:#7E948B;margin-top:8px;text-align:center">السيرفر بياخد القروش — ٥٠ جنيه = ٥٠٠٠</div>
      </div>`;
  }

  // ---------- الرسم ----------
  function render() {
    if (!key()) return login();
    const tabs = [["overview", "نظرة"], ["cards", "الكروت"], ["orders", "الطلبات"], ["revenue", "التقارير"], ["broadcast", "رسالة"], ["audit", "السجل"], ["prices", "الأسعار"]];
    let body;
    if (openCard) body = detailTab();
    else body = tab === "overview" ? overviewTab() : tab === "cards" ? cardsTab() : tab === "orders" ? ordersTab()
      : tab === "revenue" ? revenueTab() : tab === "broadcast" ? broadcastTab()
      : tab === "audit" ? auditTab() : pricesTab();

    screen.innerHTML = (openCard ? "" : `<div class="tabs">${tabs.map(([id, l]) => `<div class="t ${tab === id ? "on" : ""}" data-tab="${id}">${l}</div>`).join("")}</div>`) + body;

    screen.querySelectorAll("[data-tab]").forEach(el => el.onclick = async () => {
      tab = el.dataset.tab; openCard = null; render();
      if (tab === "cards" && !cache.cards) { await load("cards"); render(); }
      if (tab === "revenue") { await load("revenue"); render(); }
      if (tab === "audit") { await load("audit"); render(); }
      if (tab === "broadcast" && !cache.cards) { await load("cards"); render(); }
    });

    screen.querySelectorAll("[data-filter]").forEach(el => el.onclick = async () => {
      cardFilter = el.dataset.filter; await load("cards"); render();
    });

    screen.querySelectorAll("[data-card]").forEach(el => el.onclick = async () => {
      openCard = el.dataset.card; cache.detail = null; render();
      await load("detail"); render();
    });
    const back = $("#back-cards");
    if (back) back.onclick = () => { openCard = null; render(); };

    // موافقة/رفض
    screen.querySelectorAll("[data-ok]").forEach(el => el.onclick = () => decide(el.dataset.ok, true));
    screen.querySelectorAll("[data-no]").forEach(el => el.onclick = () => decide(el.dataset.no, false));

    // صورة التحويل
    screen.querySelectorAll("[data-proof]").forEach(el => el.onclick = async () => {
      const box = $("#proof-" + el.dataset.proof);
      if (!box) return;
      box.innerHTML = `<div style="font-size:9px;color:#8CA69C">بيحمّل الصورة…</div>`;
      try {
        const url = await Hisabi.proofBlobUrl(key(), el.dataset.path);
        box.innerHTML = url ? `<img src="${url}" style="width:100%;border-radius:12px;border:1px solid rgba(231,201,126,.3)">`
                            : `<div style="font-size:9px;color:#F0A7A7">الصورة مش متاحة</div>`;
      } catch (e) { box.innerHTML = `<div style="font-size:9px;color:#F0A7A7">الصورة مش متاحة</div>`; }
    });

    // تعديل الكارت
    const sc = $("#save-card");
    if (sc) sc.onclick = async () => {
      const args = { p_code: openCard };
      const sub = ($("#e-sub").value || "").trim();
      const stg = ($("#e-stage").value || "").trim();
      const unt = ($("#e-until").value || "").trim();
      if (sub) args.p_subject = sub;
      if (stg) args.p_stage = stg;
      if (unt) args.p_paid_until = unt;
      try {
        await rpc("admin_update_card", args);   // null = نجاح
        toast("اتحفظ");
        cache.detail = null; await load("detail"); await load("overview"); render();
      } catch (e) { toast("مش قادر أحفظ: " + (e.code || e.message)); }
    };

    // تعديل طالب
    screen.querySelectorAll("[data-slot]").forEach(el => el.onclick = async () => {
      const nowActive = el.dataset.active === "1";
      try {
        await rpc("admin_update_slot", { p_slot_code: el.dataset.slot, p_active: !nowActive });
        toast(nowActive ? "اتوقف" : "رجع نشط");
        cache.detail = null; await load("detail"); render();
      } catch (e) { toast("مش قادر: " + (e.code || e.message)); }
    });

    // رسالة جماعية
    const bs = $("#bc-send");
    if (bs) bs.onclick = async () => {
      const body = ($("#bc-body").value || "").trim();
      if (body.length < 3) return toast("اكتب ٣ حروف على الأقل");
      const stg = $("#bc-stage").value || null;
      busy = true; render();
      try {
        const r = await rpc("admin_broadcast", stg ? { p_body: body, p_stage: stg } : { p_body: body });
        toast("اتبعتت لـ" + ((r && r.cards) || 0) + " كارت");
        cache.audit = null;
      } catch (e) { toast(e.code === "BODY_TOO_SHORT" ? "الرسالة قصيرة" : "مش قادر أبعت: " + (e.code || e.message)); }
      busy = false; render();
    };

    // أسعار
    const sp = $("#savepr");
    if (sp) sp.onclick = async () => {
      const card = Math.round(Number(($("#pr").value || "").replace(/[^\d]/g, "")) || 0);
      const grace = Math.round(Number(($("#gr").value || "").replace(/[^\d]/g, "")) || 0);
      if (!card) return toast("اكتب السعر");
      try {
        await rpc("admin_set_prices", { p_card_price: card * 100, p_grace_days: grace });
        toast("اتحفظ"); await load("overview"); render();
      } catch (e) { toast("مش قادر أحفظ: " + (e.code || e.message)); }
    };

    // نسخة احتياطية من السيرفر
    const bak = $("#bak");
    if (bak) bak.onclick = async () => {
      toast("بيجهّز النسخة…");
      try {
        const [ov, cards, rev, aud] = await Promise.all([
          rpc("admin_overview"), rpc("admin_cards", {}), rpc("admin_revenue", { p_months: 12 }), rpc("admin_audit", { p_limit: 500 })
        ]);
        const blob = new Blob([JSON.stringify({ at: new Date().toISOString(), overview: ov, cards, revenue: rev, audit: aud }, null, 1)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = "teacher-assistant-admin-" + Date.now() + ".json";
        document.body.appendChild(a); a.click(); a.remove();
        toast("اتنزّلت النسخة");
      } catch (e) { toast("مش قادر أحمّل النسخة: " + (e.code || e.message)); }
    };
  }

  async function decide(id, approve) {
    try {
      const r = await rpc("admin_decide_order", { p_order_id: id, p_approve: !!approve });
      toast(approve ? "اتوافق — الشهر اتقدّم" : "اترفض");
      cache.overview = null; cache.detail = null;
      await load("overview");
      if (openCard) await load("detail");
      render();
    } catch (e) {
      toast(e.code === "ORDER_ALREADY_DECIDED" ? "الطلب اتحسم قبل كده" : "مش قادر: " + (e.code || e.message));
    }
  }

  $("#out").onclick = () => { setKey(""); cache = {}; openCard = null; login(); };

  (async () => {
    if (!key()) return login();
    const ok = await load("overview");
    if (ok) render();
  })();
})();
