/* إدارة مطعم: كافيه 3D، زباين بيقعدوا، وانت بتخدّم الطلبات الصح قبل الوقت ما يخلص. */
(function(){
'use strict';
var THREE=window.THREE, B={}, S={}, HUD={}, CUSTS=[];
function mat(c,r,m,cc){ return new THREE.MeshPhysicalMaterial({ color:c, roughness:r===undefined?0.6:r, metalness:m||0.05, clearcoat:cc||0.2, envMapIntensity:0.9 }); }

var ITEMS=[
  { id:'coffee', name:'قهوة',  color:0x5B3A1E, cup:0xF2E8D8 },
  { id:'tea',    name:'شاي',   color:0xA8442A, cup:0xF2E8D8 },
  { id:'juice',  name:'عصير',  color:0xE08A1E, cup:0xF6D9A0 },
  { id:'cake',   name:'كيك',   color:0xD9A94C, cup:0xC98A55 },
  { id:'sand',   name:'ساندويتش', color:0xC08A3E, cup:0xE8C88A },
  { id:'crois',  name:'كرواسون',  color:0xD9A24A, cup:0xE0B070 }
];
var ROUND_TIME=80, WIN_COINS=90, TABLES=6;

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function tex(c,rx,ry){ var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1); try{ t.colorSpace=THREE.SRGBColorSpace; }catch(e){} return t; }
function tileTex(){
  var S2=256,c=cv(S2,S2),g=c.getContext('2d');
  g.fillStyle='#3A2415'; g.fillRect(0,0,S2,S2);
  var n=4, sz=S2/n;
  for(var y=0;y<n;y++) for(var x=0;x<n;x++){
    var sh=(x+y)%2? '#4E3220' : '#3F2718';
    g.fillStyle=sh; g.fillRect(x*sz+2,y*sz+2,sz-4,sz-4);
    g.strokeStyle='rgba(0,0,0,.28)'; g.lineWidth=2; g.strokeRect(x*sz+2,y*sz+2,sz-4,sz-4);
  }
  return c;
}
function skyTex(){
  var W=1024,H=512,c=cv(W,H),g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,'#123A52'); gr.addColorStop(0.45,'#2E6E8E'); gr.addColorStop(0.8,'#C9A06A'); gr.addColorStop(1,'#E8D3A6');
  g.fillStyle=gr; g.fillRect(0,0,W,H); return c;
}

