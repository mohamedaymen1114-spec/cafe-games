// ============================================================
//  assistant.js — المساعد بيقترح، والمدرس هو اللي يوافق ويبعت
//  قاعدة صارمة: مفيش رسالة تطلع من غير ضغطة "ابعت" من المدرس.
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const money = n => n.toLocaleString("en-US") + " " + (CFG.prices && CFG.prices.currency ? CFG.prices.currency : "ج.م");
  // صيغة العدد بالعربي: 1 طالب، 2 طالبين، 3-10 طلاب، 11+ طالب
  const nP = n => n === 1 ? "طالب واحد" : n === 2 ? "طالبين" : (n >= 3 && n <= 10) ? n + " طلاب" : n + " طالب";


  const debtors = Store.debtors(CFG.currentMonth);
  const picked = new Set(debtors.map(s => s.id));
  let sent = JSON.parse(localStorage.getItem("educards.sentlog") || "[]");
  let state = "review";   // review | done

  const draft = (n) => `أهلاً، فاضل اشتراك ${CFG.currentMonth} (${money(Store.card().fee)}). تقدر تحوّله فودافون كاش على <span dir="ltr" class="num">010 1234 5678</span> وتبعتلي صورة التحويل، وأنا أسجّله على طول. شكراً!`;

  function render() {
    if (state === "done") return renderDone();

    screen.innerHTML = `
      <div class="panel" style="margin:0 16px;padding:12px 13px;border-color:rgba(231,201,126,.3)">
        <div style="display:flex;align-items:center;gap:9px">
          <span class="i i-spark" style="width:16px;height:16px;color:#F4E2AE"></span>
          <div style="font-size:10px;color:#8CA69C">المساعد اقترح عليك</div>
        </div>
        <div style="font-size:13px;font-weight:800;color:#FFF6DE;margin-top:7px">كلّم ${nP(debtors.length)} لسه مدفعوش ${CFG.currentMonth}</div>
        <div style="font-size:9.5px;color:#8CA69C;margin-top:3px">${money(debtors.length * Store.card().fee)} متبقية على الكارت ده</div>
      </div>

      <div class="sect" style="margin:13px 20px 8px 20px"><h3>الرسالة</h3><span class="more">تقدر تعدّلها</span></div>
      <div style="margin:0 16px">
        <div class="msgbox" contenteditable="true" id="draft">${draft()}</div>
        <div class="gate"><span class="i i-bell" style="width:14px;height:14px;flex:0 0 auto"></span>
          <span>مفيش رسالة بتطلع لوحدها. لازم تدوس «ابعت» كل مرة.</span></div>
      </div>

      <div class="sect" style="margin:13px 20px 8px 20px"><h3>هيتبعت لمين</h3><span class="more" id="cnt">${picked.size} من ${debtors.length}</span></div>
      <div class="panel" style="margin:0 16px;padding:4px 13px">
        ${debtors.map(s => `<div class="rc">
          <div class="ck ${picked.has(s.id) ? "p" : ""}" data-pick="${s.id}">✓</div>
          <div style="flex:1">
            <div style="font-size:11px;font-weight:700;color:#E4EEE8">${s.name}</div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:2px"><span dir="ltr" class="num">${s.phone}</span> · مدفوع ${Store.paidCount(s.id)}/12</div>
          </div>
          <div class="num" style="font-size:9.5px;color:#E7C97E">${money(Store.card().fee)}</div>
        </div>`).join("")}
      </div>

      <div style="display:flex;gap:9px;margin:13px 16px 18px">
        <div class="btn btn-ghost" style="flex:1" id="cancel"><span>متبعتش</span></div>
        <div class="btn btn-gold" style="flex:1.4" id="approve"><span class="i i-whats"></span><span>ابعت — ${nP(picked.size)}</span></div>
      </div>`;

    screen.querySelectorAll("[data-pick]").forEach(el => el.onclick = () => {
      const id = el.dataset.pick;
      picked.has(id) ? picked.delete(id) : picked.add(id);
      render();
    });
    $("#approve").onclick = () => {
      if (!picked.size) return toast("اختار طالب واحد على الأقل");
      const text = $("#draft").innerText.trim();
      sent.push({ at: new Date().toISOString(), count: picked.size, month: CFG.currentMonth, text });
      localStorage.setItem("educards.sentlog", JSON.stringify(sent));
      state = "done";
      render();
    };
    $("#cancel").onclick = () => toast("اتلغى — مفيش حاجة اتبعتت");
  }

  function renderDone() {
    const last = sent[sent.length - 1];
    screen.innerHTML = `
      <div style="margin:16px;border-radius:20px;padding:1.5px;background:linear-gradient(150deg,#FFF8E2,#E7C97E 30%,#8C6320 62%,#E7C97E 100%)">
        <div style="border-radius:19px;padding:20px 16px;text-align:center;background:linear-gradient(150deg,#143A2C,#0B2119 60%,#071510)">
          <div style="width:54px;height:54px;border-radius:50%;margin:0 auto;display:grid;place-items:center;background:linear-gradient(150deg,#FFF3CF,#E7C97E 45%,#B98F3E)">
            <span class="i i-check" style="width:24px;height:24px;color:#12281F"></span></div>
          <div style="font-size:15px;font-weight:800;color:#FFF6DE;margin-top:12px">اتبعتت لـ${nP(last.count)}</div>
          <div style="font-size:9.5px;color:#8CA69C;margin-top:4px">${CFG.currentMonth} · ${money(last.count * Store.card().fee)} متبقية</div>
        </div>
      </div>
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>سجل الإرسال</h3><span class="more">${sent.length}</span></div>
      <div class="panel" style="margin:0 16px;padding:4px 13px">
        ${sent.slice().reverse().slice(0,5).map(s => `<div class="rc">
          <div class="ck p">✓</div>
          <div style="flex:1"><div style="font-size:10.5px;font-weight:700;color:#E4EEE8">لـ${nP(s.count)} — ${s.month}</div>
          <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">${new Date(s.at).toLocaleString("ar-EG-u-nu-latn", {day:"numeric", month:"long", hour:"2-digit", minute:"2-digit"})}</div></div>
        </div>`).join("")}
      </div>
      <div class="btn btn-ghost" style="margin:13px 16px 18px" id="again"><span class="i i-chat"></span><span>شوف المحادثات</span></div>`;
    $("#again").onclick = () => { location.href = "chat.html"; };
  }

  let t;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(t); t = setTimeout(() => el.classList.remove("show"), 2000);
  }

  render();
})();
