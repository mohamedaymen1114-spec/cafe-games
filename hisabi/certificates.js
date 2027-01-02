// ============================================================
//  certificates.js — شهادة إنجاز للطلاب اللي خلّصوا السنة
//  الشهادة بتتعرض جوه التطبيق، وتتطبع/تتحفظ صورة، وتتبعت واتساب
//  لطالب واحد بضغطة (مفيش إرسال جماعي).
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + (Store.settings().prices.currency || "ج.م");
  const MONTHS = Store.MONTHS;
  let sel = null;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }

  function render() {
    const card = Store.card();
    const due = Store.certificateDue();
    const all = Store.students();
    if (!sel) sel = (due[0] || all[0] || {}).id;
    const st = all.find(s => s.id === sel);
    const paid = st ? Store.paidCount(st.id) : 0;
    const ytd = Store.ytdMonths().length;
    const eligible = st && paid >= ytd;

    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>شهادة</h3><span class="more">${due.length} مستحق</span></div>
      ${st ? `<div class="cert">
        <div class="in2">
          <div style="position:absolute;inset:0;background:url(assets/img/px-34034144.jpg) center/cover;opacity:.08"></div>
          <div style="position:relative">
            <div style="font-size:9px;letter-spacing:2px;color:#E7C97E;font-weight:800">شهادة إنجاز</div>
            <div class="nm">${st.name}</div>
            <div class="sub">أتمّ دراسة <b style="color:#F0DCA6">${card.subject}</b> — ${card.grade}<br>
              مع <b style="color:#F0DCA6">${card.teacher}</b></div>
            <div class="gold-line" style="margin:12px 0"></div>
            <div style="display:flex;justify-content:space-between;font-size:8.5px;color:#8CA69C">
              <span>${paid} شهر مدفوع من 12</span>
              <span class="num">${card.id}</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px">
              <div style="width:46px;height:46px;border-radius:9px;background:#F7F1E1;padding:3px">
                <img src="assets/img/qr-card.png" style="width:100%;height:100%">
              </div>
              <div style="text-align:left">
                <div style="font-size:8px;color:#7E948B">التاريخ</div>
                <div class="num" style="font-size:9px;color:#CFE0D8;margin-top:2px">${new Date().toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long", year: "numeric" })}</div>
              </div>
            </div>
            ${eligible ? "" : `<div style="margin-top:10px;font-size:8.5px;color:#F0A08B">لسه ما خلّصش السنة — فاضل ${Math.max(ytd - paid, 0)} شهر</div>`}
          </div>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin:12px 16px 0">
        <div class="btn btn-gold" style="flex:1" id="print"><span class="i i-check"></span><span>اطبع / احفظ صورة</span></div>
        <a class="btn btn-ghost" style="flex:1;text-decoration:none" target="_blank" rel="noopener"
           href="https://wa.me/2${String(st.phone).replace(/\D/g, "")}?text=${encodeURIComponent("مبروك " + st.name.split(" ")[0] + "! شهادة إتمام " + card.subject + " جاهزة عند " + card.teacher)}">
          <span class="i i-whats"></span><span>ابعت واتساب</span></a>
      </div>` : `<div class="panel" style="margin:0 16px;padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش طلاب في الكارت ده</div>`}

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>الطلاب</h3><span class="more">${all.length}</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:2px 13px">
        ${all.map(s => {
          const p = Store.paidCount(s.id);
          const okc = p >= ytd;
          return `<div class="row2" data-s="${s.id}">
            <div class="mono">${s.name.trim()[0]}</div>
            <div style="flex:1"><div class="nm" style="font-size:11px;font-weight:700;color:#E4EEE8">${s.name}</div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">مدفوع ${p}/12 · ${okc ? "مستحق شهادة" : "فاضل " + Math.max(ytd - p, 0) + " شهر"}</div></div>
            <span style="font-size:8px;font-weight:800;padding:3px 8px;border-radius:20px;${okc ? "background:rgba(127,211,168,.14);border:1px solid rgba(127,211,168,.35);color:#9FE7C0" : "background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#8CA69C"}">${okc ? "جاهزة" : "لسه"}</span>
          </div>`;
        }).join("")}
      </div>`;

    screen.querySelectorAll("[data-s]").forEach(el => el.onclick = () => { sel = el.dataset.s; render(); });
    const pr = $("#print");
    if (pr) pr.onclick = () => { try { window.print(); } catch (e) {} toast("اطبع أو احفظ كصورة"); };
  }

  render();
  Store.subscribe(render);
})();
