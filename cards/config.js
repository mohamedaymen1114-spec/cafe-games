// ============================================================
//  إعدادات التطبيق — الاسم واللون والأرقام من هنا
// ============================================================
// تنسيق الأرقام للعرض: 0111 249 4998
window.fmtPhone = function (n) {
  const d = String(n == null ? "" : n).replace(/\D/g, "");
  if (d.length === 11) return d.slice(0, 4) + " " + d.slice(4, 7) + " " + d.slice(7);
  if (d.length === 12 && d[0] === "2") return d.slice(1, 5) + " " + d.slice(5, 8) + " " + d.slice(8);
  return String(n == null ? "" : n);
};

// أفاتار: صورة من التليفون أو أيقونة SVG (ولد/بنت) أو أول حرف
window.avatarHTML = function (obj, size) {
  const px = size || 34;
  const a = (obj && obj.avatar) || {};
  const name = (obj && (obj.name || obj.student)) || "";
  if (a.type === "photo" && a.data) return `<img src="${a.data}" style="width:${px}px;height:${px}px;border-radius:${Math.round(px/3)}px;object-fit:cover;display:block">`;
  if (a.type === "boy" || a.type === "girl") {
    const hair = a.type === "girl"
      ? `<path d="M6 12c0-4 2.7-6.5 6-6.5S18 8 18 12v3c0 1-1 1.6-1.6.8-.6-.8-.4-2-.4-3 0-2.6-1.8-3.4-4-3.4S8 10.2 8 12.8c0 1 .2 2.2-.4 3C7 16.6 6 16 6 15z" fill="#E7C97E"/>`
      : `<path d="M7 9.5C7 6.4 9.2 4.5 12 4.5s5 1.9 5 5c0 .8-.2 1.5-.5 2.1-.4-.9-.6-1.6-1.6-2.1-1.2-.6-4.4-.6-5.6 0-1 .5-1.2 1.2-1.6 2.1-.3-.6-.7-1.3-.7-2.1z" fill="#E7C97E"/>`;
    return `<div style="width:${px}px;height:${px}px;border-radius:${Math.round(px/3)}px;background:rgba(255,255,255,.08);display:grid;place-items:center;flex:0 0 auto">
      <svg width="${Math.round(px*0.72)}" height="${Math.round(px*0.72)}" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="10" r="4.2" fill="#F4E2AE"/>
        <path d="M4.5 21c.6-3.6 3.7-5.6 7.5-5.6s6.9 2 7.5 5.6z" fill="#F4E2AE"/>
        ${hair}
      </svg></div>`;
  }
  return `<div class="mono" style="width:${px}px;height:${px}px;font-size:${Math.round(px/2.6)}px">${name ? name.trim()[0] : "؟"}</div>`;
};

window.EDU_CONFIG = {
  APP_NAME_AR: "Teacher Assistant",
  APP_NAME_EN: "TEACHER ASSISTANT",
  TAGLINE: "كل حاجة للكارت ده لوحده",

  // اللون الأساسي — بيتغيّر في مكان واحد
  primary: "#0F3B2C",
  primaryLight: "#17513C",
  gold: "#E7C97E",
  goldDeep: "#C9A25C",

  // أرقام الدفع الحقيقية
  payments: {
    vodafone: "01112494998",
    etisalat: "01113610936"
  },

  // الأسعار الافتراضية (بتتغيّر من لوحة الأدمن)
  prices: {
    cardMonthly: 1200,     // سعر الشهر للطالب
    extra10: 50,           // +10 طلاب
    monthPrice: 1200,
    packages: { "3 شهور": 3400, "6 شهور": 6600, "سنة": 12000 },
    earlyDiscount: 5,      // %
    lateFee: 2,            // %
    profitDefault: 24,     // %
    currency: "ج.م",
    minTopup: 100
  },

  // Supabase — السيرفر المجاني (خطة Free)
  supabaseUrl: "https://kliyczjgzuijzpmwawek.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtsaXljempnenVpanpwbXdhd2VrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg4NDM5MjYsImV4cCI6MjExNDQxOTkyNn0.60vicBdiB9f4v11bgAKsuvhVC20oI90sEDgP9RewDaU",
  sync: {
    url: "https://kliyczjgzuijzpmwawek.supabase.co",
    key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtsaXljempnenVpanpwbXdhd2VrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg4NDM5MjYsImV4cCI6MjExNDQxOTkyNn0.60vicBdiB9f4v11bgAKsuvhVC20oI90sEDgP9RewDaU"
  },

  // جروب التطبيق على واتساب — اللينك بيتحط هنا أول ما يتبعت (فاضي = اللوحة بتقول «قريب»)
  appGroup: "",

  // نسخة التطبيق — بتتقارن بـ latest_version اللي الأدمن بيحطها في app_config
  VERSION: "1.0.0",

  currentMonth: "يناير",
  locale: "ar-EG"
};

// رابط جروب التطبيق (فاضي لحد ما يتبعت اللينك الرسمي)
window.appGroupLink = function () {
  try { return (window.EDU_CONFIG && window.EDU_CONFIG.appGroup) || ""; } catch (e) { return ""; }
};

// نسخة التطبيق: الشل (APK/Capacitor) بيحط window.__APP_VERSION.
// لو مش موجود (متصفح/اختبار) بنرجع لنسخة الكود. المقارنة في شريط التحديث رقمية.
window.EDU_CONFIG.VERSION = (window.__APP_VERSION ? String(window.__APP_VERSION) : window.EDU_CONFIG.VERSION);