function fitCam(cam,W,H){
  var BASE=37.5, BA=1640/720, a=W/H;
  if(a>=BA){ cam.fov=BASE; }
  else { var h=Math.atan(Math.tan(BASE*Math.PI/360)*BA); cam.fov=Math.min(62, 2*Math.atan(Math.tan(h)/a)*180/Math.PI); }
  cam.aspect=a; cam.updateProjectionMatrix();
}
function build(host){
  if(!THREE) return null;
  var W=host.clientWidth||1280, H=host.clientHeight||720;
  var ren=new THREE.WebGLRenderer({antialias:true, alpha:true});
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false); ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  try{ ren.outputColorSpace=THREE.SRGBColorSpace; }catch(e){}
  ren.domElement.style.cssText='display:block;width:100%;height:100%';
  host.appendChild(ren.domElement);

  var sc=new THREE.Scene();
  var cam=new THREE.PerspectiveCamera(39, W/H, 0.1, 200);
  cam.position.set(0, 5.2, 9.8); cam.lookAt(0, 1.9, -1.8);
  fitCam(cam,W,H);

  sc.add(new THREE.HemisphereLight(0xFFF3DC, 0x3A2C1E, 1.0));
  var d1=new THREE.DirectionalLight(0xFFE9C4, 1.9); d1.position.set(5,8,6); d1.castShadow=true;
  d1.shadow.mapSize.set(2048,2048); d1.shadow.camera.left=-8; d1.shadow.camera.right=8;
  d1.shadow.camera.top=8; d1.shadow.camera.bottom=-8; sc.add(d1);
  var warm=new THREE.PointLight(0xFFCF8A, 2.4, 26); warm.position.set(0,4.6,2.0); sc.add(warm);

  var sky=new THREE.Mesh(new THREE.SphereGeometry(70,32,20),
    new THREE.MeshBasicMaterial({ map:tex(skyTex(),1,1), side:THREE.BackSide, depthWrite:false, fog:false }));
  sky.position.y=4; sc.add(sky);

  /* أرضية */
  var floorTex=tileTex();
  var floor=new THREE.Mesh(new THREE.BoxGeometry(20,0.3,14), new THREE.MeshPhysicalMaterial({ map:tex(floorTex,5,4), roughness:0.38, metalness:0.12, clearcoat:0.7, envMapIntensity:0.9 }));
  floor.position.y=-0.15; floor.receiveShadow=true; sc.add(floor);
  /* سجادة في المقدمة */
  var rugTex=(function(){ var W2=512,H2=256,c2=cv(W2,H2),g2=c2.getContext('2d');
    g2.fillStyle='#6B2B2A'; g2.fillRect(0,0,W2,H2);
    g2.strokeStyle='#D9A94C'; g2.lineWidth=10; g2.strokeRect(10,10,W2-20,H2-20);
    g2.lineWidth=3; g2.strokeRect(24,24,W2-48,H2-48);
    g2.strokeStyle='rgba(217,169,76,.55)'; g2.lineWidth=2;
    for(var dx=0;dx<5;dx++) for(var dy=0;dy<3;dy++){
      var cxx=70+dx*95, cyy=70+dy*60;
      g2.beginPath(); g2.moveTo(cxx,cyy-16); g2.lineTo(cxx+16,cyy); g2.lineTo(cxx,cyy+16); g2.lineTo(cxx-16,cyy); g2.closePath(); g2.stroke();
    }
    return c2; })();
  var rug=new THREE.Mesh(new THREE.PlaneGeometry(17,4.6), new THREE.MeshPhysicalMaterial({ map:tex(rugTex,1,1), roughness:0.9, metalness:0.0, clearcoat:0.05 }));
  rug.rotation.x=-Math.PI/2; rug.position.set(0,0.02,1.1); rug.receiveShadow=true; sc.add(rug);

  /* حيطة خلفية */
  var wallMat=mat(0xE4D6BA,0.86,0.04,0.10);
  var wall=new THREE.Mesh(new THREE.BoxGeometry(20,7,0.4), wallMat);
  wall.position.set(0,3.5,-6.4); wall.receiveShadow=true; sc.add(wall);
  var wallL=new THREE.Mesh(new THREE.BoxGeometry(0.4,7,14), wallMat);
  wallL.position.set(-10,3.5,-0.4); wallL.receiveShadow=true; sc.add(wallL);
  var wallR=new THREE.Mesh(new THREE.BoxGeometry(0.4,7,14), wallMat);
  wallR.position.set(10,3.5,-0.4); wallR.receiveShadow=true; sc.add(wallR);
  var ceil=new THREE.Mesh(new THREE.BoxGeometry(20.4,0.4,16), mat(0xCFC0A2,0.92,0.03,0.06));
  ceil.position.set(0,7.0,-0.4); sc.add(ceil);
  var trim=new THREE.Mesh(new THREE.BoxGeometry(20,0.22,0.5), mat(0xD9A94C,0.25,0.9,0.6));
  trim.position.set(0,4.2,-6.35); sc.add(trim);
  var trimL=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.22,14), mat(0xD9A94C,0.25,0.9,0.6));
  trimL.position.set(-9.85,4.2,-0.4); sc.add(trimL);
  var trimR=trimL.clone(); trimR.position.x=9.85; sc.add(trimR);
  for(var li=0;li<3;li++){
    var lamp=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.28,0.22,18), mat(0xD9A94C,0.3,0.9,0.6));
    lamp.position.set(-4.5+li*4.5,6.6,-0.4); sc.add(lamp);
    var pl=new THREE.PointLight(0xFFD9A0, 1.5, 16); pl.position.set(-4.5+li*4.5,6.2,-0.4); sc.add(pl);
  }

  /* بار */
  var counter=new THREE.Mesh(new THREE.BoxGeometry(7.2,1.2,1.0), mat(0x2B1A0E,0.55,0.2,0.4));
  counter.position.set(0,0.6,-5.7); counter.castShadow=true; counter.receiveShadow=true; sc.add(counter);
  var ctop=new THREE.Mesh(new THREE.BoxGeometry(7.4,0.14,1.15), mat(0xE8D9BC,0.35,0.15,0.5));
  ctop.position.set(0,1.27,-5.7); ctop.castShadow=true; sc.add(ctop);
  /* ماكينة إسبريسو: جسم + صنابير + مقابض + فوّهة + صينية */
  var MX=-2.2, MZ=-5.7, MBY=1.34;
  var machine=new THREE.Mesh(new THREE.BoxGeometry(1.7,1.05,0.9), mat(0xB9BCC0,0.28,0.85,0.6));
  machine.position.set(MX,MBY+0.52,MZ); machine.castShadow=true; sc.add(machine);
  var mtop=new THREE.Mesh(new THREE.BoxGeometry(1.78,0.12,0.96), mat(0xD9A94C,0.24,0.92,0.6));
  mtop.position.set(MX,MBY+1.10,MZ); sc.add(mtop);
  var hopper=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.24,0.46,18), mat(0x2A2A2E,0.25,0.75,0.5));
  hopper.position.set(MX,MBY+1.36,MZ); hopper.castShadow=true; sc.add(hopper);
  var hcap=new THREE.Mesh(new THREE.CylinderGeometry(0.36,0.36,0.07,18), mat(0xD9A94C,0.24,0.92,0.6));
  hcap.position.set(MX,MBY+1.60,MZ); sc.add(hcap);
  for(var mi=0;mi<2;mi++){
    var ghx=MX-0.42+mi*0.84;
    var gh=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.15,0.22,16), mat(0x8E9298,0.3,0.9,0.5));
    gh.position.set(ghx,MBY+0.62,MZ+0.46); gh.rotation.x=Math.PI/2; sc.add(gh);
    var pf=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.13,0.07,16), mat(0x2A2A2A,0.4,0.7,0.4));
    pf.position.set(ghx,MBY+0.50,MZ+0.50); pf.rotation.x=Math.PI/2; sc.add(pf);
    var hdl=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.045,0.44,10), mat(0x1F1F1F,0.45,0.5,0.3));
    hdl.position.set(ghx,MBY+0.44,MZ+0.72); hdl.rotation.x=Math.PI/2; sc.add(hdl);
    var knb=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.085,0.10,14), mat(0xD9A94C,0.24,0.92,0.6));
    knb.position.set(ghx,MBY+0.92,MZ+0.46); knb.rotation.x=Math.PI/2; sc.add(knb);
    var led=new THREE.Mesh(new THREE.SphereGeometry(0.038,10,8), new THREE.MeshBasicMaterial({ color:mi?0x63D08A:0xE05A48 }));
    led.position.set(ghx,MBY+0.75,MZ+0.46); sc.add(led);
  }
  var tray=new THREE.Mesh(new THREE.BoxGeometry(1.66,0.06,0.42), mat(0x6E7278,0.3,0.85,0.4));
  tray.position.set(MX,MBY+0.06,MZ+0.62); sc.add(tray);
  var wand=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.03,0.62,10), mat(0x9EA2A8,0.28,0.9,0.5));
  wand.position.set(MX+0.86,MBY+0.45,MZ+0.44); wand.rotation.z=0.28; sc.add(wand);
  var wandTip=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.035,0.12,10), mat(0x3A3A3A,0.35,0.8,0.4));
  wandTip.position.set(MX+0.95,MBY+0.16,MZ+0.44); sc.add(wandTip);
  for(var cu=0;cu<5;cu++){
    var cup=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.09,0.20,14), mat(0xF2E8D8,0.35,0.05,0.5));
    cup.position.set(0.9+cu*0.30,1.44,-5.45); cup.castShadow=true; sc.add(cup);
  }
  var jar=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.42,16), mat(0xE8DCC4,0.2,0.1,0.6));
  jar.position.set(2.5,1.55,-5.5); jar.castShadow=true; sc.add(jar);
  for(var sh2=0;sh2<2;sh2++){
    var shelf=new THREE.Mesh(new THREE.BoxGeometry(6.4,0.12,0.55), mat(0x8A5A2B,0.45,0.15,0.4));
    shelf.position.set(0.4,2.55+sh2*0.70,-6.1); shelf.castShadow=true; sc.add(shelf);
    for(var bo=0;bo<7;bo++){
      var btl=new THREE.Mesh(new THREE.CylinderGeometry(0.10,0.12,0.50,12), mat([0x2E6E9E,0xA8442A,0xD9A94C,0x1E5C41][bo%4],0.3,0.25,0.5));
      btl.position.set(-2.4+bo*0.82,2.86+sh2*0.70,-6.1); btl.castShadow=true; sc.add(btl);
    }
  }
  var menu=(function(){ var c=cv(960,256),g=c.getContext('2d');
    g.fillStyle='#123024'; g.fillRect(0,0,960,256);
    g.strokeStyle='#D9A94C'; g.lineWidth=12; g.strokeRect(10,10,940,236);
    g.strokeStyle='rgba(217,169,76,.45)'; g.lineWidth=3; g.strokeRect(26,26,908,204);
    g.fillStyle='#F2D48A'; g.font='bold 52px sans-serif'; g.textAlign='center'; g.textBaseline='middle';
    g.fillText('المنيو', 480, 56);
    g.fillStyle='#D9A94C'; g.fillRect(320,84,320,3);
    g.font='bold 38px sans-serif'; g.fillStyle='#F6E7C2';
    g.fillText('قهوة  ·  شاي  ·  عصير', 480, 124);
    g.fillText('كيك  ·  ساندويتش  ·  كرواسون', 480, 172);
    g.font='bold 24px sans-serif'; g.fillStyle='#D9A94C';
    g.fillText('كافيه موني', 480, 202);
    return c; })();
  var board=new THREE.Mesh(new THREE.BoxGeometry(6.0,1.6,0.12), new THREE.MeshBasicMaterial({ map:tex(menu,1,1) }));
  board.position.set(0.6,4.6,-6.06); sc.add(board);
  var frX=[-8.4,-6.4,6.4,8.4], frC=[0x62B08A,0x6FB4E0,0xD98A5A,0xC86A50];
  for(var fr3=0;fr3<4;fr3++){
    var bx=frX[fr3];
    var fr=new THREE.Mesh(new THREE.BoxGeometry(1.15,1.5,0.10), mat(0xD9A94C,0.28,0.9,0.6));
    fr.position.set(bx,3.4,-6.14); sc.add(fr);
    var ar=new THREE.Mesh(new THREE.BoxGeometry(0.92,1.25,0.06), mat(frC[fr3],0.45,0.05,0.35));
    ar.position.set(bx,3.4,-6.08); sc.add(ar);
  }

  /* ترابيزات */
  B.tables=[];
  var spots=[[-6.5,-0.8],[-3.9,-0.8],[-1.3,-0.8],[1.3,-0.8],[3.9,-0.8],[6.5,-0.8]];
  var chairCols=[0xB03A2E,0x24476B,0x8A6A2A,0x5B2A4A,0x2E5B4A,0x7A3A1E];
  function mkChair(colHex){
    var ch=new THREE.Group();
    var cc3=mat(colHex,0.72,0.05,0.2), legMat=mat(0x4A3520,0.55,0.35,0.25);
    var seat=new THREE.Mesh(new THREE.BoxGeometry(0.86,0.13,0.86), cc3);
    seat.position.y=0.45; seat.castShadow=true; ch.add(seat);
    var back=new THREE.Mesh(new THREE.BoxGeometry(0.86,0.78,0.13), cc3);
    back.position.set(0,0.85,-0.365); back.castShadow=true; ch.add(back);
    for(var l2=0;l2<4;l2++){
      var lx=(l2%2?0.33:-0.33), lz=(l2<2?0.33:-0.33);
      var lg=new THREE.Mesh(new THREE.CylinderGeometry(0.062,0.052,0.39,10), legMat);
      lg.position.set(lx,0.195,lz); lg.castShadow=true; ch.add(lg);
    }
    var brace=new THREE.Mesh(new THREE.BoxGeometry(0.66,0.06,0.06), legMat);
    brace.position.set(0,0.16,0.33); ch.add(brace);
    var brace2=brace.clone(); brace2.position.z=-0.33; ch.add(brace2);
    return ch;
  }
  spots.forEach(function(p,i){
    var g=new THREE.Group();
    var top=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,0.16,32), mat(0x8A5A2B,0.35,0.15,0.6));
    top.position.y=0.72; top.castShadow=true; top.receiveShadow=true; g.add(top);
    var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.22,0.72,16), mat(0x3A2A18,0.4,0.7,0.3));
    leg.position.y=0.36; leg.castShadow=true; g.add(leg);
    var ring=new THREE.Mesh(new THREE.TorusGeometry(1.06,0.05,8,40), mat(0xD9A94C,0.24,0.92,0.6));
    ring.rotation.x=Math.PI/2; ring.position.y=0.80; g.add(ring);
    var plate=new THREE.Mesh(new THREE.CylinderGeometry(0.30,0.30,0.035,24), mat(0xF2EAD8,0.3,0.05,0.5));
    plate.position.set(0,0.82,0.02); plate.castShadow=true; g.add(plate);
    var cup=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.07,0.13,16), mat(0xF6F1E6,0.28,0.05,0.5));
    cup.position.set(0.34,0.86,0.22); cup.castShadow=true; g.add(cup);
    var cnd=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.055,0.22,14), mat(0xE8DCC4,0.5,0.05,0.3));
    cnd.position.set(-0.36,0.91,0.18); g.add(cnd);
    var flame=new THREE.Mesh(new THREE.SphereGeometry(0.045,10,8), new THREE.MeshBasicMaterial({ color:0xFFC24A }));
    flame.position.set(-0.36,1.06,0.18); g.add(flame);
    var ord=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.09,18), mat(0xD9A94C,0.4,0.2,0.4));
    ord.position.set(0,0.86,0.02); ord.visible=false; g.add(ord);
    var chA=mkChair(chairCols[(i*2)%chairCols.length]);
    chA.position.set(p[0],0,p[1]-1.45); sc.add(chA);
    var chB=mkChair(chairCols[(i*2+1)%chairCols.length]);
    chB.position.set(p[0]+(p[0]<0?-1.45:1.45),0,p[1]);
    chB.rotation.y=(p[0]<0?Math.PI/2:-Math.PI/2);
    sc.add(chB);
    g.position.set(p[0],0,p[1]); sc.add(g);
    var hl=new THREE.Mesh(new THREE.TorusGeometry(0.52,0.035,10,36), new THREE.MeshBasicMaterial({ color:0xF3C56A }));
    hl.rotation.x=Math.PI/2; hl.position.set(p[0],0.06,p[1]); hl.visible=false; sc.add(hl);
    B.tables.push({ pos:p, group:g, hl:hl, busy:false, order:null, cust:null, ord:ord });
  });

  B.ren=ren; B.sc=sc; B.cam=cam; B.W=W; B.H=H;
  return {ren:ren,sc:sc,cam:cam};
}

