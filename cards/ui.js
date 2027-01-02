// ============================================================
//  ui.js — شاشة المدرسين بالشهور (شغالة فعلاً)
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const MONTHS = Store.MONTHS;
  let selected = CFG.currentMonth;

  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const money = n => n.toLocaleString("en-US") + " " + (CFG.prices && CFG.prices.currency ? CFG.prices.currency : "ج.م");
  // صيغة العدد بالعربي: 1 طالب، 2 طالبين، 3-10 طلاب، 11+ طالب
  const nP = n => n === 1 ? "طالب واحد" : n === 2 ? "طالبين" : (n >= 3 && n <= 10) ? n + " طلاب" : n + " طالب";


  $("#app-name").textContent = CFG.APP_NAME_AR;
  document.title = CFG.APP_NAME_AR;
  const paintBalance = () => {
    const el = document.querySelector("#hdr-balance");
    if (el) el.textContent = (Number(Store.wallet ? Store.wallet() : 0) || 0).toLocaleString("en-US") + " ج.م";
  };
  paintBalance();
  if (Store.subscribe) Store.subscribe(paintBalance);
  document.documentElement.style.setProperty("--primary", CFG.primary);

  function ring(p, color, label) {
    const c = color || "#F2D796";
    return `<div style="text-align:center;flex:1">
      <div class="ring" style="--p:${p};width:62px;height:62px;margin:0 auto;
        background:conic-gradient(from -90deg,${c} calc(${p} * 1%),rgba(255,255,255,.07) 0)">
        <b style="font-size:14px">${p}%</b></div>
      <div style="font-size:9px;color:#93A9A0;margin-top:5px">${label}</div></div>`;
  }

  function render() {
    // حساب جديد: مفيش كروت — حالة فاضية واضحة
    if (!Store.hasCard()) {
      $("#app-sub").textContent = "ابدأ أول كارت";
      screen.innerHTML = `
        <div style="padding:34px 22px 10px;text-align:center">
          <img src="assets/img/icons/students.png" width="84" height="84" style="border-radius:22px" alt="">
          <div style="font-size:16px;font-weight:900;color:#FFF6DE;margin-top:16px">لسه مفيش كروت</div>
          <div style="font-size:10.5px;color:#8CA69C;line-height:2;margin-top:8px">ابدأ أول كارت: اختار الصف والمادة واسمك، وبعدها ضيف طلابك. كل حاجة على جهازك.</div>
        </div>
        <div style="margin:16px 16px 0">
          <a href="newcard.html" style="display:block;text-decoration:none">
            <div style="border-radius:18px;padding:16px;text-align:center;background:linear-gradient(160deg,rgba(231,201,126,.24),rgba(9,24,18,.94));border:1px solid rgba(231,201,126,.6)">
              <div style="font-size:14px;font-weight:900;color:#FFF6DE">ابدأ أول كارت</div>
              <div style="font-size:9px;color:#CFE0D8;margin-top:4px">صف + مادة + اسم المدرس</div>
            </div>
          </a>
        </div>
        <div class="sect" style="margin:18px 20px 9px 20px"><h3>بعد ما تعمل الكارت</h3><span class="more">هتلاقي</span></div>
        <div class="panel" style="margin:0 16px;padding:13px">
          <div style="font-size:9.5px;color:#9DB3A9;line-height:2.1">• تضيف طلاب وتدّيهم كود لكل واحد<br>• تعلّم الشهور المدفوعة بضغطة<br>• تسجّل الغياب والدرجات<br>• تبعت رسايل وكتب وشهادات</div>
        </div>`;
      return;
    }
    const card = Store.card();
    const students = Store.students();
    const rate = Store.collectionRate();
    const pl = Store.profitRate();
    const paidNow = Store.paidInMonth(selected);
    const unpaid = students.length - paidNow;
    $("#app-sub").textContent = `كارت ${card.id} · ${card.name}`;

    screen.innerHTML = `
      <!-- الكارت -->
      <div style="margin:0 16px">
        <div style="border-radius:20px;padding:1.5px;background:linear-gradient(150deg,#FFF8E2,#E7C97E 30%,#8C6320 62%,#E7C97E 100%);box-shadow:0 24px 46px -22px rgba(0,0,0,.95)">
          <div style="border-radius:19px;padding:13px 14px;position:relative;overflow:hidden;background:linear-gradient(150deg,#143A2C,#0B2119 55%,#071510)">
            <div style="position:absolute;inset:0;background:url(assets/img/px-18325786.jpg) center/cover;opacity:.12;mix-blend-mode:overlay"></div>
            <div class="between" style="position:relative">
              <div>
                <div class="num" style="font-size:9.5px;font-weight:800;color:#E7C97E;letter-spacing:1px">${card.id}</div>
                <div style="font-size:13px;font-weight:700;color:#FFF6DE;margin-top:4px">${card.name}</div>
                <div style="font-size:9.5px;color:#8CA69C;margin-top:3px">${students.length} طلاب · ${money(card.fee)} الشهر</div>
              </div>
              <div style="width:52px;height:52px;border-radius:10px;background:#F7F1E1;padding:3px;flex:0 0 auto">
                <img src="assets/img/qr-card.png" style="width:100%;height:100%;display:block">
              </div>
            </div>
            <div class="gold-line" style="margin:11px 0 10px;position:relative"></div>
            <div style="display:flex;justify-content:space-between;position:relative">
              ${ring(rate, "#F2D796", "نسبة التحصيل")}
              ${ring(pl.profit, "#F2D796", "نسبة المكسب")}
              ${ring(pl.loss, "#E2603F", "نسبة الخسارة")}
            </div>
            <div style="position:relative;display:flex;justify-content:space-between;margin-top:11px;padding-top:10px;border-top:1px solid rgba(255,255,255,.07);font-size:9px;color:#8CA69C">
              <span>اتحصّل <b class="num" style="color:#F0DCA6">${money(Store.collectedYtd())}</b></span>
              <span>المتوقع <b class="num" style="color:#B9CCC3">${money(Store.expectedYtd())}</b></span>
            </div>
          </div>
        </div>
      </div>

      <!-- الكروت -->
      <div class="sect" style="margin:14px 20px 9px 20px"><h3>كروتك</h3><span class="more">${Store.cards().length} كارت</span></div>
      <div style="margin:0 16px;display:flex;gap:8px;overflow-x:auto;padding-bottom:3px">
        ${Store.cards().map(c => `<div data-card="${c.id}" style="flex:0 0 auto;min-width:118px;border-radius:14px;padding:9px 11px;cursor:pointer;${c.id === card.id
          ? "background:linear-gradient(160deg,rgba(231,201,126,.18),rgba(9,24,18,.94));border:1px solid rgba(231,201,126,.55)"
          : "background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)"}">
          <div style="font-size:9px;color:${c.id === card.id ? "#F2D796" : "#8CA69C"}">${c.grade}</div>
          <div style="font-size:11px;font-weight:800;color:${c.id === card.id ? "#FFF6DE" : "#CFE0D8"};margin-top:2px">${c.subject}</div>
          <div style="font-size:8px;color:#7E948B;margin-top:3px">${c.students} طالب · ${money(c.fee)}</div>
        </div>`).join("")}
        <a href="mycards.html" style="flex:0 0 auto;min-width:78px;border-radius:14px;padding:9px 11px;text-decoration:none;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(255,255,255,.03);border:1px dashed rgba(231,201,126,.4)">
          <div style="font-size:16px;color:#E7C97E">＋</div>
          <div style="font-size:8.5px;color:#CFE0D8;margin-top:2px">كارت جديد</div>
        </a>
      </div>

      ${Store.isDemo && Store.isDemo() ? `
      <div style="margin:12px 16px 0;border-radius:14px;padding:11px 12px;background:rgba(240,220,166,.1);border:1px dashed rgba(231,201,126,.55)">
        <div style="display:flex;align-items:center;gap:9px">
          <div style="flex:1">
            <div style="font-size:10.5px;font-weight:900;color:#F4E2AE">كارت تجريبي — مثال</div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:3px;line-height:1.8">الأرقام اللي تحت (${Store.students().length} طالب و${(Number(Store.totalCollected ? Store.totalCollected() : 0) || 0).toLocaleString("en-US")} ج.م) مش حقيقية — دي بيانات مثال عشان تشوف الشكل.</div>
          </div>
          <div class="mini del" id="rm-demo" style="flex:0 0 auto;padding:7px 10px">امسحه</div>
        </div>
      </div>` : ""}

      <!-- كارت جديد — واضح من أول الشاشة -->
      <div style="margin:12px 16px 0">
        <a href="newcard.html" style="display:block;text-decoration:none">
          <div style="border-radius:18px;padding:14px;display:flex;align-items:center;gap:12px;background:linear-gradient(160deg,rgba(231,201,126,.22),rgba(9,24,18,.94));border:1px solid rgba(231,201,126,.55);box-shadow:0 16px 34px -20px rgba(0,0,0,.9)">
            <img src="assets/img/icons/students.png" width="42" height="42" style="border-radius:12px" alt="">
            <div style="flex:1">
              <div style="font-size:13px;font-weight:900;color:#FFF6DE">إنشاء كارت جديد</div>
              <div style="font-size:9px;color:#CFE0D8;margin-top:3px">صف + مادة + اسم المدرس — ويطلع كارت لوحده</div>
            </div>
            <div style="font-size:20px;color:#F4E2AE">+</div>
          </div>
        </a>
      </div>

      <!-- اختصارات -->
      <div style="margin:12px 16px 0;display:flex;gap:8px">
        <a href="posts.html" style="flex:1;text-decoration:none;border-radius:14px;padding:10px 8px;text-align:center;background:linear-gradient(160deg,rgba(231,201,126,.16),rgba(9,24,18,.92));border:1px solid rgba(231,201,126,.45)">
          <img src="assets/img/icons/posts.png" width="32" height="32" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#F0DCA6;margin-top:3px">اكتب وانشر</div>
        </a>
        <a href="topup.html" style="flex:1;text-decoration:none;border-radius:14px;padding:10px 8px;text-align:center;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1)">
          <img src="assets/img/icons/topup.png" width="32" height="32" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#CFE0D8;margin-top:3px">شحن الرصيد</div>
        </a>
        <a href="assistant.html" style="flex:1;text-decoration:none;border-radius:14px;padding:10px 8px;text-align:center;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1)">
          <img src="assets/img/icons/assistant.png" width="32" height="32" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#CFE0D8;margin-top:3px">المساعد</div>
        </a>
      </div>

      <div style="margin:8px 16px 0;display:flex;gap:8px">
        <a href="certificates.html" style="flex:1;text-decoration:none;border-radius:14px;padding:9px 8px;text-align:center;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1)">
          <img src="assets/img/icons/certificates.png" width="30" height="30" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#CFE0D8;margin-top:3px">الشهادات</div>
        </a>
        <a href="ratings.html" style="flex:1;text-decoration:none;border-radius:14px;padding:9px 8px;text-align:center;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1)">
          <img src="assets/img/icons/ratings.png" width="30" height="30" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#CFE0D8;margin-top:3px">التقييمات</div>
        </a>
        <a href="attendance.html" style="flex:1;text-decoration:none;border-radius:14px;padding:9px 8px;text-align:center;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1)">
          <img src="assets/img/icons/attendance.png" width="30" height="30" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#CFE0D8;margin-top:3px">الغياب</div>
        </a>
        <a href="students.html" style="flex:1;text-decoration:none;border-radius:14px;padding:9px 8px;text-align:center;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1)">
          <img src="assets/img/icons/students.png" width="30" height="30" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#CFE0D8;margin-top:3px">الطلاب</div>
        </a>
        <a href="admin.html" style="flex:1;text-decoration:none;border-radius:14px;padding:9px 8px;text-align:center;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1)">
          <img src="assets/img/icons/admin.png" width="30" height="30" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#CFE0D8;margin-top:3px">الأدمن</div>
        </a>
      </div>

      <div style="margin:8px 16px 0;display:flex;gap:8px">
        <a href="sub.html" style="flex:1;text-decoration:none;border-radius:14px;padding:9px 8px;text-align:center;background:linear-gradient(160deg,rgba(231,201,126,.16),rgba(9,24,18,.92));border:1px solid rgba(231,201,126,.45)">
          <img src="assets/img/icons/sub.png" width="30" height="30" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#F4E2AE;margin-top:3px">الاشتراك</div>
        </a>
        <a href="finance.html" style="flex:1;text-decoration:none;border-radius:14px;padding:9px 8px;text-align:center;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1)">
          <img src="assets/img/icons/finance.png" width="30" height="30" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#CFE0D8;margin-top:3px">المصاريف</div>
        </a>
        <a href="books.html" style="flex:1;text-decoration:none;border-radius:14px;padding:9px 8px;text-align:center;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1)">
          <img src="assets/img/icons/books.png" width="30" height="30" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#CFE0D8;margin-top:3px">الكتب</div>
        </a>
        <a href="private.html" style="flex:1;text-decoration:none;border-radius:14px;padding:9px 8px;text-align:center;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1)">
          <img src="assets/img/icons/private.png" width="30" height="30" style="display:block;margin:0 auto;border-radius:9px" alt="">
          <div style="font-size:9.5px;font-weight:700;color:#CFE0D8;margin-top:3px">كلام خاص</div>
        </a>
      </div>

      <!-- الشهور -->
      <div class="sect" style="margin:14px 20px 9px 20px"><h3>الشهور</h3><span class="more">12 شهر</span></div>
      <div class="months" style="margin:0 16px">
        ${MONTHS.map(m => {
          const c = Store.paidInMonth(m);
          const full = c >= students.length;
          return `<div class="m ${m === selected ? "on" : ""} ${full ? "full" : ""}" data-month="${m}">
            <div class="n">${m}</div>
            <div class="c">${c}<small>/${students.length}</small></div>
            <div class="t"><i style="width:${Math.round(c / students.length * 100)}%"></i></div>
          </div>`;
        }).join("")}
      </div>

      <!-- تحصيل الشهر -->
      <div class="panel" style="margin:12px 16px 0;padding:12px 13px">
        <div class="between">
          <div>
            <div style="font-size:11.5px;font-weight:800;color:#FFF6DE">تحصيل ${selected}</div>
            <div style="font-size:9px;color:#8CA69C;margin-top:2px">${paidNow} دفعوا · ${unpaid} لسه مدفعوش · ${money(Store.collectedInMonth(selected))}</div>
          </div>
          <div style="text-align:left">
            <div class="num" style="font-size:15px;font-weight:800;color:#F0DCA6">${money(unpaid * card.fee)}</div>
            <div style="font-size:8px;color:#7E948B;margin-top:1px">متبقي</div>
          </div>
        </div>
        <div class="btn btn-gold" id="collect-all" style="margin-top:11px;height:42px;border-radius:13px;${unpaid === 0 ? "opacity:.45;pointer-events:none" : ""}">
          <span class="i i-check"></span><span>${unpaid === 0 ? "الشهر متحصّل بالكامل" : `تحصيل الكل — ${nP(unpaid)}`}</span>
        </div>
      </div>

      <!-- الطلاب -->
      <div class="sect" style="margin:14px 20px 9px 20px"><h3>الطلاب</h3><span class="more">${students.length}</span></div>
      <div class="panel" style="margin:0 16px 16px;padding:2px 13px">
        ${students.map(s => {
          const pc = Store.paidCount(s.id);
          const paidThis = Store.isPaid(s.id, selected);
          return `<div class="st" data-student="${s.id}">
            ${avatarHTML(s, 34)}
            <div style="flex:1">
              <div class="nm">${s.name}</div>
              <div class="mt">مدفوع ${pc}/12 · ${paidThis ? "دفع " + selected : "مستني " + selected}</div>
            </div>
            <div class="dots">${MONTHS.map(m => `<i class="${Store.isPaid(s.id, m) ? "p" : ""}"></i>`).join("")}</div>
            ${paidThis ? "" : `<a class="wa" href="https://wa.me/2${s.phone.replace(/\s/g, "")}?text=${encodeURIComponent("أهلاً " + s.name.split(" ")[0] + "، فاضل اشتراك " + selected + " (" + money(card.fee) + "). تحب أبعتهالك فودافون كاش؟")}" target="_blank" rel="noopener"><span class="i i-whats" style="width:13px;height:13px"></span></a>`}
          </div>`;
        }).join("")}
      </div>`;

    wire();
  }

  function wire() {
    screen.querySelectorAll("[data-card]").forEach(el => el.onclick = () => {
      Store.switchCard(el.dataset.card); selected = CFG.currentMonth; render();
    });
    screen.querySelectorAll("[data-month]").forEach(el => {
      el.onclick = () => { selected = el.dataset.month; render(); };
    });
    const all = $("#collect-all");
    if (all) all.onclick = () => {
      const before = Store.students().filter(s => !Store.isPaid(s.id, selected)).map(s => s.id);
      const n = Store.collectAll(selected);
      // علّم الصفوف اللي اتغيّرت فعلاً عشان العين تلحق التحديث
      setTimeout(() => {
        before.forEach(id => {
          const row = screen.querySelector(`[data-student="${id}"]`);
          if (row) {
            row.classList.add("flash");
            setTimeout(() => row.classList.remove("flash"), 1600);
          }
        });
      }, 30);
      toast(`اتحصّل ${n} طالب في ${selected}`);
    };
    screen.querySelectorAll("[data-student]").forEach(el => {
      el.onclick = e => {
        if (e.target.closest(".wa")) return;
        openSheet(el.dataset.student);
      };
    });
  }

  function openSheet(id) {
    const s = Store.students().find(x => x.id === id);
    const card = Store.card();
    const wrap = $("#sheet");
    wrap.classList.remove("hidden");
    wrap.innerHTML = `<div class="sheet" onclick="event.stopPropagation()">
      <div class="grab"></div>
      <div style="display:flex;align-items:center;gap:11px">
        <div class="mono" style="width:42px;height:42px;font-size:17px">${s.name.trim()[0]}</div>
        <div style="flex:1">
          <div style="font-size:13px;font-weight:800;color:#FFF6DE">${s.name}</div>
          <div style="font-size:9px;color:#8CA69C;margin-top:2px"><span class="num" dir="ltr">${s.phone}</span> · مدفوع ${Store.paidCount(s.id)}/12</div>
        </div>
        <div style="width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)" id="close-sheet">✕</div>
      </div>
      <div style="font-size:9.5px;color:#8CA69C;margin:14px 0 4px">دوس على الشهر عشان تحوّله مدفوع/مستني</div>
      ${MONTHS.map(m => `<div class="mtog" data-toggle="${m}">
        <div class="cb ${Store.isPaid(s.id, m) ? "p" : ""}">✓</div>
        <div style="flex:1;font-size:11px;font-weight:${m === selected ? 800 : 600};color:${m === selected ? "#FFF6DE" : "#DCE9E2"}">${m}</div>
        <div class="num" style="font-size:9.5px;color:${Store.isPaid(s.id, m) ? "#7FD3A8" : "#7E948B"}">${Store.isPaid(s.id, m) ? money(card.fee) : "—"}</div>
      </div>`).join("")}
      <div style="display:flex;gap:9px;margin-top:14px">
        <a class="btn btn-ghost" style="flex:1;text-decoration:none" target="_blank" rel="noopener"
           href="https://wa.me/2${s.phone.replace(/\s/g, "")}?text=${encodeURIComponent("أهلاً " + s.name.split(" ")[0] + "، معاك أ. " + card.teacher.replace("أ. ", "") + ".")}">
          <span class="i i-whats"></span><span>واتساب</span></a>
        <div class="btn btn-gold" style="flex:1" id="sheet-done"><span class="i i-check"></span><span>تم</span></div>
      </div>
    </div>`;
    wrap.querySelectorAll("[data-toggle]").forEach(el => {
      el.onclick = () => { Store.toggle(s.id, el.dataset.toggle); openSheet(s.id); };
    });
    wrap.onclick = () => wrap.classList.add("hidden");
    wrap.querySelector("#close-sheet").onclick = () => wrap.classList.add("hidden");
    wrap.querySelector("#sheet-done").onclick = () => wrap.classList.add("hidden");
  }

  let t;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(t);
    t = setTimeout(() => el.classList.remove("show"), 1900);
  }

  // تفويض: البانر بيترسم من جديد مع كل render
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("#rm-demo");
    if (!b) return;
    if (!confirm("تمسح الكارت التجريبي وكل بيانات المثال؟")) return;
    Store.removeDemo();
    toast("اتشال الكارت التجريبي");
    location.href = "index.html";
  });

  const _br = $("#btn-reset");
  if (_br) _br.onclick = () => {
    if (confirm("إرجاع بيانات العرض الأصلية؟")) { Store.reset(); selected = CFG.currentMonth; render(); toast("رجعت بيانات العرض"); }
  };

  Store.subscribe(render);
  render();
})();
