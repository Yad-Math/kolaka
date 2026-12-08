// Realistic render of a Kolaka layout. Units: cm.
function woodTex(base,dark,w=512,h=512,vertical=true,planks=0){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,w,h);
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<260;i++){const x=rnd()*w,a=.04+rnd()*.10;g.strokeStyle=dark;g.globalAlpha=a;g.lineWidth=.6+rnd()*2.2;g.beginPath();let y=0,xx=x;g.moveTo(xx,0);while(y<h){y+=8;xx+=Math.sin(y*.02+i)*1.2+(rnd()-.5)*.8;g.lineTo(xx,y)}g.stroke()}
 g.globalAlpha=1;if(planks){g.strokeStyle='rgba(60,40,20,.35)';g.lineWidth=2;for(let x=0;x<=w;x+=w/planks){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let k=0;k<planks;k++){const y=rnd()*h;g.beginPath();g.moveTo(k*w/planks,y);g.lineTo((k+1)*w/planks,y);g.stroke()}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(!vertical)t.rotation=Math.PI/2;return t}
function build(J,opt){
 const W=J.W,H=J.H,Lw=J.ops.Lw,R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 R.setSize(opt.w,opt.h);R.setPixelRatio(1);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=opt.exp||.9;THREE.RectAreaLightUniformsLib.init();R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.physicallyCorrectLights=false;
 
 const S=new THREE.Scene();S.background=new THREE.Color('#d8d0c5');
 const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;
 const C1=J.c1,C2=J.c2;
 const walnutT=woodTex('#6a4a33','#2e1d12',512,1024),walnut=new THREE.MeshStandardMaterial({map:walnutT,roughness:.6,color:'#ffffff'});
 const carc=J.wood?walnut:new THREE.MeshStandardMaterial({map:woodTex(C2,'#20140c',512,1024),roughness:.6});
 const front=J.wood?new THREE.MeshStandardMaterial({map:woodTex(C1,'#2a1a10',512,1024),roughness:.55}):new THREE.MeshStandardMaterial({color:new THREE.Color(C1).multiplyScalar(.9),roughness:.6,envMapIntensity:.5});
 const black=new THREE.MeshStandardMaterial({color:'#151515',roughness:.35,metalness:.6});
 const glass=new THREE.MeshPhysicalMaterial({color:'#120d09',transparent:true,opacity:.6,roughness:.04,metalness:0,clearcoat:.3,envMapIntensity:.45,depthWrite:false});
 const led=new THREE.MeshBasicMaterial({color:'#fff3d6'});
 const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,214,150,.9)');r.addColorStop(.35,'rgba(255,190,110,.35)');r.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
 const glowM=new THREE.MeshBasicMaterial({map:glowT,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false});
 const glow=(x0,x1,y,z,h,par)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,h),glowM);p.position.set((x0+x1)/2,y-h*.35,z);(par||S).add(p)};
 const rl=(x0,x1,y,z,d,par,int)=>{const l=new THREE.RectAreaLight('#ffcf8a',int||6,x1-x0,2);l.position.set((x0+x1)/2,y,z);l.lookAt((x0+x1)/2,y-50,z);(par||S).add(l)};
 const chrome=new THREE.MeshStandardMaterial({color:'#cfcfcf',roughness:.2,metalness:1});
 const steel=new THREE.MeshStandardMaterial({color:'#c9ccd0',roughness:.3,metalness:.8}),glassDark=new THREE.MeshStandardMaterial({color:'#1b1d20',roughness:.1}),mirrorM=new THREE.MeshStandardMaterial({color:'#e9eff1',roughness:.08,metalness:.25,envMapIntensity:1.2});
 const soft=new THREE.MeshStandardMaterial({color:'#f3efe8',roughness:1}),pillow=new THREE.MeshStandardMaterial({color:'#e9e2d6',roughness:1}),throwM=new THREE.MeshStandardMaterial({color:'#b8a38a',roughness:1});
 const reflTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');const band=(x,w,a)=>{g.save();g.translate(128,256);g.rotate(-.5);const gr=g.createLinearGradient(x-w,0,x+w,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,`rgba(255,255,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-w,-600,2*w,1200);g.restore()};band(-40,38,.55);band(30,14,.4);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
 const reflM=new THREE.MeshBasicMaterial({map:reflTex,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending});
 const glassLight=new THREE.MeshPhysicalMaterial({color:'#cfe0e4',transparent:true,opacity:.28,roughness:.05,envMapIntensity:.8,depthWrite:false});
 const stone=new THREE.MeshStandardMaterial({color:'#e8e4dd',roughness:.35});
 const box=(x0,x1,y0,y1,z0,z1,m,par,cast=true)=>{const g=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);g.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);g.castShadow=cast;g.receiveShadow=true;(par||S).add(g);return g};
 // room
 const RD=Lw+600;
 const floorT=woodTex('#c4a07a','#7a5634',1024,1024,true,8);floorT.repeat.set(W/120,RD/120);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(W,RD),new THREE.MeshStandardMaterial({map:floorT,roughness:.55}));floor.rotation.x=-Math.PI/2;floor.position.set(W/2,0,RD/2);floor.receiveShadow=true;S.add(floor);
 const wallM=new THREE.MeshStandardMaterial({color:'#e4d9ca',roughness:.95,envMapIntensity:.3});
 const pl=(w,h,m,pos,ry,rx)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(...pos);p.rotation.y=ry||0;if(rx)p.rotation.x=rx;p.receiveShadow=true;S.add(p);return p};
 pl(W,H,wallM,[W/2,H/2,0]);pl(RD,H,wallM,[0,H/2,RD/2],Math.PI/2);pl(RD,H,wallM,[W,H/2,RD/2],-Math.PI/2);
 pl(W,RD,new THREE.MeshStandardMaterial({color:'#f6f4f0',roughness:1}),[W/2,H,RD/2],0,Math.PI/2);
 // skirting
 box(0,W,0,8,0,1.2,new THREE.MeshStandardMaterial({color:'#e9e4dc'}));
 // soft contact shadows along floor/wall/ceiling edges
 {const c=document.createElement('canvas');c.width=4;c.height=128;const g=c.getContext('2d');const r=g.createLinearGradient(0,0,0,128);r.addColorStop(0,'rgba(40,25,10,.55)');r.addColorStop(1,'rgba(40,25,10,0)');g.fillStyle=r;g.fillRect(0,0,4,128);const t=new THREE.CanvasTexture(c);
  const ao=(w,h,pos,rot)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.set(...pos);m.rotation.set(...rot);m.renderOrder=2;S.add(m)};
  const dd=Math.max(...J.rows.map(r=>r.d||0),0);
  ao(W,26,[W/2,.3,dd+13],[-Math.PI/2,0,0]);ao(W,30,[W/2,H-15,.4],[0,0,Math.PI]);
  ao(RD,18,[9,.3,RD/2],[-Math.PI/2,0,-Math.PI/2]);ao(RD,18,[W-9,.3,RD/2],[-Math.PI/2,0,Math.PI/2])}
 // rug and a plant
 {const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#cbbfae';g.fillRect(0,0,256,256);for(let i=0;i<4000;i++){g.fillStyle=`rgba(${120+Math.random()*60|0},${105+Math.random()*50|0},${90+Math.random()*40|0},.25)`;g.fillRect(Math.random()*256,Math.random()*256,2,2)}g.strokeStyle='#9c8e7b';g.lineWidth=6;g.strokeRect(10,10,236,236);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const rw=Math.min(240,W*.6);const rug=new THREE.Mesh(new THREE.PlaneGeometry(rw,170),new THREE.MeshStandardMaterial({map:t,roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.set(W*.45,.4,(opt.rugZ||Lw*.6));rug.receiveShadow=true;if(!opt.noRug)S.add(rug)}
 if(!opt.noPlant){const pot=new THREE.Mesh(new THREE.CylinderGeometry(14,11,38,32),new THREE.MeshStandardMaterial({color:'#e9e4dc',roughness:.5}));pot.position.set(opt.plantX??22,19,Lw*.55);pot.castShadow=true;S.add(pot);
  const lm=new THREE.MeshStandardMaterial({color:'#3f5a35',roughness:.7,side:THREE.DoubleSide});for(let i=0;i<26;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(9,10,8),lm);const a=i*2.4,r=4+(i%5)*2.5;l.scale.set(.6,1.6,.25);l.position.set((opt.plantX??22)+Math.cos(a)*r,48+(i%7)*9,Lw*.55+Math.sin(a)*r);l.rotation.set(Math.sin(i)*.6,a,Math.cos(i)*.5);l.castShadow=true;S.add(l)}}
 // lights
 S.add(new THREE.HemisphereLight('#fff6e8','#d8c8b2',.22));
 const key=new THREE.DirectionalLight('#ffeacc',.7);key.position.set(W*.8,H*1.6,Lw+250);key.target.position.set(W*.4,0,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-500;key.shadow.camera.right=500;key.shadow.camera.top=500;key.shadow.camera.bottom=-500;key.shadow.camera.near=10;key.shadow.camera.far=1500;key.shadow.radius=6;key.shadow.bias=-.0005;S.add(key);S.add(key.target);
 [.3,.5,.7].forEach(f=>{const s=new THREE.SpotLight('#ffe9c8',.55,0,Math.PI/7,.75,1);s.position.set(W*f,H-18,Lw*.45);s.target.position.set(W*f,H*.35,0);S.add(s);S.add(s.target)});
 // decoration helpers
 const books=(x0,x1,y,z0,z1,par)=>{let x=x0+3;const cols=['#3c4a5a','#b9a88f','#7a3b2e','#d8d2c4','#4d5b46','#2b2b2b'];let k=0;while(x<x0+(x1-x0)*.55){const t=2+((k*37)%5),hh=18+((k*13)%8);box(x,x+t,y,y+hh,z0+4,z0+4+Math.min(22,z1-z0-8),new THREE.MeshStandardMaterial({color:cols[k%6],roughness:.8}),par);x+=t+.3;k++}
   const v=new THREE.Mesh(new THREE.CylinderGeometry(4,5,18,24),new THREE.MeshStandardMaterial({color:k%2?'#efece6':'#2a2a2a',roughness:.4}));v.position.set(x1-12,y+9,(z0+z1)/2);v.castShadow=true;(par||S).add(v)};
 const clothes=(x0,x1,ry,z,par)=>{const cols=['#3d3a36','#6b5d4f','#8b7b6a','#2c3440','#a08f7a','#55463a','#c9bfb1'];for(let x=x0+5,k=0;x<x1-5;x+=5.5,k++){const len=70+((k*29)%30);box(x-1.2,x+1.2,ry-len,ry-3,z-22,z+22,new THREE.MeshStandardMaterial({color:cols[k%7],roughness:.95}),par)}
   const rod=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,x1-x0-2,16),chrome);rod.rotation.z=Math.PI/2;rod.position.set((x0+x1)/2,ry,z);(par||S).add(rod)};
 // one wall of units, in local coords: x along wall, z out of wall
 const unitWall=(rows,par)=>{rows.forEach(r=>{const d=r.d||60,y0=r.y,y1=r.y+r.h,pl=r.pl||0;
   if(r.counter){const ms=r.mods.filter(m=>m.type!=='empty'&&!/^fridge/.test(m.type));if(ms.length){const a=Math.min(...ms.map(m=>m.x)),b=Math.max(...ms.map(m=>m.x+m.w));box(a,b,y1-4,y1,0,d+2,stone,par)}}
   r.mods.forEach(m=>{if(m.type==='empty')return;const x0=m.x,x1=m.x+m.w;
    // carcass
    box(x0,x1,y0+pl,y0+pl+1.8,0,d-2,carc,par);box(x0,x1,y1-1.8,y1,0,d-2,carc,par);box(x0,x0+1.8,y0+pl,y1,0,d-2,carc,par);box(x1-1.8,x1,y0+pl,y1,0,d-2,carc,par);box(x0,x1,y0+pl,y1,0,1,carc,par);
    if(pl)box(x0,x1,y0,y0+pl,2,d-6,carc,par);
    const fy0=y0+pl+.2,fy1=y1-.2-(r.counter?4:0),fh=fy1-fy0;
    if(m.type==='cubby')m={...m,type:'open',n:4};
    if(m.type==='glass')m={...m,type:'smoke',_light:1};
    if(m.type==='open'||m.type==='smoke'){ // visible interior
     const inner=m.type==='open'?(m.n||4):0;
     if(m.type==='open'){for(let i=1;i<inner;i++){const yy=fy0+fh*i/inner;box(x0+1.8,x1-1.8,yy-1,yy+1,1,d-3,carc,par);box(x0+3,x1-3,yy-1.6,yy-1,d-6,d-5,led,par,false);rl(x0+3,x1-3,yy-1.7,d-8,d,par,5);glow(x0+3,x1-3,yy-1.6,2,26,par);if(i%2===1)books(x0+2,x1-2,yy+1,1,d-3,par)}
       box(x0+1.9,x0+2.6,fy0+3,fy1-3,d-6,d-5,led,par,false);box(x1-2.6,x1-1.9,fy0+3,fy1-3,d-6,d-5,led,par,false);}
     if(m.type==='smoke'){const n=m.n||2,lw=(x1-x0)/n;
      const tall=fh>120;
      [.06,.17,.28].slice(0,tall?3:1).forEach((t,i)=>{const yy=fy1-fh*t;if(i)box(x0+1.8,x1-1.8,yy-1,yy+1,1,d-5,carc,par);box(x0+3,x1-3,yy-1.6,yy-1,d-9,d-8,led,par,false);rl(x0+3,x1-3,yy-1.7,d-10,d,par,6);glow(x0+3,x1-3,yy-1.6,2,34,par)});
      if(tall){const ry=fy1-fh*.34;clothes(x0+2,x1-2,ry,d/2,par);
       for(let k=0;k<3;k++){const yy=fy0+3+k*fh*.085;box(x0+2.5,x1-2.5,yy,yy+fh*.08,1,d-6,walnut,par);box((x0+x1)/2-6,(x0+x1)/2+6,yy+fh*.06,yy+fh*.065,d-6,d-5.6,black,par)}
       box(x0+1.8,x1-1.8,fy0+3+fh*.255,fy0+5+fh*.255,1,d-5,carc,par)}
      for(let i=0;i<n;i++){const a=x0+i*lw+.2,b=a+lw-.4,f=1.6;
       box(a,a+f,fy0,fy1,d-3.5,d-1.5,black,par);box(b-f,b,fy0,fy1,d-3.5,d-1.5,black,par);box(a,b,fy0,fy0+f,d-3.5,d-1.5,black,par);box(a,b,fy1-f,fy1,d-3.5,d-1.5,black,par);
       const gl=new THREE.Mesh(new THREE.BoxGeometry(b-a-2*f,fh-2*f,.5),m._light?glassLight:glass);gl.position.set((a+b)/2,(fy0+fy1)/2,d-2.5);gl.renderOrder=5;par.add(gl);if(!m._light){const rp=new THREE.Mesh(new THREE.PlaneGeometry(b-a-2*f,fh-2*f),reflM);rp.position.set((a+b)/2,(fy0+fy1)/2,d-2.2);rp.renderOrder=6;par.add(rp)}
       const hx=i%2===0?b-f/2:a+f/2;box(hx-.6,hx+.6,fy0+fh*.4,fy0+fh*.6,d-1.5,d+.8,black,par)}}
     return}
    if(m.type==='space')return;
    if(m.type==='board'){box(x0,x1,fy1-2,fy1,0,d,carc,par);return}
    if(m.type==='panel'){box(x0,x1,fy0,fy1,0,Math.min(d,6),walnut,par);for(let x=x0+8;x<x1-4;x+=8)box(x-.4,x+.4,fy0,fy1,Math.min(d,6),Math.min(d,6)+.4,black,par);return}
    if(m.type==='bed'){const hb=fy0+fh*.55;box(x0,x1,fy0,hb,0,d,front,par);box(x0+3,x1-3,hb,fy1,4,d-3,soft,par);const pw=(x1-x0-12)/2;[0,1].forEach(i=>box(x0+5+i*(pw+2),x0+5+i*(pw+2)+pw,fy1,fy1+14,6,32,pillow,par));box(x0+2,x1-2,hb+2,fy1+1,d*.45,d-2,throwM,par);return}
    if(m.type==='mirror'){box(x0,x1,fy0,fy1,d-1.8,d,front,par);box(x0+(x1-x0)*.12,x1-(x1-x0)*.12,fy0+fh*.3,fy1-fh*.06,d,d+.6,mirrorM,par);return}
    if(/^fridge/.test(m.type)||m.type==='stove'||m.type==='hood'||m.type==='hob'||m.type==='sink'){
     if(m.type==='hob'||m.type==='sink'){const n=2;for(let i=0;i<n;i++){const a=fy0+fh*i/n+.2,b=fy0+fh*(i+1)/n-.2;box(x0+.2,x1-.2,a,b,d-1.8,d,front,par)}return}
     box(x0+.5,x1-.5,fy0,fy1,m.type==='hood'?d*.3:2,d,steel,par);if(m.type==='stove')box(x0+(x1-x0)*.1,x1-(x1-x0)*.1,fy0+fh*.25,fy0+fh*.75,d,d+.3,glassDark,par);return}
    if(m.type==='drawers'){const n=m.n||3;for(let i=0;i<n;i++){const a=fy0+fh*i/n+.2,b=fy0+fh*(i+1)/n-.2;box(x0+.2,x1-.2,a,b,d-1.8,d,front,par);box((x0+x1)/2-12,(x0+x1)/2+12,b-2.2,b-1.4,d,d+1.2,black,par)}return}
    // doors
    const n=m.n||1,lw=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+i*lw+.2,b=a+lw-.4;box(a,b,fy0,fy1,d-1.8,d,front,par);
     const hx=n===1?(b-4):(i%2===0?b-3:a+3);const short=fh<100;const hl=short?Math.min(28,fh*.5):fh*.55;const hy=short?fy0+fh*.25:fy0+fh*.2;
     box(hx-.7,hx+.7,hy,hy+hl,d,d+2.2,black,par)}
   })})};
 const back=new THREE.Group();S.add(back);unitWall(J.rows,back);
 if(J.side){const g=new THREE.Group();g.position.set(0,0,Lw);g.rotation.y=Math.PI/2;S.add(g);unitWall(J.side.rows,g)}
 if(J.side2){const g=new THREE.Group();g.position.set(W,0,Lw);g.rotation.y=Math.PI/2;g.scale.z=-1;S.add(g);unitWall(J.side2.rows,g)}
 // room door
 const D=J.ops.door;if(D&&D.wall!=='front'){const dw=D.u1-D.u0,dm=new THREE.MeshStandardMaterial({map:woodTex('#8a5f3e','#3a2414',512,1024),roughness:.5}),fr=new THREE.MeshStandardMaterial({color:'#6b4528',roughness:.5});
  const g=new THREE.Group();S.add(g);
  if(D.wall==='right'){g.position.set(W,0,Lw-D.u0);g.rotation.y=Math.PI/2}else if(D.wall==='left'){g.position.set(0,0,Lw-D.u1);g.rotation.y=-Math.PI/2}else{g.position.set(D.u0,0,0)}
  // local: x along 0..dw, z out of wall (negative into room for right wall rotation -> fix by sign)
  const sgn=D.wall==='back'?1:-1;
  const bx=(x0,x1,y0,y1,z0,z1,m)=>box(x0,x1,y0,y1,sgn*z0<sgn*z1?z0*sgn:z1*sgn,sgn*z0<sgn*z1?z1*sgn:z0*sgn,m,g);
  bx(-6,0,0,216,0,3,fr);bx(dw,dw+6,0,216,0,3,fr);bx(-6,dw+6,210,216,0,3,fr);bx(0,dw,0,210,.5,2.5,dm);const hm=chrome;bx(dw-10,dw-4,98,100,2.5,6,hm)}
 // camera
 const cam=new THREE.PerspectiveCamera(opt.fov||48,opt.w/opt.h,1,5000);
 const cp=opt.cam||[W*.82,145,Lw+(W>350?250:230)];cam.position.set(...cp);cam.lookAt(...(opt.look||[W*.42,125,0]));
 S.traverse(o=>{if(o.material&&o.material.isMeshStandardMaterial&&o.material!==glass&&o.material.envMapIntensity===1)o.material.envMapIntensity=.35});
 if(opt.path&&opt.onFrame){opt.path.forEach((f,i)=>{cam.position.set(...f[0]);cam.lookAt(...f[1]);R.render(S,cam);opt.onFrame(R.domElement,i)})}
 R.render(S,cam);const out=document.createElement('canvas');out.width=opt.w;out.height=opt.h;out.getContext('2d').drawImage(R.domElement,0,0);
 S.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});pm.dispose();R.dispose();R.forceContextLoss();return out}
window.kolakaReal=build;
