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
        <div class="btn btn-gold" style="flex:1" id="shareimg"><span class="i i-whats"></span><span>ابعتها صورة</span></div>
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
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>شهادات جماعية</h3><span class="more">${all.length} طالب</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:2px 13px">
        <div style="font-size:8.5px;color:#8CA69C;line-height:1.9;padding:9px 0">كل طالب ليه زرار لوحده — مفيش إرسال تلقائي. اضغط على اللي جاهز.</div>
        ${all.map(st => {
          const p2 = Store.paidCount(st.id);
          const ready = p2 >= ytd;
          const msg = "مبروك " + st.name.split(" ")[0] + "! شهادة إتمام " + card.subject + " جاهزة عند " + card.teacher + (ready ? "" : " — فاضل " + Math.max(ytd - p2, 0) + " شهر");
          return `<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
            <div class="mono">${st.name.trim()[0]}</div>
            <div style="flex:1"><div style="font-size:10.5px;font-weight:700;color:#E4EEE8">${st.name}</div>
              <div style="font-size:8px;color:${ready ? "#9FE7C0" : "#8CA69C"};margin-top:2px">${ready ? "مستحق الشهادة" : "فاضل " + Math.max(ytd - p2, 0) + " شهر"}</div></div>
            <a href="https://wa.me/2${String(st.phone).replace(/\D/g, "")}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" style="text-decoration:none">
              <div class="mini" style="border-color:rgba(37,211,102,.4);color:#9BE8BC">ابعت</div></a>
            <div class="mini" data-cert="${st.id}">صورة</div>
          </div>`;
        }).join("")}
      </div>`;

    screen.querySelectorAll("[data-s]").forEach(el => el.onclick = () => { sel = el.dataset.s; render(); });
    screen.querySelectorAll("[data-cert]").forEach(el => el.onclick = () => {
      const st2 = Store.students().find(x => x.id === el.dataset.cert);
      if (st2) shareImage(st2);
    });
    const sh = $("#shareimg");
    if (sh) sh.onclick = () => { const s2 = Store.students().find(x => x.id === sel); if (s2) shareImage(s2); };
  }

  // صورة الشهادة (تتبعت في الجروب) — مرسومة على canvas، مفيش أي مكتبة
  function makeImage(st) {
    const card = Store.card();
    const W = 1080, H = 1350;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const x = cv.getContext("2d");
    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0B2119"); g.addColorStop(.55, "#123A2C"); g.addColorStop(1, "#071510");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#E7C97E"; x.lineWidth = 10; x.strokeRect(40, 40, W - 80, H - 80);
    x.strokeStyle = "rgba(231,201,126,.45)"; x.lineWidth = 3; x.strokeRect(62, 62, W - 124, H - 124);
    x.fillStyle = "#E7C97E"; x.textAlign = "center";
    x.font = "bold 42px Cairo, Arial"; x.fillText("شهادة إنجاز", W / 2, 200);
    x.fillStyle = "#FFF6DE"; x.font = "bold 74px Cairo, Arial"; x.fillText(st.name, W / 2, 360);
    x.fillStyle = "#B9CCC3"; x.font = "34px Cairo, Arial";
    x.fillText("أتمّ دراسة " + card.subject + " — " + card.grade, W / 2, 450);
    x.fillText("مع " + card.teacher, W / 2, 510);
    x.strokeStyle = "rgba(231,201,126,.6)"; x.beginPath(); x.moveTo(240, 580); x.lineTo(W - 240, 580); x.stroke();
    x.fillStyle = "#9DB3A9"; x.font = "30px Cairo, Arial";
    x.fillText("الشهور المدفوعة " + Store.paidCount(st.id) + "/12", W / 2, 660);
    x.fillText("رقم الكارت: " + card.id, W / 2, 720);
    x.fillStyle = "#7E948B"; x.font = "26px Cairo, Arial";
    { const dd = new Date(); x.fillText(dd.getDate() + "/" + (dd.getMonth() + 1) + "/" + dd.getFullYear(), W / 2, 1150); }
    x.fillStyle = "#E7C97E"; x.font = "28px Cairo, Arial";
    x.fillText("Teacher Assistant", W / 2, 1230);
    return cv;
  }

  async function shareImage(st) {
    const cv = makeImage(st);
    const blob = await new Promise(r => cv.toBlob(r, "image/png"));
    const file = new File([blob], "شهادة-" + st.name + ".png", { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "شهادة " + st.name, text: "مبروك " + st.name });
        return toast("اتفتحت المشاركة — اختار الجروب");
      }
    } catch (e) {}
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "شهادة-" + st.name + ".png";
    document.body.appendChild(a); a.click(); a.remove();
    toast("الصورة اتحمّلت — ابعتها في الجروب");
  }

  window.certImage = makeImage;   // متاح للاختبار/الشل
  render();
  Store.subscribe(render);
})();
