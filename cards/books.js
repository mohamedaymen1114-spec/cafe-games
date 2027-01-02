// ============================================================
//  books.js — كتب وملزّمات PDF جوه الكارت (المدرس يضيف · الطالب يقرا)
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const MAX = 3 * 1024 * 1024;   // ٣ ميجا للكتاب
  const isTeacher = document.body.getAttribute("data-role") === "teacher";
  let picked = null;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1900);
  }
  const kb = n => Math.round((Number(n) || 0) / 1024) + " ك.ب";

  function openBook(b) {
    try {
      const bin = atob(b.data);
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      const blob = new Blob([arr], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) { toast("الملف مش مقروء"); }
  }

  function render() {
    const books = Store.books();
    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>الكتب</h3><span class="more">${books.length} ملف</span></div>
      ${isTeacher ? `<div class="panel" style="margin:0 16px 10px;padding:13px">
        <div class="fld"><label>اسم الكتاب</label><div class="in"><input id="bt" placeholder="مثال: ملزمة الوحدة ٣"></div></div>
        <div class="fld"><label>ملاحظة (اختياري)</label><div class="in"><input id="bn" placeholder="اقراها قبل حصة السبت"></div></div>
        <div class="in" id="pick" style="cursor:pointer;margin-top:2px"><span class="i i-plus"></span><span id="pname" style="flex:1;color:#8CA69C;font-size:10px">اختار ملف PDF (لحد ٣ ميجا)</span></div>
        <input type="file" id="file" accept="application/pdf" style="display:none">
        <div class="btn btn-gold" id="add" style="margin-top:9px;height:42px;border-radius:12px"><span class="i i-plus"></span><span>ضيف للكارت</span></div>
        <div style="font-size:8px;color:#7E948B;margin-top:6px;text-align:center">الكتاب بيتخزن على الجهاز — ملوش علاقة بالسيرفر</div>
      </div>` : ""}

      <div class="panel" style="margin:0 16px 18px;padding:2px 13px">
        ${books.length ? books.map(b => `<div style="display:flex;align-items:center;gap:9px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div class="mono" style="background:linear-gradient(150deg,#8FE3B8,#5FC191)">PDF</div>
          <div style="flex:1">
            <div style="font-size:11px;font-weight:700;color:#E4EEE8">${b.title}</div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">${b.note || "ملف الكارت"} · <span class="num">${kb(b.size)}</span></div>
          </div>
          <div class="mini" data-open="${b.id}">افتح</div>
          ${isTeacher ? `<div class="mini del" data-del="${b.id}">حذف</div>` : ""}
        </div>`).join("") : `<div style="padding:18px;text-align:center;font-size:10px;color:#8CA69C">مفيش كتب لسه${isTeacher ? " — ضيف أول ملف" : ""}</div>`}
      </div>`;

    screen.querySelectorAll("[data-open]").forEach(el => el.onclick = () => {
      const b = Store.books().find(x => x.id === el.dataset.open);
      if (b) openBook(b);
    });
    screen.querySelectorAll("[data-del]").forEach(el => el.onclick = () => {
      Store.removeBook(el.dataset.del); toast("اتشال"); render();
    });

    const pick = $("#pick");
    if (!pick) return;
    pick.onclick = () => $("#file").click();
    $("#file").onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > MAX) { toast("الملف أكبر من ٣ ميجا"); return; }
      picked = f;
      $("#pname").textContent = f.name + " · " + kb(f.size);
    };
    $("#add").onclick = () => {
      const title = ($("#bt").value || "").trim();
      if (!picked) return toast("اختار ملف PDF");
      if (!title) return toast("اكتب اسم الكتاب");
      const note = ($("#bn").value || "").trim();
      const r = new FileReader();
      r.onload = () => {
        const b64 = String(r.result).split(",")[1] || "";
        const res = Store.addBook(title, note, b64, picked.size);
        if (res && res.error) return toast(res.error);
        picked = null; toast("اتضاف للكارت"); render();
      };
      r.readAsDataURL(picked);
    };
  }

  render();
})();
