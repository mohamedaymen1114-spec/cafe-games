// ============================================================
//  join.js — الطالب يدوّر على كارت ويطلب انضمام (بموافقة المدرس)
//  السيرفر: search_cards(p_term) · request_join(card_code,name,phone) · join_status(request_id)
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const K = window.CardKit;
  const esc = K.esc;

  let term = "";
  let results = null;      // null = لسه ما دورناش
  let busy = false;
  let pending = null;      // { card, id }
  let pick = null;         // الكارت اللي بنطلب انضمام له

  function toast(t) {
    const el = $("#toast"); if (!el) return;
    el.textContent = t; el.classList.add("on");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 2000);
  }

  const stars = n => {
    const v = Math.round(Number(n) || 0);
    return v ? "★".repeat(Math.max(0, Math.min(5, v))) : "—";
  };

  function render() {
    const st = Store.settings();
    const me = (st.branding && st.branding.teacherPhone) || "";

    screen.innerHTML = `
      <div class="panel" style="margin:0 16px 12px;padding:13px">
        <div class="in"><input id="q" dir="auto" value="${esc(term)}" placeholder="كود الكارت (EDU-4821) أو اسم المادة"></div>
        <div class="btn btn-gold" id="go" style="margin-top:9px;height:42px;border-radius:12px"><span>${busy ? "بيدوّر…" : "دوّر"}</span></div>
        <div style="font-size:8.5px;color:#8CA69C;margin-top:8px;line-height:1.9">لو معاك كود طالب جاهز، استخدم «ضيف كارت» بدل البحث.</div>
      </div>

      ${pick ? `
        <div class="sect" style="margin:10px 20px 8px 20px"><h3>طلب الانضمام</h3><span class="more">${esc(pick.code || "")}</span></div>
        <div class="panel" style="margin:0 16px 12px;padding:13px">
          <div style="font-size:11px;font-weight:800;color:#FFF6DE">${esc(pick.subject || "كارت")} ${pick.stage ? "· " + esc(pick.stage) : ""}</div>
          <div class="in" style="margin-top:9px"><input id="j-name" placeholder="اسمك زي ما المدرس يعرفه"></div>
          <div class="in" style="margin-top:8px"><input id="j-phone" dir="ltr" inputmode="numeric" placeholder="رقم الواتساب"></div>
          <div class="btn btn-gold" id="j-send" style="margin-top:10px;height:42px;border-radius:12px"><span>ابعت الطلب للمدرس</span></div>
          <div class="btn btn-ghost" id="j-back" style="margin-top:8px;height:38px;border-radius:12px"><span>رجوع للبحث</span></div>
        </div>` : ""}

      ${pending ? `
        <div class="panel" style="margin:0 16px 12px;padding:13px;border-color:rgba(231,201,126,.35)">
          <div style="font-size:11px;font-weight:800;color:#F4E2AE">طلبك وصل للمدرس — مستني موافقته</div>
          <div style="font-size:8.5px;color:#8CA69C;margin-top:4px;line-height:1.9">هيوصلك كود الطالب هنا أول ما يوافق. سيب الشاشة مفتوحة أو ارجع لها بعدين.</div>
          <div class="mini" id="j-check" style="margin-top:9px;display:inline-block;padding:8px 12px;border-radius:11px">اتأكد من الحالة</div>
        </div>` : ""}

      ${results !== null ? (results.length ? `
        <div class="sect" style="margin:10px 20px 8px 20px"><h3>نتايج البحث</h3><span class="more">${results.length}</span></div>
        <div class="panel" style="margin:0 16px 18px;padding:4px 13px">
          ${results.map(c => `<div style="display:flex;align-items:center;gap:9px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)">
            <div style="flex:1;min-width:0">
              <div style="font-size:11px;font-weight:800;color:#E4EEE8">${esc(c.subject || "كارت")} ${c.stage ? "· " + esc(c.stage) : ""}</div>
              <div class="num" dir="ltr" style="font-size:8.5px;color:#8CA69C;margin-top:2px">${esc(c.code || "")}</div>
              <div style="font-size:8px;color:#8CA69C;margin-top:2px">${c.students || 0} طالب · تقييم ${stars(c.rating && c.rating.avg)} (${(c.rating && c.rating.count) || 0})</div>
            </div>
            <div class="mini" data-pick="${esc(c.code || "")}" style="border-color:rgba(231,201,126,.5);color:#F4E2AE">اطلب انضمام</div>
          </div>`).join("")}
        </div>` : `<div class="panel" style="margin:0 16px;padding:18px;text-align:center">
          <div style="font-size:10.5px;font-weight:800;color:#FFF6DE">مفيش كارت بالاسم أو الكود ده</div>
          <div style="font-size:9px;color:#8CA69C;margin-top:4px">راجع الكود مع المدرس — أو جرّب اسم المادة.</div>
        </div>`) : ""}

      <div style="margin:0 16px 20px">
        <a href="addcard.html" style="display:block;text-decoration:none">
          <div class="btn btn-ghost"><span>عندي كود طالب — ضيف الكارت</span></div>
        </a>
      </div>`;

    const q = $("#q");
    const submit = async () => {
      term = (q.value || "").trim();
      if (!term) return toast("اكتب كود أو اسم");
      if (typeof Hisabi === "undefined" || !Hisabi.searchCards) return toast("البحث محتاج نت");
      busy = true; render();
      try {
        const r = await Hisabi.searchCards(term);
        results = Array.isArray(r) ? r : (r && r.cards) || [];
      } catch (e) {
        results = [];
        toast("مش قادر أدوّر دلوقتي");
      }
      busy = false; render();
    };
    $("#go").onclick = submit;
    q.onkeydown = e => { if (e.key === "Enter") submit(); };

    screen.querySelectorAll("[data-pick]").forEach(el => el.onclick = () => {
      pick = results.find(c => String(c.code) === String(el.dataset.pick)) || { code: el.dataset.pick };
      render();
    });

    const jb = $("#j-back");
    if (jb) jb.onclick = () => { pick = null; render(); };

    const js = $("#j-send");
    if (js) js.onclick = async () => {
      const name = ($("#j-name").value || "").trim();
      const phone = ($("#j-phone").value || "").replace(/[^\d]/g, "");
      if (name.length < 3) return toast("اكتب اسمك");
      if (phone.length < 10) return toast("اكتب رقم صحيح");
      js.classList.add("is-busy");
      try {
        const r = await Hisabi.requestJoin(pick.code, name, phone);
        const code = String((r && (r.error || r.code)) || "");
        if (code.indexOf("ALREADY_REQUESTED") >= 0) { pending = { card: pick.code, id: null }; js.classList.remove("is-busy"); pick = null; render(); return toast("عندك طلب مفتوح بالفعل"); }
        if (code.indexOf("BAD_NAME") >= 0) { js.classList.remove("is-busy"); return toast("الاسم مش مقبول"); }
        if (code) { js.classList.remove("is-busy"); return toast("مش قادر أبعت الطلب"); }
        pending = { card: pick.code, id: r && r.request_id };
        pick = null;
        js.classList.remove("is-busy");
        toast("طلبك راح للمدرس");
        render();
      } catch (e) { js.classList.remove("is-busy"); toast("مش قادر أبعت الطلب"); }
    };

    const jc = $("#j-check");
    if (jc) jc.onclick = async () => {
      if (!pending || !pending.id) return toast("مش لاقي رقم الطلب");
      try {
        const r = await Hisabi.joinStatus(pending.id);
        const stt = (r && r.status) || "";
        if (stt === "approved" && r.slot_code) {
          toast("اتوافق! كودك " + r.slot_code);
          setTimeout(() => { location.href = "addcard.html"; }, 900);
          return;
        }
        if (stt === "rejected") { pending = null; render(); return toast("المدرس رفض الطلب"); }
        toast("لسه مستني موافقة المدرس");
      } catch (e) { toast("مش قادر أشوف الحالة"); }
    };
  }

  render();
})();
