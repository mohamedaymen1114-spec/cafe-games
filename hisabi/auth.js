/* تسجيل الدخول بجوجل — تدفق OAuth مع PKCE.
   على الويب: redirect عادي. جوه تطبيق أندرويد: المتصفح بياخد الـURL ويرجّع
   على deep link hisabi://auth، والشل بيبلّغ الصفحة عن طريق __hsbAuthReturn.
   مفيش أي سر (client secret) هنا — التطبيق عميل عام. */
(function () {
  var CFG = window.EDU_CONFIG || {};
  var G = CFG.google || {};
  var AUTH = 'https://accounts.google.com/o/oauth2/v2/auth';
  var TOKEN = 'https://oauth2.googleapis.com/token';
  var LS_VERIFIER = '__hsb_pkce';
  var LS_STATE = '__hsb_state';
  var LS_USER = '__hsb_google';

  function b64url(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function rand(n) {
    var a = new Uint8Array(n);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return b64url(a);
  }
  function hasSubtle() {
    return !!(window.crypto && window.crypto.subtle && window.TextEncoder);
  }
  async function s256(str) {
    var d = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return b64url(new Uint8Array(d));
  }
  function isShell() { return typeof window.HsbShell !== 'undefined' && window.HsbShell; }
  function redirectUri() { return isShell() ? (G.androidRedirect || 'hisabi://auth') : (G.redirectUri || ''); }
  function configured() { return !!(G.clientId && String(G.clientId).length > 20); }

  async function signIn() {
    if (!configured()) {
      var e = new Error('GOOGLE_NOT_CONFIGURED');
      e.code = 'not_configured';
      throw e;
    }
    var verifier = rand(48);
    var method = hasSubtle() ? 'S256' : 'plain';
    var challenge = method === 'S256' ? await s256(verifier) : verifier;
    var state = rand(16);
    try {
      localStorage.setItem(LS_VERIFIER, verifier);
      localStorage.setItem(LS_STATE, state);
    } catch (err) {}
    var q = [
      'client_id=' + encodeURIComponent(G.clientId),
      'redirect_uri=' + encodeURIComponent(redirectUri()),
      'response_type=code',
      'scope=' + encodeURIComponent(G.scope || 'openid email profile'),
      'code_challenge=' + encodeURIComponent(challenge),
      'code_challenge_method=' + method,
      'state=' + encodeURIComponent(state),
      'prompt=select_account'
    ].join('&');
    var url = AUTH + '?' + q;
    if (isShell() && window.HsbShell.openUrl) window.HsbShell.openUrl(url);
    else location.href = url;
    return { started: true, method: method };
  }

  async function handleReturn(href) {
    var u = new URL(href);
    var params = u.searchParams || new URLSearchParams(u.search);
    var code = params.get('code');
    var state = params.get('state');
    var err = params.get('error');
    if (err) throw new Error('GOOGLE_' + err);
    if (!code) throw new Error('GOOGLE_NO_CODE');
    var savedState = localStorage.getItem(LS_STATE);
    if (savedState && state && savedState !== state) throw new Error('GOOGLE_STATE_MISMATCH');
    var verifier = localStorage.getItem(LS_VERIFIER);
    if (!verifier) throw new Error('GOOGLE_NO_VERIFIER');
    var body = new URLSearchParams();
    body.set('client_id', G.clientId);
    body.set('code', code);
    body.set('code_verifier', verifier);
    body.set('grant_type', 'authorization_code');
    body.set('redirect_uri', redirectUri());
    var res = await fetch(TOKEN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });
    if (!res.ok) throw new Error('GOOGLE_TOKEN_' + res.status);
    var tok = await res.json();
    var claims = {};
    try {
      claims = JSON.parse(atob(String(tok.id_token).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    } catch (e) {}
    var user = { email: claims.email || '', name: claims.name || '', picture: claims.picture || '', sub: claims.sub || '' };
    try {
      localStorage.setItem(LS_USER, JSON.stringify(user));
      localStorage.removeItem(LS_VERIFIER);
      localStorage.removeItem(LS_STATE);
    } catch (e) {}
    return user;
  }

  function user() {
    try { return JSON.parse(localStorage.getItem(LS_USER) || 'null'); } catch (e) { return null; }
  }
  function signOut() {
    try { localStorage.removeItem(LS_USER); } catch (e) {}
  }

  window.__hsbAuthReturn = function (href) {
    handleReturn(href).then(function (u) {
      window.dispatchEvent(new CustomEvent('hisabi:google', { detail: { ok: true, user: u } }));
    }).catch(function (err) {
      window.dispatchEvent(new CustomEvent('hisabi:google', { detail: { ok: false, error: String(err && err.message || err) } }));
    });
  };

  window.HisabiAuth = {
    configured: configured,
    signIn: signIn,
    handleReturn: handleReturn,
    user: user,
    signOut: signOut,
    isShell: isShell
  };
})();
