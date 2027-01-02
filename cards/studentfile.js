// ============================================================
//  studentfile.js — كارنيه الطالب بصورة + بياناته + تعديلها
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const S = (typeof CardShare !== "undefined" && CardShare.api()) ? CardShare.api() : null;
  const myCode = (S && S.code) || "";
  let editing = false;

  function toast(t) {
    const el = $("#toast"); el.textContent = t; el.classList.add("on");
    setTimeout(() => el.classList.remove("on"), 1800);
  }

  // ملف الطالب محفوظ على جهازه: educards.student.profile.v1
  const PKEY = "educards.student.profile.v1";
  const loadProfile = () => { try { return JSON.parse(localStorage.getItem(PKEY) || "{}"); } catch (e) { return {}; } };
  const saveProfile = p => { try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch (e) {} };

  function render() {
    const p = loadProfile();
    const card = (S && S.card()) || { name: "كارت", grade: "", subject: "", teacher: "" };
    const paid = S ? S.paidCount() : 0;

    screen.innerHTML = `
      <div class="sect" style="margin:4px 20px 8px 20px"><h3>كارنيه الطالب</h3><span class="more">${myCode}</span></div>
      <div class="panel" style="margin:0 16px 12px;padding:0;overflow:hidden;border-color:rgba(231,201,126,.4)">
        <div style="padding:14px;background:linear-gradient(160deg,rgba(231,201,126,.16),rgba(9,24,18,.96))">
          <div style="display:flex;align-items:center;gap:11px">
            <div style="width:64px;height:64px;border-radius:18px;overflow:hidden;background:rgba(255,255,255,.08);display:grid;place-items:center;flex:0 0 auto">
              ${p.photo ? `<img src="${p.photo}" style="width:100%;height:100%;object-fit:cover">` : `<span style="font-size:24px;color:#F4E2AE">${(p.name || "ط").trim()[0]}</span>`}
            </div>
            <div style="flex:1;min-width:0">
              <div style="font-size:14px;font-weight:900;color:#FFF6DE">${p.name || "اسمك لسه"}</div>
              <div style="font-size:9px;color:#CFE0D8;margin-top:3px">${p.grade || card.grade || ""} · ${card.subject || ""}</div>
              <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">${card.teacher ? "المدرس: " + card.teacher : ""}</div>
            </div>
          </div>
          <div class="gold-line" style="margin:12px 0"></div>
          <div style="display:flex;gap:8px">
            <div style="flex:1;text-align:center"><div class="num" style="font-size:15px;font-weight:900;color:#F4E2AE">${paid}</div><div style="font-size:8px;color:#8CA69C">شهور مدفوعة</div></div>
            <div style="width:1px;background:rgba(255,255,255,.1)"></div>
            <div style="flex:1;text-align:center"><div class="num" style="font-size:15px;font-weight:900;color:#F4E2AE">${card.id || ""}</div><div style="font-size:8px;color:#8CA69C">رقم الكارت</div></div>
          </div>
        </div>
        <div style="padding:10px 14px;background:rgba(0,0,0,.35);display:flex;justify-content:space-between;align-items:center">
          <span class="num" dir="ltr" style="font-size:9px;color:#8CA69C">${myCode}</span>
          <span style="font-size:8px;color:#7E948B">Teacher Assistant</span>
        </div>
      </div>

      <div class="sect" style="margin:14px 20px 9px 20px"><h3>بياناتك</h3><span class="more">${editing ? "بتعدّل" : "تعديل"}</span></div>
      <div class="panel" style="margin:0 16px 18px;padding:13px">
        ${editing ? `
          <div class="fld"><label>الاسم</label><div class="in"><input id="nm" value="${p.name || ""}" placeholder="اسمك"></div></div>
          <div class="fld"><label>الصف</label><div class="in"><input id="gr" value="${p.grade || ""}" placeholder="مثال: أولى ثانوي"></div></div>
          <div class="fld"><label>المدرسة (اختياري)</label><div class="in"><input id="sc" value="${p.school || ""}" placeholder="اسم المدرسة"></div></div>
          <div class="fld"><label>رقم واتساب (اختياري)</label><div class="in"><input id="ph" dir="ltr" value="${p.phone || ""}" placeholder="01xxxxxxxxx"></div></div>
          <div style="display:flex;gap:8px;margin-top:4px">
            <div class="in" id="pick" style="flex:1;cursor:pointer"><span class="i i-plus"></span><span style="font-size:10px;color:#8CA69C">صورة من التليفون</span></div>
            <div class="btn btn-gold" id="save" style="flex:0 0 110px;height:40px;border-radius:12px"><span>حفظ</span></div>
          </div>
          <input type="file" id="file" accept="image/*" style="display:none">`
        : `<div class="between"><span style="font-size:10px;color:#8CA69C">الاسم</span><span style="font-size:11px;color:#E4EEE8;font-weight:700">${p.name || "—"}</span></div>
           <div class="between" style="margin-top:8px"><span style="font-size:10px;color:#8CA69C">الصف</span><span style="font-size:11px;color:#E4EEE8">${p.grade || card.grade || "—"}</span></div>
           <div class="between" style="margin-top:8px"><span style="font-size:10px;color:#8CA69C">المدرسة</span><span style="font-size:11px;color:#E4EEE8">${p.school || "—"}</span></div>
           <div class="btn btn-ghost" id="edit" style="margin-top:11px;height:40px;border-radius:12px"><span>عدّل بياناتك</span></div>`}
      </div>`;

    const edit = $("#edit");
    if (edit) edit.onclick = () => { editing = true; render(); };
    const pick = $("#pick");
    if (pick) {
      pick.onclick = () => $("#file").click();
      $("#file").onchange = e => {
        const f = e.target.files[0]; if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement("canvas");
            const s2 = 260 / Math.max(img.width, img.height);
            c.width = Math.round(img.width * s2); c.height = Math.round(img.height * s2);
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            const p2 = loadProfile(); p2.photo = c.toDataURL("image/jpeg", 0.82); saveProfile(p2);
            toast("الصورة اتحفظت"); render();
          };
          img.src = r.result;
        };
        r.readAsDataURL(f);
      };
    }
    const save = $("#save");
    if (save) save.onclick = () => {
      const p2 = loadProfile();
      p2.name = ($("#nm").value || "").trim();
      p2.grade = ($("#gr").value || "").trim();
      p2.school = ($("#sc").value || "").trim();
      p2.phone = ($("#ph").value || "").trim();
      saveProfile(p2);
      editing = false; toast("اتحفظ"); render();
    };
  }

  render();
})();
