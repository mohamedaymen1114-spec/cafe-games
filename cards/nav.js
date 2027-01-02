// ============================================================
//  nav.js — شريط تنقل سفلي في شاشات المدرس
// ============================================================
(() => {
  const items = [
    { href: "index.html", label: "الرئيسية", icon: "assets/img/icons/assistant.png" },
    { href: "mycards.html", label: "كروتي", icon: "assets/img/icons/students.png" },
    { href: "students.html", label: "الطلاب", icon: "assets/img/icons/students.png" },
    { href: "attendance.html", label: "الغياب", icon: "assets/img/icons/attendance.png" },
    { href: "sub.html", label: "الاشتراك", icon: "assets/img/icons/sub.png" },
    { href: "finance.html", label: "المصاريف", icon: "assets/img/icons/finance.png" },
    { href: "books.html", label: "الكتب", icon: "assets/img/icons/books.png" },
    { href: "private.html", label: "كلام خاص", icon: "assets/img/icons/private.png" },
    { href: "settings.html", label: "الإعدادات", icon: "assets/img/icons/admin.png" }
  ];
  if (document.body.getAttribute("data-role") !== "teacher") return;
  const here = (location.pathname.split("/").pop() || "index.html");
  const bar = document.createElement("div");
  bar.id = "appnav";
  bar.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:60;display:flex;gap:4px;overflow-x:auto;padding:7px 10px;background:rgba(9,24,18,.92);backdrop-filter:blur(14px);border-top:1px solid rgba(231,201,126,.22)";
  bar.innerHTML = items.map(it => {
    const on = it.href === here;
    return `<a href="${it.href}" style="flex:0 0 auto;min-width:56px;text-decoration:none;text-align:center;padding:5px 6px;border-radius:11px;${on ? "background:rgba(231,201,126,.14);border:1px solid rgba(231,201,126,.4)" : "border:1px solid transparent"}">
      <img src="${it.icon}" width="22" height="22" style="display:block;margin:0 auto;border-radius:7px;opacity:${on ? 1 : .78}" alt="">
      <div style="font-size:8px;font-weight:700;margin-top:2px;color:${on ? "#F4E2AE" : "#9DB3A9"}">${it.label}</div></a>`;
  }).join("");
  document.body.appendChild(bar);
  document.body.style.paddingBottom = "74px";
})();
