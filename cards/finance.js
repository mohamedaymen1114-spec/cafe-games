// ============================================================
//  finance.js — مصاريف الكارت + نسبة التحصيل + الصافي
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + (Store.settings().prices.currency || "ج.م");
  let form = false;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }

  function render() {
    const f = Store.finance();
    const rows = Store.expenses();
    const rateColor = f.rate >= 70 ? "#9FE7C0" : f.rate >= 40 ? "#F0DCA6" : "#F0A7A7";

    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>نسبة التحصيل</h3><span class="more">${f.students} طالب × ${money(f.fee)}</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:15px">
        <div style="display:flex;align-items:flex-end;gap:10px">
          <div style="flex:1">
            <div class="num" style="font-size:30px;font-weight:900;color:${rateColor}">${f.rate}%</div>
            <div style="font-size:9px;color:#8CA69C;margin-top:3px">من إجمالي المتوقع للسنة</div>
          </div>
          <div style="text-align:left">
            <div style="font-size:8.5px;color:#7E948B">المحصّل</div>
            <div class="num" style="font-size:13px;font-weight:800;color:#F4E2AE">${money(f.collected)}</div>
            <div style="font-size:8px;color:#7E948B;margin-top:4px">المتوقع</div>
            <div class="num" style="font-size:11px;color:#CFE0D8">${money(f.expected)}</div>
          </div>
        </div>
        <div style="height:9px;border-radius:7px;background:rgba(255,255,255,.08);margin-top:12px;position:relative;overflow:hidden">
          <div style="position:absolute;right:0;top:0;bottom:0;width:${Math.min(100, f.rate)}%;background:linear-gradient(90deg,#E7C97E,#C9A25C)"></div>
        </div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>الصافي</h3><span class="more">المحصّل − المصاريف</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:13px;display:flex;gap:9px">
        <div style="flex:1;text-align:center">
          <div class="num" style="font-size:15px;font-weight:900;color:#F0DCA6">${money(f.collected)}</div>
          <div style="font-size:8px;color:#8CA69C;margin-top:2px">دخل</div></div>
        <div style="width:1px;background:rgba(255,255,255,.08)"></div>
        <div style="flex:1;text-align:center">
          <div class="num" style="font-size:15px;font-weight:900;color:#F0A7A7">${money(f.spent)}</div>
          <div style="font-size:8px;color:#8CA69C;margin-top:2px">مصاريف</div></div>
        <div style="width:1px;background:rgba(255,255,255,.08)"></div>
        <div style="flex:1;text-align:center">
          <div class="num" style="font-size:15px;font-weight:900;color:${f.net >= 0 ? "#9FE7C0" : "#F0A7A7"}">${money(f.net)}</div>
          <div style="font-size:8px;color:#8CA69C;margin-top:2px">الصافي</div></div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>المصاريف</h3><span class="more">${rows.length}</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:13px">
        ${form ? `
          <div class="fld"><label>البند</label><div class="in"><input id="t" placeholder="مثال: إيجار القاعة"></div></div>
          <div class="fld"><label>المبلغ</label><div class="in"><input id="a" dir="ltr" inputmode="numeric" placeholder="0"></div></div>
          <div style="display:flex;gap:8px;margin-top:6px">
            <div class="btn btn-gold" id="save" style="flex:1;height:40px;border-radius:12px"><span>حفظ</span></div>
            <div class="btn btn-ghost" id="cancel" style="flex:0 0 90px;height:40px;border-radius:12px"><span>إلغاء</span></div>
          </div>`
        : `<div class="btn btn-gold" id="open" style="height:42px;border-radius:12px"><span class="i i-plus"></span><span>ضيف مصروف</span></div>`}
      </div>

      <div class="panel" style="margin:0 16px 18px;padding:2px 13px">
        ${rows.length ? rows.map(r => `<div style="display:flex;align-items:center;gap:9px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div class="mono">${(r.title || "م").trim()[0]}</div>
          <div style="flex:1">
            <div style="font-size:10.5px;font-weight:700;color:#E4EEE8">${r.title}</div>
            <div style="font-size:8px;color:#8CA69C;margin-top:2px">${new Date(r.at).toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "long" })}</div>
          </div>
          <div class="num" style="font-size:10.5px;font-weight:800;color:#F0A7A7">${money(r.amount)}</div>
          <div class="mini del" data-del="${r.id}">حذف</div>
        </div>`).join("") : `<div style="padding:16px;text-align:center;font-size:10px;color:#8CA69C">مفيش مصاريف مسجلة</div>`}
      </div>`;

    const open = $("#open");
    if (open) open.onclick = () => { form = true; render(); };
    const cancel = $("#cancel");
    if (cancel) cancel.onclick = () => { form = false; render(); };
    const save = $("#save");
    if (save) save.onclick = () => {
      const t = ($("#t").value || "").trim();
      const a = Number(($("#a").value || "").replace(/[^\d.]/g, ""));
      if (t.length < 2) return toast("اكتب اسم البند");
      if (!a) return toast("اكتب المبلغ");
      Store.addExpense(t, a);
      form = false; toast("اتحفظ"); render();
    };
    screen.querySelectorAll("[data-del]").forEach(el => el.onclick = () => {
      Store.removeExpense(el.dataset.del); toast("اتشال"); render();
    });
  }

  render();
})();