function makeCustomer(item, sit){
  var g=new THREE.Group();
  var skin=[0xE8B98F,0xC98A55,0x8A5A34][Math.floor(Math.random()*3)];
  var shirt=[0xE23B45,0x2E6E9E,0x1E5C41,0x8A5A2B,0x6A4C93,0xC08A3E][Math.floor(Math.random()*6)];
  var skinMat=mat(skin,0.55,0.04,0.3), shirtMat=mat(shirt,0.68,0.05,0.25),
      pantsMat=mat(0x2A2A33,0.7,0.08,0.2);
  /* جسم: كتفين أعرض من الوسط */
  var torso=new THREE.Mesh(new THREE.CylinderGeometry(0.335,0.275,0.60,20), shirtMat);
  torso.position.y=1.02; torso.castShadow=true; g.add(torso);
  var shoulders=new THREE.Mesh(new THREE.SphereGeometry(0.36,20,14), shirtMat);
  shoulders.scale.set(1.1,0.58,0.9); shoulders.position.y=1.265; shoulders.castShadow=true; g.add(shoulders);
  var hips=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.22,0.20,16), pantsMat);
  hips.position.y=0.66; g.add(hips);
  [-1,1].forEach(function(sd){
    if(sit){
      var thigh=new THREE.Mesh(new THREE.CylinderGeometry(0.105,0.095,0.44,12), pantsMat);
      thigh.position.set(sd*0.13,0.66,0.22); thigh.rotation.x=Math.PI/2; thigh.castShadow=true; g.add(thigh);
      var shin=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.08,0.44,10), pantsMat);
      shin.position.set(sd*0.13,0.46,0.44); shin.castShadow=true; g.add(shin);
      var foot=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.09,0.30), mat(0x1A1A20,0.6,0.15,0.2));
      foot.position.set(sd*0.13,0.16,0.50); g.add(foot);
      return;
    }
    var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.10,0.09,0.52,12), pantsMat);
    leg.position.set(sd*0.13,0.34,0.02); leg.castShadow=true; g.add(leg);
    var shin2=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.08,0.26,10), pantsMat);
    shin2.position.set(sd*0.13,0.10,0.06); g.add(shin2);
    var foot2=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.09,0.30), mat(0x1A1A20,0.6,0.15,0.2));
    foot2.position.set(sd*0.13,0.05,0.10); g.add(foot2);
    if(sit){
      /* إيدين على حرف الترابيزة */
      var up2=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.075,0.26,10), shirtMat);
      up2.position.set(sd*0.40,1.08,0.04); up2.rotation.z=sd*0.16; up2.castShadow=true; g.add(up2);
      var el2=new THREE.Mesh(new THREE.SphereGeometry(0.076,10,8), skinMat);
      el2.position.set(sd*0.43,0.98,0.06); g.add(el2);
      var fo2=new THREE.Mesh(new THREE.CylinderGeometry(0.066,0.056,0.40,10), skinMat);
      fo2.position.set(sd*0.43,0.94,0.26); fo2.rotation.x=Math.PI/2; fo2.castShadow=true; g.add(fo2);
      var ha2=new THREE.Mesh(new THREE.SphereGeometry(0.076,12,10), skinMat);
      ha2.position.set(sd*0.43,0.94,0.48); g.add(ha2);
      return;
    }
    /* دراع بكوع: عضد + ساعد */
    var upper=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.075,0.30,10), shirtMat);
    upper.position.set(sd*0.40,1.16,0.02); upper.rotation.z=sd*0.20; upper.castShadow=true; g.add(upper);
    var elbow=new THREE.Mesh(new THREE.SphereGeometry(0.075,10,8), skinMat);
    elbow.position.set(sd*0.44,1.00,0.03); g.add(elbow);
    var fore=new THREE.Mesh(new THREE.CylinderGeometry(0.065,0.055,0.30,10), skinMat);
    fore.position.set(sd*0.46,0.86,0.12); fore.rotation.x=-0.55; fore.castShadow=true; g.add(fore);
    var hand=new THREE.Mesh(new THREE.SphereGeometry(0.072,12,10), skinMat);
    hand.position.set(sd*0.46,0.74,0.22); g.add(hand);
  });
  var neck=new THREE.Mesh(new THREE.CylinderGeometry(0.088,0.105,0.20,12), skinMat);
  neck.position.y=1.365; g.add(neck);
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.215,26,20), skinMat);
  head.position.y=1.60; head.scale.set(1,1.12,0.96); head.castShadow=true; g.add(head);
  var hair=new THREE.Mesh(new THREE.SphereGeometry(0.221,24,16,0,Math.PI*2,0,Math.PI*0.34), mat(0x241811,0.72,0.05,0.2));
  hair.position.y=1.60; g.add(hair);
  [-1,1].forEach(function(sd){
    var eye=new THREE.Mesh(new THREE.SphereGeometry(0.031,10,8), new THREE.MeshBasicMaterial({ color:0x1A1A1A }));
    eye.position.set(sd*0.080,1.628,0.196); g.add(eye);
    var brow=new THREE.Mesh(new THREE.BoxGeometry(0.064,0.016,0.014), mat(0x2A1D14,0.8,0.02,0.1));
    brow.position.set(sd*0.081,1.694,0.190); g.add(brow);
  });
  var nose=new THREE.Mesh(new THREE.ConeGeometry(0.037,0.088,10), skinMat);
  nose.position.set(0,1.572,0.210); nose.rotation.x=Math.PI/2; g.add(nose);
  var mouth=new THREE.Mesh(new THREE.BoxGeometry(0.060,0.016,0.014), new THREE.MeshBasicMaterial({ color:0x7A3A32 }));
  mouth.position.set(0,1.534,0.198); g.add(mouth);
  return g;
}

