/* الكود السريع: مولّد QR محلي + ماسح بالكاميرا (الإذن اختياري) */
(function () {
  var PREFIX = 'hisabi:card:';
  var A = null; try { if (typeof Auth !== 'undefined' && Auth && Auth.current) A = Auth; } catch (e) {} if (!A && window.Auth && window.Auth.current) A = window.Auth;
  var acc = A ? A.current() : null;
  var $ = function (id) { return document.getElementById(id); };
  var msg = $('msg');

  function say(t) { if (msg) msg.textContent = t; }

  function idOf(a) { return a ? String(a.id || '') : ''; }

  function drawQR(text) {
    var cv = $('qrcv');
    if (!cv || !window.qrcode) return;
    var qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    var n = qr.getModuleCount();
    var size = cv.width;
    var cell = Math.floor(size / (n + 8));   /* 4 modules quiet zone each side */
    var pad = Math.floor((size - cell * n) / 2);
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#0b241c';
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) ctx.fillRect(pad + c * cell, pad + r * cell, cell, cell);
      }
    }
  }

  if (acc) {
    var text = PREFIX + idOf(acc);
    drawQR(text);
    $('who').textContent = acc.name + (acc.role === 'teacher' ? ' — مدرس' : acc.role === 'student' ? ' — طالب' : '');
    $('code').textContent = idOf(acc);
  } else {
    $('who').textContent = 'مفيش حساب مسجّل على الجهاز';
    say('سجّل دخول الأول عشان يبقى لك كود خاص.');
  }

  var stream = null, raf = null;
  function stopCam() {
    if (raf) cancelAnimationFrame(raf), raf = null;
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    $('scanbox').style.display = 'none';
    $('stop').style.display = 'none';
  }

  function openCard(id) {
    var accs = [];
    try { accs = JSON.parse(localStorage.getItem('educards.accounts.v1') || '[]'); } catch (e) {}
    var hit = null;
    for (var i = 0; i < accs.length; i++) if (accs[i].id === id) hit = accs[i];
    if (!hit) { say('الكود ده لكارت مش موجود على الجهاز ده.'); return; }
    try { localStorage.setItem('__hsb_scanned', id); } catch (e) {}
    say('لقينا الكارت: ' + hit.name + ' — بنفتح…');
    setTimeout(function () {
      location.href = (hit.role === 'teacher' ? 'index.html' : 'student.html');
    }, 500);
  }

  function tick() {
    var v = $('cam');
    if (!v || v.readyState < 2) { raf = requestAnimationFrame(tick); return; }
    var cv = document.createElement('canvas');
    cv.width = v.videoWidth; cv.height = v.videoHeight;
    cv.getContext('2d').drawImage(v, 0, 0);
    try {
      var img = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height);
      var res = window.jsQR ? jsQR(img.data, img.width, img.height) : null;
      if (res && res.data) {
        var d = String(res.data);
        if (d.indexOf(PREFIX) === 0) {
          stopCam();
          openCard(d.slice(PREFIX.length));
          return;
        }
      }
    } catch (e) {}
    raf = requestAnimationFrame(tick);
  }

  $('scan').onclick = function () {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      say('الجهاز ده مش بيدعم الكاميرا من المتصفح. ابحث بالاسم عادي.');
      return;
    }
    say('بنطلب إذن الكاميرا…');
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then(function (s) {
        stream = s;
        $('cam').srcObject = s;
        $('scanbox').style.display = 'block';
        $('stop').style.display = 'inline-block';
        $('cam').play();
        say('وجّه الكاميرا ناحية الكود.');
        raf = requestAnimationFrame(tick);
      })
      .catch(function (e) {
        var n = (e && e.name) || '';
        if (n === 'NotAllowedError') say('مش مسموح بالكاميرا. عادي — ابحث بالاسم من شاشة الطلاب.');
        else if (n === 'NotFoundError') say('مفيش كاميرا على الجهاز ده.');
        else say('الكاميرا مش متاحة دلوقتي. البحث العادي شغال زي ما هو.');
      });
  };
  $('stop').onclick = function () { stopCam(); say('اتقفلت الكاميرا.'); };
})();
