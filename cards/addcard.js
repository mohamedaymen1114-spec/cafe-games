// ============================================================
//  addcard.js — الطالب يضيف كارت المدرس بالكود (من غير ملف)
//  بيسحب من السيرفر get_slot: الكارت + الدفع + الحضور + الدرجات + رسايل المدرس
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  let busy = false;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 2000);
  }

  // تاريخ السيرفر (2027-01-01) → اسم الشهر العربي
  function monthName(iso) {
    const mm = Number(String(iso || "").slice(5, 7));
    if (!mm) return null;
    const M = ["سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر", "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس"];
    return M[(mm + 3) % 12];
  }

  // بيكوّن ملف كارت محلي من رد السيرفر
  function buildFile(code, d) {
    const c = d.card || {};
    const pay = {};
    (d.payments || []).forEach(x => {
      if (!(x.paid || x.is_paid)) return;
      const m = monthName(x.month);
      if (m) pay[m] = true;
    });
    const msgs = (d.messages || []).map((m, i) => ({
      id: "S" + (m.id || i), at: m.at || m.created_at || new Date().toISOString(),
      from: "المدرس", role: "teacher", text: m.body
    }));
    const grades = (d.grades || []).map(g => ({ title: g.title, score: g.score, max: g.max_score, at: g.at || g.created_at }));
    return {
      v: 1, kind: "card-share", exportedAt: new Date().toISOString(),
      card: {
        id: c.code || code.split("-")[0], name: (c.stage ? c.stage + " — " : "") + (c.subject || "كارت"),
        grade: c.stage || "", subject: c.subject || "", teacher: "", fee: 0,
        currency: "ج.م", groupLink: "", color: c.color || ""
      },
      codes: [code], payments: { [code]: pay },
      posts: [], quizzes: [], attendance: [], grades,
      groupChat: { open: true, studentsCanTalk: false, messages: msgs }
    };
  }

  function render() {
    const cards = (typeof CardShare !== "undefined") ? CardShare.list() : [];
    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>ضيف كارت</h3><span class="more">بالكود</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:14px">
        <div style="font-size:9px;color:#8CA69C;line-height:1.9">خد الكود من المدرس (زي <b class="num" style="color:#F0DCA6">1001S3-K7QX</b>) واكتبه هنا. مش محتاج ملف ولا صورة.</div>
        <div class="in" style="margin-top:11px">
          <input id="code" dir="ltr" placeholder="1001S3-K7QX" style="text-align:left;letter-spacing:1px">
        </div>
        <div class="btn btn-gold" id="add" style="margin-top:10px;height:44px;border-radius:13px">
          <span class="i i-plus"></span><span>${busy ? "بيدوّر…" : "افتح الكارت"}</span>
        </div>
        <div style="font-size:8px;color:#7E948B;margin-top:7px;text-align:center">الكود بيجيب بياناتك إنت بس — مدفوعاتك وحضورك ودرجاتك. مش بتشوف طالب تاني.</div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>كروتك</h3><span class="more">${cards.length} كارت</span></div>
      <div style="margin:0 16px 18px">
        ${cards.length ? cards.map(e => `<div class="panel" style="margin-bottom:9px;padding:12px 13px">
          <div style="display:flex;align-items:center;gap:9px">
            <div class="mono" style="background:linear-gradient(150deg,#8FE3B8,#5FC191)">${(e.data.card.grade || e.data.card.name || "ك").trim()[0]}</div>
            <div style="flex:1">
              <div style="font-size:11px;font-weight:800;color:#FFF6DE">${e.data.card.name || e.data.card.subject || "كارت"}</div>
              <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${e.code}</div>
            </div>
            <div class="mini" data-open="${e.code}">افتح</div>
            <div class="mini del" data-del="${e.code}">حذف</div>
          </div>
        </div>`).join("") : `<div class="panel" style="padding:14px;text-align:center;font-size:10px;color:#8CA69C">لسه مفيش كروت — اكتب الكود فوق</div>`}
      </div>`;

    $("#add").onclick = async () => {
      if (busy) return;
      const code = ($("#code").value || "").trim().toUpperCase();
      if (!code) return toast("اكتب الكود");
      if (typeof Hisabi === "undefined") return toast("السحب من السيرفر مش متاح");
      busy = true; render();
      const res = await Hisabi.fetchSlot(code);
      busy = false;
      if (!res || !res.ok) {
        render();
        return toast(res && res.offline ? "مفيش نت — جرّب لما النت يرجع" : "الكود مش موجود — راجع المدرس");
      }
      CardShare.addEntry(code, buildFile(code, res.data));
      toast("اتفتح الكارت");
      setTimeout(() => location.href = "student.html", 500);
    };

    screen.querySelectorAll("[data-open]").forEach(el => el.onclick = () => {
      CardShare.setActive(el.dataset.open);
      location.href = "student.html";
    });
    screen.querySelectorAll("[data-del]").forEach(el => el.onclick = () => {
      CardShare.removeEntry(el.dataset.del);
      toast("اتشال"); render();
    });
  }

  render();
})();
