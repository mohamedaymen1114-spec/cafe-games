/* 3D ball renderer for the billiards table: felt-bounce, spherical shading from the two
   lamps, tight contact shadow, specular spot and a number printed with a curve. */
(function(){
  var COLORS = {1:'#EFC000',2:'#1D4FBF',3:'#C41E1E',4:'#5B2A8E',5:'#E06A10',6:'#0E7038',7:'#7E2323',8:'#141414'};
  function base(id){ if(id===0) return '#F4F2EC'; var k = id>8 ? id-8 : id; return COLORS[k] || '#9A9A9A'; }

  var cache = {};
  function numTile(id, r){
    var key = id + ':' + Math.round(r*2);
    if (cache[key]) return cache[key];
    var w = Math.max(8, Math.round(r*1.06)), h = Math.max(8, Math.round(r*1.06));
    var tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
    var t = tmp.getContext('2d');
    t.fillStyle = '#111'; t.textAlign = 'center'; t.textBaseline = 'middle';
    t.font = '700 ' + Math.round(h*0.78) + 'px system-ui, sans-serif';
    t.fillText(String(id), w/2, h*0.52);
    var out = document.createElement('canvas'); out.width = w; out.height = h;
    var o = out.getContext('2d');
    var amp = h * 0.055;
    for (var i = 0; i < w; i++){
      var u = (i / (w-1)) * 2 - 1;
      o.drawImage(tmp, i, 0, 1, h, i, amp * u * u, 1, h);
    }
    cache[key] = out;
    return out;
  }

  function draw(g, x, y, r, id, opt){
    opt = opt || {};
    var cue = opt.cue || id === 0;
    var c = base(id), stripe = !cue && id > 8;

    /* contact shadow: a tight dark pool at the point of contact, not a big round shadow */
    g.save(); g.translate(x, y + r*0.90); g.scale(1, 0.30);
    var sh = g.createRadialGradient(0, 0, r*0.12, 0, 0, r*1.06);
    sh.addColorStop(0, 'rgba(0,0,0,0.60)');
    sh.addColorStop(0.42, 'rgba(0,0,0,0.30)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh; g.beginPath(); g.arc(0, 0, r*1.06, 0, 7); g.fill();
    g.restore();

    /* the ball itself */
    g.save();
    g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
    g.fillStyle = stripe ? '#F6F4EE' : c;
    g.fillRect(x-r, y-r, 2*r, 2*r);
    if (stripe){
      g.fillStyle = c; g.beginPath();
      g.moveTo(x-r, y-r*0.52);
      g.quadraticCurveTo(x, y-r*0.40, x+r, y-r*0.52);
      g.lineTo(x+r, y+r*0.52);
      g.quadraticCurveTo(x, y+r*0.40, x-r, y+r*0.52);
      g.closePath(); g.fill();
    }
    /* light from the two lamps above: bright crown, soft fall to a dark bottom */
    var lg = g.createRadialGradient(x - r*0.26, y - r*0.40, r*0.04, x - r*0.04, y - r*0.06, r*1.52);
    lg.addColorStop(0, 'rgba(255,255,255,0.60)');
    lg.addColorStop(0.26, 'rgba(255,255,255,0.12)');
    lg.addColorStop(0.55, 'rgba(0,0,0,0.06)');
    lg.addColorStop(0.80, 'rgba(0,0,0,0.36)');
    lg.addColorStop(1, 'rgba(0,0,0,0.62)');
    g.fillStyle = lg; g.fillRect(x-r, y-r, 2*r, 2*r);
    /* the cloth throws a green light back onto the bottom edge */
    var fg = g.createRadialGradient(x, y + r*0.98, r*0.10, x, y + r*0.86, r*1.00);
    fg.addColorStop(0, 'rgba(126,226,148,0.40)');
    fg.addColorStop(1, 'rgba(126,226,148,0)');
    g.fillStyle = fg; g.fillRect(x-r, y-r, 2*r, 2*r);
    g.restore();

    /* the number: a matte printed patch, curved with the ball */
    if (!cue){
      var nr = r*0.405;
      g.save();
      g.beginPath(); g.arc(x, y, nr, 0, 7); g.clip();
      g.fillStyle = '#F7F5EF'; g.fillRect(x-nr, y-nr, nr*2, nr*2);
      var ig = g.createRadialGradient(x - nr*0.2, y - nr*0.3, nr*0.1, x, y, nr*1.25);
      ig.addColorStop(0, 'rgba(255,255,255,0)');
      ig.addColorStop(0.72, 'rgba(0,0,0,0.05)');
      ig.addColorStop(1, 'rgba(0,0,0,0.30)');
      g.fillStyle = ig; g.fillRect(x-nr, y-nr, nr*2, nr*2);
      var tile = numTile(id, nr*2);
      g.drawImage(tile, x - nr*0.78, y - nr*0.72, nr*1.56, nr*1.44);
      g.restore();
    }

    /* specular: one soft spot from the lamp above-left plus a small hot core */
    var sx = x - r*0.34, sy = y - r*0.44;
    var sg = g.createRadialGradient(sx, sy, 0, sx, sy, r*0.36);
    sg.addColorStop(0, 'rgba(255,255,255,0.85)');
    sg.addColorStop(0.38, 'rgba(255,255,255,0.26)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, r*0.36, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.beginPath(); g.ellipse(sx - r*0.02, sy - r*0.03, r*0.072, r*0.050, 0, 0, 7); g.fill();
    /* the second lamp catches the upper right rim */
    g.save();
    g.beginPath(); g.arc(x, y, r*0.975, Math.PI*1.50, Math.PI*1.94);
    g.strokeStyle = 'rgba(255,255,255,0.30)'; g.lineWidth = r*0.055; g.lineCap = 'round'; g.stroke();
    g.restore();
  }
  window.CafeBall3D = { draw: draw, base: base };
})();
