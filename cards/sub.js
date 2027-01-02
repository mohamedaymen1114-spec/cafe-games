// ============================================================
//  sub.js — اشتراك الكارت الشهري (٥٠ جنيه) + العداد + طلب الدفع
//  السيرفر هو الحكم: paid_until · grace_until · active · days_left
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const CFG = window.EDU_CONFIG;
  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + (Store.settings().prices.currency || "ج.م");
  let busy = false;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1900);
  }

  const ORDER_AR = { pending: "بانتظار الموافقة", approved: "اتوافق عليه", rejected: "اترفض" };
  const ORDER_COLOR = { pending: "#F0DCA6", approved: "#9FE7C0", rejected: "#F0A7A7" };

  function stateOf(s) {
    if (!s.known) return { key: "unknown", title: "الكارت لسه مش مفعّل", sub: "ادفع أول شهر عشان الكارت يشتغل", color: "#F0DCA6" };
    if (s.active === null) return { key: "unknown", title: "الكارت لسه مش مفعّل", sub: "مفيش تاريخ اشتراك من السيرفر", color: "#F0DCA6" };
    if (s.active && (s.days_left === null || s.days_left > s.grace_days)) {
      return { key: "active", title: "الكارت شغال", sub: "لحد " + Store.subDate(s.paid_until), color: "#9FE7C0" };
    }
    if (s.active) {
      return { key: "grace", title: "فاضل " + Math.max(0, s.days_left) + " يوم مهلة", sub: "ادفع " + money(s.price) + " عشان الكارت يفضل شغال", color: "#F0DCA6" };
    }
    return { key: "suspended", title: "الاشتراك خلص", sub: "ادفع " + money(s.price) + " عشان الكارت يرجع شغال", color: "#F0A7A7" };
  }

  function render() {
    const s = Store.sub();
    const st = stateOf(s);
    const orders = (s.orders || []).slice().reverse();
    const days = (s.days_left === null || s.days_left === undefined) ? null : s.days_left;

    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>الاشتراك</h3><span class="more">${money(s.price)} في الشهر</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:15px;border-color:${st.key === "active" ? "rgba(127,211,168,.45)" : "rgba(231,201,126,.45)"}">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="flex:1">
            <div style="font-size:15px;font-weight:900;color:${st.color}">${st.title}</div>
            <div style="font-size:9.5px;color:#8CA69C;margin-top:4px">${st.sub}</div>
          </div>
          <div style="text-align:center;min-width:74px">
            <div class="num" style="font-size:${days === null ? 20 : 26}px;font-weight:900;color:${st.color}">${days === null ? "—" : days}</div>
            <div style="font-size:8px;color:#7E948B">${days === null ? "مفيش تاريخ" : "يوم متبقي"}</div>
          </div>
        </div>
        ${s.paid_until ? `<div class="gold-line" style="margin:12px 0"></div>
        <div class="between"><span style="font-size:9px;color:#8CA69C">آخر يوم مدفوع</span><span class="num" style="font-size:9.5px;color:#E4EEE8">${Store.subDate(s.paid_until)}</span></div>
        <div class="between" style="margin-top:6px"><span style="font-size:9px;color:#8CA69C">آخر يوم مهلة (${s.grace_days} أيام)</span><span class="num" style="font-size:9.5px;color:#E4EEE8">${Store.subDate(s.grace_until)}</span></div>` : ""}
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>ادفع الشهر</h3><span class="more">تحويل يدوي</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:14px">
        <div style="border-radius:14px;padding:12px;background:rgba(0,0,0,.32);border:1px dashed rgba(231,201,126,.3)">
          <div class="between"><span style="font-size:10px;color:#8CA69C">فودافون كاش</span><span class="num" dir="ltr" style="font-size:13px;font-weight:800;color:#F4E2AE;letter-spacing:1px">${fmtPhone(CFG.payments.vodafone)}</span></div>
          <div class="between" style="margin-top:9px"><span style="font-size:10px;color:#8CA69C">اتصالات كاش</span><span class="num" dir="ltr" style="font-size:13px;font-weight:800;color:#F4E2AE;letter-spacing:1px">${fmtPhone(CFG.payments.etisalat)}</span></div>
          <div class="between" style="margin-top:9px"><span style="font-size:10px;color:#8CA69C">المبلغ</span><span class="num" style="font-size:13px;font-weight:800;color:#FFF3D2">${money(s.price)}</span></div>
        </div>
        <div class="fld" style="margin-top:11px"><label>مرجع التحويل (اختياري)</label>
          <div class="in"><input id="note" placeholder="اسم المحوِّل أو رقم العملية"></div></div>
        <div class="fld"><label>صورة التحويل</label>
          <div class="in" id="proofpick" style="cursor:pointer">
            <span class="i i-plus"></span><span id="proofname" style="flex:1;color:#8CA69C;font-size:10px">ارفع صورة (jpg / png · لحد ٢ ميجا)</span>
          </div>
          <input type="file" id="prooffile" accept="image/jpeg,image/png,image/webp" style="display:none">
        </div>
        <div id="proofprev" style="margin-top:8px"></div>
        <div class="btn btn-gold" id="req" style="margin-top:8px;height:44px;border-radius:13px">
          <span class="i i-check"></span><span>${busy ? "بيتبعت…" : "بلّغ إنك حوّلت " + money(s.price)}</span>
        </div>
        <div style="font-size:8.5px;color:#7E948B;margin-top:8px;line-height:1.9">بعد ما تحوّل، ارفع صورة التحويل من هنا وبلّغ. الطلب بيفضل «بانتظار الموافقة» لحد ما الأدمن يأكده — والموافقة بتقدّم الشهر.</div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>طلباتك</h3><span class="more">${orders.length} طلب</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:4px 13px">
        ${orders.length ? orders.map(o => `<div style="display:flex;align-items:center;gap:9px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)">
          <div class="mono" style="background:${o.status === "approved" ? "linear-gradient(150deg,#8FE3B8,#5FC191)" : "rgba(255,255,255,.08)"}">ش</div>
          <div style="flex:1">
            <div style="font-size:10.5px;font-weight:700;color:#E4EEE8">شهر ${money((Number(o.amount_piasters) || 0) / 100)}</div>
            <div style="font-size:8px;color:#8CA69C;margin-top:2px">${o.note ? String(o.note).slice(0, 40) : "من غير مرجع"}</div>
          </div>
          <div style="font-size:8.5px;font-weight:800;color:${ORDER_COLOR[o.status] || "#8CA69C"}">${ORDER_AR[o.status] || o.status}</div>
        </div>`).join("") : `<div style="padding:16px;text-align:center;font-size:10px;color:#8CA69C">مفيش طلبات لسه</div>`}
      </div>`;

    let picked = null;
    const pick = $("#proofpick"), file = $("#prooffile");
    pick.onclick = () => file.click();
    file.onchange = e => {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) { toast("الصورة أكبر من ٢ ميجا"); return; }
      picked = f;
      $("#proofname").textContent = f.name;
      const url = URL.createObjectURL(f);
      $("#proofprev").innerHTML = `<img src="${url}" style="width:100%;border-radius:12px;border:1px solid rgba(231,201,126,.3)">`;
    };

    $("#req").onclick = async () => {
      if (busy) return;
      busy = true; render();
      const note = ($("#note") && $("#note").value || "").trim();
      let path = null;
      if (picked && typeof Hisabi !== "undefined" && Hisabi.uploadProof) {
        const up = await Hisabi.uploadProof(picked);
        if (up && up.error) { busy = false; toast("الصورة ما اترفعتش — " + up.error); return render(); }
        path = up && up.path;
      }
      const r = await Store.requestMonth(note, path);
      busy = false;
      if (!r || r.error) {
        toast(r && r.error === "SUBSCRIPTION_REQUIRED" ? "تأكد من الاشتراك" : "مش قادر أبعت الطلب — " + ((r && r.error) || "جرّب تاني"));
        return render();
      }
      toast("تم إرسال الطلب، سيتم الموافقة من يوم لثلاثة أيام");
      render();
    };
  }

  render();
  if (Store.refreshSub) Store.refreshSub().then(() => render()).catch(() => {});
})();
