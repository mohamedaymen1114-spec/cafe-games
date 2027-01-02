// ============================================================
//  topup.js — شحن الرصيد: الطالب يحوّل ويرفع الطلب بالأدلة
//  الطلب بيروح لطابور الأدمن بالصورة والبيانات كلها.
// ============================================================
(() => {
  const CFG = window.EDU_CONFIG;
  const $ = s => document.querySelector(s);
  const screen = $("#screen");
  const S = Store.settings();
  // الطالب اللي فاتح الشاشة (نفس اختيار شاشة الطالب)
  const ME = Store.students()[7] || Store.students()[0] || { id: "", name: "" };
  const money = n => (Number(n) || 0).toLocaleString("en-US") + " " + (S.prices.currency || "ج.م");

  let method = "vodafone";
  let proof = null;      // dataURL
  let proofName = "";
  let step = "form";     // form | done
  let plans = [];        // الخطط الشغالة من السيرفر
  let planId = null;     // الخطة المختارة

  const methods = [
    { k: "vodafone", name: "فودافون كاش", num: S.payments.vodafone, color: "#E60000", ltr: "V" },
    { k: "etisalat", name: "اتصالات كاش", num: S.payments.etisalat, color: "#8CC63F", ltr: "E" }
  ].filter(m => S.methods[m.k] !== false);

  let plansAsked = false;
  function loadPlans() {
    if (plansAsked || !Store.plans) return;
    plansAsked = true;
    Store.plans().then(list => {
      plans = Array.isArray(list) ? list : [];
      if (!planId) {
        const def = plans.find(p => p.is_default) || plans[0];
        planId = def ? def.id : null;
      }
      render();
    }).catch(() => {});
  }

  function render() {
    if (step === "done") return renderDone();

    const cur = methods.find(m => m.k === method) || methods[0];

    screen.innerHTML = `
      ${(() => {
        const sb = Store.sub ? Store.sub() : {};
        const bal = Number(sb.balance) || 0;
        const days = sb.days_left;
        const short = Number(sb.shortfall) || 0;
        const can = !!sb.can_renew;
        const due = sb.next_due_date ? String(sb.next_due_date).slice(0, 10) : "";
        const state = !sb.known ? { t: "الكارت لسه مش متفعّل", c: "#F0DCA6" }
          : (sb.active && (days === null || days > (sb.grace_days || 3))) ? { t: "الكارت شغال — فاضل " + days + " يوم", c: "#9FE7C0" }
          : sb.active ? { t: "مهلة — فاضل " + Math.max(0, days) + " يوم", c: "#F0DCA6" }
          : { t: "الكارت متوقف — محتاج تجديد", c: "#F0A7A7" };
        return `<div class="panel" style="margin:0 16px 12px;padding:13px">
          <div style="display:flex;align-items:center;gap:10px">
            <div style="flex:1">
              <div style="font-size:8.5px;color:#8CA69C">رصيدك</div>
              <div class="num" style="font-size:22px;font-weight:900;color:#FFF3D2;margin-top:2px">${money(bal)}</div>
            </div>
            <div style="text-align:left">
              <div style="font-size:8.5px;color:#8CA69C">حالة الكارت</div>
              <div style="font-size:10px;font-weight:800;color:${state.c};margin-top:3px">${state.t}</div>
            </div>
          </div>
          ${due ? `<div style="font-size:8.5px;color:#8CA69C;margin-top:7px">الاستحقاق: <span class="num">${due}</span>${short > 0 ? ` · ناقصك <b style="color:#F0A7A7">${money(short)}</b>` : ""}</div>` : ""}
          ${can ? (() => {
            const chosen = plans.find(p => p.id === planId) || plans[0] || null;
            const price = chosen ? (Number(chosen.price_piasters) || 0) / 100 : (Number(sb.price) || 50);
            const enough = bal >= price;
            const picker = plans.length > 1 ? `<div style="display:flex;gap:6px;overflow-x:auto;margin-top:10px;padding-bottom:2px">
              ${plans.map(p => {
                const on = chosen && p.id === chosen.id;
                return `<div data-plan="${p.id}" style="flex:0 0 auto;cursor:pointer;padding:8px 12px;border-radius:12px;text-align:center;
                  background:${on ? "rgba(231,201,126,.14)" : "rgba(255,255,255,.045)"};
                  border:1px solid ${on ? "rgba(231,201,126,.55)" : "rgba(255,255,255,.1)"}">
                  <div style="font-size:10px;font-weight:800;color:${on ? "#F4E2AE" : "#CFE0D8"}">${p.name || "خطة"}</div>
                  <div class="num" style="font-size:9px;color:${on ? "#FFF3D2" : "#9DB3A9"};margin-top:2px">${money((Number(p.price_piasters) || 0) / 100)}</div>
                  <div style="font-size:7.5px;color:#8CA69C;margin-top:1px">${Number(p.duration_days) || 30} يوم</div>
                </div>`;
              }).join("")}</div>` : "";
            const label = chosen ? `جدّد «${chosen.name || "الخطة"}» من رصيدك — ${money(price)}` : `جدّد الشهر من رصيدك — ${money(price)}`;
            return picker + (enough
              ? `<div class="btn btn-gold" id="renew" style="margin-top:10px;height:40px;border-radius:12px"><span>${label}</span></div>`
              : `<div style="margin-top:8px;font-size:9px;color:#F0A7A7">ناقصك ${money(price - bal)} في الرصيد — اشحن من تحت وهيتجدد على طول.</div>`);
          })()
            : short > 0 ? `<div style="margin-top:8px;font-size:9px;color:#F0A7A7">ناقصك ${money(short)} — اشحن من تحت وهيتجدد على طول.</div>` : ""}
        </div>`;
      })()}

      <div class="sect" style="margin:4px 20px 8px 20px"><h3>حوّل على</h3><span class="more">${methods.length === 2 ? "طريقتين" : methods.length + " طرق"}</span></div>
      <div style="margin:0 16px;display:flex;flex-direction:column;gap:9px">
        ${methods.map(m => `<div class="pm ${m.k === method ? "on" : ""}" data-m="${m.k}">
          <div class="lg" style="background:${m.color};color:#fff">${m.ltr}</div>
          <div style="flex:1">
            <div style="font-size:11.5px;font-weight:700;color:#E4EEE8">${m.name}</div>
            <div class="num" dir="ltr" style="font-size:11px;color:#F4E2AE;margin-top:2px;letter-spacing:1px">${fmtPhone(m.num)}</div>
          </div>
          <div class="ck ${m.k === method ? "p" : ""}" style="width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:10px;font-weight:900;border:1px solid rgba(231,201,126,.5);background:${m.k === method ? "linear-gradient(150deg,#FFF3CF,#E7C97E)" : "transparent"};color:${m.k === method ? "#12281F" : "transparent"}">✓</div>
        </div>`).join("")}
      </div>

      <div style="margin:11px 16px 0;padding:10px 12px;border-radius:13px;background:rgba(231,201,126,.09);border:1px solid rgba(231,201,126,.28);font-size:9px;color:#F0DCA6;line-height:1.8">
        حوّل المبلغ على الرقم اللي فوق من رقمك، وبعدها املا البيانات هنا وارفع صورة التحويل. الطلب بيروح للإدارة على طول.
      </div>

      <div class="sect" style="margin:13px 20px 8px 20px"><h3>بيانات التحويل</h3></div>
      <div style="margin:0 16px">
        <div class="fld"><label>الرقم اللي حوّلت منه</label>
          <div class="in"><input id="sender" dir="ltr" inputmode="numeric" placeholder="01xxxxxxxxx"></div></div>
        <div class="fld"><label>الرقم اللي حوّلت ليه</label>
          <div class="in"><input id="receiver" dir="ltr" inputmode="numeric" value="${fmtPhone(cur.num)}"></div></div>
        <div class="fld"><label>اختار الباقة</label>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px" id="pkgs">
            ${(() => { const p0 = Number((Store.sub() || {}).price) || 50; const list = (Store.sub().topup_packages && Store.sub().topup_packages.length ? Store.sub().topup_packages.map(x => Number(x) / 100) : [50, 100, 200, 500]).filter(v => v >= p0); return list.length ? list : [p0]; })().map(v => `<div class="mini" data-pkg="${v}" style="padding:12px 8px;text-align:center;border-radius:13px;${v === 50 ? "border-color:rgba(231,201,126,.7);background:rgba(231,201,126,.16);color:#FBE6B4" : ""}">
              <div class="num" style="font-size:15px;font-weight:900">${v}</div>
              <div style="font-size:8px;opacity:.85;margin-top:2px">${(() => { const p = Number((Store.sub() || {}).price) || 50; const n = Math.max(1, Math.round(v / p)); return n === 1 ? "شهر للكارت" : n === 2 ? "شهرين للكارت" : n <= 10 ? n + " شهور للكارت" : n + " شهر للكارت"; })()}</div>
            </div>`).join("")}
          </div>
          <input type="hidden" id="amount" value="50">
          <div style="font-size:8.5px;color:#8CA69C;margin-top:8px;line-height:1.8">الباقة بتتحوّل لرصيد في حسابك، وسعر الشهر بيتخصم من الرصيد.</div>
        </div>
        <div class="fld"><label>صورة التحويل</label>
          <div class="up" id="up">
            ${proof ? `<img src="${proof}"><div style="font-size:9px;color:#7FD3A8;margin-top:6px">${proofName} ✓</div>`
                    : `<div style="font-size:22px;color:#E7C97E">＋</div><div style="font-size:9.5px;color:#8CA69C;margin-top:6px">ارفع صورة الإيصال</div>`}
          </div>
          <input type="file" id="file" accept="image/*" style="display:none">
        </div>
      </div>

      <div class="btn btn-gold" style="margin:6px 16px 18px;width:calc(100% - 32px)" id="send"><span class="i i-check"></span><span>ابعت الطلب</span></div>`;

    screen.querySelectorAll("[data-m]").forEach(el => el.onclick = () => { method = el.dataset.m; render(); });
    $("#up").onclick = () => $("#file").click();
    $("#file").onchange = e => {
      const f = e.target.files[0];
      if (!f) return;
      proofName = f.name;
      const r = new FileReader();
      r.onload = () => { proof = r.result; render(); };
      r.readAsDataURL(f);
    };
    screen.querySelectorAll("[data-plan]").forEach(el => el.onclick = () => { planId = el.dataset.plan; render(); });
    const ren = $("#renew");
    if (ren) ren.onclick = async () => {
      ren.classList.add("is-busy");
      const r = await (Store.payFromBalance ? Store.payFromBalance(planId) : Promise.resolve({ error: "no-server" }));
      ren.classList.remove("is-busy");
      const code = String((r && (r.error || r.code)) || "");
      if (code.indexOf("ALREADY_PAID") >= 0) return toast("الشهر متجدد خلاص");
      if (code.indexOf("INSUFFICIENT_BALANCE") >= 0) return toast("الرصيد مش كفاية — اشحن الأول");
      if (code) return toast("مش قادر أجدد دلوقتي");
      toast("اتجدد الشهر من رصيدك"); render();
    };
    loadPlans();
    bindPkgs();
    $("#send").onclick = () => {
      const sender = ($("#sender").value || "").replace(/[^\d]/g, "");
      const receiver = ($("#receiver").value || "").replace(/[^\d]/g, "");
      const amount = Number(($("#amount").value || "").replace(/[^\d]/g, ""));
      if (!sender || sender.length < 10) return toast("اكتب الرقم اللي حوّلت منه");
      if (!receiver) return toast("اكتب الرقم اللي حوّلت ليه");
      const p0 = Number((Store.sub() || {}).price) || 50;
      const packs = (Store.sub().topup_packages && Store.sub().topup_packages.length ? Store.sub().topup_packages.map(x => Number(x) / 100) : [50, 100, 200, 500]).filter(v => v >= p0);
      if ((packs.length ? packs : [p0]).indexOf(amount) < 0) return toast("اختار باقة من اللي فوق");
      if (!proof) return toast("ارفع صورة التحويل");

      const dup = Store.duplicateProof(proofName);
      Store.addRequest({ sender, receiver, amount, method, proof: proofName || "image", student: ME.name, studentId: ME.id, duplicate: dup > 0 });
      step = "done";
      render();
    };
  }

  function bindPkgs() {
    document.querySelectorAll("[data-pkg]").forEach(el => el.onclick = () => {
      const v = el.dataset.pkg;
      const hid = document.querySelector("#amount");
      if (hid) hid.value = v;
      document.querySelectorAll("[data-pkg]").forEach(x => {
        const on = x.dataset.pkg === v;
        x.style.borderColor = on ? "rgba(231,201,126,.7)" : "";
        x.style.background = on ? "rgba(231,201,126,.16)" : "";
        x.style.color = on ? "#FBE6B4" : "";
      });
    });
  }

  function renderDone() {
    screen.innerHTML = `
      <div style="margin:8px 16px;border-radius:20px;padding:1.5px;background:linear-gradient(150deg,#FFF8E2,#E7C97E 30%,#8C6320 62%,#E7C97E 100%)">
        <div style="border-radius:19px;padding:22px 16px;text-align:center;background:linear-gradient(150deg,#143A2C,#0B2119 60%,#071510)">
          <div style="width:56px;height:56px;border-radius:50%;margin:0 auto;display:grid;place-items:center;background:linear-gradient(150deg,#FFF3CF,#E7C97E 45%,#B98F3E)">
            <span class="i i-check" style="width:26px;height:26px;color:#12281F"></span></div>
          <div style="font-size:15px;font-weight:800;color:#FFF6DE;margin-top:13px;line-height:1.6">تم إرسال الطلب</div>
          <div style="font-size:9.5px;color:#8CA69C;margin-top:5px;line-height:1.8">${S.messages.pending}</div>
        </div>
      </div>
      <div class="panel" style="margin:0 16px;padding:12px 13px">
        <div class="between" style="font-size:10.5px;color:#8CA69C"><span>رقم الطلب</span><span class="num" style="color:#F0DCA6;font-weight:800">${Store.requests()[0].id}</span></div>
        <div class="between" style="font-size:10.5px;color:#8CA69C;margin-top:8px"><span>الحالة</span><span style="color:#E7C97E;font-weight:800">في انتظار المراجعة</span></div>
      </div>
      <div class="sect" style="margin:13px 20px 8px 20px"><h3>طلباتي</h3><span class="more">${Store.requests().length}</span></div>
      <div class="panel" style="margin:0 16px;padding:4px 13px">
        ${Store.requests().slice(0, 5).map(r => `<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.055)">
          <div style="flex:1">
            <div style="font-size:10.5px;font-weight:700;color:#E4EEE8">${money(r.amount)} · ${r.method === "vodafone" ? "فودافون كاش" : "اتصالات كاش"}</div>
            <div style="font-size:8.5px;color:#8CA69C;margin-top:2px"><span class="num">${r.id}</span> · ${new Date(r.at).toLocaleDateString("ar-EG-u-nu-latn", {day:"numeric", month:"long"})}</div>
          </div>
          <span style="font-size:8.5px;font-weight:800;padding:3px 8px;border-radius:20px;${r.status === "paid" ? "background:rgba(127,211,168,.14);border:1px solid rgba(127,211,168,.35);color:#9FE7C0" : r.status === "rejected" ? "background:rgba(226,96,63,.16);border:1px solid rgba(226,96,63,.4);color:#F0A08B" : "background:rgba(231,201,126,.14);border:1px solid rgba(231,201,126,.35);color:#F0DCA6"}">
            ${r.status === "paid" ? "مقبول" : r.status === "rejected" ? "مرفوض" : "مراجعة"}</span>
        </div>`).join("")}
      </div>
      <div class="btn btn-ghost" style="margin:13px 16px 18px;width:calc(100% - 32px)" id="again"><span class="i i-plus"></span><span>طلب تاني</span></div>`;
    $("#again").onclick = () => { step = "form"; proof = null; render(); };
  }

  let t;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(t); t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  render();
  if (Store.subscribe) Store.subscribe(render);
})();
