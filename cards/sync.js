/* ============================================================
   حسابي (Hisabi) — طبقة المزامنة v2
   ضيف الملف في www/ قبل app.js. مفيش مكتبات، مفيش plugin نيتيف،
   مفيش حساب ولا باسورد. `fetch` + `localStorage` بس.

   الفكرة:
   • التطبيق بيفضل يشتغل من التخزين المحلي زي ما هو. السيرفر طبقة زيادة.
   • أي تغيير المدرس بيعمله بيتسجل محليًا زي الأول، وبعدين بينادي
     Hisabi.queue({...}) عشان يتسجل في طابور الرفع.
   • Hisabi.push() بتبعت الطابور كله في طلب واحد (bulk_sync).
   • مفيش polling. الرفع بيحصل عند الحفظ، وعند فتح التطبيق، ولما النت يرجع.
   • الطالب: بيدخل كود الطالب، Hisabi.fetchSlot(code) بترجع بياناته هو بس.
   ============================================================ */

const Hisabi = (() => {
  'use strict';

  const CFG_KEY = 'hisabi.cfg.v2';
  const QUEUE_KEY = 'hisabi.queue.v2';
  const CACHE_KEY = 'hisabi.cache.v2';
  const LAST_KEY = 'hisabi.last.v2';

  let inflight = null;

  const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  // ---------- الإعداد ----------
  // Hisabi.config({ url: 'https://xxxx.supabase.co', key: '<anon key>' })
  const config = (cfg) => {
    const cur = read(CFG_KEY, {});
    write(CFG_KEY, Object.assign({}, cur, cfg));
  };
  const cfg = () => read(CFG_KEY, {});

  // ---------- مفاتيح وأكواد ----------
  const randomChars = (n, alphabet) => {
    const a = alphabet || 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // بدون حروف بتتلخبط
    const buf = new Uint8Array(n);
    (crypto.getRandomValues ? crypto : { getRandomValues: (b) => { for (let i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256); return b; } })
      .getRandomValues(buf);
    let out = '';
    for (let i = 0; i < n; i++) out += a[buf[i] % a.length];
    return out;
  };

  // مفتاح الكارت: 32 حرف عشوائي. بيتخزن على تليفون المدرس بس.
  const newCardKey = () => randomChars(32, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789');

  // كود الطالب: 1001S3-K7QX  (رقم الكارت + S + رقم المقعد + 4 حروف عشوائية)
  const newSlotCode = (cardCode, seatNo) => {
    const num = String(cardCode || '').replace(/[^0-9]/g, '') || '1000';
    return num + 'S' + seatNo + '-' + randomChars(4);
  };

  // ---------- المدرس ----------
  // بعد إنشاء الكارت محليًا: Hisabi.setCard({code:'EDU-1001', key: <newCardKey()>, subject, stage, color})
  const setCard = (card) => {
    const cur = cfg();
    write(CFG_KEY, Object.assign({}, cur, { card: Object.assign({}, cur.card, card) }));
    return card.key;
  };
  const card = () => cfg().card || null;

  // زرار «احتفظ بمفتاح الكارت»: النص اللي المدرس يبعته لنفسه
  const cardKeyForSharing = () => {
    const c = card();
    if (!c || !c.key) return null;
    return 'مفتاح كارت ' + c.code + '\n' + c.key + '\n(احتفظ بالرسالة دي. من غيرها مش هتقدر تعدّل الكارت من تليفون جديد.)';
  };

  // على تليفون جديد: Hisabi.restoreCard({code, key})
  const restoreCard = (c) => setCard(c);

  // ---------- الطابور ----------
  const queue = () => read(QUEUE_KEY, []);
  const pending = () => queue().length;
  const enqueue = (op) => {
    const q = queue();
    q.push(Object.assign({ at: Date.now() }, op));
    write(QUEUE_KEY, q);
    return q.length;
  };

  // ---------- HTTP ----------
  const request = async (path, body) => {
    const c = cfg();
    if (!c.url || !c.key) throw new Error('Hisabi.config() مطلوب الأول');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let res;
    try {
      res = await fetch(c.url + path, {
        method: 'POST',
        headers: { apikey: c.key, Authorization: 'Bearer ' + c.key, 'Content-Type': 'application/json' },
        body: JSON.stringify(body || {}),
        signal: controller.signal
      });
    } finally { clearTimeout(timer); }

    const text = await res.text();
    let payload = null;
    try { payload = text ? JSON.parse(text) : null; } catch (e) { payload = null; }
    if (!res.ok) {
      const err = new Error((payload && (payload.message || payload.hint)) || ('HTTP ' + res.status));
      err.status = res.status;
      err.code = payload && payload.code;
      err.retryable = res.status >= 500 || res.status === 429 || res.status === 0;
      throw err;
    }
    return payload;
  };

  const rpc = (fn, args) => request('/rest/v1/rpc/' + fn, args);

  // ---------- الرفع ----------
  // بتبعت كل اللي في الطابور في طلب واحد. بترجع {ok, failed} أو {offline:true}
  const push = async () => {
    const c = card();
    const q = queue();
    if (!c || !c.key || !c.code) return { skipped: 'no-card' };
    if (!q.length) return { ok: 0, failed: 0 };
    if (!navigator.onLine) return { offline: true };

    try {
      const res = await rpc('bulk_sync', { p_code: c.code, p_key: c.key, p_ops: q });
      write(QUEUE_KEY, []); // الطابور اتبعت، والسيرفر بيرجع عدد اللي نجح
      write(LAST_KEY, Date.now());
      return res || { ok: q.length, failed: 0 };
    } catch (err) {
      if (err.code === '28000' || /BAD_KEY/.test(err.message)) {
        // المفتاح غلط: منمسحش الطابور، بنبلّغ التطبيق يعرض رسالة
        return { error: 'BAD_KEY' };
      }
      if (err.retryable || !err.status) return { offline: true };
      return { error: err.message };
    }
  };

  // ---------- السحب ----------
  // الطالب: بكود الطالب
  const fetchSlot = async (slotCode) => {
    try {
      const data = await rpc('get_slot', { p_slot_code: slotCode });
      if (data) { write(CACHE_KEY, { slot: data, at: Date.now() }); return { ok: true, data }; }
      return { ok: false, notFound: true };
    } catch (err) {
      const cached = read(CACHE_KEY, null);
      return { ok: false, offline: true, error: err.message, cached: cached && cached.slot };
    }
  };

  // المدرس: الكارت كله (جهاز جديد أو استرجاع)
  const fetchCard = async () => {
    const c = card();
    if (!c || !c.key) return { error: 'no-card' };
    try {
      const data = await rpc('teacher_pull', { p_code: c.code, p_key: c.key });
      write(CACHE_KEY, { card: data, at: Date.now() });
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  // ---------- اللي التطبيق بيناديه ----------
  // بعد أي حفظ محلي للمدرس:
  //   Hisabi.record({t:'payment', slot:'1001S3-K7QX', month:'2027-01-01', paid:true});
  //   Hisabi.sync();
  const record = (op) => { const n = enqueue(op); sync(); return n; };

  const sync = () => {
    if (inflight) return inflight;
    inflight = push().finally(() => { inflight = null; });
    return inflight;
  };

  // ---------- المساحة والطلبات ----------
  // حالة الكارت: paid_seats / used_seats / max_seats / الطلبات
  const status = () => {
    const c = card();
    if (!c || !c.key) return Promise.resolve({ error: 'no-card' });
    return rpc('teacher_status', { p_code: c.code, p_key: c.key });
  };

  // ---------- صور التحويل ----------
  // ارفع الصورة الأول، وخد المسار اللي بترجع، وحطه في requestMonthly.
  const uploadProof = async (file) => {
    const c = cfg();
    const ext = (file.name || 'x.jpg').split('.').pop().toLowerCase().replace('jpeg', 'jpg');
    const ok = ['jpg', 'png', 'webp'];
    if (ok.indexOf(ext) === -1) return { error: 'BAD_TYPE' };
    if (file.size > 2 * 1024 * 1024) return { error: 'TOO_LARGE' };

    const uuid = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(16).slice(2));
    const path = uuid + '.' + ext;

    const res = await fetch(c.url + '/storage/v1/object/payment-proofs/' + path, {
      method: 'POST',
      headers: { apikey: c.key, Authorization: 'Bearer ' + c.key, 'Content-Type': file.type || 'image/jpeg' },
      body: file
    });
    if (!res.ok) return { error: 'UPLOAD_FAILED', status: res.status };
    return { ok: true, path };
  };

  // طلب دفع الشهر (٥٠ جنيه). note = مرجع التحويل، proof = مسار الصورة من uploadProof.
  const requestMonthly = (note, proof) => {
    const c = card();
    if (!c || !c.key) return Promise.resolve({ error: 'no-card' });
    return rpc('request_monthly', { p_code: c.code, p_key: c.key, p_note: note || null, p_proof: proof || null });
  };

  // لوحة الأدمن: بترجع blob URL للصورة. الصورة مش بتتقرا من غير مفتاح الأدمن.
  const proofBlobUrl = async (adminKey, path) => {
    const c = cfg();
    const res = await fetch(c.url + '/storage/v1/object/payment-proofs/' + path, {
      headers: { apikey: c.key, Authorization: 'Bearer ' + c.key, 'x-admin-key': adminKey }
    });
    if (!res.ok) return null;
    return URL.createObjectURL(await res.blob());
  };

  // ---------- الأدمن (شاشة لوحة التحكم بس) ----------
  const admin = {
    claim: (adminKey) => rpc('admin_claim', { p_key: adminKey }),
    overview: (adminKey) => rpc('admin_overview', { p_key: adminKey }),
    setPrices: (adminKey, prices) => rpc('admin_set_prices', Object.assign({ p_key: adminKey }, prices || {})),
    decideOrder: (adminKey, orderId, approve) =>
      rpc('admin_decide_order', { p_key: adminKey, p_order_id: orderId, p_approve: approve })
  };

  return {
    config, newCardKey, newSlotCode,
    setCard, card, cardKeyForSharing, restoreCard,
    record, queue, pending, sync, push,
    fetchSlot, fetchCard,
    status, requestMonthly, uploadProof, proofBlobUrl, admin,
    lastPushAt: () => read(LAST_KEY, 0)
  };
})();

// مفيش setInterval: تلات لحظات بس
document.addEventListener('DOMContentLoaded', () => { Hisabi.sync(); });
window.addEventListener('online', () => { Hisabi.sync(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') Hisabi.sync();
});
