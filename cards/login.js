// ============================================================
//  login.js — واجهة الحساب: دخول / تسجيل / نسيت الباسورد / دور
//  كله محلي وأوفلاين. جوجل مكانه موجود والربط من شل الأندرويد.
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  let tab = "login";      // login | signup | forgot
  const RKEY = "educards.role.v1";
  const pickedRole = () => { try { const r = localStorage.getItem(RKEY); return (r === "teacher" || r === "student") ? r : null; } catch (e) { return null; } };
  const setPickedRole = r => { try { localStorage.setItem(RKEY, r); } catch (e) {} };

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }
  function avatarHTMLLocal(acc, size) {
    const a = (acc && acc.avatar) || {};
    const px = size || 40;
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
    const icon = (acc && acc.name ? acc.name.trim()[0] : "؟");
    return `<div class="mono" style="width:${px}px;height:${px}px;font-size:${Math.round(px/2.6)}px">${icon}</div>`;
  }

  const masterCode = () => (Store.settings().security && Store.settings().security.resetCode) || "1234";

  function render() {
    const acc = Auth.current();

    if (acc && !acc.role && pickedRole()) { Auth.setRole(pickedRole()); return render(); }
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
      $("#r-teacher").onclick = () => { Auth.setRole("teacher"); toast("اتحفظ: مدرس"); setTimeout(() => location.replace("index.html"), 350); };
      $("#r-student").onclick = () => { Auth.setRole("student"); toast("اتحفظ: طالب"); setTimeout(() => location.replace("student.html"), 350); };
      return;
    }

    if (acc) {
      setTimeout(() => {
        const dest = acc.role === "student" ? "student.html" : "index.html";
        if (location.pathname.indexOf(dest.split(".")[0]) < 0) location.replace(dest);
      }, 1200);
      screen.innerHTML = `
        <div class="sect" style="margin:4px 20px 8px 20px"><h3>حسابك</h3><span class="more">${acc.role === "teacher" ? "مدرس" : "طالب"}</span></div>
        <div style="margin:0 16px 10px">
          <div class="btn btn-gold" id="enter" style="height:46px;border-radius:13px">
            <span>${acc.role === "student" ? "ادخل على كارتي" : "ادخل التطبيق"}</span>
          </div>
        </div>
        <div class="panel" style="margin:0 16px;padding:14px">
          <div style="display:flex;align-items:center;gap:11px">
            <div id="av">${avatarHTML(acc, 44)}</div>
            <div style="flex:1">
              <div style="font-size:13px;font-weight:800;color:#FFF6DE">${acc.name}</div>
              <div class="num" dir="ltr" style="font-size:10px;color:#8CA69C;margin-top:2px">${fmtPhone(acc.phone)}</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;margin-top:12px">
            <a href="topup.html" style="flex:1;text-decoration:none">
              <div style="border-radius:13px;padding:9px;text-align:center;background:rgba(231,201,126,.14);border:1px solid rgba(231,201,126,.45)">
                <div style="font-size:8px;color:#8CA69C">الرصيد</div>
                <div class="num" style="font-size:14px;font-weight:900;color:#F4E2AE">${(Number(Store.wallet ? Store.wallet() : 0) || 0).toLocaleString("en-US")} ج.م</div>
              </div>
            </a>
            <a href="newcard.html" style="flex:1;text-decoration:none">
              <div style="border-radius:13px;padding:9px;text-align:center;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16)">
                <div style="font-size:8px;color:#8CA69C">كارت</div>
                <div style="font-size:11px;font-weight:900;color:#E4EEE8;margin-top:2px">إنشاء كارت جديد</div>
              </div>
            </a>
          </div>
          <div class="gold-line" style="margin:12px 0"></div>
          <div style="display:flex;justify-content:space-between;font-size:9px;color:#8CA69C">
            <span>الباسورد محفوظ مشفّر (hash + salt)</span>
            <span class="num">${acc.id}</span>
          </div>
          <div style="margin-top:12px;font-size:9.5px;color:#8CA69C">صورتك</div>
          <div style="display:flex;gap:7px;margin-top:7px;align-items:center">
            <div class="tab" data-av="photo" style="flex:0 0 auto;padding:8px 11px">صورة من التليفون</div>
            <div class="tab ${acc.avatar && acc.avatar.type === "boy" ? "on" : ""}" data-av="boy" style="flex:0 0 auto;padding:8px 11px">ولد</div>
            <div class="tab ${acc.avatar && acc.avatar.type === "girl" ? "on" : ""}" data-av="girl" style="flex:0 0 auto;padding:8px 11px">بنت</div>
            <div class="tab" data-av="initial" style="flex:0 0 auto;padding:8px 11px">الحرف</div>
          </div>
          <input type="file" id="avfile" accept="image/*" style="display:none">
          <div class="gbtn" id="g" style="margin-top:12px">
            <span style="font-weight:900;color:#4285F4">G</span><span>${acc.google && acc.google.pending ? "جوجل: مربوط من التطبيق (لسه)" : "اربط حساب جوجل"}</span>
          </div>
          <div style="display:flex;gap:8px;margin-top:10px">
            <div class="btn btn-ghost" id="role" style="flex:1;height:40px;border-radius:12px"><span>تغيير الدور</span></div>
            <div class="btn btn-ghost" id="out" style="flex:1;height:40px;border-radius:12px"><span>خروج</span></div>
          </div>
          <a href="settings.html" style="display:block;text-decoration:none;margin-top:8px">
            <div class="btn btn-ghost" style="height:40px;border-radius:12px"><span class="i i-gear"></span><span>الإعدادات</span></div>
          </a>
          <div style="display:none">
          </div>
          <div class="note">الدخول شغال من غير نت خالص. جوجل بيفتح بس لما يكون في نت، وبيتربط من التطبيق نفسه (جوجل بيمنع تسجيل الدخول جوه WebView).</div>
        </div>`;
      screen.querySelectorAll("[data-av]").forEach(el => el.onclick = () => {
        const t = el.dataset.av;
        if (t === "photo") return $("#avfile").click();
        Auth.setAvatar({ type: t }); toast("اتحفظت الصورة"); render();
      });
      $("#avfile").onchange = e => {
        const f = e.target.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement("canvas");
            const s2 = 200 / Math.max(img.width, img.height);
            c.width = Math.round(img.width * s2); c.height = Math.round(img.height * s2);
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            Auth.setAvatar({ type: "photo", data: c.toDataURL("image/jpeg", 0.8) });
            toast("اتحفظت صورتك على الجهاز"); render();
          };
          img.src = r.result;
        };
        r.readAsDataURL(f);
      };
      const syncAvatar = av => {
        const st = Store.studentByPhone(acc.phone);
        if (st) Store.setStudentAvatar(st.id, av);
      };
      if (acc.avatar) syncAvatar(acc.avatar);
      $("#g").onclick = () => { Auth.linkGoogle(""); toast("مكان جوجل محفوظ — الربط من التطبيق بعدين"); render(); };
      $("#enter").onclick = () => location.replace(acc.role === "student" ? "student.html" : "index.html");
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
      ${pickedRole() ? `<div style="margin:0 16px 10px;display:flex;align-items:center;gap:8px;border-radius:12px;padding:9px 12px;background:rgba(231,201,126,.12);border:1px solid rgba(231,201,126,.4)">
        <span style="font-size:9.5px;color:#F0DCA6;flex:1">بتدخل كـ${pickedRole() === "student" ? "طالب" : "مدرس"}</span>
        <a href="start.html" style="text-decoration:none;font-size:8.5px;color:#9DB3A9">تغيير</a>
      </div>` : ""}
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
        toast("أهلاً " + r.account.name);
        if (!r.account.role) { render(); return; }          // لسه بيختار دوره
        setTimeout(() => location.replace("index.html"), 300);
        render(); return;
      }
      if (tab === "signup") {
        const r = Auth.signup({ phone, pass: pw, name: $("#nm").value });
        if (r.error) return toast(r.error);
        const role = pickedRole();
        if (role) {
          Auth.setRole(role);
          toast("اتعمل الحساب");
          setTimeout(() => location.replace(role === "student" ? "student.html" : "index.html"), 300);
          return;
        }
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