function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }

function resetGame(){
  S={ coins:0, served:0, miss:0, left:ROUND_TIME, over:false, spawnT:0, active:-1, flash:0 };
  B.tables.forEach(function(t){
    if(t.cust){ B.sc.remove(t.cust); t.cust=null; }
    t.busy=false; t.order=null; t.hl.visible=false;
  });
  CUSTS=[];
  if(HUD.btn) HUD.btn.style.display='none';
  if(HUD.opts) HUD.opts.style.bottom='22px';
  updateHUD();
  say('خد الطلب الصح — الزبون اللي عليه إطار دهبي هو اللي مستني');
  spawnOne(); spawnOne(); spawnOne(); spawnOne(); spawnOne();
}
function spawnOne(){
  var free=B.tables.filter(function(t){ return !t.busy; });
  if(!free.length) return;
  var near=free.filter(function(t){ return t.pos[1]>-1; });
  var pool=(near.length?near:free);
  var t=pool[Math.floor(Math.random()*pool.length)];
  var item=ITEMS[Math.floor(Math.random()*ITEMS.length)];
  var c=makeCustomer(item,true);
  c.position.set(t.pos[0], -0.10, t.pos[1]-1.45);
  c.rotation.y=0;
  B.sc.add(c);
  t.cust=c; t.busy=true; t.order=item; t.wait=16;
  if(t.ord){ t.ord.visible=true; t.ord.material.color.setHex(item.color); }
  CUSTS.push(t);
  if(S.active<0) setActive(); else updateBubbles();
}
function setActive(){
  var idx=-1;
  for(var i=0;i<B.tables.length;i++){ if(B.tables[i].busy){ idx=i; break; } }
  S.active=idx;
  B.tables.forEach(function(t,i){ if(t.hl){ t.hl.visible=(i===idx)&&t.busy; if(t.cust&&i===idx) t.hl.position.set(t.cust.position.x,0.04,t.cust.position.z); } });
  updateBubbles();
}
function updateHUD(){
  if(HUD.coins) HUD.coins.textContent=String(S.coins);
  if(HUD.time) HUD.time.textContent=String(Math.max(0,Math.ceil(S.left)));
  if(HUD.served) HUD.served.textContent=String(S.served);
}
function serve(itemId, btn){
  if(S.over) return;
  var t=B.tables[S.active];
  if(!t||!t.busy) return;
  if(t.order.id===itemId){
    S.coins+=10; S.served++;
    say('تمام!');
    if(btn){ btn.classList.add('ok'); setTimeout(function(){ btn.classList.remove('ok'); }, 220); }
    floatAt(t.cust,'+10');
    B.sc.remove(t.cust); t.cust=null; t.busy=false; t.order=null; if(t.ord) t.ord.visible=false;
    S.active=-1; setActive(); spawnOne();
  } else {
    S.coins=Math.max(0,S.coins-5); S.miss++;
    say('غلط — عايز '+t.order.name);
    if(btn){ btn.classList.add('no'); setTimeout(function(){ btn.classList.remove('no'); }, 260); }
  }
  updateHUD();
  if(S.coins>=WIN_COINS) endGame(true);
}
function endGame(forced){
  if(S.over) return;
  S.over=true;
  var win=S.coins>=WIN_COINS;
  say(win?('فزت! '+S.coins+' كوينز و'+S.served+' طلب'):('خلص الوقت — '+S.coins+' كوينز، محتاج '+WIN_COINS));
  if(HUD.opts){ Array.prototype.forEach.call(HUD.opts.children, function(b){ b.style.opacity='0.5'; b.style.pointerEvents='none'; }); HUD.opts.style.bottom='104px'; }
  
  if(HUD.btn){ HUD.btn.style.display='block'; }
}
function say(t){ if(HUD.msg) HUD.msg.textContent=t; }
function floatAt(obj,txt){
  if(!obj||!HUD.float||!B.cam) return;
  var p=project(obj.position.x,2.12,obj.position.z);
  var d=document.createElement('div');
  d.className='rs-float'; d.textContent=txt;
  d.style.left=p.x+'px'; d.style.top=p.y+'px';
  HUD.float.appendChild(d);
  setTimeout(function(){ try{ d.remove(); }catch(e){} }, 1500);
}
function updateBubbles(){
  if(!HUD.bub) return;
  HUD.bub.innerHTML='';
  B.tables.forEach(function(t,i){
    if(!t.busy) return;
    var d=document.createElement('div');
    d.className='rs-bub'+(i===S.active?' on':'');
    d.textContent=t.order.name;
    HUD.bub.appendChild(d);
    t.bub=d;
  });
}
function project(x,y,z){
  var v=new THREE.Vector3(x,y,z); v.project(B.cam);
  return { x:(v.x*0.5+0.5)*B.W, y:(-v.y*0.5+0.5)*B.H };
}

