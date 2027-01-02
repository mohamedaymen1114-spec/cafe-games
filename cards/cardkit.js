// ============================================================
//  cardkit.js — حاجات مشتركة بين شاشات الكارت
//  (كروتي · الكارت · التفوق · أوائل الطلاب · الجروب)
// ============================================================
window.CardKit = (() => {
  const CFG = window.EDU_CONFIG;
  const cur = () => (CFG.prices && CFG.prices.currency) || "ج.م";

  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + cur();
  const num = n => (Number(n) || 0).toLocaleString("en-US");
  const nP = n => n === 1 ? "طالب واحد" : n === 2 ? "طالبين" : (n >= 3 && n <= 10) ? n + " طلاب" : n + " طالب";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const dstr = iso => { try { return new Date(iso).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; } };
  const tstr = iso => { try { return new Date(iso).toLocaleTimeString("ar-EG-u-nu-latn", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } };

  // hex → rgba
  function rgba(hex, a) {
    const h = String(hex || "#E7C97E").replace("#", "");
    const v = h.length === 3 ? h.split("").map(c => c + c).join("") : h;
    const r = parseInt(v.slice(0, 2), 16) || 231, g = parseInt(v.slice(2, 4), 16) || 201, b = parseInt(v.slice(4, 6), 16) || 126;
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }
  // درجة أغمق من لون الكارت
  function deepen(hex) {
    const h = String(hex || "#E7C97E").replace("#", "");
    const v = h.length === 3 ? h.split("").map(c => c + c).join("") : h;
    const r = Math.round((parseInt(v.slice(0, 2), 16) || 231) * 0.42);
    const g = Math.round((parseInt(v.slice(2, 4), 16) || 201) * 0.42);
    const b = Math.round((parseInt(v.slice(4, 6), 16) || 126) * 0.42);
    return "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("");
  }

  const ico = (name, size, color) => (window.ICO ? ICO.svg(name, size || 18, color) : "");

  function toast(t) {
    const el = document.querySelector("#toast");
    if (!el) return;
    el.textContent = t; el.classList.add("on");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 2000);
  }

  function ring(p, color, label, size) {
    const px = size || 58;
    const c = color || "#F2D796";
    return `<div style="text-align:center;flex:1">
      <div class="exring" style="--p:${Math.max(0, Math.min(100, p))};--rc:${c};width:${px}px;height:${px}px;margin:0 auto"><b>${p}%</b></div>
      <div style="font-size:8.5px;color:#8CA69C;margin-top:5px">${label}</div></div>`;
  }

  // ---------- كارت المدرس (شكل البطاقة) ----------
  // c = صف من Store.cards()
  function tile(c, opts) {
    const o = opts || {};
    const main = c.color || "#E7C97E";
    const deep = deepen(main);
    const inner = `
      <div class="ctile-in">
        <div style="position:relative;display:flex;align-items:flex-start;gap:10px">
          <div style="flex:1;min-width:0">
            <div class="cnum num" dir="ltr">${esc(c.id)}</div>
            <div class="cname" style="margin-top:3px">${esc(c.grade || "كارت")} — ${esc(c.subject || "")}</div>
            <div class="cmeta" style="margin-top:3px">${esc(c.teacher || "")} · ${nP(c.students)}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-start;gap:5px;flex:0 0 auto">
            <div class="cchip"></div>
            ${o.index !== undefined ? `<div style="font-size:7.5px;color:#8CA69C">كارت <span class="num">${o.index + 1}</span></div>` : ""}
          </div>
        </div>
        <div class="gold-line" style="margin:11px 0 9px;position:relative"></div>
        <div style="display:flex;position:relative">
          <div class="cstat"><b class="num">${c.students}</b><span>طلاب</span></div>
          <div class="cstat"><b class="num">${c.paidNow}</b><span>مدفوع الشهر</span></div>
          <div class="cstat"><b class="num">${Number(c.fee) || 0}</b><span>سعر الشهر</span></div>
        </div>
      </div>`;
    const style = `--cmain:${main};--cdeep:${deep};--cglow:${rgba(main, .26)};display:block;text-decoration:none`;
    return o.href === false
      ? `<div class="ctile" style="${style}">${inner}</div>`
      : `<a class="ctile" href="${o.href || ("card.html?c=" + encodeURIComponent(c.id))}" style="${style}">${inner}</a>`;
  }

  // ---------- المعلومات الكاملة تحت الكارت ----------
  function infoRows(c) {
    const unpaid = Math.max(0, c.students - c.paidNow);
    const rows = [
      ["الصف", c.grade || "—"],
      ["المادة", c.subject || "—"],
      ["المدرس", c.teacher || "—"],
      ["سعر الشهر", money(c.fee)],
      ["الطلاب", nP(c.students)],
      ["مدفوع الشهر", `<span style="color:#9FE7C0">${c.paidNow}</span>`],
      ["متأخر", `<span style="color:${unpaid ? "#F0A7A7" : "#9FE7C0"}">${unpaid}</span>`],
      ["محصّل السنة", `<span style="color:#F0DCA6">${money(c.collected)}</span>`],
      ["الجروب", c.open ? "مفتوح" : "مقفول"],
      ["تاريخ الإنشاء", c.createdAt ? dstr(c.createdAt) : "—"]
    ];
    return `<div class="cinfo">${rows.map(([k, v]) => `<div class="crow"><span class="k">${k}</span><span class="v">${v}</span></div>`).join("")}</div>`;
  }

  // ---------- اختصارات الكارت ----------
  function quick(c) {
    const q = encodeURIComponent(c.id);
    const items = [
      ["card.html?c=" + q, "افتح الكارت", "card"],
      ["students.html", "الطلاب", "users"],
      ["excellence.html", "التفوق", "chart"],
      ["top.html", "أوائل الطلاب", "trophy"],
      ["group.html", "الجروب", "chat"]
    ];
    return `<div class="cact">${items.map(([h, l, ic], i) => `<a class="a ${i === 0 ? "on" : ""}" href="${h}"><span style="display:block;width:15px;height:15px;margin:0 auto 4px">${ico(ic, 15)}</span>${l}</a>`).join("")}</div>`;
  }

  // ---------- سطر رجوع ----------
  function back(href, label) {
    return `<div style="padding:2px 16px 8px"><a href="${href}" style="text-decoration:none;display:inline-flex;align-items:center;gap:5px;font-size:9.5px;color:#CFE0D8">
      <span class="i i-chev" style="width:12px;height:12px;transform:rotate(180deg)"></span>${label || "رجوع"}</a></div>`;
  }

  // ---------- مؤشر التفوق ----------
  const LEVELS = [
    { min: 85, name: "متفوق", color: "#7FD3A8" },
    { min: 70, name: "جيد جدًا", color: "#8FB8F0" },
    { min: 55, name: "جيد", color: "#F0DCA6" },
    { min: 0, name: "محتاج متابعة", color: "#F0A7A7" }
  ];
  const levelOf = t => LEVELS.find(l => t >= l.min) || LEVELS[LEVELS.length - 1];

  // ---------- واتساب ----------
  const wa = (phone, text) => {
    const d = String(phone || "").replace(/\D/g, "");
    const intl = d.startsWith("20") ? d : d.startsWith("0") ? "2" + d : d;
    return "https://wa.me/" + intl + "?text=" + encodeURIComponent(text || "");
  };

  // ---------- إعادة الرسم على أي تغيير في الستور ----------
  function bind(fn) {
    let t = null;
    const run = () => { clearTimeout(t); t = setTimeout(fn, 40); };
    Store.subscribe(run);
    return run;
  }

  return { money, num, nP, esc, dstr, tstr, rgba, deepen, toast, ico, ring, tile, infoRows, quick, back, LEVELS, levelOf, wa, bind };
})();
