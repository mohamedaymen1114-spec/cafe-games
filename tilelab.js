/* مشهد مقارنة: بلاطات على خشب بنفس زاوية وإضاءة صورة المرجع */
var TW=1.24, TD=0.62, TH=0.248, PR=0.082;
var TEXB='assets/tex/', HDRIB='assets/hdri/comfy_cafe_1k.hdr';
function roundedShape(w,h,r){
  var s=new THREE.Shape(), x=-w/2, y=-h/2;
  s.moveTo(x+r,y);
  s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  return s;
}
function loadTex(url, srgb, rx, ry){
  var t=new THREE.TextureLoader().load(url);
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1);
  if(srgb) t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=8; return t;
}
function parseHDR(buf){
  var bytes=new Uint8Array(buf), pos=0;
  function line(){ var s=''; while(pos<bytes.length){ var c=bytes[pos++]; if(c===10) break; s+=String.fromCharCode(c); } return s; }
  if(line().indexOf('#?')!==0) throw new Error('not hdr');
  while(true){ var l=line(); if(!l.length) break; }
  var res=line(), m=res.match(/-Y\s+(\d+)\s+\+X\s+(\d+)/);
  var h=+m[1], w=+m[2], out=new Float32Array(w*h*4), scan=new Uint8Array(w*4);
  for(var y=0;y<h;y++){
    if(pos+4>bytes.length) break;
    if(bytes[pos]===2&&bytes[pos+1]===2&&(((bytes[pos+2]<<8)|bytes[pos+3])===w)){
      pos+=4;
      for(var c=0;c<4;c++){ var x=0;
        while(x<w){ var cnt=bytes[pos++];
          if(cnt>128){ cnt-=128; var v=bytes[pos++]; for(var i=0;i<cnt;i++) scan[(x++)*4+c]=v; }
          else { for(var j=0;j<cnt;j++) scan[(x++)*4+c]=bytes[pos++]; } } }
    } else { for(var x2=0;x2<w;x2++){ scan[x2*4]=bytes[pos++]; scan[x2*4+1]=bytes[pos++]; scan[x2*4+2]=bytes[pos++]; scan[x2*4+3]=bytes[pos++]; } }
    for(var x3=0;x3<w;x3++){ var e=scan[x3*4+3], f=e?Math.pow(2,e-136):0, o=(y*w+x3)*4;
      out[o]=scan[x3*4]*f; out[o+1]=scan[x3*4+1]*f; out[o+2]=scan[x3*4+2]*f; out[o+3]=1; }
  }
  return {w:w,h:h,data:out};
}
var scene, cam, ren, MAT={}, GEO={};
var LAYOUT={0:[],1:[[0,0]],2:[[0,-1],[0,1]],3:[[0,-1],[0,0],[0,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
var BODY_TOP=(TH-0.084)/2+0.042;
function pipXY(v,cx){ var o=[]; (LAYOUT[v]||[]).forEach(function(p){ o.push([cx+p[0]*0.142, p[1]*0.130]); }); return o; }
var BC={};
function bodyGeo(a,b){
  var k=a*7+b; if(BC[k]) return BC[k];
  var sh=roundedShape(TW,TD,0.090);

  var g=new THREE.ExtrudeGeometry(sh,{depth:TH-0.084, bevelEnabled:true, bevelThickness:0.042, bevelSize:0.058, bevelSegments:12, curveSegments:22});
  g.translate(0,0,-(TH-0.084)/2); BC[k]=g; return g;
}
function mats(){
  MAT.ivory=new THREE.MeshPhysicalMaterial({ normalMap:loadTex(TEXB+'ivory_normal.jpg',false,3,3),
    normalScale:new THREE.Vector2(0.35,0.35),
    color:0xEFE8DA, roughness:0.085, metalness:0.0, clearcoat:1.0, clearcoatRoughness:0.02, envMapIntensity:1.15 });
  MAT.wood=new THREE.MeshPhysicalMaterial({ map:loadTex(TEXB+'wood_color.jpg',true,2.6,2.6),
    normalMap:loadTex(TEXB+'wood_normal.jpg',false,2.6,2.6), normalScale:new THREE.Vector2(0.9,0.9),
    roughnessMap:loadTex(TEXB+'wood_rough.jpg',false,2.6,2.6),
    color:0xCE8340, roughness:0.40, metalness:0.0, clearcoat:0.18, clearcoatRoughness:0.4, envMapIntensity:0.45 });
  MAT.pipWall=new THREE.MeshBasicMaterial({ color:0x090807, side:THREE.BackSide });
  MAT.pipFloor=new THREE.MeshBasicMaterial({ color:0x060504 });
  MAT.glint=new THREE.MeshBasicMaterial({ map:glintTex(), transparent:true, opacity:0.22, blending:THREE.AdditiveBlending, depthWrite:false });
  MAT.divider=new THREE.MeshStandardMaterial({ color:0x111214, roughness:0.62, metalness:0.0 });
  MAT.ao=new THREE.MeshBasicMaterial({ map:pipAO(), transparent:true, opacity:0.18, depthWrite:false });
  MAT.pipFace=new THREE.MeshBasicMaterial({ map:pipFaceTex(), transparent:true, depthWrite:false });
  MAT.contact=new THREE.MeshBasicMaterial({ map:contactTex(), transparent:true, opacity:0.55, depthWrite:false });


  GEO.plug=new THREE.CircleGeometry(PR*0.55,22);

  GEO.ao=new THREE.PlaneGeometry(PR*2.15,PR*2.15);
  GEO.pipFace=new THREE.PlaneGeometry(PR*3.1,PR*3.1);
  GEO.div=new THREE.BoxGeometry(0.030,0.03,TD-0.14);
}
function pipFaceTex(){
  var N=256, c=document.createElement('canvas'); c.width=c.height=N; var g=c.getContext('2d');
  var cx=N/2, cy=N/2, R=N*0.42;
  var rg=g.createRadialGradient(cx,cy,2,cx,cy,R);
  rg.addColorStop(0,'rgba(1,1,1,1)'); rg.addColorStop(0.72,'rgba(4,4,4,1)');
  rg.addColorStop(0.88,'rgba(14,13,12,0.99)'); rg.addColorStop(1,'rgba(22,20,19,0)');
  g.fillStyle=rg; g.beginPath(); g.arc(cx,cy,R,0,Math.PI*2); g.fill();
  g.save(); g.shadowColor='rgba(255,255,255,0.85)'; g.shadowBlur=14;
  g.strokeStyle='rgba(255,255,255,0.45)'; g.lineWidth=4; g.lineCap='round';
  g.beginPath(); g.arc(cx,cy,R*0.66,Math.PI*0.62,Math.PI*0.92); g.stroke(); g.restore();
  g.save(); g.shadowColor='rgba(255,255,255,0.9)'; g.shadowBlur=10;
  g.restore();
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.generateMipmaps=false; t.minFilter=THREE.LinearFilter; t.magFilter=THREE.LinearFilter; t.anisotropy=8; return t;
}
function contactTex(){
  var c=document.createElement('canvas'); c.width=128; c.height=128; var g=c.getContext('2d');
  var rg=g.createRadialGradient(64,64,10,64,64,64);
  rg.addColorStop(0,'rgba(0,0,0,0.85)'); rg.addColorStop(0.55,'rgba(0,0,0,0.45)'); rg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=rg; g.fillRect(0,0,128,128);
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}
function glintTex(){
  var c=document.createElement('canvas'); c.width=c.height=64; var g=c.getContext('2d');
  var rg=g.createRadialGradient(32,30,2,32,32,30);
  rg.addColorStop(0,'rgba(255,255,255,1)'); rg.addColorStop(0.45,'rgba(255,252,244,0.55)'); rg.addColorStop(1,'rgba(255,250,240,0)');
  g.fillStyle=rg; g.fillRect(0,0,64,64);
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}
function pipAO(){
  var c=document.createElement('canvas'); c.width=c.height=64; var g=c.getContext('2d');
  var rg=g.createRadialGradient(32,32,6,32,32,32);
  rg.addColorStop(0,'rgba(0,0,0,0.75)'); rg.addColorStop(0.5,'rgba(0,0,0,0.35)'); rg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=rg; g.fillRect(0,0,64,64);
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}
function tile(a,b){
  var g=new THREE.Group();
  var body=new THREE.Mesh(bodyGeo(a,b), MAT.ivory);
  body.rotation.x=-Math.PI/2; body.castShadow=true; body.receiveShadow=true; g.add(body);
  var cs=new THREE.Mesh(new THREE.PlaneGeometry(TW*1.22,TD*1.35), MAT.contact); cs.rotation.x=-Math.PI/2; cs.position.y=-TH/2+0.0015; g.add(cs);
  var dv=new THREE.Mesh(new THREE.PlaneGeometry(0.038,TD-0.13), MAT.divider); dv.rotation.x=-Math.PI/2; dv.position.set(0, BODY_TOP-0.0006, 0); g.add(dv);
  function half(v,cx){
    (LAYOUT[v]||[]).forEach(function(p){
      var px=cx+p[0]*0.142, pz=p[1]*0.130;
      var face=new THREE.Mesh(GEO.pipFace, MAT.pipFace); face.rotation.x=-Math.PI/2; face.position.set(px, BODY_TOP+0.0015, pz); g.add(face);
      var ao=new THREE.Mesh(GEO.ao, MAT.ao); ao.rotation.x=-Math.PI/2; ao.position.set(px, BODY_TOP+0.0010, pz); g.add(ao);
    });
  }
  half(a,-TW*0.25); half(b,TW*0.25);
  return g;
}
function init(){
  var W=1640, H=720;
  ren=new THREE.WebGLRenderer({ antialias:true });
  ren.setPixelRatio(1); ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace; ren.toneMapping=THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure=0.98;
  document.body.appendChild(ren.domElement);
  scene=new THREE.Scene();
  cam=new THREE.PerspectiveCamera(38, W/H, 0.05, 60);
  cam.position.set(0.30, 1.95, 1.55); cam.lookAt(0, 0.10, 0.05);
  mats();
  var GREY=/grey/.test(location.search);
  if(GREY){
    var gm=new THREE.MeshStandardMaterial({color:0xB8B8B8, roughness:0.55, metalness:0.0});
    MAT.ivory=gm; MAT.wood=new THREE.MeshStandardMaterial({color:0x8A8A8A, roughness:0.6});
    MAT.pipWall=new THREE.MeshBasicMaterial({color:0x101010, side:THREE.BackSide});
    MAT.pipFloor=new THREE.MeshBasicMaterial({color:0x080808});
    MAT.glint=new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0});
    scene.environment=null;
  }
  var floor=new THREE.Mesh(new THREE.PlaneGeometry(24,24), MAT.wood);
  floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
  var t1=tile(6,6); t1.position.set(0.02,TH/2+0.003,0.18); t1.rotation.y=-0.30; scene.add(t1);
  var t2=tile(5,3); t2.position.set(-0.12,TH*1.5+0.006,0.10); t2.rotation.y=0.52; t2.rotation.z=0.012; scene.add(t2);
  var t3=tile(1,4); t3.position.set(0.62,TH/2+0.003,-0.30); t3.rotation.y=-0.62; scene.add(t3);
  var t4=tile(2,0); t4.position.set(-0.72,TH/2+0.003,0.02); t4.rotation.y=0.95; scene.add(t4);
  var key=new THREE.SpotLight(0xFFE3BC, 26.0, 11, Math.PI/4.6, 0.42, 1.9);
  key.position.set(-1.15,2.55,1.15); key.target.position.set(0,0.1,0.1);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0012; key.shadow.normalBias=0.02; key.shadow.radius=1.5;
  key.shadow.camera.near=0.8; key.shadow.camera.far=12;
  scene.add(key); scene.add(key.target);
  var graze=new THREE.SpotLight(0xFFF6E6, 14.0, 12, Math.PI/10, 0.5, 1.2); graze.position.set(-2.6,0.55,1.1); graze.target.position.set(0.1,0.12,0.1); scene.add(graze); scene.add(graze.target);
  var edge=new THREE.SpotLight(0xFFFFFF, 12.0, 9, Math.PI/12, 0.25, 1.1); edge.position.set(-2.2,1.25,1.9); edge.target.position.set(0.0,0.24,0.2); scene.add(edge); scene.add(edge.target);
  var warmfill=new THREE.PointLight(0xFFD9A8, 6.0, 9.0, 1.6); warmfill.position.set(0.6,2.2,-2.4); scene.add(warmfill);
  var rim=new THREE.DirectionalLight(0xFFF3E2, 0.10); rim.position.set(2.2,1.4,-1.6); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xFFFFFF, 0.05));
  var back=new THREE.SpotLight(0xFFDFB8, 6.0, 18, Math.PI/2.6, 0.8, 1.4); back.position.set(0.6,2.2,-1.4); back.target.position.set(0,0,-0.9); scene.add(back); scene.add(back.target);
  (function(){
    var c=document.createElement('canvas'); c.width=1024; c.height=512; var g=c.getContext('2d');
    g.fillStyle='#171310'; g.fillRect(0,0,1024,512);
    function soft(cx,cy,rx,ry,col,alpha){
      g.save(); g.translate(cx,cy); g.scale(rx,ry);
      var rg=g.createRadialGradient(0,0,0,0,0,1);
      rg.addColorStop(0,'rgba('+col+','+alpha+')'); rg.addColorStop(0.55,'rgba('+col+','+(alpha*0.55)+')'); rg.addColorStop(1,'rgba('+col+',0)');
      g.fillStyle=rg; g.beginPath(); g.arc(0,0,1,0,Math.PI*2); g.fill(); g.restore();
    }
    // main softbox: wide, upper-left, slightly ahead of the camera
    soft(300,150,230,78,'255,250,240',1.0);
    soft(300,150,120,40,'255,255,255',1.0);
    // secondary smaller light upper-right for edge sparkle
    soft(700,120,110,55,'255,240,220',0.55);
    // warm wood bounce from below
    soft(512,470,700,140,'150,95,55',0.65);
    var t=new THREE.CanvasTexture(c); t.mapping=THREE.EquirectangularReflectionMapping; t.colorSpace=THREE.SRGBColorSpace;
    var pm=new THREE.PMREMGenerator(ren); scene.environment=pm.fromEquirectangular(t).texture;
    t.dispose(); pm.dispose(); render();
  })();
  // SHADOWTEST
  if(location.search.indexOf('ball=1')>=0){var sb=new THREE.Mesh(new THREE.SphereGeometry(0.14,24,16),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.5}));sb.position.set(0.0,0.55,-0.1);sb.castShadow=true;scene.add(sb);}
  render();
  window.__cap=function(){
    render();
    var gl=ren.getContext(), w=ren.domElement.width, h=ren.domElement.height;
    var buf=new Uint8Array(w*h*4); gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf);
    var c=document.createElement('canvas'); c.width=w; c.height=h;
    var g2=c.getContext('2d'), im=g2.createImageData(w,h);
    for(var y=0;y<h;y++){ var sy=h-1-y; for(var x=0;x<w;x++){ var si=(sy*w+x)*4, di=(y*w+x)*4;
      im.data[di]=buf[si]; im.data[di+1]=buf[si+1]; im.data[di+2]=buf[si+2]; im.data[di+3]=255; } }
    g2.putImageData(im,0,0);
    return c.toDataURL('image/png');
  };
  var bb=new THREE.Box3().setFromObject(t1); var sz=new THREE.Vector3(); bb.getSize(sz);
  console.log('DIM length',sz.x.toFixed(3),'width',sz.z.toFixed(3),'thick',sz.y.toFixed(3),'ratio',(sz.y/sz.z).toFixed(2));
  window.__dims={l:sz.x,w:sz.z,t:sz.y,r:sz.y/sz.z};
  window.__ready=true;
}
function render(){ if(ren&&scene&&cam) ren.render(scene,cam); }
window.addEventListener('load', init);
