// ============================================================
//  scan.js — كود الطالب: مسح QR (لو الجهاز بيدعم) أو كتابة الكود
//  المدرس هو اللي بيعتمد الدفع بعد ما يتأكد — مش التطبيق.
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  let found = null, month = window.EDU_CONFIG.currentMonth;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }

  function find(code) {
    const c = String(code || "").trim().toUpperCase();
    return Store.students().find(s => String(s.id).toUpperCase() === c) || null;
  }

  function render() {
    const students = Store.students();
    const months = Store.MONTHS;
    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>كود الطالب</h3><span class="more">${students.length} طالب</span></div>
      <div class="panel" style="margin:0 16px;padding:13px">
        <div style="display:flex;gap:7px">
          <input id="code" placeholder="كود الطالب (زي 1001S3)" style="flex:1;height:40px;border-radius:12px;padding:0 12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#EAF3EE;font-family:'IBM Plex Sans Arabic',Cairo;font-size:11px;text-align:right">
          <div class="mini" id="go">دوّر</div>
        </div>
        <div class="btn btn-ghost" id="cam" style="margin-top:8px;height:38px;border-radius:12px"><span>امسح QR بالكاميرا</span></div>
        <div style="font-size:8.5px;color:#7E948B;margin-top:7px;line-height:1.8">لو الكاميرا مش متاحة أو الإذن مرفوض، اكتب الكود عادي — الكارت بيفتح برضه.</div>
        <video id="v" style="display:none;width:100%;border-radius:12px;margin-top:8px" playsinline></video>
      </div>

      ${found ? `<div class="panel" style="margin:12px 16px 0;padding:13px">
        <div style="display:flex;align-items:center;gap:10px">
          ${avatarHTML(found, 36)}
          <div style="flex:1"><div style="font-size:12px;font-weight:800;color:#FFF6DE">${found.name}</div>
          <div class="num" dir="ltr" style="font-size:9px;color:#8CA69C;margin-top:2px">${fmtPhone(found.phone)}</div></div>
          <div style="text-align:left"><div class="num" style="font-size:10px;color:#F0DCA6">${Store.paidCount(found.id)}/12</div>
          <div style="font-size:7.5px;color:#7E948B">مدفوع</div></div>
        </div>
        <div style="font-size:9px;color:#8CA69C;margin-top:10px">تعلّم أنهي شهر مدفوع؟</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:7px">
          ${months.map(m => `<div class="mini" data-m="${m}" style="${m === month ? "border-color:rgba(231,201,126,.6);color:#F2D796" : ""}">${m}</div>`).join("")}
        </div>
        <div class="btn btn-gold" id="mark" style="margin-top:10px;height:40px;border-radius:12px"><span>علّم ${month} مدفوع</span></div>
        <div style="font-size:8px;color:#7E948B;margin-top:6px">ده بضغطتك إنت — التطبيق مش بيعلّم حد دفع لوحده.</div>
      </div>` : ""}

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>الطلاب</h3><span class="more">اضغط الكود</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:2px 13px">
        ${students.map(s => `<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06);cursor:pointer" data-pick="${s.id}">
          ${avatarHTML(s, 28)}
          <div style="flex:1;font-size:10px;font-weight:700;color:#E4EEE8">${s.name}</div>
          <span class="num" style="font-size:8.5px;color:#7E948B">${s.id}</span>
        </div>`).join("")}
      </div>`;

    $("#go").onclick = () => {
      const s = find($("#code").value);
      if (!s) return toast("مفيش طالب بالكود ده");
      found = s; render(); toast("اتفتح كارت " + s.name);
    };
    screen.querySelectorAll("[data-pick]").forEach(el => el.onclick = () => { found = find(el.dataset.pick); render(); });
    screen.querySelectorAll("[data-m]").forEach(el => el.onclick = () => { month = el.dataset.m; render(); });
    const mk = $("#mark");
    if (mk) mk.onclick = () => {
      if (!found) return;
      const was = Store.isPaid(found.id, month);
      Store.toggle(found.id, month);
      toast(was ? "اتشال " + month : "اتعلّم " + month + " مدفوع");
      render();
    };
    $("#cam").onclick = startCam;
  }

  async function startCam() {
    const v = $("#v");
    if (!("BarcodeDetector" in window)) return toast("المسح مش مدعوم هنا — اكتب الكود");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      v.style.display = "block"; v.srcObject = stream; await v.play();
      const det = new window.BarcodeDetector({ formats: ["qr_code"] });
      const loop = async () => {
        try {
          const codes = await det.detect(v);
          if (codes && codes.length) {
            const s = find(codes[0].rawValue.split(":").pop());
            stream.getTracks().forEach(t => t.stop()); v.style.display = "none";
            if (s) { found = s; render(); toast("اتقرا: " + s.name); }
            else { toast("الكود مش طالب في الكارت ده"); }
            return;
          }
        } catch (e) {}
        requestAnimationFrame(loop);
      };
      loop();
    } catch (e) {
      toast("مفيش إذن كاميرا — اكتب الكود عادي");
    }
  }

  // الشل ممكن يبعت الكود الممسوح: window.scanCode("1001S3") أو ?code=1001S3
  window.scanCode = function (code) {
    const s = find(code);
    if (!s) { toast("الكود مش طالب في الكارت ده: " + code); return false; }
    found = s; render(); toast("اتقرا: " + s.name); return true;
  };
  try {
    const qp = new URLSearchParams(location.search).get("code");
    if (qp) setTimeout(() => window.scanCode(qp), 200);
  } catch (e) {}

  render();
  Store.subscribe(render);
})();
