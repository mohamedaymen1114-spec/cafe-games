// ============================================================
//  today.js — حضور النهارده (بضغطة المدرس) + الغياب الحقيقي
//  الغياب بيتسجّل بضغطة، ومفيش أي استنتاج تلقائي.
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const students = Store.students();

  function toast(t) {
    const el = $("#toast"); if (!el) return;
    el.textContent = t; el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 1700);
  }

  function row(s, absent) {
    return `<div class="ar" data-id="${s.id}" style="cursor:pointer">
      <div style="width:28px;height:28px;border-radius:9px;display:grid;place-items:center;flex:0 0 auto;font-family:Cairo;font-weight:900;font-size:12px;color:#1A2A22;background:linear-gradient(150deg,#FFF3CF,#E7C97E 45%,#B98F3E)">${s.name.trim()[0]}</div>
      <div style="flex:1"><div style="font-size:11px;font-weight:700;color:#E4EEE8">${s.name}</div>
        <div style="font-size:8.5px;color:${absent ? "#E2603F" : "#7FD3A8"};margin-top:2px">${absent ? "غايب النهارده" : "حاضر"}</div></div>
      <div class="btn ${absent ? "btn-gold" : "btn-ghost"}" style="width:auto;height:26px;padding:0 9px;font-size:9px;border-radius:8px"><span>${absent ? "حضّر" : "غياب"}</span></div>
    </div>`;
  }

  function render() {
    const absent = Store.absentToday();
    const absentIds = absent.map(s => s.id);

    // قسم «غابوا النهارده» الموجود في الصفحة
    const heads = Array.from(document.querySelectorAll(".sect h3"));
    const h = heads.find(x => x.textContent.indexOf("غابوا") >= 0);
    if (h) {
      const sec = h.closest(".sect");
      const panel = sec && sec.nextElementSibling;
      if (panel) {
        panel.innerHTML = absent.length
          ? absent.map(s => `<div class="ar" style="cursor:default">
              <div style="width:28px;height:28px;border-radius:9px;display:grid;place-items:center;flex:0 0 auto;font-family:Cairo;font-weight:900;font-size:12px;color:#1A2A22;background:linear-gradient(150deg,#FFF3CF,#E7C97E 45%,#B98F3E)">${s.name.trim()[0]}</div>
              <div style="flex:1"><div style="font-size:11px;font-weight:700;color:#E4EEE8">${s.name}</div>
                <div style="font-size:8.5px;color:#E2603F;margin-top:2px">غايب النهارده · مدفوع ${Store.paidCount(s.id)}/12</div></div>
              <a class="btn btn-ghost" style="width:auto;height:26px;padding:0 9px;font-size:9px;border-radius:8px;text-decoration:none" target="_blank" rel="noopener"
                 href="https://wa.me/2${String(s.phone).replace(/\D/g, "")}?text=${encodeURIComponent("أهلاً " + s.name.split(" ")[0] + "، غيبت النهارده — تحب نحدد حصة تعويض؟")}"><span>ابعت</span></a>
            </div>`).join("")
          : `<div style="padding:12px;text-align:center;font-size:10px;color:#8CA69C">مفيش غياب متسجّل النهارده</div>`;
        const more = sec.querySelector(".more");
        if (more) more.textContent = absent.length;
      }
    }

    // قسم تسجيل الحضور
    let reg = document.getElementById("att-reg");
    if (!reg) {
      reg = document.createElement("div");
      reg.id = "att-reg";
      const anchor = h ? h.closest(".sect") : null;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(reg, anchor);
      else document.querySelector(".phone").appendChild(reg);
    }
    reg.innerHTML = `
      <div class="sect" style="margin:13px 20px 8px 20px"><h3>سجّل حضور النهارده</h3><span class="more">${students.length - absent.length}/${students.length}</span></div>
      <div class="panel" style="margin:0 16px;padding:4px 13px">
        ${students.map(s => row(s, absentIds.indexOf(s.id) >= 0)).join("")}
      </div>
      <div class="btn btn-gold" id="save-att" style="margin:10px 16px 0;height:42px;border-radius:13px;width:calc(100% - 32px)"><span class="i i-check"></span><span>احفظ حصة النهارده في السجل</span></div>
      <div style="font-size:8.5px;color:#7E948B;margin:7px 20px 0;line-height:1.8">الحضور والغياب بيتسجّلوا بضغطتك إنت — التطبيق ما بيسجّلش حاجة لوحده.</div>`;
    // محتاجين وقفة: أعلى غياب حقيقي من الكارت
    const wl = document.getElementById("watch-list");
    const wc = document.getElementById("watch-count");
    if (wl) {
      const risky = Store.students().map(st => ({ st, n: Store.attendanceOf(st.id).length }))
        .filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
      if (wc) wc.textContent = risky.length;
      wl.innerHTML = risky.length ? risky.map(({ st, n }) => `<div class="ar" style="cursor:default">
          <div style="width:28px;height:28px;border-radius:9px;display:grid;place-items:center;flex:0 0 auto;font-family:Cairo;font-weight:900;font-size:12px;color:#1A2A22;background:linear-gradient(150deg,#FFD9CB,#E2603F)">${st.name.trim()[0]}</div>
          <div style="flex:1"><div style="font-size:11px;font-weight:700;color:#E4EEE8">${st.name}</div>
            <div style="font-size:8.5px;color:#F0A08B;margin-top:2px">غايب ${n} ${n === 1 ? "مرة" : "مرات"} · مدفوع ${Store.paidCount(st.id)}/12</div></div>
          <a class="btn btn-ghost" style="width:auto;height:26px;padding:0 9px;font-size:9px;border-radius:8px;text-decoration:none" target="_blank" rel="noopener"
             href="https://wa.me/2${String(st.phone).replace(/\D/g, "")}?text=${encodeURIComponent("أهلاً " + st.name.split(" ")[0] + "، غيابك اتكرر — تحب نحدد خطة تعويض؟")}"><span>كلّمه</span></a>
        </div>`).join("")
        : `<div style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">مفيش حد محتاج وقفة النهارده</div>`;
    }
    const fin = $("#finish");
    if (fin) fin.onclick = () => {
      const absent = Store.absentToday().map(s2 => s2.id);
      const d = new Date();
      const date = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      Store.logAttendance({ date, lesson: "حصة النهارده", absent });
      toast("اتحفظ اليوم");
      setTimeout(() => location.href = "index.html", 500);
    };

    const sv = $("#save-att");
    if (sv) sv.onclick = () => {
      const absent = Store.absentToday().map(s => s.id);
      const d = new Date();
      const date = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      Store.logAttendance({ date, lesson: "حصة النهارده", absent });
      toast("اتحفظت في سجل الغياب");
    };

    reg.querySelectorAll("[data-id]").forEach(el => el.onclick = () => {
      const id = el.dataset.id;
      const isAbsent = Store.absentToday().some(s => s.id === id);
      Store.setAbsent(id, !isAbsent);
      toast(isAbsent ? "اتحسب حاضر" : "اتسجّل غايب");
      render();
    });
  }

  render();
})();
