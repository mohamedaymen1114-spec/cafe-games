// ============================================================
//  start.js — شاشة البداية: اختار مدرس ولا طالب قبل أي حاجة
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const RKEY = "educards.role.v1";

  function pick(role) {
    try { localStorage.setItem(RKEY, role); } catch (e) {}
    location.replace("login.html");
  }

  // لو فيه حساب مسجّل دخول بالفعل → على طول على شاشته
  try {
    if (typeof Auth !== "undefined" && Auth.current) {
      const acc = Auth.current();
      if (acc) { location.replace(acc.role === "student" ? "student.html" : "index.html"); return; }
    }
  } catch (e) {}

  const screen = $("#screen");
  screen.innerHTML = `
    <div style="padding:30px 20px 8px;text-align:center">
      <img src="assets/img/logo-96.png" width="72" height="72" style="border-radius:20px" alt="">
      <div style="font-size:15px;font-weight:900;color:#FFF6DE;margin-top:14px">إنت مين؟</div>
      <div style="font-size:10px;color:#8CA69C;margin-top:6px;line-height:1.9">اختار صفتك الأول — وبعدها تدخل أو تعمل حساب.</div>
    </div>

    <div style="margin:16px 16px 0">
      <div id="as-teacher" style="cursor:pointer;border-radius:20px;padding:18px 16px;display:flex;align-items:center;gap:14px;background:linear-gradient(160deg,rgba(231,201,126,.2),rgba(9,24,18,.94));border:1px solid rgba(231,201,126,.5)">
        <img src="assets/img/icons/sub.png" width="52" height="52" style="border-radius:14px" alt="">
        <div style="flex:1">
          <div style="font-size:14px;font-weight:900;color:#FFF6DE">مدرس</div>
          <div style="font-size:9px;color:#CFE0D8;margin-top:4px;line-height:1.8">كروت، طلاب، دفع، غياب، درجات، كتب وشهادات</div>
        </div>
        <div style="font-size:18px;color:#F4E2AE">›</div>
      </div>
    </div>

    <div style="margin:11px 16px 0">
      <div id="as-student" style="cursor:pointer;border-radius:20px;padding:18px 16px;display:flex;align-items:center;gap:14px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.12)">
        <img src="assets/img/icons/books.png" width="52" height="52" style="border-radius:14px" alt="">
        <div style="flex:1">
          <div style="font-size:14px;font-weight:900;color:#FFF6DE">طالب</div>
          <div style="font-size:9px;color:#9DB3A9;margin-top:4px;line-height:1.8">كارتك، مدفوعاتك، حضورك، درجاتك وكتبك</div>
        </div>
        <div style="font-size:18px;color:#9DB3A9">›</div>
      </div>
    </div>

    <div style="font-size:8.5px;color:#7E948B;text-align:center;margin:18px 26px;line-height:1.9">الطالب مجاني ١٠٠٪ — المدرس هو اللي بيدفع اشتراك الكارت.</div>`;

  $("#as-teacher").onclick = () => pick("teacher");
  $("#as-student").onclick = () => pick("student");
})();
