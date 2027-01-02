// ============================================================
//  group.js — جروب الكارت (المدرس): رسايل · إعدادات · لينك واتساب
// ============================================================
(() => {
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const K = window.CardKit;
  const esc = K.esc, nP = K.nP, tstr = K.tstr;

  function render() {
    if (!Store.hasCard()) { location.replace("mycards.html"); return; }
    const c = Store.card();
    const chat = Store.groupChat();
    const link = Store.groupLink();
    const msgs = (chat.messages || []).slice().sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")));
    const students = Store.students();

    $("#sub").textContent = c.id + " · " + nP(students.length);
    $("#back-link").setAttribute("href", "card.html?c=" + encodeURIComponent(c.id));

    screen.innerHTML = `
      <div class="panel" style="margin:0 16px 12px;padding:12px 13px">
        <div style="display:flex;align-items:center;gap:8px">
          <span style="display:block;width:18px;height:18px">${K.ico("chat", 18)}</span>
          <div style="flex:1">
            <div style="font-size:11px;font-weight:800;color:#FFF6DE">جروب ${esc(c.grade || "الكارت")} — ${esc(c.subject || "")}</div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:2px">${nP(students.length)} · ${msgs.length} رسالة</div>
          </div>
          <div class="mini" id="tg-open" style="${chat.open ? "border-color:rgba(127,211,168,.5);color:#9FE7C0" : "border-color:rgba(240,167,167,.5);color:#F0A7A7"}">${chat.open ? "مفتوح" : "مقفول"}</div>
        </div>
        <div class="gold-line" style="margin:11px 0"></div>
        <div style="display:flex;align-items:center;gap:8px">
          <div style="flex:1;font-size:9.5px;color:#CFE0D8">الطلاب يكتبوا في الجروب</div>
          <div class="mini" id="tg-talk" style="${chat.studentsCanTalk ? "border-color:rgba(127,211,168,.5);color:#9FE7C0" : ""}">${chat.studentsCanTalk ? "مسموح" : "مقفول"}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;margin-top:9px">
          <div style="flex:1;font-size:9.5px;color:#CFE0D8">جروب الواتساب</div>
          ${link ? `<a class="mini" href="${esc(link)}" target="_blank" rel="noopener" style="text-decoration:none;border-color:rgba(127,211,168,.5);color:#9FE7C0">افتح</a>` : `<div class="mini" id="set-link">حط لينك</div>`}
        </div>
        <div id="link-box" style="display:none;margin-top:9px">
          <div class="in"><input id="g-link" dir="ltr" placeholder="https://chat.whatsapp.com/..."></div>
          <div class="btn btn-gold" id="save-link" style="margin-top:8px;height:38px;border-radius:12px"><span>حفظ اللينك</span></div>
        </div>
      </div>

      <div class="sect" style="margin:12px 20px 9px 20px"><h3>الرسايل</h3><span class="more">لحظي</span></div>
      <div class="panel" style="margin:0 16px;padding:12px 13px;min-height:180px">
        ${msgs.length ? msgs.map(m => {
          const me = m.role === "teacher";
          return `<div class="bub ${me ? "me" : "them"}">
            ${!me ? `<div style="font-size:8px;font-weight:800;color:#F2D796;margin-bottom:3px">${esc(m.from || "طالب")}</div>` : ""}
            ${esc(m.text)}
            <span class="t num">${tstr(m.at)}</span>
          </div>`;
        }).join("") : `<div style="text-align:center;padding:26px 8px;font-size:9.5px;color:#8CA69C;line-height:2">مفيش رسايل لسه.<br>اكتب أول رسالة لكل طلاب الكارت.</div>`}
      </div>

      <div style="margin:10px 16px 20px">
        <div class="in" style="min-height:44px"><input id="g-msg" placeholder="اكتب رسالة للجروب"></div>
        <div class="btn btn-gold" id="g-send" style="margin-top:8px"><span>ابعت للجروب</span></div>
        <div style="font-size:8px;color:#7E948B;text-align:center;margin-top:7px">الرسالة بتوصل للطلاب على طول — مفيش إرسال تلقائي من غير ضغطتك.</div>
      </div>`;

    $("#tg-open").onclick = () => { Store.setChatSettings({ open: !chat.open }); K.toast(chat.open ? "الجروب اتقفل" : "الجروب اتفتح"); render(); };
    $("#tg-talk").onclick = () => { Store.setChatSettings({ studentsCanTalk: !chat.studentsCanTalk }); K.toast(chat.studentsCanTalk ? "الطلاب مش هيكتبوا" : "الطلاب يكتبوا"); render(); };
    const sl = $("#set-link");
    if (sl) sl.onclick = () => { $("#link-box").style.display = "block"; $("#g-link").focus(); };
    const sv = $("#save-link");
    if (sv) sv.onclick = () => {
      const v = ($("#g-link").value || "").trim();
      if (v && !/^https:\/\/(chat\.)?whatsapp\.com\//.test(v)) return K.toast("لينك واتساب بس");
      Store.setGroupLink(v); K.toast(v ? "اتحفظ لينك الجروب" : "اتشال اللينك"); render();
    };
    const send = () => {
      const el = $("#g-msg");
      const text = (el.value || "").trim();
      if (!text) return;
      if (!chat.open) return K.toast("الجروب مقفول — افتحه الأول");
      const r = Store.sendGroupMessage({ from: Store.card().teacher || "المدرس", role: "teacher", text });
      if (r && r.error) return K.toast(r.error);
      el.value = ""; render();
      const box = screen.querySelector(".panel:last-of-type");
      if (box) box.scrollTop = box.scrollHeight;
    };
    $("#g-send").onclick = send;
    $("#g-msg").onkeydown = e => { if (e.key === "Enter") send(); };
  }

  render();
  K.bind(render);

  try {
    if (window.Hisabi && Hisabi.live) {
      Hisabi.live({
        onData: (data) => { if (data) { try { Store.mergeRemote(data); } catch (e) {} render(); } }
      });
    }
  } catch (e) {}
})();
