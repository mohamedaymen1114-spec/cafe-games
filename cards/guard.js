// ============================================================
//  guard.js — حماية الشاشات: الطالب ما يدخلش شاشات المدرس
//  الدور مربوط بالحساب (Auth)، والشاشات المدرسية معلمة بـdata-role
// ============================================================
(() => {
  const pageRole = document.body.getAttribute("data-role") || "teacher";
  const A = (typeof Auth !== "undefined") ? Auth : null;   // Auth معرّف بـconst مش على window
  const acc = (A && A.current()) || null;
  if (!acc) { location.replace("login.html"); return; }   // مش مسجّل دخول → شاشة الدخول
  if (pageRole === "teacher" && acc.role === "student") { location.replace("student.html"); return; }
  if (pageRole === "student" && acc.role === "teacher") { location.replace("index.html"); }
})();