function ensureCSS(){
  if(document.getElementById('rs-css')) return;
  var st=document.createElement('style'); st.id='rs-css';
  st.textContent=[
    '.rs-root{background:radial-gradient(120% 90% at 50% 6%,#1B4433 0%,#0A1E15 64%,#06120C 100%) !important}',
    '.rs-hud{position:absolute;top:10px;right:12px;display:flex;gap:8px;flex-direction:row-reverse;z-index:8;pointer-events:none}',
    '.rs-pill{background:linear-gradient(180deg,rgba(28,20,10,.92),rgba(12,8,4,.92));border:2px solid #C9A24A;border-radius:14px;padding:6px 16px;text-align:center;color:#F2D48A;box-shadow:0 6px 16px rgba(0,0,0,.5)}',
    '.rs-pill small{display:block;font-size:12px;font-weight:700;opacity:.85}',
    '.rs-pill b{display:block;font-size:22px;font-weight:900}',
    '.rs-bubs{position:absolute;inset:0;z-index:6;pointer-events:none}',
    '.rs-float{position:absolute;transform:translate(-50%,-50%);font-size:34px;font-weight:900;color:#F6DCA0;text-shadow:0 2px 0 #6B4A16,0 8px 18px rgba(0,0,0,.6);animation:rsUp 1.5s ease-out forwards;z-index:8;pointer-events:none}',
    '@keyframes rsUp{0%{opacity:0;transform:translate(-50%,-50%) scale(.7)}20%{opacity:1;transform:translate(-50%,-60%) scale(1.15)}100%{opacity:0;transform:translate(-50%,-160%) scale(1)}}',
    '.rs-bub{position:absolute;transform:translate(-50%,-50%);background:linear-gradient(180deg,#123024,#08170F);border:2px solid #C9A24A;border-radius:12px;padding:6px 14px;color:#F6E7C2;font-size:17px;font-weight:800;white-space:nowrap;box-shadow:0 6px 16px rgba(0,0,0,.55)}',
    '.rs-bub.hot{border-color:#E05A48;background:linear-gradient(180deg,#3A1712,#200B08);color:#FFD9CF}',
    '.rs-bub.on{background:linear-gradient(180deg,#E3B65C,#B8862F);color:#22160A;border-color:#F6DCA0;font-size:19px}',
    '.rs-msg{position:absolute;left:16px;top:14px;z-index:7;background:linear-gradient(180deg,#123024,#08170F);border:2px solid #C9A24A;border-radius:14px;padding:9px 22px;color:#F6E7C2;font-size:18px;font-weight:800;box-shadow:0 8px 22px rgba(0,0,0,.55)}',
    '.rs-opts{position:absolute;left:50%;transform:translateX(-50%);bottom:18px;display:grid;grid-template-columns:repeat(6,minmax(120px,1fr));gap:8px;z-index:7;width:min(1180px,94%)}',
    '.rs-opt{font-family:inherit;font-size:18px;font-weight:900;color:#F6E7C2;background:linear-gradient(180deg,#1B3F2F,#0D2318);border:2px solid #C9A24A;border-radius:14px;padding:14px 6px;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.45);transition:transform .1s}',
    '.rs-opt:hover{transform:translateY(-2px)}',
    '.rs-opt.ok{background:linear-gradient(180deg,#E3B65C,#B8862F);color:#22160A}',
    '.rs-opt.no{background:linear-gradient(180deg,#C0392B,#7E1E15);color:#FFF0E0}',
    '.rs-again{display:none;position:absolute;left:50%;transform:translateX(-50%);bottom:26px;z-index:9;font-family:inherit;font-size:20px;font-weight:900;color:#22160A;background:linear-gradient(180deg,#E3B65C,#B8862F);border:2px solid #F6DCA0;border-radius:14px;padding:14px 42px;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.5)}'
  ].join('\n');
  document.head.appendChild(st);
}

