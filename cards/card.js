// ============================================================
//  card.js — شاشة الكارت: خاناته + أرقامه + كل خياراته
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const K = window.CardKit;
  const money = K.money, esc = K.esc, nP = K.nP;

  const code = (new URLSearchParams(location.search).get("c") || "").trim();
  if (code) {
    try { Store.switchCard(code); } catch (e) {}
  }

  function row(c) {
    const rowOf = Store.cards().find(x => x.id === c.id) || c;
    return rowOf;
  }

  function render() {
    const cards = Store.cards();
    if (!cards.length) {
      location.replace("mycards.html");
      return;
    }
    const c = row(Store.card());
    const st = Store.students();
    const g = Store.grades();
    const chat = Store.groupChat();
    const posts = (Store.posts && Store.posts()) || [];
    const books = Store.books();
    const dues = Store.certificateDue ? Store.certificateDue() : [];
    const ex = st.map(s => Store.excellence(s.id).total);
    const avg = ex.length ? Math.round(ex.reduce((a, b) => a + b, 0) / ex.length) : 0;
    const unpaid = Math.max(0, c.students - c.paidNow);

    $("#card-title").textContent = (c.grade || "كارت") + " — " + (c.subject || "");
    $("#card-sub").textContent = c.id + " · " + nP(c.students);

    const opts = [
      ["students.html", "الطلاب", "users", c.students],
      ["sub.html", "الدفع", "wallet", c.paidNow + "/" + c.students],
      ["attendance.html", "الغياب", "cal", Store.absentToday ? Store.absentToday().length : 0],
      ["excellence.html", "التفوق", "chart", g.length],
      ["top.html", "أوائل الطلاب", "trophy", st.length],
      ["group.html", "الجروب", "chat", chat.messages.length],
      ["posts.html", "المنشورات", "pen", posts.length],
      ["books.html", "الكتب", "file", books.length],
      ["certificates.html", "الشهادات", "award", dues.length],
      ["private.html", "كلام خاص", "user", Store.unreadPrivate ? Store.unreadPrivate() : 0],
      ["ratings.html", "التقييمات", "star", Object.keys(Store.ratings()).length],
      ["finance.html", "المصاريف", "coin", Store.expenses().length],
      ["tournament.html", "التورنمنت", "trophy", ""],
      ["reminders.html", "التذكيرات", "bell", ""],
      ["scan.html", "كارت QR", "qr", ""],
      ["settings.html", "الإعدادات", "gear", ""]
    ];

    screen.innerHTML = `
      <div style="margin:0 16px">
        ${K.tile(c, { href: false })}
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>أرقام الكارت</h3><span class="more">مؤشر التفوق ${avg}%</span></div>
      <div class="panel" style="margin:0 16px;padding:12px;display:flex;gap:6px;text-align:center">
        <div style="flex:1"><div class="num" style="font-size:15px;font-weight:900;color:#FFF3D2">${c.students}</div><div style="font-size:8px;color:#8CA69C">طالب</div></div>
        <div style="flex:1"><div class="num" style="font-size:15px;font-weight:900;color:#9FE7C0">${c.paidNow}</div><div style="font-size:8px;color:#8CA69C">مدفوع الشهر</div></div>
        <div style="flex:1"><div class="num" style="font-size:15px;font-weight:900;color:${unpaid ? "#F0A7A7" : "#9FE7C0"}">${unpaid}</div><div style="font-size:8px;color:#8CA69C">متأخر</div></div>
        <div style="flex:1"><div class="num" style="font-size:12px;font-weight:900;color:#F0DCA6">${money(c.collected)}</div><div style="font-size:8px;color:#8CA69C">محصّل</div></div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>خانات الكارت</h3><span class="more">تعديل</span></div>
      <div class="panel" style="margin:0 16px;padding:12px">
        <div style="font-size:8.5px;color:#8CA69C;margin-bottom:5px">المادة</div>
        <div class="in" style="margin-bottom:8px"><input id="f-subject" value="${esc(c.subject)}" placeholder="المادة"></div>
        <div style="font-size:8.5px;color:#8CA69C;margin-bottom:5px">الصف / المرحلة</div>
        <div class="in" style="margin-bottom:8px"><input id="f-grade" value="${esc(c.grade)}" placeholder="الصف"></div>
        <div style="font-size:8.5px;color:#8CA69C;margin-bottom:5px">اسم المدرس</div>
        <div class="in" style="margin-bottom:8px"><input id="f-teacher" value="${esc(c.teacher)}" placeholder="اسمك"></div>
        <div style="font-size:8.5px;color:#8CA69C;margin-bottom:5px">سعر الشهر (ج.م)</div>
        <div class="in" style="margin-bottom:8px"><input id="f-fee" dir="ltr" inputmode="numeric" value="${Number(c.fee) || 0}" placeholder="50"></div>
        <div style="font-size:8.5px;color:#8CA69C;margin-bottom:5px">لينك جروب الواتساب</div>
        <div class="in"><input id="f-group" dir="ltr" value="${esc(Store.groupLink())}" placeholder="https://chat.whatsapp.com/..."></div>
        <div class="btn btn-gold" id="save-card" style="margin-top:11px"><span>حفظ خانات الكارت</span></div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>خيارات الكارت</h3><span class="more">كل حاجة جوه الكارت</span></div>
      <div style="margin:0 16px" class="ogrid">
        ${opts.map(([h, l, ic, n]) => `<a class="opt" href="${h}">
          ${n !== "" && n !== undefined ? `<span class="n num">${n}</span>` : ""}
          <span style="display:block;width:20px;height:20px;margin:0 auto 6px">${K.ico(ic, 20)}</span><span class="l">${l}</span></a>`).join("")}
      </div>

      <div style="margin:16px 16px 20px">
        <a href="mycards.html" style="display:block;text-decoration:none">
          <div class="btn btn-ghost"><span>رجوع لكروتي</span></div>
        </a>
      </div>`;

    const sv = $("#save-card");
    if (sv) sv.onclick = () => {
      Store.updateCard({
        subject: $("#f-subject").value,
        grade: $("#f-grade").value,
        teacher: $("#f-teacher").value,
        fee: Number(($("#f-fee").value || "").replace(/[^\d.]/g, "")) || 0,
        groupLink: $("#f-group").value
      });
      const g = ($("#f-group").value || "").trim();
      if (g && Store.setGroupLink) Store.setGroupLink(g);
      K.toast("اتحفظت خانات الكارت");
      render();
    };
  }

  render();
  K.bind(render);

  // لحظي: أي تغيير من السيرفر على الكارت → إعادة سحب ورسم
  try {
    if (window.Hisabi && Hisabi.live) {
      Hisabi.live({
        onData: (data) => { if (data) { try { Store.mergeRemote && Store.mergeRemote(data); } catch (e) {} render(); } }
      });
    }
  } catch (e) {}
})();
