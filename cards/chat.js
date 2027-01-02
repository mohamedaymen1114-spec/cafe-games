// ============================================================
//  chat.js — محادثة خاصة لكل طالب جوه الكارت (زي واتساب)
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const MONTHS = Store.MONTHS;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const KEY = "educards.chat.v1";
  const money = n => n.toLocaleString("en-US") + " " + (CFG.prices && CFG.prices.currency ? CFG.prices.currency : "ج.م");

  // ---------- بيانات المحادثات ----------
  function loadChats() {
    try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch (e) {}
    const seed = {
      S108: [ {me:true, t:"كريم، فاضل عليك شهرين (2,400 ج.م). تحب أبعتهالك فودافون كاش؟", tm:"10:12 ص"},
              {me:false, t:"أيوه يا أستاذ، هحوّل النهارده", tm:"10:20 ص"} ],
      S101: [ {me:false, t:"أستاذ، حصة السبت موجودة؟", tm:"9:40 ص"},
              {me:true, t:"أيوه، 4:00 م — المتتابعات", tm:"9:44 ص"} ],
      S103: [ {me:true, t:"أحمد غاب حصتين ورا بعض، محتاجين نتكلم", tm:"أمس"} ],
      S106: [ {me:false, t:"الدرجة 17/20 — شكراً يا أستاذ", tm:"أمس"} ]
    };
    try { localStorage.setItem(KEY, JSON.stringify(seed)); } catch (e) {}
    return seed;
  }
  let chats = loadChats();
  const unread = { S103: 2, S108: 1 };

  function save() { try { localStorage.setItem(KEY, JSON.stringify(chats)); } catch (e) {} }
  function last(sid) {
    const c = chats[sid];
    if (!c || !c.length) return { text: "ابدأ المحادثة", tm: "" };
    const m = c[c.length - 1];
    return { text: (m.me ? "أنت: " : "") + m.t, tm: m.tm };
  }

  let view = "list", open = null, q = "";

  // ---------- قايمة المحادثات ----------
  function renderList() {
    const students = Store.students().filter(s => !q || s.name.includes(q) || s.phone.includes(q));
    const h1 = $("#hd-title"), h2 = $("#hd-sub");
    if (h1) h1.textContent = "محادثات الكارت";
    if (h2) h2.textContent = `${Store.students().length} طلاب · كل واحد له محادثة لوحده`;
    screen.innerHTML = `
      <div style="margin:0 16px 10px">
        <div class="search"><span class="i i-search" style="width:14px;height:14px;color:#8CA69C"></span>
          <input id="q" placeholder="ابحث باسم الطالب أو الرقم" value="${q}"></div>
      </div>
      ${Store.debtors(CFG.currentMonth).length ? `
      <div class="panel" style="margin:0 16px 10px;padding:11px 13px;display:flex;align-items:center;gap:10px;border-color:rgba(231,201,126,.3)">
        <span class="i i-wallet" style="width:15px;height:15px;color:#F4E2AE"></span>
        <div style="flex:1;font-size:9.5px;color:#B9CCC3">${Store.debtors(CFG.currentMonth).length} لسه مدفعوش ${CFG.currentMonth} — المساعد يقدر يبعتلهم</div>
        <div class="btn btn-gold" id="ask-assist" style="width:auto;height:28px;padding:0 10px;font-size:9.5px;border-radius:9px"><span>اقترح</span></div>
      </div>` : ""}
      <div class="sect" style="margin:8px 20px 6px 20px"><h3>الطلاب</h3><span class="more">${students.length}</span></div>
      <div class="panel" style="margin:0 16px 16px;padding:4px 13px">
        ${students.map(s => {
          const l = last(s.id);
          const u = unread[s.id] || 0;
          return `<div class="cv" data-open="${s.id}">
            <div class="av">${s.name.trim()[0]}</div>
            <div class="bd">
              <div class="nm"><span>${s.name}</span>${u ? `<span class="badge">${u}</span>` : `<span style="font-size:8.5px;color:#7E948B">${l.tm}</span>`}</div>
              <div class="ms">${l.text}</div>
            </div>
          </div>`;
        }).join("")}
      </div>`;
    const inp = $("#q");
    inp.oninput = e => { q = e.target.value; const pos = e.target.selectionStart; renderList(); const i2 = $("#q"); i2.focus(); i2.setSelectionRange(pos, pos); };
    screen.querySelectorAll("[data-open]").forEach(el => el.onclick = () => { open = el.dataset.open; view = "thread"; renderThread(); });
    const aa = $("#ask-assist");
    if (aa) aa.onclick = () => toast("المساعد جهّز رسالة للمتأخرين — راجعها ووافق");
  }

  // ---------- المحادثة ----------
  function renderThread() {
    const s = Store.students().find(x => x.id === open);
    delete unread[open];
    const h1 = $("#hd-title"), h2 = $("#hd-sub");
    if (h1) h1.textContent = s.name;
    if (h2) h2.innerHTML = `<span dir="ltr" class="num">${s.phone}</span> · مدفوع ${Store.paidCount(s.id)}/12`;
    const msgs = chats[s.id] || [];
    screen.innerHTML = `
      <div style="padding:0 16px 96px">
        <div style="text-align:center;font-size:8.5px;color:#63796F;margin:2px 0 12px">محادثة خاصة — محدش بيشوفها غيركم</div>
        ${msgs.length ? msgs.map(m => `<div class="bub ${m.me ? "me" : "them"}">${m.t}<span class="tm">${m.tm}</span></div>`).join("")
          : `<div style="text-align:center;font-size:10px;color:#63796F;margin:24px 0">لسه مفيش رسايل</div>`}
      </div>
      <div style="position:absolute;left:12px;right:12px;bottom:58px">
        <div class="quick">
          <b data-q="فاضل اشتراك الشهر — تحب أبعتهالك فودافون كاش؟">فاضل الاشتراك</b>
          <b data-q="حصة السبت 4:00 م — المتتابعات">موعد الحصة</b>
          <b data-q="شكراً على مجهودك الشهر ده">شكر وتقدير</b>
        </div>
      </div>
      <div class="composer">
        <div class="send" id="send"><span class="i i-chev" style="transform:rotate(90deg);width:15px;height:15px"></span></div>
        <input id="msg" placeholder="اكتب رسالة…">
      </div>`;
    const input = $("#msg");
    input.onkeydown = e => { if (e.key === "Enter") sendMsg(); };
    $("#send").onclick = sendMsg;
    function sendMsg() {
      const v = input.value.trim();
      if (!v) return;
      chats[s.id] = chats[s.id] || [];
      chats[s.id].push({ me: true, t: v, tm: "الآن" });
      save(); renderThread();
    }
    screen.querySelectorAll("[data-q]").forEach(el => el.onclick = () => { input.value = el.dataset.q; input.focus(); });
    $("#back").onclick = () => { view = "list"; renderList(); };
  }

  const _hda = $("#hd-action");
  if (_hda) _hda.onclick = () => { view = "list"; renderList(); };

  let t;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(t); t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  renderList();
})();
