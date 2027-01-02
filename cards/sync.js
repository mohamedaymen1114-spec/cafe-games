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

  // ---------- طلب الانضمام ----------
  const requestJoin = (cardCode, name, phone) => {
    const c = cfg();
    if (!c.url || !c.key) return Promise.resolve({ error: 'no-server' });
    return rpc('request_join', { card_code: cardCode, name: name, phone: phone });
  };
  const joinStatus = (requestId) => rpc('join_status', { request_id: requestId });
  const searchCards = (term) => rpc('search_cards', { p_term: term });

  // ---------- تصدير/استيراد من السيرفر ----------
  const exportCard = () => {
    const c = card();
    if (!c || !c.key) return Promise.resolve({ error: 'no-card' });
    return rpc('export_card', { p_code: c.code, p_key: c.key });
  };
  const importCard = (payload) => {
    const c = card();
    if (!c || !c.key) return Promise.resolve({ error: 'no-card' });
    return rpc('import_card', { p_code: c.code, p_key: c.key, p_payload: payload });
  };

  // ---------- الرصيد ----------
  const payFromBalance = (planId) => {
    const c = card();
    if (!c || !c.key) return Promise.resolve({ error: 'no-card' });
    const args = { p_code: c.code, p_key: c.key };
    if (planId) args.p_plan_id = planId;   // من غيرها السيرفر بيستخدم الخطة الافتراضية
    return rpc('pay_from_balance', args);
  };
  // التورنمنت — قراءة بس (الترتيب من الدرجات، مفيش أكواد ولا أرقام في الرد)
  const tournaments = async () => {
    try { const r = await rpc('tournaments', {}); return Array.isArray(r) ? r : []; }
    catch (e) { return []; }
  };
  const tournamentRanking = async (id) => {
    try { const r = await rpc('tournament_ranking', { p_tournament_id: id }); return Array.isArray(r) ? r : []; }
    catch (e) { return []; }
  };
  const tournamentMyRank = async (id, slotCode) => {
    try { return await rpc('tournament_my_rank', { p_tournament_id: id, p_slot_code: slotCode }); }
    catch (e) { return null; }
  };

  // الخطط الشغالة (شهري/٣ شهور/سنة...) — قراءة بس
  const plans = async () => {
    try { const r = await rpc('plans', {}); return Array.isArray(r) ? r : []; }
    catch (e) { return []; }
  };
  const requestTopup = (amount, note, proof) => {
    const c = card();
    if (!c || !c.key) return Promise.resolve({ error: 'no-card' });
    return rpc('request_topup', { p_code: c.code, p_key: c.key, p_amount: Number(amount) || 0, p_note: note || null, p_proof: proof || null });
  };

  // ---------- إعدادات السيرفر (السعر من السيرفر، مش من الكود) ----------
  const APP_CFG_KEY = 'hisabi.appcfg.v2';
  const appConfig = async (force) => {
    const cached = read(APP_CFG_KEY, null);
    if (!force && cached && cached.data && (Date.now() - (cached.at || 0) < 10 * 60 * 1000)) return cached.data;
    try {
      const d = await rpc('app_config', {});
      if (d) { write(APP_CFG_KEY, { at: Date.now(), data: d }); return d; }
    } catch (e) {}
    return cached && cached.data ? cached.data : null;
  };
  const cardPrice = async () => {
    const c = await appConfig();
    const p = c && Number(c.card_price_piasters);
    return p ? p / 100 : null;
  };
  // شعار الكارت: ارفع على الباكت العام الأول، وبعدين ابعت المسار
  const uploadCardLogo = async (file) => {
    const c = cfg();
    if (!c.url || !c.key) return { error: 'NO_CONFIG' };
    const ext = (file.name || 'x.png').split('.').pop().toLowerCase().replace('jpeg', 'jpg');
    if (['jpg', 'png', 'webp'].indexOf(ext) === -1) return { error: 'BAD_TYPE' };
    if (file.size > 2 * 1024 * 1024) return { error: 'TOO_LARGE' };
    const path = 'logo-' + ((crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(16).slice(2))) + '.' + ext;
    const res = await fetch(c.url + '/storage/v1/object/card-logos/' + path, {
      method: 'POST',
      headers: { apikey: c.key, Authorization: 'Bearer ' + c.key, 'Content-Type': file.type || 'image/png' },
      body: file
    });
    if (!res.ok) return { error: 'UPLOAD_FAILED', status: res.status };
    return { ok: true, path };
  };
  const setCardLogo = (path) => {
    const c = card();
    if (!c || !c.key) return Promise.resolve({ error: 'no-card' });
    return rpc('set_card_logo', { p_code: c.code, p_key: c.key, p_logo_path: path });
  };
  const deleteMyCard = (confirm) => {
    const c = card();
    if (!c || !c.key) return Promise.resolve({ error: 'no-card' });
    return rpc('delete_my_card', { p_code: c.code, p_key: c.key, p_confirm: confirm !== false });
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

  // ---------- اللحظي (Realtime) ----------
  // عقد السيرفر: قناة «card:<hex sha256(upper(trim(code)))» · حدث «changed» · broadcast عام.
  // الـpayload فيه {kind, at} بس — مفيش صفوف. عشان كده بنعمل refetch (debounce ٣٠٠ms)
  // وبعدها بنرسم. لو الـjoin اترفض (too_many_connections) أو النت قطع: سحب دوري هادي.
  const LIVE_KEY = 'hisabi.live.v2';
  let liveWs = null, liveRetryAt = 0, liveSubs = [], liveRef = 0, liveHexCache = {};
  const liveCfg = () => read(LIVE_KEY, { ok: 0, last: 0, via: '' });

  // sha256 بالجافاسكريبت لو crypto.subtle مش موجود
  const sha256hexJS = (str) => {
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const rr = (x, n) => (x >>> n) | (x << (32 - n));
    const bytes = new TextEncoder().encode(str);
    const l = bytes.length, withOne = l + 1;
    const total = ((withOne + 8 + 63) >> 6) << 6;
    const buf = new Uint8Array(total); buf.set(bytes); buf[l] = 0x80;
    const bits = l * 8;
    for (let i = 0; i < 4; i++) buf[total - 1 - i] = (bits >>> (8 * i)) & 0xff;
    const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const w = new Uint32Array(64);
    for (let off = 0; off < total; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = (buf[off+i*4]<<24) | (buf[off+i*4+1]<<16) | (buf[off+i*4+2]<<8) | buf[off+i*4+3];
      for (let i = 16; i < 64; i++) {
        const s0 = rr(w[i-15],7) ^ rr(w[i-15],18) ^ (w[i-15] >>> 3);
        const s1 = rr(w[i-2],17) ^ rr(w[i-2],19) ^ (w[i-2] >>> 10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) >>> 0;
      }
      let [a,b,c,d,e,f,g,h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rr(e,6) ^ rr(e,11) ^ rr(e,25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = rr(a,2) ^ rr(a,13) ^ rr(a,22);
        const mj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + mj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0]+a)>>>0; H[1] = (H[1]+b)>>>0; H[2] = (H[2]+c)>>>0; H[3] = (H[3]+d)>>>0;
      H[4] = (H[4]+e)>>>0; H[5] = (H[5]+f)>>>0; H[6] = (H[6]+g)>>>0; H[7] = (H[7]+h)>>>0;
    }
    return H.map(x => x.toString(16).padStart(8, '0')).join('');
  };

  const channelName = async (code) => {
    const key = String(code || '').trim().toUpperCase();
    if (liveHexCache[key]) return liveHexCache[key];
    let hex = '';
    try {
      if (window.crypto && crypto.subtle && crypto.subtle.digest) {
        const buf = new TextEncoder().encode(key);
        hex = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', buf)))
          .map(b => b.toString(16).padStart(2, '0')).join('');
      } else hex = sha256hexJS(key);
    } catch (e) { hex = sha256hexJS(key); }
    liveHexCache[key] = 'card:' + hex;
    return liveHexCache[key];
  };

  // السحب الافتراضي: الكارت كله للمدرس (أو الحاجة اللي الطالب بيشوفها)
  const liveFetchAll = async () => {
    const c = card();
    if (!c || !c.code) return null;
    try { return c.key ? await rpc('teacher_pull', { p_code: c.code, p_key: c.key }) : null; }
    catch (e) { return null; }
  };

  const liveFire = (via) => { liveSubs.forEach(fn => { try { fn(via); } catch (e) {} }); };

  const liveClose = () => {
    if (!liveWs) return;
    try { liveWs.send(JSON.stringify({ topic: 'phoenix', event: 'phx_leave', ref: String(++liveRef), payload: {} })); } catch (e) {}
    try { liveWs.close(); } catch (e) {}
    liveWs = null;
  };

  const liveConnect = async (code) => {
    const c = cfg();
    if (!c.url || !c.key || !code) return null;
    if (Date.now() < liveRetryAt) return null;
    if (liveWs && (liveWs.readyState === 0 || liveWs.readyState === 1)) return liveWs;
    let topic;
    try { topic = 'realtime:' + await channelName(code); } catch (e) { return null; }
    let ws;
    try {
      ws = new WebSocket(c.url.replace(/^https/, 'wss').replace(/^http/, 'ws') +
        '/realtime/v1/websocket?apikey=' + encodeURIComponent(c.key) + '&vsn=1.0.0');
    } catch (e) { liveRetryAt = Date.now() + 600000; return null; }
    liveWs = ws;
    ws.onopen = () => {
      try {
        ws.send(JSON.stringify({
          topic, event: 'phx_join', ref: String(++liveRef),
          payload: { config: { broadcast: { self: false }, presence: { key: '' }, postgres_changes: [] } }
        }));
      } catch (e) {}
    };
    ws.onmessage = (ev) => {
      let m = null; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (!m) return;
      if (m.event === 'phx_reply' && m.payload && m.payload.status === 'error') {
        // الـjoin اترفض — منعملش ضجة، السحب الدوري شغال
        liveRetryAt = Date.now() + 600000; liveClose(); return;
      }
      const inner = m.payload && m.payload.event ? m.payload.event : m.event;
      if (inner === 'changed') liveFire('rt');
      else if (m.event === 'broadcast' || m.event === 'presence_diff') liveFire('rt');
    };
    ws.onclose = () => { liveWs = null; };
    ws.onerror = () => { liveRetryAt = Date.now() + 600000; liveClose(); };
    return ws;
  };

  // live({ fetch, onData, every, initial }) → { stop, refresh, lastAt }
  const live = (opts) => {
    const o = opts || {};
    const fetcher = o.fetch || liveFetchAll;
    const every = Math.max(5000, Number(o.every) || 12000);
    let last = '', stopped = false, busy = false, debounce = null;

    const run = async (why) => {
      if (stopped || busy) return;
      if (document.visibilityState === 'hidden') return;
      busy = true;
      try {
        const data = await fetcher();
        const sig = JSON.stringify(data || null);
        if (sig !== last) {
          const first = !last;
          last = sig;
          const st = liveCfg(); st.ok = (st.ok || 0) + 1; st.last = Date.now(); st.via = why; write(LIVE_KEY, st);
          if (!first || o.initial !== false) { try { o.onData && o.onData(data, { first, why }); } catch (e) {} }
        }
      } catch (e) {}
      busy = false;
    };

    const onSignal = (via) => {
      clearTimeout(debounce);
      debounce = setTimeout(() => run(via || 'rt'), 300);
    };
    liveSubs.push(onSignal);

    const codeNow = () => {
      if (o.code) return o.code;
      const c = card();
      return c && c.code ? c.code : '';
    };
    if (codeNow()) liveConnect(codeNow());
    const id = setInterval(() => run('poll'), every);
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        if (codeNow()) liveConnect(codeNow());
        run('vis');
      } else liveClose();   // القناة بتتقفل في الخلفية (اتصال واحد بس)
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('beforeunload', liveClose);
    run('start');

    const stop = () => {
      stopped = true; clearInterval(id); clearTimeout(debounce);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('beforeunload', liveClose);
      liveSubs = liveSubs.filter(fn => fn !== onSignal);
      if (!liveSubs.length) liveClose();
    };
    return { stop, refresh: () => run('manual'), lastAt: () => liveCfg().last };
  };

  // ---------- قناة الإعدادات app:config ----------
  // الأدمن لما يغيّر الاسم أو اللون أو السعر، القناة بتبعت 'changed'،
  // والتطبيق بيسحب app_config() تاني ويحدّث نفسه من غير ما يقفل.
  const CFG_CHANNEL = 'app:config';
  let cfgWs = null, cfgRetryAt = 0, cfgSubs = [], cfgRef = 0, cfgTimer = null;
  const cfgFire = () => {
    clearTimeout(cfgTimer);
    cfgTimer = setTimeout(() => { cfgSubs.forEach(fn => { try { fn('rt'); } catch (e) {} }); }, 400);
  };
  const cfgConnect = () => {
    const c = cfg();
    if (!c.url || !c.key) return null;
    if (Date.now() < cfgRetryAt) return null;
    if (cfgWs && (cfgWs.readyState === 0 || cfgWs.readyState === 1)) return cfgWs;
    let ws;
    try {
      ws = new WebSocket(c.url.replace(/^https/, 'wss').replace(/^http/, 'ws') +
        '/realtime/v1/websocket?apikey=' + encodeURIComponent(c.key) + '&vsn=1.0.0');
    } catch (e) { cfgRetryAt = Date.now() + 600000; return null; }
    cfgWs = ws;
    ws.onopen = () => {
      try {
        ws.send(JSON.stringify({
          topic: 'realtime:' + CFG_CHANNEL, event: 'phx_join', ref: String(++cfgRef),
          payload: { config: { broadcast: { self: false }, presence: { key: '' }, postgres_changes: [] } }
        }));
      } catch (e) {}
    };
    ws.onmessage = (ev) => {
      let m = null; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (!m) return;
      if (m.event === 'phx_reply' && m.payload && m.payload.status === 'error') {
        cfgRetryAt = Date.now() + 600000; try { ws.close(); } catch (e) {} cfgWs = null; return;
      }
      const inner = m.payload && m.payload.event ? m.payload.event : m.event;
      if (inner === 'changed' || m.event === 'broadcast') cfgFire();
    };
    ws.onclose = () => { cfgWs = null; };
    ws.onerror = () => { cfgRetryAt = Date.now() + 600000; try { ws.close(); } catch (e) {} cfgWs = null; };
    return ws;
  };
  const liveConfig = (cb) => {
    cfgSubs.push(cb);
    cfgConnect();
    const onVis = () => {
      if (document.visibilityState === 'visible') cfgConnect();
      else { try { cfgWs && cfgWs.close(); } catch (e) {} cfgWs = null; }
    };
    document.addEventListener('visibilitychange', onVis);
    return {
      stop: () => {
        cfgSubs = cfgSubs.filter(f => f !== cb);
        document.removeEventListener('visibilitychange', onVis);
        if (!cfgSubs.length) { clearTimeout(cfgTimer); try { cfgWs && cfgWs.close(); } catch (e) {} cfgWs = null; }
      }
    };
  };

  return {
    config, newCardKey, newSlotCode, live, liveFetchAll, liveConfig,
    setCard, card, cardKeyForSharing, restoreCard,
    record, queue, pending, sync, push,
    fetchSlot, fetchCard, appConfig, cardPrice, uploadCardLogo, setCardLogo, deleteMyCard,
    payFromBalance, plans, tournaments, tournamentRanking, tournamentMyRank, requestTopup, exportCard, importCard, requestJoin, joinStatus, searchCards,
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
