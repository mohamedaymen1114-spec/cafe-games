// ============================================================
//  students.js — إدارة طلاب الكارت (إضافة / حذف)
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + (Store.settings().prices.currency || "ج.م");

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1700);
  }

  let openMonths = null;

  function render() {
    const card = Store.card();
    const students = Store.students();
    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>المزامنة</h3><span class="more">${Store.syncPending() ? Store.syncPending() + " في الطابور" : "مفيش معلّق"}</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:12px 13px">
        <div style="font-size:8.5px;color:#8CA69C;line-height:1.9">السيرفر طبقة زيادة — التطبيق شغال من غيره. اللي بيتبعت: كود الكارت + كود الطالب + الدفع/الحضور/الدرجات/رسايل المدرس. <b style="color:#F0DCA6">مفيش أسماء ولا أرقام.</b></div>
        ${Store.syncCard() && Store.syncCard().key
          ? `<div class="btn btn-ghost" id="sync-now" style="margin-top:9px;height:38px;border-radius:12px"><span>ارفع اللي في الطابور (${Store.syncPending()})</span></div>
             <div class="btn btn-ghost" id="sync-key" style="margin-top:8px;height:38px;border-radius:12px"><span>احتفظ بمفتاح الكارت</span></div>
             <div style="font-size:8px;color:#7FD3A8;margin-top:7px">المزامنة مفعّلة للكارت ده</div>`
          : `<div class="btn btn-gold" id="sync-on" style="margin-top:9px;height:38px;border-radius:12px"><span>فعّل المزامنة للكارت</span></div>
             <div style="font-size:8px;color:#7E948B;margin-top:7px">بيولّد مفتاح للكارت — احتفظ بيه، من غيره مش هتقدر تعدّل من تليفون تاني.</div>`}
      </div>

      <div class="sect" style="margin:4px 20px 8px 20px"><h3>الكارت على واتساب</h3><span class="more">من غير سيرفر</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:12px 13px">
        <label style="display:block;font-size:9px;color:#8CA69C;margin:0 2px 5px">لينك جروب الواتس للكارت ده</label>
        <div style="display:flex;gap:7px">
          <input id="grp-link" dir="ltr" value="${Store.groupLink()}" placeholder="https://chat.whatsapp.com/..."
            style="flex:1;height:38px;border-radius:11px;padding:0 11px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#EAF3EE;font-size:10px">
          <div class="mini" id="grp-save">حفظ</div>
        </div>
        <div style="font-size:8px;color:#7E948B;margin:5px 2px 0">لو فاضي، زرار «جروب» مش هيبان للطالب.</div>
        <div style="font-size:8.5px;color:#8CA69C;line-height:1.9;margin-top:9px">الملف ده بيتبعت للطلاب — فيه المنشورات والاختبارات والغياب وحالة الدفع <b style="color:#F0DCA6">بالكود بس</b>، مفيش أسماء ولا أرقام.</div>
        <div class="btn btn-gold" id="exp-share" style="margin-top:9px;height:40px;border-radius:12px"><span class="i i-share"></span><span>صدّر كارت للطلاب</span></div>
        <div class="btn btn-ghost" id="exp-share-wa" style="margin-top:8px;height:38px;border-radius:12px"><span class="i i-whats"></span><span>ابعته على واتساب</span></div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <div class="btn btn-ghost" id="exp-backup" style="flex:1;height:38px;border-radius:12px"><span>نسخة كاملة</span></div>
          <div class="btn btn-ghost" id="imp-backup" style="flex:1;height:38px;border-radius:12px"><span>استيراد نسخة</span></div>
        </div>
        <div style="font-size:8px;color:#F0DCA6;line-height:1.9;margin-top:8px">الملفات (الكتب واللوجو والشهادات) مش جوّه النسخة — ارفعهم تاني بعد الاستيراد.
        </div>
        <div style="font-size:8px;color:#7E948B;margin-top:7px">النسخة الكاملة فيها الأسماء والأرقام — للباك أب أو نقل الجهاز، ومتتبعتش لحد.</div>
        <input type="file" id="bkp-file" accept=".json,application/json" style="display:none">
      </div>

            <div class="sect" style="margin:4px 20px 8px 20px"><h3>طالب جديد</h3><span class="more">${students.length} طالب</span></div>
      <div class="panel" style="margin:0 16px;padding:13px">
        <div class="fld"><label>الاسم</label><div class="in"><input id="nm" placeholder="اسم الطالب"></div></div>
        <div class="fld"><label>رقم الواتساب</label><div class="in"><input id="ph" dir="ltr" inputmode="numeric" placeholder="01xxxxxxxxx"></div></div>
        <div class="btn btn-gold" id="add" style="margin-top:6px;height:42px;border-radius:13px"><span class="i i-plus"></span><span>ضيف للكارت</span></div>
        <div style="font-size:8.5px;color:#7E948B;margin-top:7px;text-align:center">الطالب الجديد بيبدأ من غير أي شهور مدفوعة — إنت اللي بتعلّم الدفع</div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>تحصيل الشهر بضغطة</h3><span class="more">لكل الطلاب</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:12px 13px">
        <div style="font-size:8.5px;color:#8CA69C;line-height:1.9">دوس على الشهر يعلم <b style="color:#F0DCA6">كل الطلاب</b> إنهم دفعوه. مفيش أي تسجيل تلقائي — إنت اللي بتضغط.</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:9px">
          ${Store.MONTHS.map(m => `<div class="mini" data-collect="${m}">${m}</div>`).join("")}
        </div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>طلاب ${card.name}</h3><span class="more">اضغط على الطالب</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:2px 13px">
        ${students.map(s => `<div style="display:flex;align-items:center;gap:9px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06);cursor:pointer" data-open="${s.id}">
          <div class="mono">${s.name.trim()[0]}</div>
          <div style="flex:1"><div style="font-size:11px;font-weight:700;color:#E4EEE8">${s.name}</div>
            <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${fmtPhone(s.phone)}</div></div>
          <div style="text-align:left"><div class="num" style="font-size:9px;color:#F0DCA6">${Store.paidCount(s.id)}/12</div>
            <div style="font-size:7.5px;color:#7E948B">مدفوع</div></div>
          <div class="mini ${s.blocked ? "" : "del"}" data-block="${s.id}" style="${s.blocked ? "border-color:rgba(127,211,168,.45);color:#9FE7C0" : ""}">${s.blocked ? "فك الحظر" : "حظر"}</div>
          <div class="mini del" data-del="${s.id}">حذف</div>
        </div>`).join("") || `<div style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش طلاب في الكارت ده</div>`}
      </div>

      ${openMonths ? (() => {
        const st = students.find(x => x.id === openMonths);
        if (!st) return "";
        return `<div class="panel" style="margin:0 16px 18px;padding:12px 13px;border-color:rgba(231,201,126,.4)">
          <div style="display:flex;align-items:center;gap:9px">
            ${avatarHTML(st, 32)}
            <div style="flex:1"><div style="font-size:11.5px;font-weight:800;color:#FFF6DE">${st.name}</div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">مدفوع ${Store.paidCount(st.id)}/12 · اضغط على الشهر تغيّره</div></div>
            <div class="mini" id="close-m">إغلاق</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">
            ${Store.MONTHS.map(m => {
              const paid = Store.isPaid(st.id, m);
              return `<div class="mini" data-month="${m}" style="${paid ? "background:rgba(127,211,168,.16);border-color:rgba(127,211,168,.5);color:#9FE7C0" : "border-color:rgba(255,255,255,.14);color:#A9C0B6"}">${paid ? "✓ " : ""}${m}</div>`;
            }).join("")}
          </div>
          <div style="font-size:8px;color:#7E948B;margin-top:8px">كل شهر بيتغيّر بضغطة منك — مفيش أي تسجيل تلقائي.</div>
        </div>`;
      })() : ""}`;

    const sOn = $("#sync-on");
    if (sOn) sOn.onclick = () => {
      const r = Store.enableSync();
      if (!r) return toast("مش قادر أفعّل المزامنة");
      toast("اتفعّلت — احتفظ بالمفتاح");
      render();
    };
    const sNow = $("#sync-now");
    if (sNow) sNow.onclick = async () => {
      const r = await Store.syncNow();
      let msg;
      if (!r) msg = "المزامنة مش متاحة";
      else if (r.offline) msg = "مفيش نت — الطابور مستني";
      else if (r.error === "BAD_KEY") msg = "الكارت مش متسجل على السيرفر — دوس «فعّل المزامنة» تاني";
      else if (r.error) msg = "فشل: " + r.error;
      else if (r.failed) msg = "اترفع " + (r.ok || 0) + " — وفشل " + r.failed;
      else if (r.skipped) msg = "مفيش كارت مفعّل";
      else msg = "اترفع " + (r.ok || 0) + " عملية";
      toast(msg);
      render();
    };
    const sKey = $("#sync-key");
    if (sKey) sKey.onclick = () => {
      const c = Store.syncCard();
      const txt = (typeof Hisabi !== "undefined") ? Hisabi.cardKeyForSharing() : "";
      if (!txt) return toast("مفيش مفتاح");
      const el = document.createElement("textarea");
      el.value = txt; document.body.appendChild(el); el.select();
      try { document.execCommand("copy"); } catch (e) {}
      el.remove();
      toast("المفتاح اتنسخ — ابعته لنفسك");
    };

    $("#grp-save").onclick = () => {
      Store.setGroupLink($("#grp-link").value);
      toast("اتحفظ لينك الجروب"); render();
    };
    $("#exp-share").onclick = () => {
      const f = CardShare.studentFile();
      CardShare.download(f, "hisabi-" + f.card.id + ".hisabi");
      toast("اتصدّر — ابعته للطلاب");
    };
    $("#exp-share-wa").onclick = async () => {
      const f = CardShare.studentFile();
      const r = await CardShare.share(f, "hisabi-" + f.card.id + ".hisabi");
      toast(r.shared ? "اتفتحت المشاركة — اختار واتساب" : "الملف اتحمّل — ابعته من واتساب");
    };
    $("#exp-backup").onclick = async () => {
      // السيرفر الأول (نسخة كاملة من عندهم)، ولو مش متاح بنعمل نسخة من الجهاز
      if (typeof Hisabi !== "undefined" && Hisabi.exportCard && Store.card().id) {
        try {
          const r = await Hisabi.exportCard();
          if (r && !r.error) {
            const out = Object.assign({ kind: "server-export", at: new Date().toISOString() }, r);
            CardShare.download(out, "hisabi-backup-" + Date.now() + ".json");
            toast("اتعملت نسخة كاملة من السيرفر");
            return;
          }
        } catch (e) {}
      }
      CardShare.download(CardShare.teacherBackup(), "hisabi-backup-" + Date.now() + ".json");
      toast("اتعملت نسخة كاملة من الجهاز");
    };
    $("#imp-backup").onclick = () => $("#bkp-file").click();
    $("#bkp-file").onchange = e => {
      const file = e.target.files[0]; if (!file) return;
      CardShare.readFile(file, (err, json) => {
        if (err) return toast(err);
        if (json && json.kind === "server-export") {
          if (typeof Hisabi === "undefined" || !Hisabi.importCard) return toast("الاستيراد محتاج نت");
          if (!confirm("النسخة دي هتعمل كارت جديد على حسابك. تكمل؟")) return;
          Hisabi.importCard(json).then(r => {
            const code = String((r && (r.error || r.code)) || "");
            if (code.indexOf("CARD_EXISTS") >= 0) return toast("الكارت موجود بالفعل");
            if (code) return toast("مش قادر أستورد: " + code);
            const ren = (r && r.renamed_slots) || [];
            const books = (r && r.books_needing_upload) || [];
            toast("اتعمل كارت جديد" + (ren.length ? " · " + ren.length + " كود اتغيّر" : "") + (books.length ? " · ارفع " + books.length + " كتاب" : ""));
            setTimeout(() => { if (Store.syncNow) Store.syncNow(); render(); }, 400);
          });
          return;
        }
        if (!json || json.kind !== "teacher-backup") return toast("الملف ده مش نسخة كاملة");
        if (!confirm("النسخة دي هتستبدل الكروت اللي على الجهاز. تكمل؟")) return;
        Store.importCards(json.cards);
        toast("اترجعت النسخة"); render();
      });
    };

    $("#add") && ($("#add").onclick = async () => {
      const nm = ($("#nm").value || "").trim();
      const ph = ($("#ph").value || "").replace(/\D/g, "");
      if (nm.length < 3) return toast("اكتب اسم الطالب");
      if (ph.length < 10) return toast("اكتب رقم واتساب صحيح");
      const r = Store.addStudent(nm, fmtPhone(ph));
      toast("اتضاف " + nm);
      render();
      const up = await Store.syncNow();
      if (up && up.errors && up.errors.length) {
        const first = up.errors[0] || {};
        toast((first.code === "SUBSCRIPTION_REQUIRED" || first.code === "CARD_SUSPENDED") ? "تأكد من الاشتراك — ادفع ٥٠ جنيه" : "السيرفر رفض العملية: " + (first.code || "خطأ"));
      }
    });
    screen.querySelectorAll("[data-collect]").forEach(el => el.onclick = async () => {
      const m = el.dataset.collect;
      const n = Store.collectAll(m);
      toast(n ? ("اتحصّل " + n + " طالب في " + m) : ("كل الطلاب مدفوعين في " + m));
      render();
      if (n) await Store.syncNow();
    });
    screen.querySelectorAll("[data-open]").forEach(el => el.onclick = (e) => {
      if (e.target.closest("[data-block]") || e.target.closest("[data-del]")) return;
      openMonths = openMonths === el.dataset.open ? null : el.dataset.open; render();
    });
    const cm = $("#close-m"); if (cm) cm.onclick = () => { openMonths = null; render(); };
    screen.querySelectorAll("[data-month]").forEach(el => el.onclick = () => {
      const st = students.find(x => x.id === openMonths); if (!st) return;
      const was = Store.isPaid(st.id, el.dataset.month);
      Store.toggle(st.id, el.dataset.month);
      toast(was ? "اتشال " + el.dataset.month : "اتعلّم " + el.dataset.month + " مدفوع");
      render();
    });
    screen.querySelectorAll("[data-block]").forEach(el => el.onclick = () => {
      const st = Store.students().find(x => x.id === el.dataset.block);
      Store.setBlocked(el.dataset.block, !(st && st.blocked));
      toast(st && st.blocked ? "اتفك الحظر" : "اتحظر — مش هيقدر يتكلم في الجروب");
      render();
    });
    screen.querySelectorAll("[data-del]").forEach(el => el.onclick = () => {
      const s = Store.students().find(x => x.id === el.dataset.del);
      if (confirm("تحذف " + (s ? s.name : "الطالب") + "؟ مدفوعاته وتقييمه هيتمسحوا كمان.")) {
        Store.removeStudent(el.dataset.del); toast("اتحذف"); render();
      }
    });
  }
  render();
  Store.subscribe(render);
})();
