/* =====================================================================
   Cards3D — القاعدة المشتركة لألعاب الكروت (بلوت · كونكان · تريكس · طرنيب)
   جوخ غامق بخامة حقيقية + إطار خشب دهبي، كارت 3D بحواف مستديرة وسُمك وظل،
   ضهر ورق بنقش دهبي، شريط رسايل ثابت، وليبلات جلوس جوه الفلت.
   ===================================================================== */
(function(){
  if (window.Cards3D) return;
  var C = window.Cards3D = {};

  /* ---------- CSS مشترك ---------- */
  var css = [
    '.cg-msg{position:absolute;left:50%;transform:translateX(-50%);bottom:92px;z-index:6;pointer-events:none;',
    ' max-width:min(90%,760px);padding:7px 20px;border-radius:14px;text-align:center;',
    " font:900 17px 'Tajawal','Cairo',system-ui,sans-serif;color:#FFE9C2;",
    ' background:linear-gradient(180deg,rgba(10,26,20,.95),rgba(6,16,12,.95));',
    ' border:1.5px solid rgba(243,197,106,.55);box-shadow:0 10px 26px rgba(0,0,0,.55)}',
    '.cg-msg.cg-err{color:#FFD9CF;border-color:rgba(232,107,82,.75);background:linear-gradient(180deg,rgba(60,18,12,.95),rgba(34,8,6,.95))}',
    '.cg-seat{position:absolute;z-index:5;pointer-events:none;padding:4px 13px;border-radius:999px;white-space:nowrap;',
    " font:900 13px 'Tajawal','Cairo',system-ui,sans-serif;color:#2A1708;",
    ' background:linear-gradient(180deg,#FFE9A8,#D9A94C);border:1px solid rgba(255,240,200,.65);',
    ' box-shadow:0 6px 16px rgba(0,0,0,.45)}',
    '.cg-seat.cg-foe{color:#FFE9C2;background:linear-gradient(180deg,rgba(16,40,30,.96),rgba(8,20,15,.96));',
    ' border-color:rgba(243,197,106,.5)}',
    '.cg-meld{position:absolute;left:50%;transform:translateX(-50%);z-index:4;pointer-events:none;',
    ' min-width:34%;min-height:52px;border-radius:16px;border:1.5px dashed rgba(243,197,106,.28);',
    ' background:rgba(0,0,0,.14)}'
  ].join('');
  function injectCss(){
    if (document.getElementById('cards3d-css')) return;
    var s = document.createElement('style'); s.id = 'cards3d-css'; s.textContent = css;
    document.head.appendChild(s);
  }
  injectCss();

  /* ---------- الجوخ ---------- */
  function feltCanvas(){
    var N = 512, c = document.createElement('canvas'); c.width = c.height = N;
    var g = c.getContext('2d');
    g.fillStyle = '#0B3D2C'; g.fillRect(0, 0, N, N);
    for (var y = 0; y < N; y += 3){ g.fillStyle = 'rgba(255,255,255,0.020)'; g.fillRect(0, y, N, 1); }
    for (var x = 0; x < N; x += 3){ g.fillStyle = 'rgba(0,0,0,0.030)'; g.fillRect(x, 0, 1, N); }
    for (var i = 0; i < 16000; i++){
      g.fillStyle = Math.random() > .5 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.045)';
      g.fillRect(Math.random() * N, Math.random() * N, 1.6, 1.6);
    }
    var v = g.createRadialGradient(N/2, N/2, N*0.18, N/2, N/2, N*0.72);
    v.addColorStop(0, 'rgba(255,255,255,0.06)'); v.addColorStop(1, 'rgba(0,0,0,0.22)');
    g.fillStyle = v; g.fillRect(0, 0, N, N);
    return c;
  }
  C.feltMat = function(THREE){
    var t = new THREE.CanvasTexture(feltCanvas());
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
    if (THREE.SRGBColorSpace && 'colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshPhysicalMaterial({
      color: 0x0B3D2C, bumpMap: t, bumpScale: 0.035, roughness: 0.96, metalness: 0,
      sheen: 0.18, sheenColor: new THREE.Color(0x1f7d55), envMapIntensity: 0.16
    });
  };

  /* ---------- وش الكارت المشترك ----------
     تصميم واحد لكل ألعاب الكوتشينة: ورق أبيض بإطار دهبي، الرقم والرمز في
     الركنين (فوق شمال وتحت يمين مدوّرين)، والرمز الكبير في النص. */
  function faceCanvas(suit, rank, opts){
    opts = opts || {};
    var compact = !!opts.compact;
    var W = 256, H = 384, S = compact ? 2 : 4;
    var c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
    var g = c.getContext('2d'); g.scale(S, S);
    var RED = '#D32F2F', BLACK = '#1A1A1A';
    var col = (suit && suit.red) ? RED : BLACK;
    if (suit && suit.color && /^#(C8|D3|E8|FF|F4|E3)/i.test(suit.color)) col = RED;
    if (suit && suit.color && /^#(1A|0B|11|22)/i.test(suit.color)) col = BLACK;
    /* الورق: أبيض لفوق وكريمي خفيف تحت */
    var pg = g.createLinearGradient(0, 0, 0, H);
    pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(1, '#F7F1E3');
    g.fillStyle = pg; g.fillRect(0, 0, W, H);
    /* الإطار */
    g.strokeStyle = 'rgba(190,170,120,.85)'; g.lineWidth = 3;
    g.strokeRect(7, 7, W - 14, H - 14);
    g.strokeStyle = 'rgba(243,197,106,.55)'; g.lineWidth = 1.2;
    g.strokeRect(13, 13, W - 26, H - 26);
    /* الركنين */
    function corner(x, y, rot){
      g.save(); g.translate(x, y); g.rotate(rot);
      g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.font = '900 ' + (String(rank).length > 1 ? 58 : 68) + "px Tajawal, system-ui, sans-serif";
      g.fillText(String(rank), 0, 0);
      g.font = "900 52px Tajawal, system-ui, sans-serif";
      g.fillText(suit ? suit.ar : '', 0, 50);
      g.restore();
    }
    corner(38, 66, 0);
    corner(W - 38, H - 30, Math.PI);
    /* الرمز الكبير في النص */
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = "900 148px Tajawal, system-ui, sans-serif";
    g.fillText(suit ? suit.ar : '', W / 2, H / 2 + 8);
    /* لمعة خفيفة */
    var sh = g.createLinearGradient(0, 0, W, H);
    sh.addColorStop(0, 'rgba(255,255,255,.55)');
    sh.addColorStop(.45, 'rgba(255,255,255,0)');
    sh.addColorStop(1, 'rgba(0,0,0,.07)');
    g.fillStyle = sh; g.fillRect(0, 0, W, H);
    return c;
  }
  C.faceCanvas = faceCanvas;
  C.faceTex = function(THREE, suit, rank, opts){
    var t = new THREE.CanvasTexture(faceCanvas(suit, rank, opts));
    if (THREE.SRGBColorSpace && 'colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  /* ---------- الورق ---------- */
  function backCanvas(){
    var W = 256, H = 384, c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    var grd = g.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, '#12503A'); grd.addColorStop(.55, '#0C3A2A'); grd.addColorStop(1, '#072A1E');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(217,169,76,.55)'; g.lineWidth = 5;
    g.strokeRect(10, 10, W - 20, H - 20);
    g.lineWidth = 2; g.strokeStyle = 'rgba(217,169,76,.35)';
    g.strokeRect(20, 20, W - 40, H - 40);
    g.strokeStyle = 'rgba(217,169,76,.20)'; g.lineWidth = 2;
    for (var i = -H; i < W + H; i += 18){
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + H, H); g.stroke();
      g.beginPath(); g.moveTo(i + H, 0); g.lineTo(i, H); g.stroke();
    }
    g.fillStyle = 'rgba(217,169,76,.9)';
    g.beginPath(); g.arc(W/2, H/2, 34, 0, Math.PI*2); g.fill();
    g.fillStyle = '#0C3A2A'; g.beginPath(); g.arc(W/2, H/2, 27, 0, Math.PI*2); g.fill();
    g.fillStyle = 'rgba(217,169,76,.95)';
    g.font = '900 34px Tajawal, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('♠', W/2, H/2 + 1);
    return c;
  }
  C.backTex = function(THREE){
    if (!C._backTex){
      var t = new THREE.CanvasTexture(backCanvas());
      if (THREE.SRGBColorSpace && 'colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
      C._backTex = t;
    }
    return C._backTex;
  };
  C.backMat = function(THREE){
    if (!C._backMat) C._backMat = new THREE.MeshPhysicalMaterial({
      map: C.backTex(THREE), roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.6
    });
    return C._backMat;
  };

  function roundShape(w, h, r){
    var x = w/2 - r, z = h/2 - r, s = new THREE_SHAPE();
    s.moveTo(-x, -z - r); s.lineTo(x, -z - r);
    s.quadraticCurveTo(x + r, -z - r, x + r, -z);
    s.lineTo(x + r, z); s.quadraticCurveTo(x + r, z + r, x, z + r);
    s.lineTo(-x, z + r); s.quadraticCurveTo(-x - r, z + r, -x - r, z);
    s.lineTo(-x - r, -z); s.quadraticCurveTo(-x - r, -z - r, -x, -z - r);
    return s;
  }
  var THREE_SHAPE = function(){ return new (window.__THREE.Shape)(); };

  C.cardMesh = function(THREE, faceMat, backMat, w, h, t, edgeHex){
    window.__THREE = window.__THREE || THREE;
    w = w || 0.86; h = h || 1.24; t = t || 0.045;
    if (!C._geo){
      var r = Math.min(w, h) * 0.10;
      var shape = roundShape(w, h, r);
      var body = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: true, bevelThickness: t*0.32, bevelSize: 0.014, bevelSegments: 2, curveSegments: 8 });
      body.rotateX(-Math.PI/2);
      body.translate(0, -t/2, 0);
      C._geo = body;
      var face = new THREE.ShapeGeometry(shape, 8);
      var pos = face.attributes.position, uv = face.attributes.uv;
      for (var i = 0; i < pos.count; i++){
        uv.setXY(i, (pos.getX(i) + w/2) / w, (pos.getY(i) + h/2) / h);
      }
      uv.needsUpdate = true;
      face.rotateX(-Math.PI/2);
      C._faceGeo = face;
      C._edgeMat = new THREE.MeshPhysicalMaterial({ color: 0xE6DCC4, roughness: 0.78, clearcoat: 0.04, clearcoatRoughness: 0.5, envMapIntensity: 0.18 });
      C._edgeMats = { '16707005': C._edgeMat };
    }
    /* a card lying face down must read as its BACK from every angle. the cream paper
       edge belongs to a face-up card; on a face-down fan that edge was the only thing
       the eye caught, so the opponent hands looked like blank white cards. */
    var edgeMat = C._edgeMat;
    if (edgeHex != null){
      var key = String(edgeHex);
      if (!C._edgeMats[key]) C._edgeMats[key] = new THREE.MeshPhysicalMaterial({ color: edgeHex, roughness: 0.78, clearcoat: 0.04, clearcoatRoughness: 0.5, envMapIntensity: 0.18 });
      edgeMat = C._edgeMats[key];
    }
    var g = new THREE.Group();
    var b = new THREE.Mesh(C._geo, edgeMat);
    b.castShadow = true; b.receiveShadow = true;
    g.add(b);
    var lift = t/2 + t*0.32 + 0.004;
    var top = new THREE.Mesh(C._faceGeo, faceMat);
    top.position.y = lift; top.receiveShadow = true;
    g.add(top);
    var bot = new THREE.Mesh(C._faceGeo, backMat || C.backMat(THREE));
    bot.position.y = -lift; bot.rotation.x = Math.PI; bot.castShadow = true;
    g.add(bot);
    return g;
  };

  /* ---------- اختيار كارت بالإصبع ----------
     الـraycast على كروت مجمّعة بيبقى هشّ (مجموعة فيها جسم ووش وضهر)،
     فبنحسب مكان كل كارت على الشاشة بالإسقاط ونختار الأقرب للضغطة. */
  C.project = function(THREE, cam, obj, dom){
    var v = new THREE.Vector3();
    obj.getWorldPosition(v);
    v.project(cam);
    return { x: (v.x * 0.5 + 0.5) * dom.clientWidth, y: (-v.y * 0.5 + 0.5) * dom.clientHeight };
  };
  C.pickHand = function(THREE, cam, dom, meshes, cx, cy, radius){
    var best = -1, bd = 1e9;
    for (var i = 0; i < meshes.length; i++){
      if (!meshes[i]) continue;
      var p = C.project(THREE, cam, meshes[i], dom);
      var d = Math.sqrt((p.x-cx)*(p.x-cx) + (p.y-cy)*(p.y-cy));
      if (d < bd){ bd = d; best = i; }
    }
    if (best >= 0 && bd <= (radius || 95)) return best;
    return -1;
  };

  /* ---------- الشريط الرسائلي ---------- */
  C.say = function(host, txt, isErr){
    var e = host.querySelector('.cg-msg');
    if (!e){ e = document.createElement('div'); e.className = 'cg-msg'; host.appendChild(e); }
    e.textContent = txt || '';
    e.classList.toggle('cg-err', !!isErr);
    e.style.display = txt ? 'block' : 'none';
    return e;
  };

  /* widest spacing that still keeps the whole hand row inside the frame, measured by
     projecting the outermost card to the screen, so 1280 and 1640 both fit */
  C.handSpacing = function(THREE, cam, n, z, maxNDC, cardHalf){
    if(!cam || n < 2) return 0.62;
    var v = new THREE.Vector3(), lo = 0.14, hi = 0.78, mid;
    for(var i=0;i<16;i++){
      mid = (lo + hi) / 2;
      v.set((n - 1) / 2 * mid + cardHalf, 0.02, z).project(cam);
      if(Math.abs(v.x) <= maxNDC) lo = mid; else hi = mid;
    }
    return Math.max(0.14, lo);
  };
})();
