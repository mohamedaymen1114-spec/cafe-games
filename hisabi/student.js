// ============================================================
//  student.js — واجهة الطالب (قراءة فقط + دفع)
//  نفس الستور: الطالب بيشوف كارته، المدرس هو اللي بيأكد الدفع.
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const MONTHS = Store.MONTHS;
  // في الحقيقة: الطالب المسجّل دخوله — هنا بناخد واحد عليه متأخرات عشان الشاشة تبان كاملة
  const ME = Store.students()[7] || Store.students()[0];
  const card = Store.card();
  const $ = s => document.querySelector(s);
  const money = n => n.toLocaleString("en-US") + " " + (CFG.prices && CFG.prices.currency ? CFG.prices.currency : "ج.م");
  const screen = $("#screen");

  const paid = MONTHS.filter(m => Store.isPaid(ME.id, m));
  const ytd = MONTHS.slice(0, MONTHS.indexOf(CFG.currentMonth) + 1);
  const paidYtd = ytd.filter(m => Store.isPaid(ME.id, m)).length;
  const due = Math.max(ytd.length - paidYtd, 0);
  const dueAmount = due * card.fee;

  screen.innerHTML = `
    <div style="margin:0 16px">
      <div style="border-radius:20px;padding:1.5px;background:linear-gradient(150deg,#FFF8E2,#E7C97E 30%,#8C6320 62%,#E7C97E 100%);box-shadow:0 24px 46px -22px rgba(0,0,0,.95)">
        <div style="border-radius:19px;padding:14px;position:relative;overflow:hidden;background:linear-gradient(150deg,#143A2C,#0B2119 55%,#071510)">
          <div style="position:absolute;inset:0;background:url(assets/img/px-18325786.jpg) center/cover;opacity:.12;mix-blend-mode:overlay"></div>
          <div class="between" style="position:relative">
            <div>
              <div class="num" style="font-size:9.5px;font-weight:800;color:#E7C97E;letter-spacing:1px">${card.id}</div>
              <div style="display:flex;align-items:center;gap:9px;margin-top:5px">
                ${avatarHTML(ME, 34)}
                <div style="font-size:14px;font-weight:800;color:#FFF6DE">${ME.name}</div>
              </div>
              <div style="font-size:9.5px;color:#8CA69C;margin-top:3px">${card.name} · ${card.teacher}</div>
            </div>
            <div style="width:54px;height:54px;border-radius:11px;background:#F7F1E1;padding:3px;flex:0 0 auto">
              <img src="assets/img/qr-student.png" style="width:100%;height:100%;display:block">
            </div>
          </div>
          <div class="gold-line" style="margin:12px 0 11px;position:relative"></div>
          <div style="display:flex;justify-content:space-between;position:relative;text-align:center">
            <div style="flex:1"><div class="num" style="font-size:17px;font-weight:800;color:#FFF3D2">${paid.length}<span style="font-size:10px;color:#7E948B">/12</span></div><div style="font-size:8.5px;color:#8CA69C;margin-top:2px">شهور مدفوعة</div></div>
            <div style="width:1px;background:rgba(231,201,126,.2)"></div>
            <div style="flex:1"><div class="num" style="font-size:17px;font-weight:800;color:#FFF3D2">11<span style="font-size:10px;color:#7E948B">/12</span></div><div style="font-size:8.5px;color:#8CA69C;margin-top:2px">حضور</div></div>
            <div style="width:1px;background:rgba(231,201,126,.2)"></div>
            <div style="flex:1"><div class="num" style="font-size:17px;font-weight:800;color:#FFF3D2">17<span style="font-size:10px;color:#7E948B">/20</span></div><div style="font-size:8.5px;color:#8CA69C;margin-top:2px">آخر درجة</div></div>
          </div>
        </div>
      </div>
    </div>

    ${due > 0 ? `
    <div class="panel" style="margin:12px 16px 0;padding:12px 13px;border-color:rgba(231,201,126,.34)">
      <div class="between">
        <div>
          <div style="font-size:11.5px;font-weight:800;color:#FFF6DE">فاضل عليك ${due} شهر</div>
          <div style="font-size:9px;color:#8CA69C;margin-top:2px">${due} × ${money(card.fee)}</div>
        </div>
        <div class="num" style="font-size:16px;font-weight:800;color:#F0DCA6">${money(dueAmount)}</div>
      </div>
      <div class="btn btn-gold" id="pay" style="margin-top:11px;height:42px;border-radius:13px"><span class="i i-wallet"></span><span>ادفع دلوقتي</span></div>
    </div>` : `
    <div class="panel" style="margin:12px 16px 0;padding:12px 13px;border-color:rgba(127,211,168,.34);display:flex;align-items:center;gap:10px">
      <span class="i i-check" style="width:16px;height:16px;color:#7FD3A8"></span>
      <div style="font-size:10.5px;font-weight:700;color:#9FE7C0">دفعت كل حاجة — شكراً يا ${ME.name.split(" ")[0]}</div>
    </div>`}

    ${(() => {
      const ps = Store.postsFor(ME).slice(0, 3);
      if (!ps.length) return "";
      return `<div class="sect" style="margin:14px 20px 9px 20px"><h3>من المدرس</h3><span class="more">${ps.length}</span></div>
      <div style="margin:0 16px;display:flex;flex-direction:column;gap:8px">
        ${ps.map(p => `<div class="panel" style="padding:11px 12px;${p.pinned ? "border-color:rgba(231,201,126,.5)" : ""}">
          <div style="display:flex;align-items:center;gap:6px">
            <span style="font-size:8.5px;font-weight:800;color:#12281F;background:linear-gradient(150deg,#FFF3CF,#E7C97E);padding:2px 7px;border-radius:6px">${p.kind}</span>
            ${p.pinned ? `<span style="font-size:8px;color:#F2D796">مثبّت</span>` : ""}
            <span style="flex:1"></span>
            <span style="font-size:8px;color:#7E948B">${new Date(p.at).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "short" })}</span>
          </div>
          <div style="font-size:11.5px;font-weight:800;color:#FFF6DE;margin-top:6px">${p.title}</div>
          <div style="font-size:9.5px;color:#B9CCC3;line-height:1.9;margin-top:3px">${p.body}</div>
        </div>`).join("")}
      </div>`;
    })()}

    ${(() => {
      const gc = Store.groupChat();
      const mine = gc.messages.slice(-4);
      const blocked = Store.isBlocked(ME.id);
      const canTalk = gc.open && gc.studentsCanTalk && !blocked;
      return `<div class="sect" style="margin:14px 20px 9px 20px"><h3>الجروب</h3><span class="more">${gc.open ? (gc.studentsCanTalk ? "مفتوح" : "قراءة بس") : "مقفول"}</span></div>
      <div class="panel" style="margin:0 16px;padding:11px 12px">
        ${blocked ? `<div style="font-size:9px;color:#F0A08B;margin-bottom:8px">حسابك موقوف عن الكلام في الجروب — كلّم المدرس.</div>` : ""}
        ${gc.open ? (mine.length ? mine.map(m => `<div style="padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05)">
            <div style="font-size:8.5px;color:${m.role === "teacher" ? "#F2D796" : "#9DB3A9"}">${m.from}</div>
            <div style="font-size:10px;color:#DCE9E2;margin-top:2px;line-height:1.8">${m.text}</div>
          </div>`).join("") : `<div style="font-size:9.5px;color:#8CA69C">مفيش رسايل لسه</div>`)
          : `<div style="font-size:9.5px;color:#8CA69C">المدرس قافل الجروب مؤقتًا</div>`}
        ${canTalk ? `<div style="display:flex;gap:7px;margin-top:9px">
          <input id="gmsg" placeholder="اكتب في الجروب" style="flex:1;height:38px;border-radius:11px;padding:0 11px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#EAF3EE;font-family:'IBM Plex Sans Arabic',Cairo;font-size:10.5px">
          <div class="btn btn-gold" id="gsend" style="width:auto;height:38px;padding:0 14px;font-size:10px;border-radius:11px"><span>ابعت</span></div>
        </div>` : ""}
      </div>`; })()}

    <div class="sect" style="margin:14px 20px 9px 20px"><h3>اختباراتك</h3><span class="more">${Store.quizzes().length}</span></div>
    <div class="panel" style="margin:0 16px;padding:2px 13px">
      ${Store.quizzes().map(q => `<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
        <div style="flex:1"><div style="font-size:10.5px;font-weight:700;color:#E4EEE8">${q.title}</div>
        <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">${new Date(q.date).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long" })} · من ${q.total}</div></div>
        <span class="num" style="font-size:11px;font-weight:800;color:#F0DCA6">${q.id === "Q-1" ? "17" : "—"}</span>
      </div>`).join("")}
    </div>

    <div class="sect" style="margin:14px 20px 9px 20px"><h3>غيابك</h3><span class="more">${Store.attendanceOf(ME.id).length}</span></div>
    <div class="panel" style="margin:0 16px;padding:2px 13px">
      ${Store.attendanceOf(ME.id).length ? Store.attendanceOf(ME.id).map(r => `<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06)">
        <div style="flex:1"><div style="font-size:10px;font-weight:700;color:#E4EEE8">${r.lesson || "حصة"}</div>
        <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">${new Date(r.date).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long" })}</div></div>
        <span style="font-size:8px;padding:3px 8px;border-radius:20px;background:rgba(226,96,63,.16);border:1px solid rgba(226,96,63,.4);color:#F0A08B">غياب</span>
      </div>`).join("") : `<div style="padding:12px;text-align:center;font-size:9.5px;color:#7FD3A8">منتظم — مفيش غياب</div>`}
    </div>

    <div class="sect" style="margin:14px 20px 9px 20px"><h3>شهور الكارت</h3><span class="more">${paid.length} مدفوع</span></div>
    <div class="months" style="margin:0 16px">
      ${MONTHS.map(m => {
        const p = Store.isPaid(ME.id, m);
        const started = MONTHS.indexOf(m) <= MONTHS.indexOf(CFG.currentMonth);
        return `<div class="m ${p ? "full" : ""} ${m === CFG.currentMonth ? "on" : ""}">
          <div class="n">${m}</div>
          <div class="c" style="font-size:10px;color:${p ? "#7FD3A8" : (started ? "#E2603F" : "#7E948B")}">${p ? "مدفوع" : (started ? "متأخر" : "—")}</div>
          <div class="t"><i style="width:${p ? 100 : 0}%"></i></div>
        </div>`;
      }).join("")}
    </div>

    <div class="sect" style="margin:14px 20px 9px 20px"><h3>الحصص</h3><span class="more">الأسبوع ده</span></div>
    <div class="panel" style="margin:0 16px;padding:4px 13px">
      <div class="st" style="cursor:default">
        <div class="mono" style="background:linear-gradient(150deg,#8FE3B8,#5FC191)">س</div>
        <div style="flex:1"><div class="nm">السبت · 4:00 م — المتتابعات</div><div class="mt">حصة جديدة · فاضل مكانين</div></div>
        <div class="wa"><span class="i i-check" style="width:12px;height:12px"></span></div>
      </div>
      <div class="st" style="cursor:default">
        <div class="mono" style="background:rgba(255,255,255,.08);color:#9DB3A9">ج</div>
        <div style="flex:1"><div class="nm">الجمعة · 6:00 م — مراجعة</div><div class="mt">حصة إضافية · 250 ج.م</div></div>
        <div class="wa"><span class="i i-plus" style="width:12px;height:12px"></span></div>
      </div>
    </div>

    <div class="sect" style="margin:14px 20px 9px 20px"><h3>آخر اختبار</h3></div>
    <div class="panel" style="margin:0 16px;padding:12px 13px">
      <div class="between"><div style="font-size:10px;color:#8CA69C">الوحدة 3 · 18 ديسمبر</div><div class="num" style="font-size:13px;font-weight:800;color:#F0DCA6">17/20</div></div>
      <div style="font-size:9.5px;color:#9DB3A9;line-height:1.7;margin-top:6px">ممتاز في المعادلات، محتاج مراجعة المتتابعات. حل 10 مسائل قبل الحصة الجاية.</div>
    </div>

    <div style="display:flex;gap:9px;margin:13px 16px 18px">
      <a class="btn btn-ghost" style="flex:1;text-decoration:none" target="_blank" rel="noopener"
         href="https://wa.me/2${String((Store.settings().branding && Store.settings().branding.teacherPhone) || "01112494998").replace(/\D/g, "")}?text=${encodeURIComponent("أنا " + ME.name + " — محتاج أعرف حاجة في المتتابعات.")}">
        <span class="i i-whats"></span><span>كلّم المدرس</span></a>
      <div class="btn btn-ghost" style="flex:1" id="share"><span class="i i-share"></span><span>شارك الكارت</span></div>
    </div>`;

  // ---------- دفع ----------
  $("#pay") && ($("#pay").onclick = () => {
    const wrap = $("#sheet");
    wrap.classList.remove("hidden");
    wrap.innerHTML = `<div class="sheet" onclick="event.stopPropagation()">
      <div class="grab"></div>
      <div style="font-size:14px;font-weight:800;color:#FFF6DE">ادفع ${money(dueAmount)}</div>
      <div style="font-size:9.5px;color:#8CA69C;margin-top:3px">${due} شهر × ${money(card.fee)} — التحويل على رقم المدرس</div>
      <div style="margin-top:13px;border-radius:14px;padding:12px;background:rgba(0,0,0,.32);border:1px dashed rgba(231,201,126,.3)">
        <div class="between"><span style="font-size:10px;color:#8CA69C">فودافون كاش</span><span class="num" dir="ltr" style="font-size:13px;font-weight:800;color:#F4E2AE;letter-spacing:1px">${fmtPhone(Store.settings().payments.vodafone)}</span></div>
        <div class="between" style="margin-top:9px"><span style="font-size:10px;color:#8CA69C">المبلغ</span><span class="num" style="font-size:13px;font-weight:800;color:#FFF3D2">${money(dueAmount)}</span></div>
      </div>
      <div style="font-size:9px;color:#7E948B;line-height:1.8;margin-top:10px">حوّل المبلغ، وبعدها ابعت صورة التحويل هنا — المدرس يأكدها وتتحوّل الشهور لـ«مدفوع».</div>
      <div class="btn btn-gold" style="margin-top:12px" id="sent"><span class="i i-check"></span><span>حوّلت — ابعت الصورة</span></div>
      <div class="btn btn-ghost" id="cancel" style="margin-top:9px;width:100%;height:40px;border-radius:13px"><span>إلغاء</span></div>
    </div>`;
    wrap.querySelector("#cancel").onclick = () => wrap.classList.add("hidden");
    wrap.querySelector("#sent").onclick = () => { wrap.classList.add("hidden"); toast("اتبعت للمدرس — هيأكدلك الدفع"); };
    wrap.onclick = () => wrap.classList.add("hidden");
  });

  $("#share") && ($("#share").onclick = () => toast("لينك الكارت اتنسخ"));
  const gs = $("#gsend");
  if (gs) gs.onclick = () => {
    const v = ($("#gmsg").value || "").trim();
    if (!v) return toast("اكتب رسالة");
    const r = Store.sendGroupMessage({ from: ME.name, role: "student", text: v });
    if (r.error) return toast(r.error);
    toast("اتبعتت"); location.reload();
  };

  let t;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(t); t = setTimeout(() => el.classList.remove("show"), 1900);
  }
})();
