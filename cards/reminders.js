// ============================================================
//  reminders.js — تذكيرات جوه التطبيق (مش إرسال مجدول)
//  بتتحسب من حالة الاشتراك اللي راجعة من السيرفر + بيانات الكارت
//  ومفيش أي رسالة بتتبعت لحد لوحده — المدرس هو اللي بيبعت.
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const S = Store;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const DKEY = "educards.reminders.done.v1";
  const money = n => Number(n || 0).toLocaleString("en-US") + " " + ((CFG.prices && CFG.prices.currency) || "ج.م");
  const today = () => new Date().toISOString().slice(0, 10);
  const dstr = d => d ? new Date(d).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long" }) : "";

  function done() { try { const r = localStorage.getItem(DKEY); return r ? JSON.parse(r) : {}; } catch (e) { return {}; } }
  function markDone(id) { const d = done(); d[id] = today(); try { localStorage.setItem(DKEY, JSON.stringify(d)); } catch (e) {} }
  function isDone(id) { return done()[id] === today(); }

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1700);
  }

  function build() {
    const out = [];
    const sub = (S.sub ? S.sub() : {}) || {};

    // ١) تجديد الاشتراك — ٧ / ٣ / ١ قبل الميعاد
    if (sub.known && typeof sub.days_to_due === "number") {
      const d = sub.days_to_due;
      if (d < 0) {
        out.push({ id: "sub-over", hot: true, icon: "wallet", title: "الاشتراك متأخر " + Math.abs(d) + " يوم",
          sub: "الكارت بيتقفل بعد المهلة. جدّد عشان شغلك يفضل ماشي.", go: "topup.html", goLabel: "جدّد دلوقتي" });
      } else if (d <= 1) {
        out.push({ id: "sub-1", hot: true, icon: "wallet", title: d === 0 ? "الاشتراك بينتهي النهارده" : "فاضل يوم واحد على الاشتراك",
          sub: "الميعاد: " + dstr(sub.next_due_date) + " — جدّد قبل ما الكارت يقف.", go: "topup.html", goLabel: "جدّد دلوقتي" });
      } else if (d <= 3) {
        out.push({ id: "sub-3", hot: d <= 2, icon: "wallet", title: "فاضل " + d + " أيام على الاشتراك",
          sub: "الميعاد: " + dstr(sub.next_due_date) + ".", go: "topup.html", goLabel: "شوف التجديد" });
      } else if (d <= 7) {
        out.push({ id: "sub-7", icon: "wallet", title: "فاضل " + d + " أيام على الاشتراك",
          sub: "الميعاد: " + dstr(sub.next_due_date) + " — لسه في وقت، بس متسيلهاش.", go: "topup.html", goLabel: "شوف التجديد" });
      }
    }

    // ٢) يوم القفل
    if (sub.lock_on) {
      const lock = new Date(sub.lock_on);
      const days = Math.ceil((lock - new Date()) / 86400000);
      if (!isNaN(days) && days >= 0 && days <= 7) {
        out.push({ id: "lock-" + String(sub.lock_on).slice(0, 10), hot: days <= 1, icon: "clock",
          title: days === 0 ? "الكارت بيتقفل النهارده" : "الكارت هيتقفل بعد " + (days === 1 ? "يوم" : days === 2 ? "يومين" : days + " أيام"),
          sub: "يوم القفل: " + dstr(sub.lock_on) + ".", go: "sub.html", goLabel: "شوف الاشتراك" });
      }
    }

    // ٣) التجديد متاح
    if (sub.can_renew && !out.some(r => r.id === "sub-over")) {
      out.push({ id: "renew-" + today(), icon: "coin", title: "تقدر تجدد الاشتراك دلوقتي",
        sub: "الرصيد اللي في المحفظة بيتخصم الأول، والباقي بتحوله.", go: "topup.html", goLabel: "افتح التجديد" });
    }

    // ٤) متأخرات الطلاب (من بيانات الكارت نفسه)
    try {
      const card = S.card();
      const ytd = S.ytdMonths ? S.ytdMonths() : [];
      const students = S.students();
      let due = 0, n = 0;
      students.forEach(st => {
        const unpaid = ytd.filter(m => !S.isPaid(st.id, m)).length;
        if (unpaid > 0) { n++; due += unpaid * (Number(card.fee) || 0); }
      });
      if (n > 0) {
        out.push({ id: "dues-" + today(), hot: due > 0 && n >= 3, icon: "users",
          title: n + " طالب عليهم متأخرات",
          sub: "إجمالي " + money(due) + " لحد " + (CFG.currentMonth || "") + ". افتح الطلاب وابعت لكل واحد قالب رسالة.",
          go: "students.html", goLabel: "افتح الطلاب" });
      }
    } catch (e) {}

    // ٥) مفيش طلاب في الكارت
    try { if (!S.students().length) out.push({ id: "nostudents", icon: "user", title: "الكارت لسه من غير طلاب",
      sub: "ضيف أول طالب، أو ابعتله كود الانضمام من شاشة الطلاب.", go: "students.html", goLabel: "ضيف طالب" }); } catch (e) {}

    return out;
  }

  function render() {
    const all = build();
    const live = all.filter(r => !isDone(r.id));
    const hidden = all.length - live.length;

    screen.innerHTML = `
      <div class="panel" style="margin:0 16px 12px;padding:11px 13px;display:flex;gap:9px;align-items:flex-start">
        <span style="display:block;width:16px;height:16px;flex:0 0 auto;margin-top:1px">${ICO.svg("bell", 16)}</span>
        <div style="font-size:9px;color:#9DB3A9;line-height:1.9">
          دي <b style="color:#F0DCA6">تذكيرات جوه التطبيق</b> — بتظهر لك انت بس لما تفتح الشاشة.
          مفيش أي رسالة بتتبعت لحد لوحدها؛ البعث دايمًا بضغطة منك.
        </div>
      </div>

      <div class="sect" style="margin:4px 20px 8px 20px"><h3>محتاج منك</h3><span class="more">${live.length} تذكير</span></div>

      ${live.length ? live.map(r => `<div class="rem ${r.hot ? "hot" : ""}">
        <div class="ic">${ICO.svg(r.icon, 17)}</div>
        <div style="flex:1">
          <div class="tt">${r.title}</div>
          <div class="ss">${r.sub}</div>
          <div style="display:flex;gap:6px;align-items:center">
            <a class="go" href="${r.go}">${r.goLabel}</a>
            <span class="done" data-done="${r.id}">تم</span>
          </div>
        </div>
      </div>`).join("") : `<div class="panel" style="margin:0 16px;padding:22px 14px;text-align:center">
        <div style="width:38px;height:38px;margin:0 auto 9px">${ICO.svg("check", 38)}</div>
        <div style="font-size:12px;font-weight:800;color:#9FE7C0">مفيش حاجة مستنياك</div>
        <div style="font-size:9.5px;color:#8CA69C;margin-top:5px">كل حاجة ماشية. هنبهك هنا لو الاشتراك قرّب يخلص أو حد عليه متأخرات.</div>
      </div>`}

      ${hidden > 0 ? `<div style="text-align:center;margin:10px 16px 0"><span class="done" id="unhide" style="display:inline-block">رجّع ${hidden} تذكير اتأجلوا النهارده</span></div>` : ""}

      <div style="height:16px"></div>
    `;

    screen.querySelectorAll("[data-done]").forEach(el => el.onclick = () => {
      markDone(el.dataset.done); render(); toast("اتأجل لبكرة");
    });
    const uh = $("#unhide");
    if (uh) uh.onclick = () => { try { localStorage.removeItem(DKEY); } catch (e) {} render(); toast("رجعت التذكيرات"); };
  }

  render();
  S.subscribe(render);

  // تحديث حالة الاشتراك من السيرفر في الخلفية (لو النت متاح) وبعدها نرسم تاني
  (async () => {
    try { if (S.refreshSub) { await S.refreshSub(); render(); } } catch (e) {}
  })();
})();
