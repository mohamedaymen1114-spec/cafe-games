/* شاشة نهاية اللعبة: احتفال حقيقي للفوز، وشكل محترم للخسارة */
(function(){
  var CSS = `
.es-ov{position:fixed;inset:0;z-index:960;display:flex;align-items:center;justify-content:center;padding:18px;
  font-family:'Tajawal','Cairo',system-ui,sans-serif;overflow:hidden;
  background:radial-gradient(120% 70% at 50% -10%,rgba(255,200,90,.55),rgba(0,0,0,0) 60%),linear-gradient(180deg,#6F5116,#082F1D 70%)}
.es-ov.win{background:radial-gradient(120% 70% at 50% -10%,rgba(255,214,102,.55),rgba(0,0,0,0) 62%),linear-gradient(180deg,#0F4A2F,#0A281A 70%)}
.es-ov.lose{background:radial-gradient(120% 70% at 50% -10%,rgba(150,90,90,.5),rgba(0,0,0,0) 62%),linear-gradient(180deg,#154C33,#0A281A 70%)}
.es-card{position:relative;margin:auto;width:min(90vw,360px);border-radius:26px;padding:20px 16px 18px;text-align:center;
  background:linear-gradient(180deg,#0F4A2F,#0A3A24);border:2px solid rgba(243,197,106,.6);
  box-shadow:0 26px 60px rgba(0,0,0,.65),inset 0 2px 0 rgba(255,255,255,.3);
  animation:esIn .42s cubic-bezier(.2,1.4,.4,1) both}
.es-ov.lose .es-card{background:linear-gradient(180deg,#0E4230,#092F1F);border-color:rgba(243,197,106,.45)}
@keyframes esIn{from{transform:scale(.72) translateY(24px);opacity:0}to{transform:scale(1) translateY(0);opacity:1}}
.es-art{width:120px;height:120px;margin:-4px auto 6px;position:relative;filter:drop-shadow(0 12px 18px rgba(0,0,0,.55));
  animation:esFloat 2.4s ease-in-out infinite}
@keyframes esFloat{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-8px) rotate(2deg)}}
.es-art img{width:100%;height:100%;object-fit:contain}
.es-h{font:900 22px 'Tajawal',sans-serif;color:#FFD966;text-shadow:0 3px 0 rgba(0,0,0,.35),0 0 18px rgba(255,214,102,.55);margin:2px 0 4px}
.es-ov.lose .es-h{color:#FFF6DE;text-shadow:0 3px 0 rgba(0,0,0,.45)}
.es-sub{font:800 12.5px 'Tajawal',sans-serif;color:#F3E6C8;opacity:1;margin-bottom:10px}
.es-stats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 12px}
.es-st{background:rgba(4,20,12,.55);border:1.5px solid rgba(243,197,106,.45);border-radius:14px;padding:8px 6px}
.es-st span{display:block;font:800 10px 'Tajawal',sans-serif;color:#FFE9A8}
.es-st b{display:block;font:900 19px 'Tajawal',sans-serif;color:#fff;direction:ltr}
.es-note{margin:2px 0 10px;font:900 15px 'Tajawal',sans-serif;color:#FFE9A8;text-shadow:0 2px 8px rgba(0,0,0,.5);direction:rtl}
.es-btn{width:100%;padding:14px 0;border-radius:16px;cursor:pointer;font:900 15px 'Tajawal',sans-serif;
  border:2px solid #FFF0B8;color:#22160A;background:linear-gradient(180deg,#FFE07A,#E0A21F);
  box-shadow:0 6px 0 rgba(0,0,0,.32),inset 0 2px 0 rgba(255,255,255,.6)}
.es-btn:active{transform:translateY(2px);box-shadow:0 3px 0 rgba(0,0,0,.32),inset 0 2px 0 rgba(255,255,255,.5)}
.es-row{display:flex;gap:8px;align-items:stretch}
.es-row .es-btn{flex:1 1 0}
.es-btn2{background:transparent;color:#FFE9A8;border:2px solid rgba(243,197,106,.65);box-shadow:inset 0 0 0 1px rgba(243,197,106,.15);font-weight:900}
.es-btn2:active{transform:translateY(2px);box-shadow:none}
.es-cv{position:absolute;inset:0;pointer-events:none}
`;
  function inject(){
    if (document.getElementById('es-css')) return;
    var st = document.createElement('style'); st.id='es-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  function ar(v){ return String(v); }
  function confetti(cv, win){
    var ctx = cv.getContext('2d');
    var W = cv.width = cv.offsetWidth * 2, H = cv.height = cv.offsetHeight * 2;
    /* باليت الكافيه: دهبي + كريمي + أخضر بس — شيلنا الأحمر #FF8A8A والأبيض النقي #FFFFFF
       (كانوا بره الباليت وبيبانوا في كل شاشات الفوز لأن ده المكوّن المشترك) */
    var cols = win ? ['#FFD966','#FFF3C4','#4ADE80','#FFC85B','#F3C56A','#FFE9A8']
                   : ['#FFC85B','#F3C56A','#FF9A3C','#FFE9A8'];
    var ps = [];
    for (var i=0;i<130;i++){
      ps.push({x:Math.random()*W, y:-Math.random()*H*0.6, r:3+Math.random()*7, vy:1.6+Math.random()*3.2,
               vx:-1.2+Math.random()*2.4, a:Math.random()*6.28, va:-0.12+Math.random()*0.24,
               c:cols[(Math.random()*cols.length)|0]});
    }
    var t0 = Date.now();
    (function loop(){
      ctx.clearRect(0,0,W,H);
      for (var i=0;i<ps.length;i++){
        var p = ps[i];
        p.x += p.vx; p.y += p.vy; p.a += p.va;
        if (p.y > H + 20){ p.y = -20; p.x = Math.random()*W; }
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a);
        ctx.fillStyle = p.c; ctx.globalAlpha = win ? 0.95 : 0.55;
        ctx.fillRect(-p.r/2, -p.r/2, p.r, p.r*1.7); ctx.restore();
      }
      if (Date.now() - t0 < 9000 && document.body.contains(cv)) requestAnimationFrame(loop);
    })();
  }
  function show(opts){
    inject();
    opts = opts || {};
    var win = !!opts.win;
    var ov = document.createElement('div'); ov.className = 'es-ov ' + (win ? 'win' : 'lose');
    var host = opts.host || null;
    if (host){
      try {
        var cs = getComputedStyle(host);
        if (cs.position === 'static') host.style.position = 'relative';
      } catch(e){}
      ov.style.position = 'absolute';
      ov.style.inset = '0';
    }
    var cv = document.createElement('canvas'); cv.className = 'es-cv'; ov.appendChild(cv);
    var card = document.createElement('div'); card.className = 'es-card';
    var art = document.createElement('div'); art.className = 'es-art';
    try {
      var ic = window.CafeIcons3D && CafeIcons3D.build();
      var src = ic && (win ? ic.badges : ic.season);
      if (src){ var im = document.createElement('img'); im.src = src; im.alt = ''; art.appendChild(im); }
    } catch(e){}
    var h = document.createElement('div'); h.className='es-h'; h.textContent = opts.title || (win ? 'كسبت!' : 'خسرت الجولة');
    var sub = document.createElement('div'); sub.className='es-sub'; sub.textContent = opts.sub || (win ? 'أداء جامد — كمّل كده' : 'معوضة في الجولة الجاية');
    card.appendChild(art); card.appendChild(h); card.appendChild(sub);
    var stats = (opts.stats || []).slice(0,4);
    if (stats.length){
      var g = document.createElement('div'); g.className='es-stats';
      /* the stats fill the card: one across, two across, three across */
      if (stats.length >= 1 && stats.length <= 3) g.style.gridTemplateColumns = 'repeat(' + stats.length + ',1fr)';
      stats.forEach(function(s){
        var d = document.createElement('div'); d.className='es-st';
        var l = document.createElement('span'); l.textContent = s.label;
        var b = document.createElement('b'); b.textContent = ar(s.value); b.setAttribute('data-to', s.value);
        d.appendChild(l); d.appendChild(b); g.appendChild(d);
      });
      card.appendChild(g);
      /* الأرقام تطلع بحركة */
      setTimeout(function(){
        [].forEach.call(g.querySelectorAll('b'), function(b){
          var raw = b.getAttribute('data-to');
          var to = Number(raw);
          /* a value like «8/8» or «0:42» is not a number: print it, don't count it */
          if (!isFinite(to) || String(raw).replace(/[0-9]/g,'') !== ''){ b.textContent = ar(raw); return; }
          b.textContent = ar(to);
          var step = Math.max(1, Math.round(to/22));
          var iv = setInterval(function(){
            n += step; if (n >= to){ n = to; clearInterval(iv); }
            b.textContent = ar(n);
          }, 34);
        });
      }, 260);
    }
    if (opts.note){
      var nt = document.createElement('div'); nt.className = 'es-note';
      nt.textContent = opts.note; card.appendChild(nt);
    }
    var btn = document.createElement('button'); btn.className='es-btn';
    btn.textContent = opts.button || (win ? 'تمام' : 'أكمّل');
    btn.onclick = function(){
      try { CafeAudio.sfx('tap'); } catch(e){}
      ov.remove();
      if (typeof opts.onClose === 'function') opts.onClose();
    };
    card.appendChild(btn);
    /* an optional second action (continue / back to the lobby), outlined so the gold
       button stays the one thing the eye lands on */
    if (opts.secondary && opts.secondary.label){
      var b2 = document.createElement('button'); b2.className = 'es-btn es-btn2';
      b2.textContent = opts.secondary.label;
      b2.onclick = function(){
        try { CafeAudio.sfx('tap'); } catch(e){}
        ov.remove();
        if (typeof opts.secondary.onClick === 'function') opts.secondary.onClick();
      };
      var row = document.createElement('div'); row.className = 'es-row';
      card.removeChild(btn);
      row.appendChild(btn); row.appendChild(b2);
      card.appendChild(row);
    }
    ov.appendChild(card);
    (host || document.body).appendChild(ov);
    try { CafeAudio.sfx(win ? 'win' : 'lose'); } catch(e){}
    try { if (navigator.vibrate) navigator.vibrate(win ? [18,40,18] : 30); } catch(e){}
    setTimeout(function(){ try { confetti(cv, win); } catch(e){} }, 60);
    return ov;
  }
  window.CafeEndScreen = { show: show };
})();
