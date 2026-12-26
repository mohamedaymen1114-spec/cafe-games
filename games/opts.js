/* اختيارات نظيفة لكل ألعاب الأسئلة: مفيش تكرار، الإجابة الصح مرة واحدة، ترتيب عشوائي كل مرة */
(function(){
  function norm(v){ return String(v == null ? '' : v).trim(); }
  function build(q, want){
    want = want || 4;
    if (!q) return null;
    var ans = norm(q.a);
    if (!ans) return null;
    var out = [ans], seen = {};
    seen[ans] = 1;
    (q.w || []).forEach(function(w){
      var v = norm(w);
      if (!v || seen[v]) return;
      seen[v] = 1; out.push(v);
    });
    var numeric = /^-?\d+$/.test(ans), guard = 0;
    while (out.length < want && numeric && guard++ < 60){
      var base = parseInt(ans, 10);
      var delta = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 8));
      var cand = String(base + delta);
      if (!seen[cand] && parseInt(cand, 10) >= 0){ seen[cand] = 1; out.push(cand); }
    }
    if (out.length < want) return null;
    out = out.slice(0, want);
    for (var i = out.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = out[i]; out[i] = out[j]; out[j] = t; }
    return out;
  }
  window.CafeOpts = { build: build, valid: function(q, n){ try { return !!build(q, n); } catch(e){ return false; } } };
})();
