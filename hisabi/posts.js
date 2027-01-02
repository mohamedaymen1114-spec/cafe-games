// ============================================================
//  posts.js — المدرس يكتب وينشر في الكارت
//  المنشور بيتحفظ، والطالب بيشوفه في شاشته. مفيش إرسال جماعي
//  من غير ضغطة صريحة على كل طالب لوحده.
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const S = Store.settings();
  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + (S.prices.currency || "ج.م");
  const students = Store.students();
  const MONTHS = Store.MONTHS;

  let kind = "اعلان";
  let aud = "all";          // all | month | one
  let audMonth = CFG.currentMonth;
  let audStudent = students[0] ? students[0].id : "";
  let openWa = null;        // post id اللي فاتح قايمة الواتساب
  let flash = null;         // post id اللي لسه اتنشر

  const KINDS = ["اعلان", "واجب", "نتيجة"];

  function time(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString("ar-EG-u-nu-latn", { day: "numeric", month: "short" }) + " · " +
           d.toLocaleTimeString("ar-EG-u-nu-latn", { hour: "2-digit", minute: "2-digit" });
  }
  function audLabel(p) {
    if (p.audience === "all") return "كل الطلاب";
    if (MONTHS.indexOf(p.audience) >= 0) return "شهر " + p.audience;
    const s = students.find(x => x.id === p.audience);
    return s ? s.name : "طالب";
  }
  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }
  function targets(p) {
    if (p.audience === "all") return students;
    if (MONTHS.indexOf(p.audience) >= 0) return students.filter(s => Store.isPaid(s.id, p.audience) || true);
    return students.filter(s => s.id === p.audience);
  }

  function render() {
    const posts = Store.posts();
    const gc = Store.groupChat();
    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>الجروب</h3><span class="more">${gc.open ? "مفتوح" : "مقفول"}</span></div>
      <div class="panel" style="margin:0 16px 10px;padding:12px 13px">
        <div style="display:flex;align-items:center;gap:9px;padding:6px 0">
          <div style="flex:1"><div style="font-size:10.5px;font-weight:700;color:#E4EEE8">الجروب مفتوح</div>
          <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">لو قفلته، الطلاب مش هيشوفوا رسايل</div></div>
          <div class="sw ${gc.open ? "" : "off"}" data-sw="open" style="width:40px;height:22px;border-radius:20px;position:relative;cursor:pointer;background:${gc.open ? "linear-gradient(150deg,#FFF3CF,#E7C97E)" : "rgba(255,255,255,.12)"}">
            <span style="position:absolute;top:2px;${gc.open ? "right:2px" : "left:2px"};width:18px;height:18px;border-radius:50%;background:#0B2119"></span></div>
        </div>
        <div style="display:flex;align-items:center;gap:9px;padding:6px 0;border-top:1px solid rgba(255,255,255,.06)">
          <div style="flex:1"><div style="font-size:10.5px;font-weight:700;color:#E4EEE8">الطلاب يقدروا يتكلموا</div>
          <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">لو قفلته، الطلاب يقرأوا بس</div></div>
          <div class="sw ${gc.studentsCanTalk ? "" : "off"}" data-sw="talk" style="width:40px;height:22px;border-radius:20px;position:relative;cursor:pointer;background:${gc.studentsCanTalk ? "linear-gradient(150deg,#FFF3CF,#E7C97E)" : "rgba(255,255,255,.12)"}">
            <span style="position:absolute;top:2px;${gc.studentsCanTalk ? "right:2px" : "left:2px"};width:18px;height:18px;border-radius:50%;background:#0B2119"></span></div>
        </div>
        <div style="font-size:8.5px;color:#7E948B;margin-top:6px">آخر رسايل: ${gc.messages.length}</div>
      </div>

      <div class="sect" style="margin:4px 20px 8px 20px"><h3>منشور جديد</h3><span class="more">${posts.length} منشور</span></div>

      <div class="panel" style="margin:0 16px;padding:13px">
        <div class="chips">
          ${KINDS.map(k => `<div class="chip ${k === kind ? "on" : ""}" data-k="${k}">${k}</div>`).join("")}
        </div>
        <div class="fld" style="margin-top:11px"><label>العنوان</label>
          <div class="in"><input id="pt" placeholder="مثال: امتحان الشهر"></div></div>
        <div class="fld"><label>الكلام</label>
          <div class="in"><textarea id="pb" rows="3" placeholder="اكتب التفاصيل اللي الطلاب يشوفوها"></textarea></div></div>

        <label style="display:block;font-size:9.5px;color:#8CA69C;margin:0 4px 5px">لمين</label>
        <div class="chips">
          <div class="chip ${aud === "all" ? "on" : ""}" data-a="all">كل الطلاب</div>
          <div class="chip ${aud === "month" ? "on" : ""}" data-a="month">شهر</div>
          <div class="chip ${aud === "one" ? "on" : ""}" data-a="one">طالب</div>
        </div>
        ${aud === "month" ? `<div class="in" style="margin-top:9px">
          <select id="am" style="flex:1;background:none;border:0;outline:0;color:#EAF3EE;font-family:Cairo;font-size:11.5px">
            ${MONTHS.map(m => `<option value="${m}" ${m === audMonth ? "selected" : ""} style="background:#0B2119">${m}</option>`).join("")}
          </select></div>` : ""}
        ${aud === "one" ? `<div class="in" style="margin-top:9px">
          <select id="as" style="flex:1;background:none;border:0;outline:0;color:#EAF3EE;font-family:Cairo;font-size:11.5px">
            ${students.map(s => `<option value="${s.id}" ${s.id === audStudent ? "selected" : ""} style="background:#0B2119">${s.name}</option>`).join("")}
          </select></div>` : ""}

        <div class="btn btn-gold" id="pub" style="margin-top:12px;height:44px;border-radius:13px">
          <span class="i i-check"></span><span>انشر للطلاب</span>
        </div>
        <div style="font-size:8.5px;color:#7E948B;margin-top:7px;text-align:center;line-height:1.8">ده الجروب العام للكارت — الرسايل الشخصية (متأخر / درجة / غياب) على الخاص بس، مش هنا</div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>المنشورات</h3><span class="more">${posts.length}</span></div>
      <div style="margin:0 16px 18px;display:flex;flex-direction:column;gap:9px">
        ${posts.map(p => `
          <div class="post" data-p="${p.id}" style="${p.id === flash ? "border-color:rgba(231,201,126,.7);box-shadow:0 0 0 1px rgba(231,201,126,.35) inset" : ""}">
            <div style="display:flex;align-items:center;gap:7px">
              <span class="k">${p.kind}</span>
              ${p.pinned ? `<span style="font-size:8.5px;color:#F2D796">مثبّت</span>` : ""}
              <span style="flex:1"></span>
              <span style="font-size:8.5px;color:#7E948B">${time(p.at)}</span>
            </div>
            <div class="t">${p.title}</div>
            <div class="b">${p.body}</div>
            <div class="f">
              <span>${audLabel(p)}</span>
              <span style="display:flex;gap:6px">
                <button class="mini" data-pin="${p.id}">${p.pinned ? "شيل التثبيت" : "ثبّت"}</button>
                <button class="mini" data-wa="${p.id}">واتساب</button>
                <button class="mini del" data-del="${p.id}">حذف</button>
              </span>
            </div>
            ${openWa === p.id ? `<div style="margin-top:9px;padding-top:9px;border-top:1px solid rgba(255,255,255,.07)">
              <div style="font-size:8.5px;color:#8CA69C;margin-bottom:7px">اختار الطالب — كل ضغطة بتبعت له لوحده</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px">
                ${targets(p).map(s => `<a class="wa" style="text-decoration:none;padding:5px 9px;border-radius:9px;background:rgba(37,211,102,.14);border:1px solid rgba(37,211,102,.4);color:#9BE8BC;font-size:9px"
                  href="https://wa.me/2${s.phone.replace(/\s/g, "")}?text=${encodeURIComponent(p.kind + ": " + p.title + "\n" + p.body)}" target="_blank" rel="noopener">${s.name.split(" ")[0]}</a>`).join("")}
              </div>
            </div>` : ""}
          </div>`).join("")}
      </div>`;

    screen.querySelectorAll("[data-k]").forEach(el => el.onclick = () => { kind = el.dataset.k; render(); });
    screen.querySelectorAll("[data-a]").forEach(el => el.onclick = () => { aud = el.dataset.a; render(); });
    const am = $("#am"); if (am) am.onchange = () => { audMonth = am.value; };
    const as = $("#as"); if (as) as.onchange = () => { audStudent = as.value; };

    screen.querySelectorAll("[data-sw]").forEach(el => el.onclick = () => {
      const k = el.dataset.sw;
      const cur = Store.groupChat();
      Store.setChatSettings(k === "open" ? { open: !cur.open } : { studentsCanTalk: !cur.studentsCanTalk });
      toast("اتحفظ"); render();
    });
    $("#pub").onclick = () => {
      const t = ($("#pt").value || "").trim();
      const b = ($("#pb").value || "").trim();
      if (t.length < 3) return toast("اكتب عنوان للمنشور");
      if (b.length < 5) return toast("اكتب كلام المنشور");
      const row = Store.addPost({
        kind, title: t, body: b,
        audience: aud === "all" ? "all" : aud === "month" ? audMonth : audStudent
      });
      flash = row.id;
      render();
      toast("اتنشر — الطلاب هيشوفوه");
      setTimeout(() => { if (flash === row.id) { flash = null; render(); } }, 2600);
    };
    screen.querySelectorAll("[data-del]").forEach(el => el.onclick = () => {
      if (confirm("تحذف المنشور ده؟")) { Store.removePost(el.dataset.del); render(); toast("اتحذف"); }
    });
    screen.querySelectorAll("[data-pin]").forEach(el => el.onclick = () => { Store.pinPost(el.dataset.pin); render(); });
    screen.querySelectorAll("[data-wa]").forEach(el => el.onclick = () => {
      openWa = openWa === el.dataset.wa ? null : el.dataset.wa; render();
    });
  }

  render();
  Store.subscribe(render);
})();
