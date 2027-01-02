// ============================================================
//  auth.js — حسابات محلية (أوفلاين بالكامل)
//  · الباسورد بيتخزن hash + salt (SHA-256 مع 2000 تكرار) — مش نص صريح
//  · الجلسة على الجهاز، والدور (مدرس/طالب) مربوط بالحساب
//  · جوجل: مكانه موجود، والربط الحقيقي من شل الأندرويد بعدين
// ============================================================
const Auth = (() => {
  const AKEY = "educards.accounts.v1";
  const SKEY = "educards.session.v1";
  const ITER = 2000;

  // ---------- SHA-256 (تنفيذ محلي، من غير أي مكتبة أو نت) ----------
  function sha256(ascii) {
    function rightRotate(v, a) { return (v >>> a) | (v << (32 - a)); }
    const mathPow = Math.pow, maxWord = mathPow(2, 32);
    let result = "", words = [], asciiBitLength = ascii.length * 8;
    let hash = sha256.h = sha256.h || [], k = sha256.k = sha256.k || [], primeCounter = k.length;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += "\x80";
    while (ascii.length % 64 - 56) ascii += "\x00";
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      if (j >> 8) return "";
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, j += 16), oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
            w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? "0" : "") + b.toString(16);
    }
    return result;
  }
  function hashPass(pass, salt) {
    let h = salt + ":" + pass;
    for (let i = 0; i < ITER; i++) h = sha256(h + salt);
    return h;
  }
  function rnd(n) {
    const c = "abcdefghijklmnopqrstuvwxyz0123456789"; let s = "";
    for (let i = 0; i < n; i++) s += c[Math.floor(Math.random() * c.length)];
    return s;
  }
  const load = (k, d) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : d; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const digits = s => String(s || "").replace(/\D/g, "");

  let accounts = load(AKEY, []);
  let session = load(SKEY, null);

  const api = {
    accounts() { return accounts.slice(); },
    current() { return session ? accounts.find(a => a.id === session.id) || null : null; },
    isLogged() { return !!api.current(); },
    hasAny() { return accounts.length > 0; },

    signup({ phone, pass, name }) {
      const p = digits(phone);
      if (p.length < 10) return { error: "رقم التليفون مش كامل" };
      if (String(pass).length < 6) return { error: "الباسورد 6 حروف على الأقل" };
      if (accounts.some(a => a.phone === p)) return { error: "الرقم ده مسجّل قبل كده — سجّل دخول" };
      const salt = rnd(16);
      const acc = { id: "U-" + rnd(8), phone: p, name: (name || "").trim() || "مستخدم", salt, hash: hashPass(pass, salt), iter: ITER, role: null, createdAt: new Date().toISOString(), google: false };
      accounts.push(acc); save(AKEY, accounts);
      session = { id: acc.id, at: new Date().toISOString() }; save(SKEY, session);
      return { account: acc };
    },
    login({ phone, pass }) {
      const p = digits(phone);
      const acc = accounts.find(a => a.phone === p);
      if (!acc) return { error: "مفيش حساب بالرقم ده" };
      if (hashPass(pass, acc.salt) !== acc.hash) return { error: "الباسورد غلط" };
      session = { id: acc.id, at: new Date().toISOString() }; save(SKEY, session);
      return { account: acc };
    },
    setRole(role) {
      const acc = api.current(); if (!acc) return null;
      acc.role = role; save(AKEY, accounts); return acc;
    },
    logout() { session = null; try { localStorage.removeItem(SKEY); } catch (e) {} },
    // إعادة تعيين بكود المدرس/الأدمن
    resetPass({ phone, code, pass, masterCode }) {
      const acc = accounts.find(a => a.phone === digits(phone));
      if (!acc) return { error: "مفيش حساب بالرقم ده" };
      if (digits(code) !== digits(masterCode)) return { error: "كود إعادة التعيين غلط" };
      if (String(pass).length < 6) return { error: "الباسورد 6 حروف على الأقل" };
      acc.salt = rnd(16); acc.hash = hashPass(pass, acc.salt); save(AKEY, accounts);
      return { account: acc };
    },
    // الصورة الشخصية: صورة من التليفون أو أيقونة — بتتخزن على الجهاز بس
    setAvatar(avatar) {
      const acc = api.current(); if (!acc) return null;
      acc.avatar = avatar; save(AKEY, accounts); return acc;
    },
    avatarOf(acc) { return (acc && acc.avatar) || null; },

    // جوجل: مكانه محفوظ، والربط من شل الأندرويد
    linkGoogle(email) {
      const acc = api.current(); if (!acc) return null;
      acc.google = { email: email || "", linked: false, pending: true };
      save(AKEY, accounts); return acc;
    }
  };
  api.hashPass = hashPass;
  api.rnd = rnd;
  return api;
})();

// متاح للشل وللحماية (guard) برضه
window.Auth = Auth;
