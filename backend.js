/* Cafe Games - Supabase client (no dependencies, works offline-first).
   Uses the plain REST/Auth endpoints so the app keeps working from the
   service-worker cache without pulling a module from a CDN. */
(function (root) {
  'use strict';

  var CFG = {
    url: 'https://ivdjligasmsuyjzkrvsz.supabase.co',
    // Edge Function that owns every coin movement (daily gift, entry charge,
    // win bonus). Empty until the backend agent publishes it; while it is empty
    // the app shows the server balance and keeps entry/bonus disabled.
    coinsFn: 'https://ivdjligasmsuyjzkrvsz.supabase.co/functions/v1',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml2ZGpsaWdhc21zdXlqemtydnN6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNzkxODksImV4cCI6MjExMjk1NTE4OX0.vPsy2YSK3LqpmI_w4akWAHBQloMb7FY0TGOpbH_poOg'
  };

  var SKEY = 'cg.session.v1';
  var CKEY = 'cg.cache.v1';   // last known player row + ledger, for offline display

  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function del(key) { try { localStorage.removeItem(key); } catch (e) {} }

  var session = read(SKEY, null);
  var cache = read(CKEY, null);
  var listeners = [];

  function emit(evt) { listeners.forEach(function (fn) { try { fn(evt, state()); } catch (e) {} }); }

  function online() { return navigator.onLine !== false; }

  function state() {
    return {
      online: online(),
      signedIn: !!(session && session.access_token),
      player: cache ? cache.player : null,
      ledger: cache ? (cache.ledger || []) : [],
      stale: cache ? !!cache.stale : false
    };
  }

  function saveSession(s) {
    session = s;
    if (s) write(SKEY, s); else del(SKEY);
    emit('session');
  }

  function authHeaders() {
    var h = { 'apikey': CFG.key, 'Content-Type': 'application/json' };
    if (session && session.access_token) h['Authorization'] = 'Bearer ' + session.access_token;
    else h['Authorization'] = 'Bearer ' + CFG.key;
    return h;
  }

  /* one generic call for the database functions the app needs beyond the named ones */
  function rpc(name, args) {
    return req('/rest/v1/rpc/' + name, { method: 'POST', body: args || {} });
  }

  function err(msg, extra) {
    var e = new Error(msg); if (extra) e.detail = extra; return e;
  }

  /* one silent retry behind an expired access token: supabase hands out an hour-long
     token, and without this every screen after that hour looked like a dead connection */
  var refreshing = null;
  function refreshOnce(){
    if (!refreshing){
      refreshing = refresh().then(function(r){ refreshing = null; return r; }, function(e){ refreshing = null; throw e; });
    }
    return refreshing;
  }

  async function req(path, opts) {
    opts = opts || {};
    var res, body = null;
    /* no request may hang the screen: every call gives up after 15s and says so */
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var tid = ctrl ? setTimeout(function(){ try { ctrl.abort(); } catch(e){} }, opts.timeout || 15000) : null;
    try {
      res = await fetch(CFG.url + path, {
        method: opts.method || 'GET',
        headers: Object.assign(authHeaders(), opts.headers || {}),
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        signal: ctrl ? ctrl.signal : undefined
      });
    } catch (e) {
      if (tid) clearTimeout(tid);
      if (e && (e.name === 'AbortError' || /abort/i.test(String(e.message || '')))){
        var te = err('timeout'); te.kind = 'timeout';
        try { if (window.CafeOnApiError) window.CafeOnApiError('timeout', 'timeout'); } catch (x) {}
        throw te;
      }
      throw err('offline');
    }
    if (tid) clearTimeout(tid);
    var text = await res.text();
    try { body = text ? JSON.parse(text) : null; } catch (e) { body = text; }
    if (!res.ok) {
      if (res.status === 401 && !opts.retried && session && session.refresh_token && path.indexOf('/auth/v1/') !== 0){
        try { await refreshOnce(); opts.retried = true; return await req(path, opts); } catch (e) {}
      }
      var m = (body && (body.msg || body.message || body.error_description || body.error)) || ('http ' + res.status);
      var er = err(m, body); er.status = res.status;
      /* never fail silently: the screen is told what happened */
      try {
        if (res.status === 401 || res.status === 403 || /jwt|token|expired|not signed in/i.test(String(m))){
          er.kind = 'auth';
          if (window.CafeOnApiError) window.CafeOnApiError('auth', m);
        } else if (res.status === 404){
          er.kind = 'stale';
          if (window.CafeOnApiError) window.CafeOnApiError('stale', m);
        }
      } catch (e) {}
      throw er;
    }
    return body;
  }

  // ---------- auth ----------
  async function signUp(email, password, displayName, inviteCode) {
    var meta = { display_name: displayName || email.split('@')[0] };
    var code = String(inviteCode || '').trim().toUpperCase();
    if (code) meta.invite_code = code;
    var data = await req('/auth/v1/signup', {
      method: 'POST',
      body: { email: email, password: password, data: meta }
    });
    if (data && data.access_token) saveSession(normalize(data));
    return data;
  }

  function normalize(d) {
    if (!d) return null;
    if (d.session) return d.session;           // signup response shape
    return d;                                  // token response shape
  }

  async function signIn(email, password) {
    var data = await req('/auth/v1/token?grant_type=password', {
      method: 'POST', body: { email: email, password: password }
    });
    saveSession(data);
    await me(true);
    return data;
  }

  async function signOut() {
    try { await req('/auth/v1/logout', { method: 'POST' }); } catch (e) {}
    saveSession(null);
    cache = null; del(CKEY);
    emit('signout');
  }

  async function refresh() {
    if (!session || !session.refresh_token) return null;
    var data = await req('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', body: { refresh_token: session.refresh_token }
    });
    saveSession(data);
    return data;
  }

  if (session && session.refresh_token){
    var expAt = Number(session.expires_at || 0);
    if (!expAt || Math.floor(Date.now() / 1000) > expAt - 120){ refreshOnce().catch(function () {}); }
  }

  function currentEmail() {
    return session && session.user ? session.user.email : null;
  }

  // ---------- google sign-in (no supabase-js) ----------
  // Supabase redirects back to this page with the tokens in the hash.
  function oauthRedirectUrl() {
    var p = (typeof location !== 'undefined') ? location.pathname : '/';
    // the redirect must be the published page URL, not .../index.html
    p = p.replace(/index\.html$/, '');
    return location.origin + p;
  }

  function googleSignIn() {
    var u = CFG.url + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(oauthRedirectUrl());
    location.href = u;
  }

  function jwtPayload(token) {
    try {
      var part = String(token).split('.')[1] || '';
      var b = part.replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      return JSON.parse(atob(b));
    } catch (e) { return null; }
  }

  // Reads the tokens Supabase put in the hash after the Google round trip,
  // stores the session, and clears the hash so a refresh cannot replay it.
  function consumeOAuthRedirect() {
    if (typeof location === 'undefined' || !location.hash || location.hash.length < 8) return null;
    var raw = location.hash.replace(/^#/, '');
    if (raw.indexOf('access_token=') < 0 && raw.indexOf('error') < 0) return null;
    var q = {};
    raw.split('&').forEach(function (kv) {
      var i = kv.indexOf('=');
      if (i > 0) {
        var k = decodeURIComponent(kv.slice(0, i));
        q[k] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' '));
      }
    });
    try { history.replaceState(null, '', location.pathname + location.search); }
    catch (e) { location.hash = ''; }
    if (q.error) return { error: q.error, description: q.error_description || '', code: q.error_code || '' };
    if (!q.access_token) return null;
    var ttl = Number(q.expires_in || 3600);
    var s = {
      access_token: q.access_token,
      refresh_token: q.refresh_token || '',
      token_type: q.token_type || 'bearer',
      expires_in: ttl,
      expires_at: Math.floor(Date.now() / 1000) + ttl,
      user: null
    };
    var pl = jwtPayload(q.access_token);
    if (pl) s.user = { id: pl.sub, email: pl.email, provider: (pl.app_metadata && pl.app_metadata.provider) || 'google' };
    saveSession(s);
    return { session: s };
  }

  // ---------- player ----------
  var PLAYER_COLS = '*';

  async function me(force) {
    if (!session || !session.access_token) return null;
    if (!online() && cache) return cache.player;
    try {
      /* the row must belong to the signed-in account. without the filter an admin
         account (whose read policy covers every player) got whichever row the table
         returned first, so the wallet showed someone else's coins and a new account
         appeared to inherit them. */
      var uid = (session && session.user && session.user.id) || null;
      if (!uid) return null;
      var rows = await req('/rest/v1/players?select=' + PLAYER_COLS + '&auth_user_id=eq.' + encodeURIComponent(uid) + '&limit=1');
      var p = Array.isArray(rows) ? rows[0] : rows;
      if (!p) return null;
      cache = cache || {}; cache.player = p; cache.stale = false;
      write(CKEY, cache);
      emit('player');
      return p;
    } catch (e) {
      if (cache) { cache.stale = true; write(CKEY, cache); emit('stale'); return cache.player; }
      throw e;
    }
  }

  /* one wallet for the whole app: every server answer that carries a balance writes it
     here, so no screen can paint a number the server did not just say */
  function setBalance(n) {
    var v = Number(n);
    if (isNaN(v)) return null;
    cache = cache || {};
    cache.player = cache.player || {};
    cache.player.coins = Math.max(0, Math.round(v));
    write(CKEY, cache);
    emit('player');
    return cache.player.coins;
  }

  function displayId(p) {
    if (!p) return '';
    return String(p.player_no || p.player_number || p.numeric_id || p.player_code || '');
  }

  // ---------- avatar (cartoon id, google photo, or an uploaded picture) ----------
  async function setAvatarUrl(url) {
    var body = await req('/rest/v1/rpc/set_avatar_url', { method: 'POST', body: { p_url: url || null } });
    if (cache && cache.player && body && body.ok) { cache.player.avatar_url = body.avatar_url || null; write(CKEY, cache); emit('player'); }
    return body;
  }
  function playerPhoto(){ try { return (cache && cache.player && cache.player.avatar_url) || null; } catch(e){ return null; } }
  function googlePhoto() {
    try {
      var u = session && session.user;
      var m = u && (u.user_metadata || u.raw_user_meta_data);
      return (m && (m.picture || m.avatar_url)) || null;
    } catch (e) { return null; }
  }
  async function uploadAvatar(file) {
    if (!session || !session.access_token) throw err('not signed in');
    var uid = (session.user && session.user.id) || 'anon';
    var ext = (String(file.type || '').split('/')[1] || 'jpg').replace('jpeg', 'jpg');
    var name = uid + '/' + Date.now() + '.' + ext;
    var res = await fetch(CFG.url + '/storage/v1/object/avatars/' + name, {
      method: 'POST',
      headers: { 'apikey': CFG.key, 'Authorization': 'Bearer ' + session.access_token,
                 'Content-Type': file.type || 'image/jpeg', 'x-upsert': 'true' },
      body: file
    });
    if (!res.ok) throw err('upload failed');
    return CFG.url + '/storage/v1/object/public/avatars/' + name;
  }

  async function updateProfile(patch) {
    var p = await me();
    if (!p) throw err('not signed in');
    var rows = await req('/rest/v1/players?id=eq.' + encodeURIComponent(p.id), {
      method: 'PATCH', headers: { 'Prefer': 'return=representation' }, body: patch
    });
    var np = Array.isArray(rows) ? rows[0] : rows;
    if (np && cache) { cache.player = np; write(CKEY, cache); emit('player'); }
    return np;
  }

  async function heartbeat() {
    try { await req('/rest/v1/rpc/touch_last_seen', { method: 'POST', body: {} }); } catch (e) {}
  }

  // ---------- coins ----------
  async function ledger(limit) {
    if (!session || !session.access_token) return [];
    if (!online() && cache) return cache.ledger || [];
    try {
      var rows = await req('/rest/v1/coin_ledger?select=delta,reason,balance_after,created_at&order=created_at.desc&limit=' + (limit || 50));
      cache = cache || {}; cache.ledger = rows || []; write(CKEY, cache); emit('ledger');
      return rows || [];
    } catch (e) {
      if (cache) return cache.ledger || [];
      throw e;
    }
  }

  // ---------- settings + top-up ----------
  async function getSettings() {
    return req('/rest/v1/rpc/get_settings', { method: 'POST', body: {} });
  }

  async function submitTopup(planKey, amount, method, proofPath) {
    return req('/rest/v1/rpc/submit_topup', {
      method: 'POST',
      body: { p_plan_key: planKey, p_amount: Number(amount), p_method: method, p_proof_path: proofPath }
    });
  }

  /* the whole request in one call: coins, the amount he sent, the two numbers and the
     picture. it lands as pending and can never credit a coin by itself. */
  async function submitTopupFull(coins, amount, method, proofPath, fromNumber, toNumber, txnRef) {
    return req('/rest/v1/rpc/submit_topup_v2', {
      method: 'POST',
      body: { p_coins: Number(coins), p_amount: Number(amount), p_method: method || 'cash',
              p_proof_path: proofPath, p_from_number: String(fromNumber || ''),
              p_to_number: String(toNumber || ''),
              /* optional: the transfer's own reference. absent is fine, the request
                 goes through exactly as it did before this field existed */
              p_txn_ref: String(txnRef || '') }
    });
  }

  async function requestVip(level, price) {
    return req('/rest/v1/rpc/request_vip', { method:'POST', body: { p_level: Number(level), p_price: (price == null ? null : Number(price)) } });
  }

  async function myTopups() {
    var r = await req('/rest/v1/rpc/my_topups', { method: 'POST', body: {} });
    return (r && r.items) || [];
  }

  // proof goes to the private topup-proofs bucket, under the player's own uid
  async function uploadProof(file) {
    if (!session || !session.access_token) throw err('not signed in');
    var uid = session.user && session.user.id;
    if (!uid) throw err('no user id');
    var name = String(file.name || 'proof');
    var ext = (name.split('.').pop() || '').toLowerCase();
    if (!/^(jpg|jpeg|png|webp|pdf)$/.test(ext)) {
      ext = String(file.type || '').indexOf('pdf') >= 0 ? 'pdf' : 'png';
    }
    var rid = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : (Date.now().toString(36) + Math.random().toString(36).slice(2));
    var path = uid + '/' + rid + '.' + ext;
    var res;
    try {
      res = await fetch(CFG.url + '/storage/v1/object/topup-proofs/' + path, {
        method: 'POST',
        headers: {
          'apikey': CFG.key,
          'Authorization': 'Bearer ' + session.access_token,
          'Content-Type': file.type || 'application/octet-stream',
          'x-upsert': 'false'
        },
        body: file
      });
    } catch (e) { throw err('offline'); }
    if (!res.ok) {
      var t = ''; try { t = await res.text(); } catch (e) {}
      /* say what actually failed: a bare «فشل» leaves the player with a receipt on his
         phone and no way to finish the purchase */
      var why;
      if (res.status === 413) why = 'الصورة أكبر من 5 ميجا — صوّرها تاني بجودة أقل';
      else if (res.status === 415) why = 'نوع الملف مش مدعوم — ارفع صورة JPG أو PNG أو PDF';
      else if (res.status === 401 || res.status === 403) why = 'الرفع مش مسموح — سجّل خروج وادخل تاني';
      else if (res.status >= 500) why = 'السيرفر مشغول — جرّب تاني بعد شوية';
      else why = 'الرفع فشل (كود ' + res.status + ')';
      var er = err(why, t); er.status = res.status; throw er;
    }
    return path;
  }

  async function isAdmin() {
    if (!session || !session.access_token) return false;
    try {
      var rows = await req('/rest/v1/admins?select=user_id&limit=1');
      return !!(rows && rows.length);
    } catch (e) { return false; }
  }

  // admin only: grant by the plain 8-digit player_no
  async function grantByNumber(playerNo, amount, reason) {
    return req('/rest/v1/rpc/grant_coins_by_number', {
      method: 'POST',
      body: { p_player_no: Number(playerNo), p_amount: Number(amount), p_reason: reason || 'admin grant' }
    });
  }
  async function findPlayerByNumber(playerNo) {
    var rows = await req('/rest/v1/players?select=id,player_no,player_code,display_name,coins&player_no=eq.' + Number(playerNo) + '&limit=1');
    return (rows && rows[0]) || null;
  }

  // fallback for older rows: grant by player_code
  async function grantByCode(code, amount, reason) {
    return req('/rest/v1/rpc/grant_coins_by_code', {
      method: 'POST',
      body: { p_player_code: String(code).trim().toUpperCase(), p_amount: Number(amount), p_reason: reason || 'admin grant' }
    });
  }
  async function grantById(playerUuid, amount, reason) {
    return req('/rest/v1/rpc/grant_coins', {
      method: 'POST',
      body: { p_player_id: playerUuid, p_amount: Number(amount), p_reason: reason || 'admin grant' }
    });
  }

  // resolve a numeric id or code to a player row (admin can read all rows)
  async function findPlayer(idOrCode) {
    var q = String(idOrCode).trim();
    var rows = await req('/rest/v1/players?select=id,player_code,display_name,coins' +
      '&or=(player_code.eq.' + encodeURIComponent(q.toUpperCase()) + ',display_name.eq.' + encodeURIComponent(q) + ')&limit=1');
    return (rows && rows[0]) || null;
  }

  // ---------- games ----------
  async function recordGame(game, outcome, playerIds, coinsAwarded) {
    var p = await me();
    if (!p) return null;
    var ids = (playerIds && playerIds.length) ? playerIds : [p.id];
    try {
      var rows = await req('/rest/v1/game_results', {
        method: 'POST', headers: { 'Prefer': 'return=representation' },
        body: { game: game, player_ids: ids, outcome: outcome, coins_awarded: coinsAwarded || 0 }
      });
      var pending = read('cg.pending_results', []);
      write('cg.pending_results', pending);
      return rows;
    } catch (e) {
      var pending = read('cg.pending_results', []);
      pending.push({ game: game, outcome: outcome, player_ids: ids, coins_awarded: 0, at: Date.now() });
      write('cg.pending_results', pending.slice(-50));
      throw e;
    }
  }

  async function flushPending() {
    var pending = read('cg.pending_results', []);
    if (!pending.length || !online()) return 0;
    var ok = 0, left = [];
    for (var i = 0; i < pending.length; i++) {
      try {
        await req('/rest/v1/game_results', { method: 'POST', body: pending[i] });
        ok++;
      } catch (e) { left.push(pending[i]); }
    }
    write('cg.pending_results', left);
    return ok;
  }

  function myResults(limit) {
    if (!session || !session.access_token) return Promise.resolve([]);
    return req('/rest/v1/game_results?select=game,outcome,coins_awarded,created_at&order=created_at.desc&limit=' + (limit || 20))
      .catch(function () { return []; });
  }

  // ---------- inbox (own rows only) ----------
  async function inbox(limit) {
    if (!session || !session.access_token) return [];
    try {
      var rows = await req('/rest/v1/notifications?select=id,kind,title,body,coins,read_at,created_at' +
        '&order=created_at.desc&limit=' + (limit || 50));
      return rows || [];
    } catch (e) { return []; }
  }
  async function unreadCount() {
    if (!session || !session.access_token) return 0;
    try {
      var n = await req('/rest/v1/rpc/inbox_unread_count', { method: 'POST', body: {} });
      return Number(n) || 0;
    } catch (e) { return 0; }
  }




  async function myTheme() {
    try { return await req('/rest/v1/rpc/my_theme', { method: 'POST', body: {} }); } catch (e) { return null; }
  }
  function setTheme(t) {
    return req('/rest/v1/rpc/set_theme', { method: 'POST', body: { p_theme: String(t || 'default') } });
  }

  async function notice() {
    try { return await req('/rest/v1/rpc/notice_public', { method: 'POST', body: {} }); }
    catch (e) { return null; }
  }

  // ---------- public board + player card (names, avatars, hidden coins) ----------
  async function leaderboard(kind, limit) {
    try {
      var r = await req('/rest/v1/rpc/leaderboard_public', { method: 'POST', body: { p_kind: kind || 'coins', p_limit: limit || 20 } });
      return (r && r.items) || [];
    } catch (e) { return []; }
  }
  async function playerCard(no) {
    try { return await req('/rest/v1/rpc/player_public_card', { method: 'POST', body: { p_player_no: Number(no) } }); }
    catch (e) { return null; }
  }
  function setHideCoins(hide) {
    return req('/rest/v1/rpc/set_hide_coins', { method: 'POST', body: { p_hide: !!hide } });
  }

  // ---------- tournaments (read from the server, no build needed) ----------
  async function tournaments() {
    try {
      var r = await req('/rest/v1/rpc/tournaments_public', { method: 'POST', body: {} });
      return (r && r.items) || [];
    } catch (e) { return []; }
  }

  function markRead(id) {
    return req('/rest/v1/rpc/mark_notification_read', { method: 'POST', body: { p_id: id } });
  }
  function markAllRead() {
    return req('/rest/v1/rpc/mark_all_notifications_read', { method: 'POST', body: {} });
  }

  // ---------- sending coins to another player ----------

  async function inviteInfo() {
    if (!session || !session.access_token) return null;
    try { return await req('/rest/v1/rpc/my_invite_code', { method: 'POST', body: {} }); }
    catch (e) { return null; }
  }

  // ---------- coin shop ----------
  function unwrapRpc(b) {
    if (Array.isArray(b)) b = b[0];
    return b;
  }
  async function shopItems() {
    var b = unwrapRpc(await req('/rest/v1/rpc/shop_items', { method: 'POST', body: {} }));
    if (b && b.shop_items && !b.items) b = b.shop_items;
    return b || { ok: true, items: [] };
  }
  async function myItems() {
    var b = unwrapRpc(await req('/rest/v1/rpc/my_items', { method: 'POST', body: {} }));
    if (b && b.my_items && !b.items) b = b.my_items;
    return b || { ok: true, items: [] };
  }
  async function buyItem(key) {
    var b = unwrapRpc(await req('/rest/v1/rpc/buy_item', { method: 'POST', body: { p_key: key } }));
    if (b && typeof b.balance === 'number' && cache && cache.player) {
      cache.player.coins = b.balance; write(CKEY, cache); emit('player');
    }
    return b;
  }
  function vipTiers(){ return req('/rest/v1/rpc/vip_tiers_get', { method: 'POST', body: {} }); }

  // ---------- buying coins: money moves outside the app ----------
  function coinsPackages(){ return req('/rest/v1/rpc/coin_packages_get', { method: 'POST', body: {} }); }
  // the same list straight from the table, so the shelf can follow the owner's edits
  function coinsPackagesTable(){ return req('/rest/v1/coin_packages?select=coins,price_egp&active=eq.true&order=coins.asc'); }
  function coinsMine(){ return req('/rest/v1/rpc/coin_my_requests', { method: 'POST', body: {} }); }
  function coinsRequest(coins, method){
    return req('/rest/v1/rpc/request_coins', { method: 'POST', body: { p_coins: Number(coins), p_method: method || 'cash' } });
  }
  function coinsIsAdmin(){ return req('/rest/v1/rpc/coin_admin_me', { method: 'POST', body: {} }); }
  function coinsPending(){ return req('/rest/v1/rpc/coin_admin_pending', { method: 'POST', body: {} }); }
  function coinsConfirm(id, approve, note){
    return req('/rest/v1/rpc/confirm_coin_request', { method: 'POST', body: { p_id: id, p_approve: !!approve, p_admin_note: note || null } });
  }
  function paySettings(){ return req('/rest/v1/rpc/pay_settings_get', { method: 'POST', body: {} }); }
  function paySettingsSet(vodafone, instapay, note){
    return req('/rest/v1/rpc/pay_settings_set', { method: 'POST', body: { p_vodafone: vodafone || null, p_instapay: instapay || null, p_note: note || null } });
  }
  function vipTiersAdmin(){ return req('/rest/v1/rpc/vip_tiers_admin', { method: 'POST', body: {} }); }
  function vipTierAdd(label, perks, price, period){
    return req('/rest/v1/rpc/vip_tier_add', { method: 'POST', body: { p_label: label, p_perks: perks || null, p_price: (price === '' || price === null) ? null : Number(price), p_period: period || 'lifetime' } });
  }
  function vipTierRemove(id){ return req('/rest/v1/rpc/vip_tier_remove', { method: 'POST', body: { p_id: Number(id) } }); }
  // ---------- online rooms (PvP) ----------
  function rpc(name, body) {
    return req('/rest/v1/rpc/' + name, { method: 'POST', body: body || {} }).then(unwrapRpc);
  }
  var Rooms = {
    create: function (game, stake) { return rpc('create_room', { p_game: game, p_stake: Number(stake) || 50 }); },
    join:   function (code) { return rpc('join_room', { p_code: String(code || '').trim().toUpperCase() }); },
    move:   function (roomId, move) { return rpc('play_move', { p_room_id: roomId, p_move: move || {} }); },
    finish: function (roomId, winnerId) { return rpc('finish_room', { p_room_id: roomId, p_winner_id: winnerId }); },
    draw:   function (roomId) { return rpc('finish_room_draw', { p_room_id: roomId }); },
    expire: function (roomId) { return rpc('expire_turn', { p_room_id: roomId }); },
    leave:  function (roomId) { return rpc('leave_room', { p_room_id: roomId }); },
    rejoin: function (roomId) { return rpc('rejoin_room', { p_room_id: roomId }); },
    find:   function (game, stake) { return rpc('find_match', { p_game: game, p_stake: Number(stake) || 50 }); },
    cancelMatch: function () { return rpc('cancel_match', {}); },
    get: function (roomId) {
      /* room_view carries each seat's player name and level with the room row, which the
         players table cannot give the client directly: its read policy is own-row only */
      return rpc('room_view', { p_room_id: roomId }).then(function (r) {
        if (r) return r;
        return req('/rest/v1/rooms?select=*&id=eq.' + encodeURIComponent(roomId) + '&limit=1')
          .then(function (x) { return Array.isArray(x) ? x[0] : x; });
      });
    },
    byCode: function (code) {
      return req('/rest/v1/rooms?select=*&code=eq.' + encodeURIComponent(String(code || '').toUpperCase()) + '&limit=1')
        .then(function (r) { return Array.isArray(r) ? r[0] : r; });
    },
    moves: function (roomId, afterSeq) {
      return req('/rest/v1/room_moves?select=seq,player_id,move,created_at&room_id=eq.' + encodeURIComponent(roomId) +
        '&seq=gt.' + Number(afterSeq || 0) + '&order=seq.asc&limit=200');
    },
    settle: function (roomId) {
      return fetch(CFG.url + '/functions/v1/settle_pvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'apikey': CFG.key, 'Authorization': 'Bearer ' + (session && session.access_token) },
        body: JSON.stringify({ room_id: roomId })
      }).then(function (r) { return r.text().then(function (t) {
        var b = null; try { b = t ? JSON.parse(t) : null; } catch (e) { b = t; }
        if (!r.ok || (b && b.ok === false)) { var e2 = err((b && b.error) || ('http ' + r.status), b); e2.status = r.status; throw e2; }
        return b;
      }); });
    }
  };
  root.CafeRooms = Rooms;

  async function equipItem(key) {
    return unwrapRpc(await req('/rest/v1/rpc/equip_item', { method: 'POST', body: { p_key: key } }));
  }
  // previews live in the public bucket shop-previews
  function previewUrl(p) {
    var s = String(p || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    /* art that ships with the build is served from the app itself, so a store
       preview can never depend on a file someone has to upload by hand */
    if (/^assets\//i.test(s)) return s;
    return CFG.url + '/storage/v1/object/public/shop-previews/' + s.replace(/^\/+/, '');
  }

  // ---------- wiring ----------
  function onChange(fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; }
  window.addEventListener('online', function () { emit('online'); me(true).catch(function () {}); flushPending().catch(function () {}); });
  window.addEventListener('offline', function () { emit('offline'); });

  // ---------- coins (server-owned economy) ----------
  // Every call goes through the Edge Function, never straight at the tables.
  // The function returns { balance, delta, reason } on success.
  var CafeCoins = {
    ready: function () { return !!CFG.coinsFn; },
    setFunctionUrl: function (u) { CFG.coinsFn = u || ''; emit('coins-ready'); },
    async _call(action, payload) {
      if (!CFG.coinsFn) throw err('coins-offline');
      if (!session || !session.access_token) throw err('not signed in');
      var res = await fetch(CFG.coinsFn.replace(/\/$/, '') + '/' + action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'apikey': CFG.key, 'Authorization': 'Bearer ' + session.access_token },
        body: JSON.stringify(payload || {})
      });
      var body = null; var text = await res.text();
      try { body = text ? JSON.parse(text) : null; } catch (e) { body = text; }
      if (!res.ok || (body && body.ok === false)) {
        var msg = (body && (body.error || body.message)) || ('http ' + res.status);
        var e2 = err(msg, body); e2.status = res.status; e2.body = body; throw e2;
      }
      if (body && typeof body.balance === 'number' && cache && cache.player) {
        cache.player.coins = body.balance; write(CKEY, cache); emit('player');
      }
      return body;
    },
    /* 100 coins once per calendar day. Resolves {granted, balance}.
       Rejects with error 'already_claimed_today' if taken today. */
    dailyGift: async function () {
      var body = await req('/rest/v1/rpc/claim_daily', { method: 'POST', body: {} });
      if (body && body.ok === false) {
        var e = err(String(body.error || 'failed'), body);
        e.body = body;
        throw e;
      }
      if (body && typeof body.balance === 'number' && cache && cache.player) {
        cache.player.coins = body.balance; write(CKEY, cache); emit('player');
      }
      return body;
    },
    /* One finished game. The server charges the 50 entry and pays the bonus.
       payload: {game, difficulty:'medium'|'hard', outcome:'win'|'loss'|'draw'} */
    /* the live path: one Postgres RPC charges the stake and pays the win bonus
       atomically (the edge function is not published). payload carries the stake. */
    postGameStake: async function (game, difficulty, outcome, stake) {
      var id = (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID()
        : 'g-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
      var body = await req('/rest/v1/rpc/post_game_stake', {
        method: 'POST',
        body: { p_game: game, p_difficulty: difficulty, p_outcome: outcome,
                p_game_id: id, p_stake: Number(stake) || 50 }
      });
      if (body && typeof body.balance === 'number' && cache && cache.player) {
        cache.player.coins = body.balance; write(CKEY, cache); emit('player');
      }
      return body;
    },
    /* the entry ticket: the stake is charged when the match starts and held on a
       ticket the server owns. settleTicket closes it exactly once at the end. */
    openTicket: async function (game, difficulty, stake) {
      try {
        var body = await req('/rest/v1/rpc/open_game_ticket', {
          method: 'POST',
          body: { p_game: game, p_difficulty: difficulty === 'hard' ? 'hard' : 'medium',
                  p_stake: Number(stake) || 50 }
        });
        if (body && typeof body.balance === 'number' && cache && cache.player){
          cache.player.coins = body.balance; write(CKEY, cache); emit('player');
        }
        return body;
      } catch (e) {
        if (e && e.body && e.body.error) {
          if (typeof e.body.balance === 'number' && cache && cache.player) {
            cache.player.coins = e.body.balance; write(CKEY, cache); emit('player');
          }
          return e.body;
        }
        throw e;
      }
    },
    /* the run log goes to the server, which replays the game and decides the outcome
       itself: the client never says who won */
    settleRun: async function (ticketId, log) {
      try {
        var body = await req('/rest/v1/rpc/settle_game_run', {
          method: 'POST', body: { p_ticket_id: ticketId, p_log: log || [] }
        });
        return body;
      } catch (e) {
        if (e && e.body && e.body.error) {
          if (typeof e.body.balance === 'number' && cache && cache.player) {
            cache.player.coins = e.body.balance; write(CKEY, cache); emit('player');
          }
          return e.body;
        }
        throw e;
      }
    },
    settleTicket: async function (ticketId, outcome) {
      try {
        var body = await req('/rest/v1/rpc/settle_game_ticket', {
          method: 'POST', body: { p_ticket_id: ticketId, p_outcome: outcome }
        });
        return body;
      } catch (e) {
        if (e && e.body && e.body.error) {
          if (typeof e.body.balance === 'number' && cache && cache.player) {
            cache.player.coins = e.body.balance; write(CKEY, cache); emit('player');
          }
          return e.body;
        }
        throw e;
      }
    },
    economy: async function () {
      return req('/rest/v1/rpc/my_economy', { method: 'POST', body: {} });
    },
    postGame: function (game, difficulty, outcome) {
      var id = (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID()
        : 'g-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
      return CafeCoins._call('post_game', {
        game: game, difficulty: difficulty, outcome: outcome, game_id: id
      });
    }
  };

  root.CafeCoins = CafeCoins;
  root.CafeBackend = {
    coins: CafeCoins,
    config: CFG,
    rpc: rpc,
    state: state,
    onChange: onChange,
    signUp: signUp, signIn: signIn, signOut: signOut, refresh: refresh, setBalance: setBalance,
    googleSignIn: googleSignIn, consumeOAuthRedirect: consumeOAuthRedirect, oauthRedirectUrl: oauthRedirectUrl,
    getSettings: getSettings, submitTopup: submitTopup, submitTopupFull: submitTopupFull, myTopups: myTopups, requestVip: requestVip, uploadProof: uploadProof,
    currentEmail: currentEmail, signedIn: function () { return !!(session && session.access_token); },
    me: me, displayId: displayId, updateProfile: updateProfile, heartbeat: heartbeat, rooms: Rooms,
    ledger: ledger, isAdmin: isAdmin, grantByNumber: grantByNumber,
    findPlayerByNumber: findPlayerByNumber, grantByCode: grantByCode, grantById: grantById, findPlayer: findPlayer,
    recordGame: recordGame, flushPending: flushPending, myResults: myResults,
    inbox: inbox, unreadCount: unreadCount, markRead: markRead, markAllRead: markAllRead, tournaments: tournaments, leaderboard: leaderboard, playerCard: playerCard, setHideCoins: setHideCoins, notice: notice, myTheme: myTheme, setTheme: setTheme,
    inviteInfo: inviteInfo,
    setAvatarUrl: setAvatarUrl, googlePhoto: googlePhoto, uploadAvatar: uploadAvatar, playerPhoto: playerPhoto,
    shopItems: shopItems, myItems: myItems, buyItem: buyItem, equipItem: equipItem, previewUrl: previewUrl,
    coinsPackages: coinsPackages, coinsPackagesTable: coinsPackagesTable, coinsMine: coinsMine, coinsRequest: coinsRequest,
    coinsIsAdmin: coinsIsAdmin, coinsPending: coinsPending, coinsConfirm: coinsConfirm, paySettings: paySettings, vipTiers: vipTiers, paySettingsSet: paySettingsSet, vipTiersAdmin: vipTiersAdmin, vipTierAdd: vipTierAdd, vipTierRemove: vipTierRemove
  };
})(window);