function mount(host){
  ensureCSS();
  var root=document.createElement('div');
  root.className='rs-root';
  root.style.cssText='position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:9999;direction:rtl;touch-action:manipulation;overflow:hidden';
  document.body.appendChild(root);
  var w=document.createElement('div'); w.style.cssText='position:absolute;inset:0'; root.appendChild(w);
  var built=build(w); if(!built){ root.remove(); return null; }
  var hud=document.createElement('div'); hud.className='rs-hud';
  hud.innerHTML='<div class="rs-pill"><small>كوينز</small><b id="rs-coins">0</b></div>'+
                '<div class="rs-pill"><small>الوقت</small><b id="rs-time">75</b></div>'+
                '<div class="rs-pill"><small>اتخدم</small><b id="rs-served">0</b></div>';
  w.appendChild(hud);
  HUD.coins=document.getElementById('rs-coins'); HUD.time=document.getElementById('rs-time'); HUD.served=document.getElementById('rs-served');
  var bubs=document.createElement('div'); bubs.className='rs-bubs'; w.appendChild(bubs); HUD.bub=bubs;
  var fl=document.createElement('div'); fl.className='rs-bubs'; w.appendChild(fl); HUD.float=fl;
  var msg=document.createElement('div'); msg.className='rs-msg'; w.appendChild(msg); HUD.msg=msg;
  var opts=document.createElement('div'); opts.className='rs-opts'; w.appendChild(opts); HUD.opts=opts;
  ITEMS.forEach(function(it){
    var b=document.createElement('button');
    b.className='rs-opt'; b.type='button'; b.textContent=it.name;
    b.addEventListener('click', function(){ serve(it.id, b); });
    opts.appendChild(b);
  });
  var btn=document.createElement('button'); btn.className='rs-again'; btn.textContent='اللعبة تاني';
  w.appendChild(btn); HUD.btn=btn;
  btn.addEventListener('click', function(){ resetGame(); });

  window.addEventListener('resize', onResize);
  resetGame();
  var prev=0;
  function loop(ts){
    B.raf=requestAnimationFrame(loop);
    var t=ts/1000, dt=prev?Math.min(0.05,t-prev):0.016; prev=t;
    if(!S.over){
      S.left-=dt; S.spawnT+=dt;
      if(S.spawnT>1.5){ S.spawnT=0; var busyN=B.tables.filter(function(x){return x.busy;}).length; if(busyN<6) spawnOne(); }
      B.tables.forEach(function(tb){
        if(!tb.busy) return;
        tb.wait-=dt;
        if(tb.bub){
          if(tb.wait<4) tb.bub.classList.add('hot');
          tb.bub.textContent=tb.order.name+(tb.wait<6?' ('+Math.ceil(tb.wait)+')':'');
        }
        if(tb.wait<=0){
          B.sc.remove(tb.cust); tb.cust=null; tb.busy=false; tb.order=null; if(tb.ord) tb.ord.visible=false;
          S.coins=Math.max(0,S.coins-3); S.miss++;
          say('الزبون زهق ومشي — -3');
          S.active=-1; setActive(); updateHUD();
        }
      });
      if(S.left<=0){ S.left=0; endGame(); }
      updateHUD();
    }
    if(B.sc) B.sc.rotation.y=Math.sin(t*0.25)*0.045;
    try{ B.ren.render(B.sc,B.cam); }catch(e){}
    B.tables.forEach(function(tb){
      if(tb.busy && tb.bub){
        var cx=tb.cust?tb.cust.position.x:tb.pos[0], cz=tb.cust?tb.cust.position.z:tb.pos[1];
        var p=project(cx,2.02,cz);
        tb.bub.style.left=p.x+'px'; tb.bub.style.top=p.y+'px';
      }
    });
  }
  B.raf=requestAnimationFrame(loop);
  return { destroy:function(){
    cancelAnimationFrame(B.raf);
    window.removeEventListener('resize', onResize);
    try{ if(root.parentElement) root.parentElement.removeChild(root); }catch(e){}
    try{ B.ren.dispose(); }catch(e){}
  }};
}
function onResize(){
  if(!B.ren) return;
  var host=B.ren.domElement.parentElement;
  var W=host?host.clientWidth:innerWidth, H=host?host.clientHeight:innerHeight;
  B.ren.setSize(W,H,false); fitCam(B.cam,W,H);
  B.W=W; B.H=H;
}
try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'restaurant3d', name:'إدارة مطعم',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><path d="M4 20h16"/><path d="M6 20V9a6 6 0 0 1 12 0v11"/><path d="M9 6.5h6"/></svg>',
      tagline:'خد الطلبات · ٧٥ ثانية · ٨٠ كوينز تفوز',
      mount:mount
    });
  }
}catch(e){}
})();
