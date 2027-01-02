// ============================================================
//  login.js — واجهة الحساب: دخول / تسجيل / نسيت الباسورد / دور
//  كله محلي وأوفلاين. جوجل مكانه موجود والربط من شل الأندرويد.
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  let tab = "login";      // login | signup | forgot

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }
  const masterCode = () => (Store.settings().security && Store.settings().security.resetCode) || "1234";

  function render() {
    const acc = Auth.current();

    if (acc && !acc.role) {
      screen.innerHTML = `
        <div class="sect" style="margin:4px 20px 8px 20px"><h3>إنت مين؟</h3><span class="more">${acc.name}</span></div>
        <div class="panel" style="margin:0 16px;padding:14px">
          <div style="font-size:10px;color:#8CA69C;line-height:1.9">الدور بيتحفظ على الحساب نفسه، مش على الجهاز — يعني لو دخلت من جهاز تاني هتلاقيه زي ما هو.</div>
          <div style="display:flex;gap:9px;margin-top:12px">
            <div class="tab" id="r-teacher" style="padding:14px 6px"><div style="font-size:18px">▤</div><div style="margin-top:5px">مدرس</div></div>
            <div class="tab" id="r-student" style="padding:14px 6px"><div style="font-size:18px">✎</div><div style="margin-top:5px">طالب</div></div>
          </div>
        </div>`;
      $("#r-teacher").onclick = () => { Auth.setRole("teacher"); toast("اتحفظ: مدرس"); render(); };
      $("#r-student").onclick = () => { Auth.setRole("student"); toast("اتحفظ: طالب"); render(); };
      return;
    }

    if (acc) {
      screen.innerHTML = `
        <div class="sect" style="margin:4px 20px 8px 20px"><h3>حسابك</h3><span class="more">${acc.role === "teacher" ? "مدرس" : "طالب"}</span></div>
        <div class="panel" style="margin:0 16px;padding:14px">
          <div style="display:flex;align-items:center;gap:11px">
            <div class="mono" style="width:40px;height:40px;font-size:15px">${acc.name.trim()[0] || "؟"}</div>
            <div style="flex:1">
              <div style="font-size:13px;font-weight:800;color:#FFF6DE">${acc.name}</div>
              <div class="num" dir="ltr" style="font-size:10px;color:#8CA69C;margin-top:2px">${fmtPhone(acc.phone)}</div>
            </div>
          </div>
          <div class="gold-line" style="margin:12px 0"></div>
          <div style="display:flex;justify-content:space-between;font-size:9px;color:#8CA69C">
            <span>الباسورد محفوظ مشفّر (hash + salt)</span>
            <span class="num">${acc.id}</span>
          </div>
          <div class="gbtn" id="g" style="margin-top:12px">
            <span style="font-weight:900;color:#4285F4">G</span><span>${acc.google && acc.google.pending ? "جوجل: مربوط من التطبيق (لسه)" : "اربط حساب جوجل"}</span>
          </div>
          <div style="display:flex;gap:8px;margin-top:10px">
            <div class="btn btn-ghost" id="role" style="flex:1;height:40px;border-radius:12px"><span>تغيير الدور</span></div>
            <div class="btn btn-ghost" id="out" style="flex:1;height:40px;border-radius:12px"><span>خروج</span></div>
          </div>
          <div class="note">الدخول شغال من غير نت خالص. جوجل بيفتح بس لما يكون في نت، وبيتربط من التطبيق نفسه (جوجل بيمنع تسجيل الدخول جوه WebView).</div>
        </div>`;
      $("#g").onclick = () => { Auth.linkGoogle(""); toast("مكان جوجل محفوظ — الربط من التطبيق بعدين"); render(); };
      $("#role").onclick = () => { Auth.setRole(null); render(); };
      $("#out").onclick = () => { Auth.logout(); toast("خرجت"); render(); };
      return;
    }

    screen.innerHTML = `
      <div class="tabs">
        <div class="tab ${tab === "login" ? "on" : ""}" data-t="login">دخول</div>
        <div class="tab ${tab === "signup" ? "on" : ""}" data-t="signup">حساب جديد</div>
        <div class="tab ${tab === "forgot" ? "on" : ""}" data-t="forgot">نسيت الباسورد</div>
      </div>
      <div class="panel" style="margin:0 16px;padding:14px">
        ${tab === "signup" ? `<div class="fld"><label>الاسم</label><div class="in"><input id="nm" placeholder="اسمك"></div></div>` : ""}
        <div class="fld"><label>رقم التليفون</label><div class="in"><input id="ph" dir="ltr" inputmode="numeric" placeholder="01xxxxxxxxx"></div></div>
        ${tab === "forgot" ? `<div class="fld"><label>كود إعادة التعيين (من المدرس/الأدمن)</label><div class="in"><input id="code" dir="ltr" inputmode="numeric" placeholder="----"></div></div>` : ""}
        <div class="fld"><label>${tab === "forgot" ? "الباسورد الجديد" : "الباسورد"}</label><div class="in"><input id="pw" type="password" placeholder="6 حروف على الأقل"></div></div>
        <div class="btn btn-gold" id="go" style="margin-top:6px;height:44px;border-radius:13px">
          <span class="i i-check"></span><span>${tab === "login" ? "دخول" : tab === "signup" ? "اعمل حساب" : "غيّر الباسورد"}</span>
        </div>
        ${tab !== "forgot" ? `<div class="gbtn" id="g" style="margin-top:10px"><span style="font-weight:900;color:#4285F4">G</span><span>سجّل بجوجل</span></div>` : ""}
        <div class="note">${tab === "forgot"
          ? "كود إعادة التعيين بيجي من المدرس/الأدمن. الباسورد الجديد بيتخزن مشفّر على الجهاز."
          : "الحساب والبيانات على الجهاز — الدخول شغال من غير نت. الباسورد بيتخزن hash + salt، مش نص صريح."}</div>
      </div>`;

    screen.querySelectorAll("[data-t]").forEach(el => el.onclick = () => { tab = el.dataset.t; render(); });
    const g = $("#g");
    if (g) g.onclick = () => toast("جوجل بيتربط من التطبيق نفسه بعدين — محتاج نت");
    $("#go").onclick = () => {
      const phone = $("#ph").value, pw = $("#pw").value;
      if (tab === "login") {
        const r = Auth.login({ phone, pass: pw });
        if (r.error) return toast(r.error);
        toast("أهلاً " + r.account.name); render(); return;
      }
      if (tab === "signup") {
        const r = Auth.signup({ phone, pass: pw, name: $("#nm").value });
        if (r.error) return toast(r.error);
        toast("اتعمل الحساب"); render(); return;
      }
      const r = Auth.resetPass({ phone, code: $("#code").value, pass: pw, masterCode: masterCode() });
      if (r.error) return toast(r.error);
      toast("الباسورد اتغيّر — سجّل دخول");
      tab = "login"; render();
    };
  }

  render();
})();
