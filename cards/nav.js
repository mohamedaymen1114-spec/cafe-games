// ============================================================
//  nav.js — شريط تنقل سفلي ثابت: ٥ أساسيين + «المزيد»
//  كله جوه عرض الشاشة، مفيش سحب أفقي
// ============================================================
(() => {
  const main = [
    { href: "index.html", label: "الرئيسية", icon: "assets/img/icons/assistant.png" },
    { href: "mycards.html", label: "كروتي", icon: "assets/img/icons/students.png" },
    { href: "students.html", label: "الطلاب", icon: "assets/img/icons/attendance.png" },
    { href: "today.html", label: "يومك", icon: "assets/img/icons/ratings.png" }
  ];
  const more = [
    { href: "attendance.html", label: "الغياب", icon: "assets/img/icons/attendance.png" },
    { href: "sub.html", label: "الاشتراك", icon: "assets/img/icons/sub.png" },
    { href: "finance.html", label: "المصاريف", icon: "assets/img/icons/finance.png" },
    { href: "books.html", label: "الكتب", icon: "assets/img/icons/books.png" },
    { href: "private.html", label: "كلام خاص", icon: "assets/img/icons/private.png" },
    { href: "certificates.html", label: "الشهادات", icon: "assets/img/icons/certificates.png" },
    { href: "ratings.html", label: "التقييمات", icon: "assets/img/icons/ratings.png" },
    { href: "posts.html", label: "اكتب وانشر", icon: "assets/img/icons/posts.png" },
    { href: "topup.html", label: "شحن الرصيد", icon: "assets/img/icons/topup.png" },
    { href: "settings.html", label: "الإعدادات", icon: "assets/img/icons/admin.png" }
  ];
  if (document.body.getAttribute("data-role") !== "teacher") return;
  const here = (location.pathname.split("/").pop() || "index.html");
  const inMore = more.some(m => m.href === here);

  const bar = document.createElement("div");
  bar.id = "appnav";
  bar.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:60;display:flex;gap:2px;padding:6px 6px;background:rgba(9,24,18,.94);backdrop-filter:blur(14px);border-top:1px solid rgba(231,201,126,.22);width:100%;box-sizing:border-box";

  const item = (it, on) => `<a href="${it.href}" style="flex:1 1 0;min-width:0;text-decoration:none;text-align:center;padding:5px 2px;border-radius:10px;${on ? "background:rgba(231,201,126,.14);border:1px solid rgba(231,201,126,.4)" : "border:1px solid transparent"}">
      <img src="${it.icon}" width="20" height="20" style="display:block;margin:0 auto;border-radius:6px;opacity:${on ? 1 : .75}" alt="">
      <div style="font-size:7.5px;font-weight:700;margin-top:2px;color:${on ? "#F4E2AE" : "#9DB3A9"};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${it.label}</div></a>`;

  bar.innerHTML = main.map(it => item(it, it.href === here)).join("") +
    `<div id="more-btn" style="flex:1 1 0;min-width:0;text-align:center;padding:5px 2px;border-radius:10px;cursor:pointer;${inMore ? "background:rgba(231,201,126,.14);border:1px solid rgba(231,201,126,.4)" : "border:1px solid transparent"}">
      <div style="font-size:15px;line-height:20px;color:${inMore ? "#F4E2AE" : "#9DB3A9"}">⋯</div>
      <div style="font-size:7.5px;font-weight:700;margin-top:2px;color:${inMore ? "#F4E2AE" : "#9DB3A9"}">المزيد</div></div>`;
  document.body.appendChild(bar);
  document.body.style.paddingBottom = "68px";

  // شيت «المزيد»
  const sheet = document.createElement("div");
  sheet.id = "more-sheet";
  sheet.style.cssText = "position:fixed;inset:0;z-index:70;display:none;align-items:flex-end;background:rgba(0,0,0,.55)";
  sheet.innerHTML = `<div style="width:100%;max-height:76%;overflow-y:auto;background:linear-gradient(180deg,#0D2A1F,#081812);border-top:1px solid rgba(231,201,126,.35);border-radius:20px 20px 0 0;padding:12px 12px 22px">
    <div style="width:38px;height:4px;border-radius:3px;background:rgba(255,255,255,.25);margin:0 auto 12px"></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
      ${more.map(it => `<a href="${it.href}" style="text-decoration:none;text-align:center;padding:11px 6px;border-radius:13px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)">
        <img src="${it.icon}" width="26" height="26" style="display:block;margin:0 auto;border-radius:8px" alt="">
        <div style="font-size:8.5px;font-weight:700;color:#CFE0D8;margin-top:5px">${it.label}</div></a>`).join("")}
    </div>
  </div>`;
  document.body.appendChild(sheet);
  document.getElementById("more-btn").onclick = () => { sheet.style.display = "flex"; };
  sheet.onclick = e => { if (e.target === sheet) sheet.style.display = "none"; };
})();
