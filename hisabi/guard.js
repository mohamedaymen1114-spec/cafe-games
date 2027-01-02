// ============================================================
//  guard.js — حماية الشاشات: الطالب ما يدخلش شاشات المدرس
//  الدور مربوط بالحساب (Auth)، والشاشات المدرسية معلمة بـdata-role
// ============================================================
(() => {
  const pageRole = document.body.getAttribute("data-role") || "teacher";
  const acc = (window.Auth && Auth.current && Auth.current()) || null;
  if (!acc) return;                       // لسه ما سجّلش دخول — الشاشة زي ما هي
  if (pageRole === "teacher" && acc.role === "student") { location.replace("student.html"); return; }
  if (pageRole === "student" && acc.role === "teacher") { location.replace("index.html"); }
})();
