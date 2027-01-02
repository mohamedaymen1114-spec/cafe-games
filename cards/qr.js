// ============================================================
//  qr.js — كود الطالب على شكل QR حقيقي (مكتبة qrcodejs — MIT)
//  البايلود: card:<كود الكارت>:<كود الطالب>  — نفس اللي scan.js بيقراه
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const S = (typeof CardShare !== "undefined" && CardShare.api()) || Store;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }

  const qp = new URLSearchParams(location.search);
  const wantId = (qp.get("id") || "").trim();
  const list = S.students();
  const me = (S.isShared && S.me) ? S.me() : null;
  const st = (wantId && list.find(s => String(s.id).toUpperCase() === wantId.toUpperCase())) ||
             (me && list.find(s => s.id === me.id)) || list[0] || null;
  const card = S.card ? S.card() : { id: "" };

  if (!st) {
    screen.innerHTML = `<div class="panel" style="margin:16px;padding:18px;text-align:center">
      <div style="font-size:12px;font-weight:800;color:#FFF6DE">مفيش طالب في الكارت ده</div>
      <div style="font-size:9.5px;color:#8CA69C;margin-top:5px">ضيف طالب الأول وبعدها هيتولد له كود.</div>
    </div>`;
    return;
  }

  const payload = "card:" + card.id + ":" + st.id;

  screen.innerHTML = `
    <div class="panel" style="margin:0 16px 10px;padding:11px 13px;display:flex;align-items:center;gap:10px">
      <div style="flex:1">
        <div style="font-size:12.5px;font-weight:800;color:#FFF6DE">${st.name}</div>
        <div style="font-size:9px;color:#8CA69C;margin-top:3px">${card.name || ""}${card.teacher ? " · " + card.teacher : ""}</div>
      </div>
      <span class="pill"><span class="i i-check" style="width:11px;height:11px;color:#7FD3A8"></span>كود دائم</span>
    </div>

    <div style="margin:0 16px" class="qrframe"><div class="qrin">
      <div id="qbox" style="padding:2px"></div>
      <div style="text-align:center;margin-top:11px">
        <div style="font-size:8.5px;color:#6B7A63;letter-spacing:.5px">كود الطالب</div>
        <div class="num" dir="ltr" style="font-size:19px;font-weight:800;color:#12281F;letter-spacing:1.5px;margin-top:1px">${st.id}</div>
        <div class="num" dir="ltr" style="font-size:8px;color:#7A8A72;margin-top:3px">${card.id}</div>
      </div>
    </div></div>

    <div style="display:flex;gap:7px;margin:13px 16px 0">
      <div class="btn btn-gold" id="dl" style="flex:1;height:42px;border-radius:13px"><span>حمّل الصورة</span></div>
      <div class="btn btn-ghost" id="wa" style="flex:1;height:42px;border-radius:13px"><span>ابعتها واتساب</span></div>
    </div>

    <div class="panel" style="margin:11px 16px 18px;padding:11px 13px">
      <div style="font-size:9.5px;color:#B9CCC3;line-height:1.9">
        الطالب بيوري الكود ده من موبايله، والمدرس بيمسحه من شاشة «امسح كود الطالب» — أو بيكتب الكود اللي تحت الصورة لو الكاميرا مش متاحة.
      </div>
    </div>
  `;

  // التوليد الحقيقي — qrcodejs (MIT، شغال أوفلاين)
  try {
    new QRCode($("#qbox"), {
      text: payload,
      width: 424,
      height: 424,
      colorDark: "#12281F",
      colorLight: "#FFFDF6",
      correctLevel: QRCode.CorrectLevel.M
    });
  } catch (e) {
    $("#qbox").innerHTML = '<div style="font-size:10px;color:#8A3B2A;padding:20px;text-align:center">تعذر توليد الكود</div>';
  }

  function canvasEl() { return $("#qbox canvas"); }

  $("#dl").onclick = () => {
    const c = canvasEl();
    if (!c) return toast("مفيش صورة");
    const a = document.createElement("a");
    a.download = "student-" + st.id + ".png";
    a.href = c.toDataURL("image/png");
    a.click();
    toast("اتحفظت الصورة");
  };

  $("#wa").onclick = () => {
    const msg = "كودك في كارت " + (card.name || CFG.APP_NAME_AR) + " هو: " + st.id +
      "\nوري الكود ده للمدرس وقت الحضور أو الدفع.";
    const phone = String(st.phone || "").replace(/[^\d]/g, "");
    const wa = phone ? "https://wa.me/2" + phone.replace(/^0/, "") + "?text=" + encodeURIComponent(msg)
                     : "https://wa.me/?text=" + encodeURIComponent(msg);
    window.open(wa, "_blank");
  };

  window.qrPayload = payload;
  window.qrCanvas = canvasEl;
})();
