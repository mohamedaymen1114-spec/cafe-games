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

window.EDU_CONFIG = {
  APP_NAME_AR: "حسابي",
  APP_NAME_EN: "HESABY",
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

  // Supabase — سيبها فاضية واشتغل محلي، واملاها لما المشروع يبقى جاهز
  // تسجيل الدخول بجوجل — حط الـClient ID هنا لما يبقى جاهز (Web client)
  google: {
    clientId: "",                 // ← فاضي مؤقتًا. لما يتحط، الدخول يشتغل
    redirectUri: "https://mohamedaymen1114-spec.github.io/cafe-games/hisabi/auth-callback.html",
    androidRedirect: "hisabi://auth",
    scope: "openid email profile"
  },

  supabaseUrl: "",
  supabaseAnonKey: "",

  currentMonth: "يناير",
  locale: "ar-EG"
};
