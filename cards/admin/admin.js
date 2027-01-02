// ============================================================
//  admin.js — لوحة الأدمن (مفتاح الأدمن على الجهاز بس)
//  كل الداتا من السيرفر. مفيش مفاتيح في الكود.
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const KKEY = "educards.admin.key.v1";
  const PKEY = "educards.admin.phone.v1";
  const EXPKEY = "educards.admin.exp.v1";   // التوكن صالح ١٢ ساعة
  let sessionDead = false;                  // الجلسة خلصت → مفيش رسايل زيادة
  const phone = () => { try { return localStorage.getItem(PKEY) || ""; } catch (e) { return ""; } };
  const setPhone = p => { try { p ? localStorage.setItem(PKEY, p) : localStorage.removeItem(PKEY); } catch (e) {} };
  const CFG = window.EDU_CONFIG;
  let tab = "overview";
  let busy = false;
  let cache = {};          // نتائج آخر نداءات
  let openCard = null;     // كارت مفتوح في التفاصيل
  let cardFilter = "";     // فلتر حالة الكروت
  let found = null;        // نتيجة البحث بالـID
  let findTerm = "";
  let aiLog = [];          // محادثة المساعد الإداري
  let aiBusy = false;

  const money = p => (Number(p || 0) / 100).toLocaleString("en-US") + " ج.م";
  const key = () => { try { return localStorage.getItem(KKEY) || ""; } catch (e) { return ""; } };
  const setKey = k => { try { k ? localStorage.setItem(KKEY, k) : localStorage.removeItem(KKEY); } catch (e) {} };
  const setExp = v => { try { v ? localStorage.setItem(EXPKEY, String(v)) : localStorage.removeItem(EXPKEY); } catch (e) {} };
  const expLeft = () => {
    try {
      const v = localStorage.getItem(EXPKEY); if (!v) return null;
      const t = Date.parse(v); if (!t) return null;
      return t - Date.now();
    } catch (e) { return null; }
  };

  function toast(t) {
    if (sessionDead) return;
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 2200);
  }

  // ---------- نداء RPC ----------
  // الأخطاء ممكن تيجي كـHTTP error، وممكن تيجي في الـbody {ok:false, error:"..."}
  async function call(name, args, withKey) {
    const cfg = CFG.sync || {};
    const body = Object.assign(withKey === false ? {} : { p_key: key() }, args || {});
    const res = await fetch(cfg.url + "/rest/v1/rpc/" + name, {
      method: "POST",
      headers: { apikey: cfg.key, Authorization: "Bearer " + cfg.key, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    const isObj = data && typeof data === "object" && !Array.isArray(data);
    const bodyErr = isObj && data.ok === false ? String(data.error || data.message || "ERROR") : "";
    const code = bodyErr || (isObj ? String(data.code || "") : "");
    if (bodyErr || !res.ok) {
      const err = new Error(code || (data && data.message) || ("HTTP " + res.status));
      err.code = code; err.status = res.status; err.body = data;
      // الجلسة خلصت (توكن ١٢ ساعة) → امسح التوكن وروّح للدخول
      if (code === "42501" || code === "NOT_ADMIN" || res.status === 401) { err.expired = true; expired(); }
      throw err;
    }
    return data;   // null = نجاح للدوال اللي مش بترجع حاجة
  }
  const rpc = (name, args) => call(name, args, true);

  function expired() {
    if (sessionDead) return;
    setKey(""); setExp("");
    cache = {}; openCard = null; tab = "overview";
    login("الجلسة خلصت — ادخل تاني");
  }

  const STATUS_AR = { active: "شغال", grace: "مهلة", suspended: "موقوف", unpaid: "لسه مدفعش" };
  const STATUS_CLS = { active: "green", grace: "gold", suspended: "red", unpaid: "red" };
  const ORDER_AR = { pending: "بانتظار", approved: "اتوافق", rejected: "اترفض" };
  const days = n => (n === null || n === undefined) ? "—" : (Number(n) < 0 ? "متأخر " + Math.abs(Number(n)) + " يوم" : Number(n) + " يوم");

  // ---------- الدخول: رقم تليفون + باسورد ----------
  // admin_login(p_phone, p_password) → {ok:true, admin_key, expires_at}
  // أخطاء في الـbody: BAD_CREDENTIALS / TOO_MANY_ATTEMPTS (+ attempts_left / locked_until)
  function login(msg) {
    sessionDead = true;
    const ph0 = phone();
    screen.innerHTML = `
      <div class="sect"><h3>دخول الأدمن</h3><span class="more">رقم + باسورد</span></div>
      <div class="panel">
        <div style="font-size:9px;color:#8CA69C;line-height:1.9">ادخل برقم تليفونك والباسورد. التوكن بيجيب من السيرفر وبيتحفظ على الجهاز — مش بيتبعت لحد.</div>
        <div class="in" style="margin-top:11px"><input id="ph" dir="ltr" inputmode="numeric" value="${ph0}" placeholder="01xxxxxxxxx"></div>
        <div class="in" style="margin-top:8px"><input id="pw" type="password" dir="ltr" placeholder="الباسورد"></div>
        <button class="btn btn-gold" id="go" style="margin-top:10px"><span>دخول</span></button>
        <div id="login-msg" style="font-size:8.5px;color:${msg ? "#F0A7A7" : "#7E948B"};margin-top:8px;text-align:center;line-height:1.9">${msg || "الحساب بيتعمل من السيرفر — مفيش تسجيل هنا"}</div>
      </div>`;
    const btn = $("#go");
    const run = async () => {
      const ph = ($("#ph").value || "").replace(/\D/g, "");
      const pw = ($("#pw").value || "").trim();
      const phOk = ph.length === 11 || (ph.length === 12 && ph.indexOf("20") === 0);
      if (!phOk) return toast("اكتب رقم تليفون صحيح");
      if (!pw) return toast("اكتب الباسورد");
      btn.classList.add("is-busy");
      try {
        const r = await fetch(CFG.sync.url + "/rest/v1/rpc/admin_login", {
          method: "POST",
          headers: { apikey: CFG.sync.key, Authorization: "Bearer " + CFG.sync.key, "Content-Type": "application/json" },
          body: JSON.stringify({ p_phone: ph, p_password: pw })
        });
        const txt = await r.text();
        let data = null; try { data = txt ? JSON.parse(txt) : null; } catch (e) {}
        const code = (data && (data.error || data.code || data.message)) || "";
        if (!data || data.ok !== true || !data.admin_key) {
          btn.classList.remove("is-busy");
          const left = data && data.attempts_left;
          if (code.indexOf("TOO_MANY") >= 0 || (data && data.locked_until))
            return login("محاولات كتير — استنى ١٥ دقيقة");
          if (code.indexOf("BAD_CREDENTIALS") >= 0)
            return login("الرقم أو الباسورد غلط" + (left !== null && left !== undefined ? " — فاضلك " + left + " محاولة" : ""));
          return login("مش قادر أدخل — جرّب تاني");
        }
        setKey(data.admin_key); setPhone(ph); setExp(data.expires_at);
        sessionDead = false;
        btn.classList.remove("is-busy");
        const ok = await load("overview");
        tab = "overview";
        if (ok) render();
      } catch (e) {
        btn.classList.remove("is-busy");
        toast("مش قادر أوصل للسيرفر");
      }
    };
    btn.onclick = run;
    $("#pw").onkeydown = e => { if (e.key === "Enter") run(); };
    $("#ph").onkeydown = e => { if (e.key === "Enter") $("#pw").focus(); };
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
      if (e.expired) return false;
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

      <div class="sect"><h3>استرجاع المفتاح</h3><span class="more">لو غيّر تليفونه</span></div>
      <div class="panel">
        <div style="font-size:9px;color:#8CA69C;line-height:1.9">بيعمل مفتاح جديد للكارت، والمفتاح القديم بيموت. المفتاح بيظهر مرة واحدة — ابعته للمدرس.</div>
        <div id="rk-wrap" style="margin-top:10px">
          <button class="btn btn-gold" id="rk-card"><span>اعمل مفتاح جديد</span></button>
        </div>
      </div>

      <div class="sect"><h3>مسح الكارت</h3><span class="more">مفيش رجوع</span></div>
      <div class="panel">
        <div style="font-size:9px;color:#8CA69C;line-height:1.9">المسح بيشيل طلاب الكارت وطلباته ورسايله. الكارت نفسه بيتمسح. مفيش رجوع بعد التأكيد.</div>
        <div id="del-wrap" style="margin-top:10px">
          <button class="btn btn-danger" id="del-card"><span>امسح الكارت</span></button>
        </div>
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
          <div style="font-size:11px;font-weight:800;color:#FFF6DE">${o.kind === "monthly" ? "طلب قديم — تحويل مباشر" : o.kind === "topup" ? "شحن رصيد" : o.kind === "plan" ? "خطة" : "كارت"} · <span class="num">${money(o.amount_piasters)}</span></div>
          <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${o.card_code || o.code || ""}</div>
          ${o.note ? `<div style="font-size:8.5px;color:#CFE0D8;margin-top:5px">مرجع: ${o.note}</div>` : ""}
        </div>
        <span class="mini ${o.status === "approved" ? "green" : o.status === "rejected" ? "red" : "gold"}">${ORDER_AR[o.status] || o.status}</span>
      </div>
      ${o.kind === "monthly" ? `<div style="margin-top:7px;font-size:8px;color:#F0DCA6;line-height:1.8">طلب قديم من أيام التحويل المباشر — التطبيق مبقاش بيعمل طلبات زي دي.</div>` : ""}
      <div id="proof-${o.id}" style="margin-top:9px"></div>
      ${o.status === "pending" ? `<div style="display:flex;gap:7px;margin-top:10px">
        ${o.proof_url
          ? (o.kind === "monthly"
              ? `<div class="mini" data-ok="${o.id}" style="flex:1;text-align:center;padding:8px;border-color:rgba(231,178,76,.6);color:#F0DCA6">موافقة (طلب قديم)</div>`
              : `<div class="mini green" data-ok="${o.id}" style="flex:1;text-align:center;padding:8px">موافقة</div>`)
          : `<div class="mini" style="flex:1;text-align:center;padding:8px;opacity:.55;border-color:rgba(240,167,167,.4);color:#F0A7A7">مفيش صورة تحويل</div>`}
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
          <div style="flex:1;font-size:10px;color:#E4EEE8">${o.kind === "monthly" ? "طلب قديم — تحويل مباشر" : o.kind === "topup" ? "شحن رصيد" : o.kind === "plan" ? "خطة" : "كارت"} · <span class="num">${money(o.amount_piasters)}</span></div>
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
      <div class="panel" style="padding:12px">
        <div style="display:flex;align-items:center;gap:8px;padding:6px 0">
          <div style="flex:1;font-size:9.5px;color:#CFE0D8">فلوس دخلت فعلاً</div>
          <div class="num" style="font-size:13px;font-weight:900;color:#9FE7C0">${money(r.total_in_piasters !== undefined ? r.total_in_piasters : r.total_approved_piasters)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,.07)">
          <div style="flex:1;font-size:9.5px;color:#CFE0D8">تحويلات قديمة (مباشرة)</div>
          <div class="num" style="font-size:13px;font-weight:900;color:#F0DCA6">${money(r.legacy_piasters !== undefined ? r.legacy_piasters : (r.total_legacy_piasters || 0))}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,.07)">
          <div style="flex:1;font-size:9.5px;color:#CFE0D8">رصيد من الإدارة (مش دخل)</div>
          <div class="num" style="font-size:13px;font-weight:900;color:#8FB8F0">${money(r.admin_grants_piasters)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,.07)">
          <div style="flex:1;font-size:9.5px;color:#8CA69C">بانتظار الموافقة</div>
          <div class="num" style="font-size:12px;font-weight:800;color:#B9CCC3">${money(r.total_pending_piasters)}</div>
        </div>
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
      <div class="btn btn-gold" id="csv" style="margin:12px 0 4px"><span>نزّل CSV (يفتح في Excel)</span></div>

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
        <div class="in" style="margin-top:7px"><input id="bc-code" dir="ltr" placeholder="أو كود كارت واحد (EDU-4821)"></div>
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
      <div class="sect"><h3>تصدير سجل</h3><span class="more">من السيرفر</span></div>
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

  // ---------- البحث بالـID ----------
  function findTab() {
    const f = found;
    let body = "";
    if (f && f.type === "teacher") {
      const sub = f.subscription || {};
      body = `
        <div class="panel">
          <div style="display:flex;align-items:center;gap:9px">
            <div style="flex:1">
              <div class="num" dir="ltr" style="font-size:10px;color:#F4E2AE">${f.id || ""}</div>
              <div style="font-size:12px;font-weight:900;color:#FFF6DE;margin-top:3px">${(f.card && (f.card.subject || "")) || ""} ${(f.card && (f.card.stage || "")) || ""}</div>
              <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${(f.card && f.card.code) || ""}</div>
            </div>
            <div style="text-align:left">
              <div style="font-size:8px;color:#8CA69C">الرصيد</div>
              <div class="num" style="font-size:14px;font-weight:900;color:#9FE7C0">${money(f.balance_piasters)}</div>
            </div>
          </div>
          <div style="margin-top:9px;font-size:9px;color:#8CA69C">الاشتراك: <b style="color:${sub.active ? "#9FE7C0" : "#F0A7A7"}">${sub.active ? "شغال" : "متوقف"}</b> · مدفوع لحد <span class="num">${sub.paid_until || "—"}</span> · ${f.students || 0} طالب · داخل <span class="num">${money(f.money_in_piasters)}</span></div>
        </div>
        <div class="sect"><h3>الحالة</h3><span class="more">تحكم فوري</span></div>
        <div class="panel" style="display:flex;gap:7px">
          <div class="mini green" data-st="active" style="flex:1;text-align:center;padding:9px">تشغيل</div>
          <div class="mini gold" data-st="stopped" style="flex:1;text-align:center;padding:9px">إيقاف</div>
          <div class="mini red" data-st="blocked" style="flex:1;text-align:center;padding:9px">حظر</div>
        </div>
        <div class="sect"><h3>ابعت رصيد</h3><span class="more">بالجنيه</span></div>
        <div class="panel">
          <div class="in"><input id="gb-amount" dir="ltr" inputmode="numeric" placeholder="50"></div>
          <div class="in" style="margin-top:7px"><input id="gb-note" placeholder="ملاحظة (اختياري)"></div>
          <div class="btn btn-gold" id="gb-go" style="margin-top:9px"><span>ابعت الرصيد</span></div>
        </div>
        <div class="sect"><h3>تعديل الكارت</h3><span class="more">أي خانة</span></div>
        <div class="panel">
          <div class="in"><input id="ed-subject" value="${(f.card && f.card.subject) || ""}" placeholder="المادة"></div>
          <div class="in" style="margin-top:7px"><input id="ed-stage" value="${(f.card && f.card.stage) || ""}" placeholder="الصف"></div>
          <div class="in" style="margin-top:7px"><input id="ed-color" dir="ltr" value="${(f.card && f.card.color) || ""}" placeholder="#E7C97E"></div>
          <div class="in" style="margin-top:7px"><input id="ed-until" dir="ltr" value="${(sub.paid_until || "").slice(0,10)}" placeholder="مدفوع لحد YYYY-MM-DD"></div>
          <div class="btn btn-gold" id="ed-go" style="margin-top:9px"><span>حفظ التعديل</span></div>
        </div>`;
    } else if (f && f.type === "student") {
      const sl = f.slot || {};
      body = `
        <div class="panel">
          <div class="num" dir="ltr" style="font-size:10px;color:#F4E2AE">${f.id || ""}</div>
          <div style="font-size:12px;font-weight:900;color:#FFF6DE;margin-top:3px">${sl.name || "طالب"}</div>
          <div class="num" dir="ltr" style="font-size:9px;color:#8CA69C;margin-top:2px">${sl.phone || ""}</div>
          <div style="margin-top:8px;font-size:9px;color:#8CA69C">الكارت: <span class="num">${(f.card && f.card.code) || ""}</span> · مقعد ${sl.seat_no || "—"} · ${sl.active ? "نشط" : "موقوف"}</div>
          <div style="margin-top:5px;font-size:9px;color:#8CA69C">مدفوعات: ${(f.payments || []).filter(p => p.paid || p.is_paid).length} · غياب: ${(f.attendance || []).filter(a => a.status === "absent").length} · درجات: ${(f.grades || []).length} · رسايل: ${f.chat_count || 0}</div>
        </div>`;
    } else if (f && f.type === "admin") {
      body = `<div class="panel" style="text-align:center;font-size:10px;color:#CFE0D8">ده حساب الأدمن نفسه.</div>`;
    } else if (findTerm) {
      body = `<div class="panel" style="text-align:center;font-size:10px;color:#F0A7A7">مفيش حاجة بالكود ده</div>`;
    }
    return `
      <div class="sect"><h3>بحث بالـID</h3><span class="more">T: أو S: أو الكود</span></div>
      <div class="panel">
        <div class="in"><input id="find-q" dir="ltr" value="${findTerm}" placeholder="T:EDU-4821 أو S:1001S1-K7QX"></div>
        <div class="btn btn-gold" id="find-go" style="margin-top:9px"><span>دوّر</span></div>
      </div>
      ${body}`;
  }

  // ---------- الحساب ----------
  function accountTab() {
    return `
      <div class="sect"><h3>الحساب</h3><span class="more">${phone() || "—"}</span></div>
      <div class="panel">
        <div style="font-size:9.5px;color:#8CA69C">رقم التليفون</div>
        <div class="num" dir="ltr" style="font-size:12px;color:#E4EEE8;margin-top:3px">${phone() || "—"}</div>
        <div class="gold-line" style="margin:12px 0"></div>
        <div style="font-size:9px;color:#8CA69C;margin-bottom:6px">تغيير الباسورد</div>
        <div class="in" style="margin-bottom:7px"><input id="pw-old" type="password" dir="ltr" placeholder="الباسورد القديم"></div>
        <div class="in" style="margin-bottom:7px"><input id="pw-new" type="password" dir="ltr" placeholder="الباسورد الجديد"></div>
        <div class="in" style="margin-bottom:9px"><input id="pw-new2" type="password" dir="ltr" placeholder="تأكيد الباسورد الجديد"></div>
        <button class="btn btn-gold" id="pw-save">احفظ الباسورد الجديد</button>
        <div style="font-size:8px;color:#7E948B;margin-top:8px;text-align:center">٨ حروف على الأقل · بعد التغيير بتدخل تاني</div>
      </div>`;
  }

  // ---------- الرسم ----------
  // ---------- المساعد الإداري ----------
  // قواعد على بيانات اللوحة نفسها (نفس اللي في الكاش). مفيش أي API مدفوع،
  // ومفيش أي إجراء بيتنفّذ من هنا — المساعد بيقول، وانت اللي بتضغط.
  const AI_N = s => String(s || "")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/\s+/g, " ").trim().toLowerCase();
  const aiHas = (t, arr) => arr.some(w => t.indexOf(AI_N(w)) >= 0);
  const cardName = c => (c.subject || "كارت") + (c.stage ? " · " + c.stage : "");
  const daysTxt = d => d === null || d === undefined ? "—" : (Number(d) < 0 ? "متأخر " + Math.abs(Number(d)) + " يوم" : "فاضل " + d + " يوم");

  // الأرقام في الردود بتتحط في span.num — عشان تطلع أرقام غربية زي باقي التطبيق
  function aiNum(html) {
    return String(html).split(/(<[^>]*>)/).map(part => {
      if (part.charAt(0) === "<") return part;
      return part.replace(/(\d[\d,.]*)/g, '<span class="num">$1</span>');
    }).join("");
  }
  function aiPush(who, html) {
    aiLog.push({ who, html: who === "bot" ? aiNum(html) : html });
    if (aiLog.length > 40) aiLog = aiLog.slice(-40);
  }

  function aiTab() {
    const quick = ["الوضع دلوقتي", "الإيراد", "مين قرب يخلص", "الطلبات المستنية", "أكبر الكروت", "مين موقوف"];
    return `
      <div class="sect"><h3>المساعد الإداري</h3><span class="more">من بيانات اللوحة بس</span></div>
      <div class="panel" style="padding:11px 12px">
        <div style="font-size:8.5px;color:#8CA69C;line-height:1.9">
          بيسألني عن أرقام اللوحة وأنا أجاوب من الداتا اللي محمّلة. مفيش أي إجراء بيتنفّذ من هنا —
          الموافقة والقفل والتعديل بضغطة منك في تابّاتهم.
        </div>
      </div>
      <div id="ailog" style="margin:10px 0 0">
        ${aiLog.length ? aiLog.map(m => `<div class="panel" style="margin:0 0 7px;padding:10px 12px;${m.who === "user" ? "background:rgba(231,201,126,.1);border-color:rgba(231,201,126,.28)" : ""}">
          <div style="font-size:8px;color:#8CA69C;margin-bottom:4px">${m.who === "user" ? "انت" : "المساعد"}</div>
          <div style="font-size:10px;color:${m.who === "user" ? "#FFF3D2" : "#CFE0D8"};line-height:1.95">${m.html}</div>
        </div>`).join("") : `<div class="panel" style="margin:0;padding:16px;text-align:center;font-size:10px;color:#8CA69C">اسألني أي حاجة عن اللوحة — أو دوس على واحد من الاقتراحات تحت.</div>`}
      </div>
      <div class="tabs" style="margin-top:10px">${quick.map(q => `<div class="t" data-ai="${q}">${q}</div>`).join("")}</div>
      <div class="panel" style="display:flex;gap:7px;padding:9px;align-items:center">
        <input id="aiin" placeholder="اكتب سؤالك…" style="flex:1;height:38px;border-radius:11px;padding:0 11px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#EAF3EE;font-family:'IBM Plex Sans Arabic',Cairo;font-size:10.5px">
        <div class="mini" id="aigo" style="padding:9px 14px">اسأل</div>
      </div>
      ${aiBusy ? `<div style="text-align:center;font-size:9px;color:#8CA69C;margin-top:6px">بجيب الداتا…</div>` : ""}`;
  }

  async function aiAsk(q) {
    const raw = String(q || "").trim();
    if (!raw || aiBusy) return;
    aiPush("user", raw);
    aiBusy = true; render();
    let out = "";
    try { out = await aiAnswer(raw); } catch (e) { out = "مش قادر أجيب الداتا دلوقتي: " + (e.code || e.message || "خطأ"); }
    aiPush("bot", out);
    aiBusy = false; render();
  }

  async function aiAnswer(raw) {
    const t = AI_N(raw);
    const needOverview = async () => { if (!cache.overview) { await load("overview"); render(); } return cache.overview || {}; };
    const ov = await needOverview();
    const totals = ov.totals || {};
    const cards = (ov.cards || []).slice();
    const orders = (ov.orders || []).slice();
    const pending = orders.filter(o => o.status === "pending");

    // الإيراد
    if (aiHas(t, ["ايراد", "دخل", "فلوس", "كسب", "مدفوعات", "تحصيل"])) {
      if (!cache.revenue) { await load("revenue"); }
      const r = cache.revenue || {};
      const months = (r.by_month || []).slice();
      const last = months.length ? months[months.length - 1] : null;
      const prev = months.length > 1 ? months[months.length - 2] : null;
      const totalIn = r.total_in_piasters !== undefined ? r.total_in_piasters : r.total_approved_piasters;
      return `دخل فعلي على اللوحة: <b>${money(totalIn)}</b><br>
        ${last ? `آخر شهر (${last.month || last.label || ""}): <b>${money(last.approved_piasters)}</b><br>` : ""}
        ${prev ? `الشهر اللي قبله: ${money(prev.approved_piasters)}<br>` : ""}
        تحويلات قديمة: ${money(r.legacy_piasters !== undefined ? r.legacy_piasters : r.total_legacy_piasters)}<br>
        رصيد من الإدارة (مش دخل): ${money(r.admin_grants_piasters)}`;
    }

    // قرب يخلص / متأخر — من غير ما يقول «كارت»
    if (aiHas(t, ["قرب يخلص", "قربت تخلص", "هيخلص", "ينتهي", "هتنتهي", "متأخرين", "متاخرين"])) {
      const soon0 = cards.filter(c => c.days_left !== null && c.days_left !== undefined && Number(c.days_left) <= 7)
        .sort((a, b) => Number(a.days_left) - Number(b.days_left));
      if (!soon0.length) return "مفيش كارت قرب يخلص خلال 7 أيام.";
      return `<b>${soon0.length} كارت</b> قرب يخلص أو عدّى:<br>` + soon0.slice(0, 8).map(c =>
        `· ${cardName(c)} <span style="color:#8CA69C">(${c.code})</span> — ${daysTxt(c.days_left)}`).join("<br>");
    }

    // الكروت
    if (aiHas(t, ["كام كارت", "كروت", "الكروت", "مدرسين", "المدرسين"])) {
      if (aiHas(t, ["قرب", "هيخلص", "ينتهي", "فاضل", "متأخر"])) {
        const soon = cards.filter(c => c.days_left !== null && c.days_left !== undefined && Number(c.days_left) <= 7)
          .sort((a, b) => Number(a.days_left) - Number(b.days_left));
        if (!soon.length) return "مفيش كارت قرب يخلص خلال ٧ أيام.";
        return `<b>${soon.length} كارت</b> قرب يخلص أو عدّى:<br>` + soon.slice(0, 8).map(c =>
          `· ${cardName(c)} <span style="color:#8CA69C">(${c.code})</span> — ${daysTxt(c.days_left)}`).join("<br>");
      }
      if (aiHas(t, ["موقوف", "متوقف", "واقف"])) {
        const sus = cards.filter(c => c.status === "suspended" || c.status === "unpaid");
        if (!sus.length) return "مفيش كروت موقوفة دلوقتي.";
        return `<b>${sus.length} كارت موقوف</b>:<br>` + sus.slice(0, 8).map(c =>
          `· ${cardName(c)} <span style="color:#8CA69C">(${c.code})</span> — ${STATUS_AR[c.status] || c.status}`).join("<br>");
      }
      if (aiHas(t, ["اكبر", "اكتر", "أعلى", "كبير"])) {
        const top = cards.slice().sort((a, b) => (Number(b.students) || 0) - (Number(a.students) || 0)).slice(0, 5);
        return `أكبر الكروت بعدد الطلاب:<br>` + top.map((c, i) =>
          `${i + 1}. ${cardName(c)} — <b>${c.students || 0}</b> طالب${c.paid_students ? ` · ${c.paid_students} دافع` : ""}`).join("<br>");
      }
      return `الكروت: <b>${cards.length}</b><br>
        شغال: <b style="color:#9FE7C0">${totals.active_cards || 0}</b><br>
        موقوف: <b style="color:#F0A7A7">${totals.suspended_cards || 0}</b><br>
        قرب يخلص: <b style="color:#F0DCA6">${totals.expiring_soon || 0}</b><br>
        طلبات بانتظار: <b>${pending.length}</b>`;
    }

    // الطلبات
    if (aiHas(t, ["طلبات", "طلب", "بانتظار", "مستني", "موافقة"])) {
      if (!pending.length) return "مفيش طلبات بانتظار موافقة دلوقتي.";
      const sum = pending.reduce((a, o) => a + (Number(o.amount_piasters) || 0), 0);
      return `<b>${pending.length} طلب</b> بانتظار موافقتك (${money(sum)}):<br>` + pending.slice(0, 6).map(o =>
        `· ${o.kind === "topup" ? "شحن رصيد" : "شهر اشتراك"} — ${money(o.amount_piasters)} <span style="color:#8CA69C">${o.code || ""}</span>`).join("<br>") +
        `<br><span style="color:#8CA69C;font-size:9px">الموافقة من تاب «الطلبات».</span>`;
    }

    // كارت معيّن
    const codeMatch = raw.match(/EDU-[A-Z0-9]{4,}/i);
    if (codeMatch) {
      const code = codeMatch[0].toUpperCase();
      const c = cards.find(x => String(x.code).toUpperCase() === code);
      if (c) return `<b>${cardName(c)}</b> — <span class="num">${c.code}</span><br>
        الحالة: ${STATUS_AR[c.status] || c.status || "—"}<br>
        الطلاب: ${c.students || 0}${c.paid_students ? ` · دافع الشهر: ${c.paid_students}` : ""}<br>
        مدفوع لحد: <span class="num">${c.paid_until || "—"}</span> (${daysTxt(c.days_left)})`;
      try {
        const r = await rpc("admin_search", { p_term: code });
        const hit = Array.isArray(r) ? r[0] : (r && r.card) || null;
        if (hit) return `لقيت كارت <b>${cardName(hit)}</b> — <span class="num">${hit.code}</span>`;
      } catch (e) {}
      return "مفيش كارت بالكود " + code + " في اللوحة.";
    }

    // ملخص/وضع
    if (aiHas(t, ["الوضع", "ملخص", "النهارده", "دلوقتي", "اخبار", "أخبار"])) {
      const soon = cards.filter(c => c.days_left !== null && c.days_left !== undefined && Number(c.days_left) <= 7).length;
      return `الوضع دلوقتي:<br>
        · كروت: <b>${cards.length}</b> (شغال ${totals.active_cards || 0} · موقوف ${totals.suspended_cards || 0})<br>
        · قرب يخلص: <b>${soon}</b><br>
        · طلبات بانتظار: <b>${pending.length}</b>${pending.length ? ` بقيمة ${money(pending.reduce((a, o) => a + (Number(o.amount_piasters) || 0), 0))}` : ""}<br>
        · ${soon ? "محتاج تبص على الكروت اللي قربت تخلص." : "مفيش كارت قرب يخلص خلال أسبوع."}`;
    }

    // محتاج متابعة
    if (aiHas(t, ["متابعة", "محتاج", "اولوية", "أولوية", "اهتم"])) {
      const soon = cards.filter(c => c.days_left !== null && c.days_left !== undefined && Number(c.days_left) <= 7);
      const out = [];
      if (pending.length) out.push(`راجع <b>${pending.length}</b> طلب بانتظار (${money(pending.reduce((a, o) => a + (Number(o.amount_piasters) || 0), 0))})`);
      if (soon.length) out.push(`<b>${soon.length}</b> كارت قرب يخلص — أولهم ${cardName(soon[0])} (${daysTxt(soon[0].days_left)})`);
      if (totals.suspended_cards) out.push(`<b>${totals.suspended_cards}</b> كارت موقوف`);
      return out.length ? "الأولوية دلوقتي:<br>· " + out.join("<br>· ") : "مفيش حاجة مستعجلة — كل حاجة ماشية.";
    }

    return `مش فاهم السؤال ده. أقدر أجاوب على:<br>
      · الإيراد / الدخل<br>· كام كارت · مين قرب يخلص · مين موقوف · أكبر الكروت<br>
      · الطلبات المستنية<br>· كارت EDU-XXXX<br>· الوضع دلوقتي · مين محتاج متابعة`;
  }

  function render() {
    if (!key() || sessionDead) return;
    const tabs = [["overview", "نظرة"], ["ai", "المساعد"], ["find", "بحث"], ["cards", "الكروت"], ["orders", "الطلبات"], ["revenue", "التقارير"], ["broadcast", "رسالة"], ["audit", "السجل"], ["prices", "الأسعار"], ["account", "الحساب"]];
    let body;
    if (openCard) body = detailTab();
    else body = tab === "overview" ? overviewTab() : tab === "ai" ? aiTab() : tab === "cards" ? cardsTab() : tab === "orders" ? ordersTab()
      : tab === "revenue" ? revenueTab() : tab === "broadcast" ? broadcastTab()
      : tab === "audit" ? auditTab() : tab === "account" ? accountTab()
      : tab === "find" ? findTab() : pricesTab();

    screen.innerHTML = (openCard ? "" : `<div class="tabs">${tabs.map(([id, l]) => `<div class="t ${tab === id ? "on" : ""}" data-tab="${id}">${l}</div>`).join("")}</div>`) + body;

    screen.querySelectorAll("[data-ai]").forEach(el => el.onclick = () => aiAsk(el.dataset.ai));
  const aiIn = $("#aiin"), aiGo = $("#aigo");
  if (aiGo && aiIn) {
    aiGo.onclick = () => { const v = aiIn.value; aiIn.value = ""; aiAsk(v); };
    aiIn.onkeydown = e => { if (e.key === "Enter") { const v = aiIn.value; aiIn.value = ""; aiAsk(v); } };
  }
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
    const fgo = $("#find-go");
    if (fgo) fgo.onclick = async () => {
      findTerm = ($("#find-q").value || "").trim();
      if (!findTerm) return toast("اكتب كود");
      fgo.classList.add("is-busy");
      try {
        found = await rpc("admin_search", { p_term: findTerm });
      } catch (e) {
        found = null;
        if (e.expired) return;
        if (String(e.code || "").indexOf("NOT_FOUND") < 0) toast("مش قادر أدوّر: " + (e.code || e.message));
      }
      fgo.classList.remove("is-busy");
      render();
    };
    screen.querySelectorAll("[data-st]").forEach(el => el.onclick = async () => {
      const code = found && found.card && found.card.code;
      if (!code) return;
      try { await rpc("admin_set_card_status", { p_code: code, p_status: el.dataset.st }); toast("اتغيّرت الحالة: " + el.dataset.st); }
      catch (e) { if (!e.expired) toast("مش قادر: " + (e.code || e.message)); }
    });
    const gb = $("#gb-go");
    if (gb) gb.onclick = async () => {
      const code = found && found.card && found.card.code;
      const egp = Number(($("#gb-amount").value || "").replace(/[^\d]/g, ""));
      if (!code) return;
      if (!egp) return toast("اكتب المبلغ");
      if (egp > 10000) return toast("أقصى مبلغ ١٠٠٠٠ جنيه في المرة");
      gb.classList.add("is-busy");
      try { await rpc("admin_grant_balance", { p_code: code, p_amount_piasters: egp * 100, p_note: ($("#gb-note").value || "").trim() || null }); toast("اتبعت " + egp + " جنيه"); }
      catch (e) { if (!e.expired) toast("مش قادر: " + (e.code || e.message)); }
      gb.classList.remove("is-busy");
    };
    const edg = $("#ed-go");
    if (edg) edg.onclick = async () => {
      const code = found && found.card && found.card.code;
      if (!code) return;
      edg.classList.add("is-busy");
      try {
        const args = { p_code: code };
        const sub = $("#ed-subject").value.trim(); if (sub) args.p_subject = sub;
        const stg = $("#ed-stage").value.trim(); if (stg) args.p_stage = stg;
        const col = $("#ed-color").value.trim(); if (col) args.p_color = col;
        const un = $("#ed-until").value.trim(); if (un) args.p_paid_until = un;
        const r = await rpc("admin_update_card", args);
        toast("اتحفظ التعديل");
        if (r && r.code) found.card = r;
      } catch (e) { if (!e.expired) toast("مش قادر: " + (e.code || e.message)); }
      edg.classList.remove("is-busy");
    };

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

    // استرجاع المفتاح
    const rkb = $("#rk-card");
    if (rkb) rkb.onclick = async () => {
      const code = openCard;
      rkb.classList.add("is-busy");
      try {
        const r = await rpc("admin_reset_card_key", { p_code: code });
        const key = (r && (r.key || r.admin_key)) || "";
        const wrap = $("#rk-wrap");
        if (!key) { rkb.classList.remove("is-busy"); return toast("مش قادر أطلع مفتاح"); }
        wrap.innerHTML = `
          <div style="font-size:9px;color:#F0DCA6;line-height:1.9">المفتاح الجديد — هيظهر مرة واحدة بس:</div>
          <div class="num" dir="ltr" style="margin-top:7px;padding:10px;border-radius:11px;background:rgba(0,0,0,.35);border:1px solid rgba(231,201,126,.35);font-size:10px;word-break:break-all;color:#FFF3D2">${key}</div>
          <div style="display:flex;gap:7px;margin-top:9px">
            <div class="mini gold" id="rk-copy" style="flex:1;text-align:center;padding:8px">انسخ المفتاح</div>
            <div class="mini" id="rk-wa" style="flex:1;text-align:center;padding:8px">ابعته واتساب</div>
          </div>`;
        const cp = $("#rk-copy");
        if (cp) cp.onclick = () => {
          try { navigator.clipboard.writeText(key); toast("اتنسخ"); } catch (e) { toast("انسخه بإيدك"); }
        };
        const wa = $("#rk-wa");
        if (wa) wa.onclick = () => {
          const t = "مفتاح كارت " + code + "\n" + key + "\n(احتفظ بالرسالة دي. من غيرها مش هتقدر تعدّل الكارت من تليفون جديد.)";
          location.href = "https://wa.me/?text=" + encodeURIComponent(t);
        };
      } catch (e) {
        rkb.classList.remove("is-busy");
        if (e.expired) return;
        toast("مش قادر: " + (e.code || e.message));
      }
    };

    // مسح الكارت — تأكيد مكتوب بكود الكارت
    const delBtn = $("#del-card");
    if (delBtn) delBtn.onclick = () => {
      const wrap = $("#del-wrap");
      if (!wrap) return;
      wrap.innerHTML = `
        <div style="font-size:9px;color:#F0A7A7;line-height:1.9">اكتب كود الكارت <span class="num" dir="ltr">${openCard}</span> عشان تأكد المسح.</div>
        <div class="in" style="margin-top:9px"><input id="del-code" dir="ltr" placeholder="كود الكارت"></div>
        <div style="display:flex;gap:8px;margin-top:9px">
          <button class="btn btn-danger" id="del-go" style="flex:1"><span>أكد المسح</span></button>
          <button class="btn btn-ghost" id="del-no" style="flex:0 0 96px">إلغاء</button>
        </div>`;
      const code = openCard;
      const cancel = () => { wrap.innerHTML = `<button class="btn btn-danger" id="del-card"><span>امسح الكارت</span></button>`; bind(); };
      const bind = () => { const b = $("#del-card"); if (b) b.onclick = delBtn.onclick; };
      const no = $("#del-no"); if (no) no.onclick = cancel;
      const go = $("#del-go");
      if (go) go.onclick = async () => {
        const typed = ($("#del-code").value || "").trim().toUpperCase();
        if (!typed) return toast("اكتب كود الكارت");
        if (typed !== String(code).toUpperCase()) return toast("الكود مش مطابق");
        go.classList.add("is-busy");
        try {
          const r = await rpc("admin_delete_card", { p_code: code });
          const dd = (r && r.deleted) || {};
          toast("اتمسح — طلاب: " + (dd.students || 0) + " · طلبات: " + (dd.orders || 0) + " · رسايل: " + (dd.messages || 0));
          openCard = null; cache.cards = null; cache.overview = null; tab = "cards";
          await load("cards"); render();
        } catch (e) {
          go.classList.remove("is-busy");
          if (e.expired) return;
          const c = String((e && (e.code || e.message)) || "");
          if (c.indexOf("CARD_NOT_FOUND") >= 0) return toast("الكارت مش موجود");
          if (c.indexOf("42501") >= 0 || c.indexOf("NOT_ADMIN") >= 0) return toast("مش مسموح");
          toast("مش قادر أمسح: " + c);
        }
      };
    };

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
        const oneCode = ($("#bc-code") && ($("#bc-code").value || "").trim()) || "";
        const r = oneCode
          ? await rpc("admin_broadcast_one", { p_code: oneCode, p_body: body })
          : await rpc("admin_broadcast", stg ? { p_body: body, p_stage: stg } : { p_body: body });
        toast(oneCode ? "اتبعتت للكارت " + oneCode : "اتبعتت لـ" + ((r && r.cards) || 0) + " كارت");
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

    const pwSave = $("#pw-save");
    if (pwSave) pwSave.onclick = async () => {
      const oldPw = ($("#pw-old").value || "").trim();
      const n1 = ($("#pw-new").value || "").trim();
      const n2 = ($("#pw-new2").value || "").trim();
      if (!oldPw) return toast("اكتب الباسورد القديم");
      if (n1.length < 8) return toast("الباسورد الجديد ٨ حروف على الأقل");
      if (n1 !== n2) return toast("التأكيد مش مطابق");
      pwSave.classList.add("is-busy");
      try {
        // admin_change_password(p_phone, p_old, p_new) — مفيش p_key، والهوية بتتأكد من الباسورد القديم
        await call("admin_change_password", { p_phone: phone(), p_old: oldPw, p_new: n1 }, false);
        // السيرفر بيبطّل كل الجلسات القديمة → دخول تاني
        setKey(""); setExp(""); cache = {}; openCard = null; tab = "overview"; sessionDead = true;
        login("اتغيّر الباسورد — ادخل بالباسورد الجديد");
      } catch (e) {
        pwSave.classList.remove("is-busy");
        const c = String((e && (e.code || e.message)) || "");
        if (e.expired) return;
        if (c.indexOf("WEAK_PASSWORD") >= 0) return toast("الباسورد الجديد ٨ حروف على الأقل");
        if (c.indexOf("BAD_CREDENTIALS") >= 0) return toast("الباسورد القديم غلط");
        if (c.indexOf("TOO_MANY") >= 0) return toast("محاولات كتير — استنى ١٥ دقيقة");
        toast("مش قادر أغيّره: " + c);
      }
    };

    const csvBtn = $("#csv");
    if (csvBtn) csvBtn.onclick = () => {
      const rows = [["الكود", "المادة", "الصف", "الحالة", "مدفوع لحد", "الطلاب", "دفعوا الشهر"]];
      ((cache.overview || {}).cards || []).forEach(c => rows.push([
        c.code || "", c.subject || "", c.stage || "", c.status || (c.active ? "شغال" : "متوقف"),
        c.paid_until || "", c.students || 0, c.paid_students || 0
      ]));
      const csv = "\ufeff" + rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\r\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const a2 = document.createElement("a");
      a2.href = URL.createObjectURL(blob); a2.download = "teacher-assistant-" + Date.now() + ".csv";
      document.body.appendChild(a2); a2.click(); a2.remove();
      toast("اتنزّل الملف");
    };

    // تصدير سجل من السيرفر
    const bak = $("#bak");
    if (bak) bak.onclick = async () => {
      toast("بيجهّز الملف…");
      try {
        const [ov, cards, rev, aud] = await Promise.all([
          rpc("admin_overview"), rpc("admin_cards", {}), rpc("admin_revenue", { p_months: 12 }), rpc("admin_audit", { p_limit: 500 })
        ]);
        const blob = new Blob([JSON.stringify({ at: new Date().toISOString(), overview: ov, cards, revenue: rev, audit: aud }, null, 1)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = "teacher-assistant-admin-" + Date.now() + ".json";
        document.body.appendChild(a); a.click(); a.remove();
        toast("اتنزّل الملف");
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

  $("#out").onclick = () => { setKey(""); cache = {}; openCard = null; tab = "overview"; login(); };

  (async () => {
    if (!key()) return login();
    const left = expLeft();
    if (left !== null && left < 60000) return login("الجلسة خلصت — ادخل تاني");
    const ok = await load("overview");
    if (ok) { sessionDead = false; render(); }
  })();
})();
