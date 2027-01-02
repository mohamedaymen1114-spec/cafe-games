// ============================================================
//  admin-ai.js — المساعد الذكي (قواعد، مش نموذج لغوي)
//  بيفهم أوامر عربي محددة، بينفّذها فعلاً على بيانات الكارت،
//  وبيسأل تأكيد قبل أي تغيير مهم. مفيش أي اتصال بالنت.
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const $ = s => document.querySelector(s);
  const log = $("#log");
  const S = () => Store.settings();
  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + (S().prices.currency || "ج.م");
  const MONTHS = Store.MONTHS;

  const AR_D = "٠١٢٣٤٥٦٧٨٩", FA_D = "۰۱۲۳۴۵۶۷۸۹";
  const N = s => String(s || "")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, d => AR_D.indexOf(d))
    .replace(/[۰-۹]/g, d => FA_D.indexOf(d))
    .replace(/[^\w\u0600-\u06FF\s]/g, " ")
    .replace(/\s+/g, " ").trim().toLowerCase();

  const has = (t, arr) => arr.some(w => t.indexOf(N(w)) >= 0);
  const nums = t => (t.match(/\d+/g) || []).map(Number);
  const monthIn = t => MONTHS.find(m => t.indexOf(N(m)) >= 0) || null;

  const COLORS = {
    "اخضر": "#0F3B2C", "خضرا": "#0F3B2C", "ذهبي": "#8C6320", "اصفر": "#7A5B12",
    "ازرق": "#12395C", "احمر": "#5C1F1A", "بنفسجي": "#3A1F5C", "اسود": "#111827",
    "بني": "#4A2F1B"
  };

  let pending = null;   // إجراء مستني تأكيد

  // ---------- رسم ----------
  function add(who, html) {
    const d = document.createElement("div");
    d.className = "msg " + who;
    d.innerHTML = html;
    log.insertBefore(d, document.getElementById("spacer"));
    d.scrollIntoView({ block: "end" });
    const sp = document.getElementById("spacer");
    if (sp) sp.scrollIntoView({ block: "end" });
    return d;
  }
  function say(html) { add("bot", html); }
  function ask(html) { add("user", html); }

  // ---------- أوامر ----------
  const HELP = `أقدر أفهم الأوامر دي:<br>
    · <b>كلم المتأخرين في السداد</b><br>
    · <b>ابعت للكل / للمدرسين / للطلاب</b><br>
    · <b>مين غاب النهارده</b> · <b>مين غاب من المتفوقين</b><br>
    · <b>مين بعت صورة مرتين</b><br>
    · <b>مين لسه ما دفعش يناير</b> · <b>نسبة التحصيل</b><br>
    · <b>زوّد سعر الكارت ١٠٠</b> · <b>غيّر اللون لأزرق</b><br>
    · <b>مين محتاج شهادة</b>`;

  const waList = (students, text) => students.map(s => `<div class="row">
      <span style="flex:1">${s.name}</span>
      <a href="https://wa.me/2${String(s.phone).replace(/\s/g, "")}?text=${encodeURIComponent(text + " — " + s.name.split(" ")[0])}" target="_blank" rel="noopener"
         style="text-decoration:none;font-size:8.5px;padding:4px 8px;border-radius:8px;background:rgba(37,211,102,.16);border:1px solid rgba(37,211,102,.4);color:#9BE8BC">واتساب</a>
    </div>`).join("");

  function run(raw) {
    const t = N(raw);
    if (!t) return say("اكتب الأمر الأول 🙂");

    // تأكيد
    if (pending) {
      if (has(t, ["ايوة", "ايوه", "ايوا", "تمام", "نفذ", "موافق", "اه", "اكد", "ماشي", "ينفع"])) {
        const p = pending; pending = null;
        return say(p.run());
      }
      if (has(t, ["لا", "الغاء", "بلاش", "مش دلوقتي", "خلاص"])) {
        pending = null;
        return say("تمام، لغيت. مفيش حاجة اتغيّرت.");
      }
      say("لسه مستني تأكيد: <b>" + pending.desc + "</b> — أيوة ولا لأ؟");
      return;
    }

    // مين بعت صورة مرتين
    if (has(t, ["مكرر", "مرتين", "نفس الصوره", "صوره مكرره"])) {
      const reqs = Store.requests();
      const dup = reqs.filter(r => Store.duplicateProof(r.proof) > 1);
      if (!dup.length) return say("مفيش صور تحويل مكررة في الكارت ده.");
      return say(`في <b>${dup.length}</b> طلب بنفس صورة التحويل:<br>` +
        dup.map(r => `<div class="row"><span style="flex:1">${r.student} · ${money(r.amount)}</span><span class="num" style="font-size:8.5px;color:#F0A08B">${r.id}</span></div>`).join("") +
        `<div style="margin-top:6px;color:#8CA69C;font-size:9px">راجعهم من طابور الطلبات قبل ما تقبل أي واحد فيهم.</div>`);
    }

    // غياب
    if (has(t, ["غاب", "غياب", "مش حاضر"])) {
      const abs = Store.absentToday();
      const top = has(t, ["متفوق", "المتفوقين", "شاطر"]);
      const list = top ? abs.filter(s => Store.paidCount(s.id) >= 4) : abs;
      if (!list.length) return say(top ? "مفيش حد من المتفوقين غاب النهارده." : "مفيش غياب متسجّل النهارده.");
      return say(`غاب النهارده <b>${list.length}</b>${top ? " من المتفوقين" : ""}:` +
        list.map(s => `<div class="row"><span style="flex:1">${s.name}</span><span style="font-size:8.5px;color:#8CA69C">مدفوع ${Store.paidCount(s.id)}/12</span></div>`).join("") +
        `<div style="margin-top:6px;color:#8CA69C;font-size:9px">الرسالة الشخصية دي تتبعت على الخاص بس.</div>`);
    }

    // نسبة التحصيل
    if (has(t, ["نسبه التحصيل", "التحصيل", "نسبه الدفع"])) {
      const rate = Store.collectionRate();
      return say(`نسبة التحصيل في ${Store.card().name}: <b>${rate}%</b><br>
        اتحصّل <b>${money(Store.collectedYtd())}</b> من المتوقع <b>${money(Store.expectedYtd())}</b><br>
        <span style="color:#8CA69C;font-size:9px">على ${Store.students().length} طالب لحد ${CFG.currentMonth}</span>`);
    }

    // شهادات
    if (has(t, ["شهاده", "شهادات"])) {
      const due = Store.certificateDue();
      if (!due.length) return say("مفيش طالب خلّص كل شهور السنة لحد دلوقتي.");
      return say(`<b>${due.length}</b> طالب مستحقين شهادة:` +
        due.map(s => `<div class="row"><span style="flex:1">${s.name}</span><span style="font-size:8.5px;color:#7FD3A8">مدفوع ${Store.paidCount(s.id)}/12</span></div>`).join("") +
        `<div style="margin-top:6px;color:#8CA69C;font-size:9px">الشهادات في شاشة «الشهادات».</div>`);
    }

    // سعر الكارت
    if (has(t, ["سعر", "السعر"]) && has(t, ["زود", "زودلي", "قلل", "نزل", "خلي", "غير", "خفض", "ارفع"])) {
      const cur = Store.card().fee;
      const n = nums(t)[0];
      const up = has(t, ["زود", "ارفع"]);
      if (!n) return say(`سعر الكارت دلوقتي <b>${money(cur)}</b>. اكتب مثلاً: زوّد سعر الكارت ١٠٠`);
      let target;
      if (has(t, ["خلي", "خليه", "بقى"]) && n > 100) target = n;
      else target = up ? cur + n : cur - n;
      if (target <= 0) return say("السعر مش ينفع يبقى صفر أو أقل.");
      pending = {
        desc: `سعر الكارت من ${money(cur)} لـ ${money(target)}`,
        run: () => {
          Store.setCardFee(target);
          const pr = S().prices; pr.cardMonthly = target;
          Store.saveSettings({ prices: pr });
          return `اتعمل ✔ سعر كارت <b>${Store.card().name}</b> بقى <b>${money(target)}</b>، وكل الحسابات اتحدّثت.`;
        }
      };
      return say(`هغيّر سعر الكارت من <b>${money(cur)}</b> لـ <b>${money(target)}</b>.<br>متأكد؟ (أيوة / لأ)`);
    }

    // اللون
    if (has(t, ["اللون", "لون"])) {
      const name = Object.keys(COLORS).find(c => t.indexOf(N(c)) >= 0);
      if (!name) return say("أي لون؟ عندي: أخضر، ذهبي، أزرق، أحمر، بنفسجي، أسود، بني.");
      const hex = COLORS[name];
      pending = {
        desc: `تغيير اللون الأساسي لـ ${name}`,
        run: () => {
          const b = S().branding; b.primary = hex;
          Store.saveSettings({ branding: b });
          document.documentElement.style.setProperty("--primary", hex);
          return `اتعمل ✔ اللون الأساسي بقى <b>${name}</b> (${hex}) في كل الشاشات.`;
        }
      };
      return say(`هغيّر اللون الأساسي لـ <b>${name}</b>.<br>متأكد؟ (أيوة / لأ)`);
    }

    // متأخرين / ما دفعش
    if (has(t, ["متاخر", "ما دفعش", "مش دافع", "لسه ما دفع", "مدفعوش", "السداد"])) {
      const m = monthIn(t) || CFG.currentMonth;
      const list = Store.debtors(m);
      if (!list.length) return say(`كل الطلاب دفعوا ${m} ✔`);
      const msg = "أهلاً، فاضل اشتراك " + m + " (" + money(Store.card().fee) + "). تحب أبعتهالك فودافون كاش؟";
      return say(`<b>${list.length}</b> لسه ما دفعوش ${m} — إجمالي <b>${money(list.length * Store.card().fee)}</b>:<br>
        ${waList(list, msg)}
        <div style="margin-top:7px;color:#8CA69C;font-size:9px">دي رسايل شخصية — على الخاص بس. مفيش إرسال تلقائي: كل ضغطة بتبعت لطالب واحد.</div>`);
    }

    // ابعت للكل / للطلاب / للمدرسين
    if (has(t, ["ابعت", "بعت", "رساله", "رسالة"]) && has(t, ["للكل", "للطلاب", "للمدرسين", "الجميع"])) {
      const target = has(t, ["للمدرسين"]) ? "المدرسين" : has(t, ["للكل", "الجميع"]) ? "الكل" : "الطلاب";
      const count = target === "المدرسين" ? 1 : Store.students().length;
      const body = (raw.split(":").slice(1).join(":") || "").trim();
      return say(`هبعت لـ <b>${count}</b> ${target}${body ? `:<br><b>${body}</b>` : " — بس محتاج نص الرسالة (اكتبها بعد نقطتين)."}<br>
        <span style="color:#8CA69C;font-size:9px">مفيش إرسال جماعي تلقائي. جهّزت الرسالة، وإنت اللي بتبعت من شاشة «اكتب وانشر» أو واتساب — كل مستلم لوحده.</span>`);
    }

    if (has(t, ["بتعرف", "ساعدني", "الاوامر", "تعمل ايه", "مساعدة"])) return say(HELP);

    return say(`مش فاهم الأمر ده 🤔<br><span style="color:#8CA69C;font-size:9.5px">جرّب واحد من دول:</span><br>` + HELP);
  }

  // ---------- التشغيل ----------
  const CHIPS = [
    "كلم المتأخرين في السداد",
    "مين غاب النهارده",
    "مين بعت صورة مرتين",
    "نسبة التحصيل",
    "مين محتاج شهادة",
    "زوّد سعر الكارت ١٠٠"
  ];
  $("#chips").innerHTML = CHIPS.map(c => `<div class="chip2" data-c="${c}">${c}</div>`).join("");
  $("#chips").querySelectorAll("[data-c]").forEach(el => el.onclick = () => { send(el.dataset.c); });

  function send(v) {
    const val = (v != null ? v : $("#cmd").value || "").trim();
    if (!val) return;
    ask(val);
    $("#cmd").value = "";
    setTimeout(() => run(val), 220);
  }
  $("#send").onclick = () => send();
  $("#cmd").addEventListener("keydown", e => { if (e.key === "Enter") send(); });

  say(`أهلاً 👋 أنا مساعد لوحة الأدمن — شغال من غير نت ومن غير أي مفتاح.<br>
    كارت <b>${Store.card().name}</b> · ${Store.students().length} طالب · ${money(Store.card().fee)} الشهر<br><br>` + HELP);
})();
