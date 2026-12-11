// Realistic render of a Kolaka layout. Units: cm.
function woodTex(base,dark,w=512,h=512,vertical=true,planks=0){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,w,h);
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<260;i++){const x=rnd()*w,a=.04+rnd()*.10;g.strokeStyle=dark;g.globalAlpha=a;g.lineWidth=.6+rnd()*2.2;g.beginPath();let y=0,xx=x;g.moveTo(xx,0);while(y<h){y+=8;xx+=Math.sin(y*.02+i)*1.2+(rnd()-.5)*.8;g.lineTo(xx,y)}g.stroke()}
 g.globalAlpha=1;if(planks){g.strokeStyle='rgba(60,40,20,.35)';g.lineWidth=2;for(let x=0;x<=w;x+=w/planks){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let k=0;k<planks;k++){const y=rnd()*h;g.beginPath();g.moveTo(k*w/planks,y);g.lineTo((k+1)*w/planks,y);g.stroke()}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(!vertical)t.rotation=Math.PI/2;return t}
function build(J,opt){
 const LIVE=opt.live?{parts:[],mods:[]}:null; // live = interactive view: doors and drawers can move
 const W=J.W,H=J.H,Lw=J.ops.Lw,R=new THREE.WebGLRenderer(opt.live?{antialias:true,canvas:opt.live}:{antialias:true,preserveDrawingBuffer:true});
 R.setSize(opt.w,opt.h);R.setPixelRatio(1);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=opt.exp||.9;THREE.RectAreaLightUniformsLib.init();R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.physicallyCorrectLights=false;
 
 const S=new THREE.Scene();S.background=new THREE.Color('#d8d0c5');
 const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;
 const C1=J.c1,C2=J.c2;
 const walnutT=woodTex('#6a4a33','#2e1d12',512,1024),walnut=new THREE.MeshStandardMaterial({map:walnutT,roughness:.6,color:'#ffffff'});
 const FIN=J.fin||(J.wood?'w':'m'),GL=FIN==='g';
 // painted MDF colour as it looks under the room lights: linear colour, darker shades toned down a little more
 const paint=h=>{const c=new THREE.Color(h).convertSRGBToLinear(),l=.2126*c.r+.7152*c.g+.0722*c.b;return c.multiplyScalar(.55+.4*Math.min(1,l*1.4))};
 // MDF finish: wood grain body for wood and two-colour; plain painted body for matte and high gloss
// materials for a colour; a module with its own colour (m.c1) swaps them while it is built
 const matsFor=(C1,C2,FIN,WOOD)=>{const GL=FIN==='g';return [WOOD?new THREE.MeshStandardMaterial({map:woodTex(C1,'#2a1a10',512,1024),roughness:.55}):GL?new THREE.MeshPhysicalMaterial({color:paint(C1),roughness:.08,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.2}):new THREE.MeshStandardMaterial({color:paint(C1),roughness:.6,envMapIntensity:.5}),
  (FIN==='w'||FIN==='t')?new THREE.MeshStandardMaterial({map:woodTex(C2,'#20140c',512,1024),roughness:.6}):new THREE.MeshStandardMaterial({color:paint(C2).lerp(paint(C1),.55),roughness:GL?.12:.6,envMapIntensity:GL?1.1:.5})]};
 const MATS={};const matsOf=m=>{const k=m.c1+m.c2+m.fin;return MATS[k]||(MATS[k]=matsFor(m.c1,m.c2,m.fin,m.wood))};
 let carc=(FIN==='w'||FIN==='t')?new THREE.MeshStandardMaterial({map:woodTex(C2,'#20140c',512,1024),roughness:.6}):new THREE.MeshStandardMaterial({color:paint(C2).lerp(paint(C1),.55),roughness:GL?.12:.6,envMapIntensity:GL?1.1:.5});
 let front=J.wood?new THREE.MeshStandardMaterial({map:woodTex(C1,'#2a1a10',512,1024),roughness:.55}):GL?new THREE.MeshPhysicalMaterial({color:paint(C1),roughness:.08,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.2}):new THREE.MeshStandardMaterial({color:paint(C1),roughness:.6,envMapIntensity:.5});
 const black=new THREE.MeshStandardMaterial({color:'#151515',roughness:.35,metalness:.6});
 const glass=new THREE.MeshPhysicalMaterial({color:'#120d09',transparent:true,opacity:.6,roughness:.04,metalness:0,clearcoat:.3,envMapIntensity:.45,depthWrite:false});
 const led=new THREE.MeshBasicMaterial({color:'#fff3d6'});
 const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,214,150,.9)');r.addColorStop(.35,'rgba(255,190,110,.35)');r.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
 const glowM=new THREE.MeshBasicMaterial({map:glowT,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false});
 const glow=(x0,x1,y,z,h,par)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,h),glowM);p.position.set((x0+x1)/2,y-h*.35,z);(par||S).add(p)};
 const rl=(x0,x1,y,z,d,par,int)=>{if(LIVE)return;const l=new THREE.RectAreaLight('#ffcf8a',int||6,x1-x0,2);l.position.set((x0+x1)/2,y,z);l.lookAt((x0+x1)/2,y-50,z);(par||S).add(l)};
 const chrome=new THREE.MeshStandardMaterial({color:'#cfcfcf',roughness:.2,metalness:1});
 const steel=new THREE.MeshStandardMaterial({color:'#c9ccd0',roughness:.3,metalness:.8}),glassDark=new THREE.MeshStandardMaterial({color:'#1b1d20',roughness:.1}),mirrorM=new THREE.MeshStandardMaterial({color:'#e9eff1',roughness:.08,metalness:.25,envMapIntensity:1.2});
 const soft=new THREE.MeshStandardMaterial({color:'#f3efe8',roughness:1}),pillow=new THREE.MeshStandardMaterial({color:'#e9e2d6',roughness:1}),throwM=new THREE.MeshStandardMaterial({color:'#b8a38a',roughness:1});
 const reflTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');const band=(x,w,a)=>{g.save();g.translate(128,256);g.rotate(-.5);const gr=g.createLinearGradient(x-w,0,x+w,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,`rgba(255,255,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-w,-600,2*w,1200);g.restore()};band(-40,38,.55);band(30,14,.4);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
 const reflM=new THREE.MeshBasicMaterial({map:reflTex,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending});
 const glassBronze=new THREE.MeshPhysicalMaterial({color:'#5a3816',transparent:true,opacity:.62,roughness:.04,clearcoat:.3,envMapIntensity:.5,depthWrite:false});
 const glassLight=new THREE.MeshPhysicalMaterial({color:'#cfe0e4',transparent:true,opacity:.28,roughness:.05,envMapIntensity:.8,depthWrite:false});
 const stone=new THREE.MeshStandardMaterial({color:'#e8e4dd',roughness:.35});
 const box=(x0,x1,y0,y1,z0,z1,m,par,cast=true)=>{const g=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);g.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);g.castShadow=cast;g.receiveShadow=true;(par||S).add(g);return g};
 // room
 const RD=Lw+600;
 const floorT=woodTex('#c4a07a','#7a5634',1024,1024,true,8);floorT.repeat.set(W/120,RD/120);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(W,RD),new THREE.MeshStandardMaterial({map:floorT,roughness:.55}));floor.rotation.x=-Math.PI/2;floor.position.set(W/2,0,RD/2);floor.receiveShadow=true;S.add(floor);
 const wallM=new THREE.MeshStandardMaterial({color:'#e4d9ca',roughness:.95,envMapIntensity:.3});
 const pl=(w,h,m,pos,ry,rx)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(...pos);p.rotation.y=ry||0;if(rx)p.rotation.x=rx;p.receiveShadow=true;S.add(p);return p};
 pl(W,H,opt.bedroom?new THREE.MeshStandardMaterial({color:'#d9cdbd',roughness:.95,envMapIntensity:.3}):wallM,[W/2,H/2,0]);pl(RD,H,wallM,[0,H/2,RD/2],Math.PI/2);pl(RD,H,wallM,[W,H/2,RD/2],-Math.PI/2);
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
 if(opt.bedRug){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#d8cdbd';g.fillRect(0,0,512,512);for(let i=0;i<30000;i++){const v=Math.random();g.fillStyle=`rgba(${150+v*60|0},${135+v*55|0},${115+v*45|0},.22)`;g.fillRect(Math.random()*512,Math.random()*512,2,2)}g.strokeStyle='rgba(120,100,80,.35)';g.lineWidth=10;g.strokeRect(22,22,468,468);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const [a0,a1]=opt.bedRug,rw=a1-a0;const rug=new THREE.Mesh(new THREE.BoxGeometry(rw,1.2,210),new THREE.MeshStandardMaterial({map:t,roughness:1}));rug.position.set((a0+a1)/2,.6,190);rug.receiveShadow=true;S.add(rug)}
 if(opt.mezRug){const [tc,tw]=opt.mezRug;const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#e6ddd0';g.fillRect(0,0,512,512);for(let i=0;i<26000;i++){const v=Math.random();g.fillStyle=`rgba(${160+v*60|0},${145+v*55|0},${125+v*45|0},.2)`;g.fillRect(Math.random()*512,Math.random()*512,2,2)}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const rug=new THREE.Mesh(new THREE.CylinderGeometry(Math.max(70,tw*.6),Math.max(70,tw*.6),1,64),new THREE.MeshStandardMaterial({map:t,roughness:1}));rug.scale.z=.75;rug.position.set(tc,.5,75);rug.receiveShadow=true;S.add(rug)}
 if(opt.bedroom){// window with sheer curtains on the left wall, soft daylight
  const nC0=S.children.length;const z0=opt.winZ!=null?opt.winZ:Lw*.42,z1=z0+(opt.winW||150),wy0=85,wy1=235,wz=(z0+z1)/2;const sky=new THREE.Mesh(new THREE.PlaneGeometry(z1-z0,wy1-wy0),new THREE.MeshBasicMaterial({color:'#eef4f7'}));sky.position.set(.6,(wy0+wy1)/2,wz);sky.rotation.y=Math.PI/2;S.add(sky);
  const fm=new THREE.MeshStandardMaterial({color:'#f1efea',roughness:.5});box(0,4,wy0-3,wy0,z0-3,z1+3,fm);box(0,4,wy1,wy1+3,z0-3,z1+3,fm);box(0,4,wy0,wy1,z0-3,z0,fm);box(0,4,wy0,wy1,z1,z1+3,fm);box(0,3,wy0,wy1,wz-1.5,wz+1.5,fm);
  const dl=new THREE.RectAreaLight('#eaf2ff',3.2,z1-z0,wy1-wy0);dl.position.set(2,(wy0+wy1)/2,wz);dl.lookAt(200,(wy0+wy1)/2-40,wz);S.add(dl);
  const cm=new THREE.MeshStandardMaterial({color:'#f7f3ec',roughness:1,transparent:true,opacity:.72,side:THREE.DoubleSide});
  [[z0-28,z0+12],[z1-12,z1+28]].forEach(([a,b])=>{const n=7,fw=(b-a)/n;for(let i=0;i<n;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(fw*.62,fw*.62,H-6,14,1,true,0,Math.PI),cm);c.position.set(9,(H-6)/2,a+fw*(i+.5));c.rotation.y=(i%2?1:-1)*Math.PI/2;c.scale.z=.55;S.add(c)}});
  {const rod=new THREE.Mesh(new THREE.CylinderGeometry(1,1,z1-z0+90,12),chrome);rod.position.set(11,H-6,wz);rod.rotation.x=Math.PI/2;S.add(rod)}
  if(opt.winR)S.children.slice(nC0).forEach(c=>{c.position.x=W-c.position.x;if(c.isRectAreaLight)c.lookAt(W-200,c.position.y-40,c.position.z);else c.rotation.y=-c.rotation.y});
  if(J.bed&&J.bed.art){const ax=J.bed.art,aw=Math.min(120,ax[1]-ax[0]-20),ay=150;box((ax[0]+ax[1])/2-aw/2,(ax[0]+ax[1])/2+aw/2,ay,ay+62,0,3,new THREE.MeshStandardMaterial({color:'#2a2622',roughness:.5}));
   const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,512,256);gr.addColorStop(0,'#d9cbb3');gr.addColorStop(1,'#b8a58c');g.fillStyle=gr;g.fillRect(0,0,512,256);g.fillStyle='rgba(90,70,50,.5)';g.beginPath();g.ellipse(180,150,120,60,.2,0,7);g.fill();g.fillStyle='rgba(240,232,220,.7)';g.beginPath();g.ellipse(340,110,90,50,-.3,0,7);g.fill();const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
   const pic=new THREE.Mesh(new THREE.PlaneGeometry(aw-6,56),new THREE.MeshStandardMaterial({map:t,roughness:.9}));pic.position.set((ax[0]+ax[1])/2,ay+31,3.1);S.add(pic)}}
 if(!opt.noPlant){const pot=new THREE.Mesh(new THREE.CylinderGeometry(14,11,38,32),new THREE.MeshStandardMaterial({color:'#e9e4dc',roughness:.5}));pot.position.set(opt.plantX??22,19,Lw*.55);pot.castShadow=true;S.add(pot);
  const lm=new THREE.MeshStandardMaterial({color:'#3f5a35',roughness:.7,side:THREE.DoubleSide});for(let i=0;i<26;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(9,10,8),lm);const a=i*2.4,r=4+(i%5)*2.5;l.scale.set(.6,1.6,.25);l.position.set((opt.plantX??22)+Math.cos(a)*r,48+(i%7)*9,Lw*.55+Math.sin(a)*r);l.rotation.set(Math.sin(i)*.6,a,Math.cos(i)*.5);l.castShadow=true;S.add(l)}}
 // lights
 S.add(new THREE.HemisphereLight('#fff6e8','#d8c8b2',.22));
 const key=new THREE.DirectionalLight('#ffeacc',.7);key.position.set(W*.8,H*1.6,Lw+250);key.target.position.set(W*.4,0,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-500;key.shadow.camera.right=500;key.shadow.camera.top=500;key.shadow.camera.bottom=-500;key.shadow.camera.near=10;key.shadow.camera.far=1500;key.shadow.radius=6;key.shadow.bias=-.0005;S.add(key);S.add(key.target);
 [.3,.5,.7].forEach(f=>{const s=new THREE.SpotLight('#ffe9c8',opt.bedroom?.22:.55,0,Math.PI/7,.75,1);s.position.set(W*f,H-18,Lw*.45);s.target.position.set(W*f,H*.35,0);S.add(s);S.add(s.target)});
 // ---------- live view helpers: hinged doors, sliding drawers, interiors ----------
 const drawerIn=new THREE.MeshStandardMaterial({color:'#e9e1d4',roughness:.85});
 let UID=0;
 const slider=(par,axis,dist,uid,inside)=>{const g=new THREE.Group();par.add(g);g.userData={kind:'drawer',axis,dist,t:0,to:0,uid,inside:!!inside};LIVE.parts.push(g);return g};
 // a door leaf that turns on its hinge (side 'L' = hinge at a, 'R' = hinge at b). Returns a box function in wall coords.
 const leaf=(a,b,side,d,par,uid)=>{if(!LIVE){const f=(x0,x1,y0,y1,z0,z1,m,c)=>box(x0,x1,y0,y1,z0,z1,m,par,c);f.add=o=>par.add(o);return f}
  const hx=side==='L'?a:b,g=new THREE.Group();g.position.set(hx,0,d);par.add(g);g.userData={kind:'door',sign:side==='L'?-1:1,t:0,to:0,uid};LIVE.parts.push(g);
  const f=(x0,x1,y0,y1,z0,z1,m,c)=>box(x0-hx,x1-hx,y0,y1,z0-d,z1-d,m,g,c);f.add=o=>{o.position.x-=hx;o.position.z-=d;g.add(o)};return f};
 const slideLeaf=(a,b,i,d,par,uid)=>{const dz=i%2?-2.2:0;if(!LIVE){const f=(x0,x1,y0,y1,z0,z1,m,c)=>box(x0,x1,y0,y1,z0+dz,z1+dz,m,par,c);f.add=o=>{o.position.z+=dz;par.add(o)};return f}
  const g=new THREE.Group();par.add(g);g.userData={kind:'slide',axis:'x',dist:(i%2?-1:1)*(b-a)*.92,t:0,to:0,uid};LIVE.parts.push(g);
  const f=(x0,x1,y0,y1,z0,z1,m,c)=>box(x0,x1,y0,y1,z0+dz,z1+dz,m,g,c);f.add=o=>{o.position.z+=dz;g.add(o)};return f};
 const stacks=(x0,x1,y,hmax,d,par,soft)=>{const cols=soft?['#e9e3d8','#c9b8a6','#8c6f56','#d8cdbd','#a39a8e','#efe9df']:['#8a7b6a','#3d4a5a','#c9bfb1','#6b5d4f','#a08f7a','#2c3440'];
  const sw=soft?34:26;let k=0;for(let x=x0+4;x+sw<x1-3;x+=sw+3,k++){const hh=Math.max(4,Math.min(hmax-5,soft?24+(k%3)*6:12+(k%3)*5));box(x,x+sw,y,y+hh,8,d-12,new THREE.MeshStandardMaterial({color:cols[k%6],roughness:1}),par)}};
 const outerDrawer=(x0,x1,a,b,d,par,uid)=>{const g=slider(par,'z',Math.min(45,d*.75),uid);box(x0+.2,x1-.2,a,b,d-1.8,d,front,g);box((x0+x1)/2-12,(x0+x1)/2+12,b-2.2,b-1.4,d,d+1.2,black,g);
  box(x0+2,x1-2,a+1,a+2,3,d-1.8,drawerIn,g);box(x0+2,x0+3,a+1,b-3,3,d-1.8,drawerIn,g);box(x1-3,x1-2,a+1,b-3,3,d-1.8,drawerIn,g);box(x0+2,x1-2,a+1,b-3,3,4,drawerIn,g);
  stacks(x0+2,x1-2,a+2,Math.min(12,b-a-4),d-4,g,false);return g};
 const innerDrawer=(x0,x1,a,b,d,par,uid)=>{const g=slider(par,'z',Math.min(40,d*.65),uid,true);box(x0+2.5,x1-2.5,a,b-.4,d-7.5,d-5.7,walnut,g);box((x0+x1)/2-6,(x0+x1)/2+6,b-3,b-2.4,d-5.7,d-5.1,black,g);
  box(x0+3.5,x1-3.5,a+1,a+2,3,d-7.5,drawerIn,g);box(x0+3.5,x0+4.5,a+1,b-3,3,d-7.5,drawerIn,g);box(x1-4.5,x1-3.5,a+1,b-3,3,d-7.5,drawerIn,g);
  stacks(x0+3,x1-3,a+2,Math.min(10,b-a-4),d-8,g,false);return g};
 // what is behind the doors, by the module's inner type
 const interior=(m,x0,x1,fy0,fy1,fh,d,par,uid)=>{const inn=m.inner||'shelves';
  const ledAt=y=>{box(x0+3,x1-3,y-1.6,y-1,d-9,d-8,led,par,false);glow(x0+3,x1-3,y-1.6,2,34,par)};
  const shelf=y=>{box(x0+1.8,x1-1.8,y-1,y+1,1,d-5,carc,par);ledAt(y-1)};
  ledAt(fy1);
  if(/rod/.test(inn)&&fh>100){let bot=fy0;
   if(inn==='rod_drawers'){const dh=Math.min(25,fh*.11);for(let k=0;k<3;k++)innerDrawer(x0,x1,fy0+k*dh,fy0+(k+1)*dh,d,par,uid);bot=fy0+3*dh;box(x0+1.8,x1-1.8,bot,bot+1.8,1,d-5,carc,par);bot+=1.8}
   let top=fy1;if(fh>150){top=fy1-30;shelf(top)}
   const ry=top-6;
   if(inn==='double_rod'&&ry-bot>150){const r2=bot+(ry-bot)*.48;clothes(x0+2,x1-2,ry,d/2,par,ry-r2-6);clothes(x0+2,x1-2,r2,d/2,par,r2-bot-6)}else clothes(x0+2,x1-2,ry,d/2,par,ry-bot-8)}
  else{const soft=inn!=='shelves',k=Math.max(1,Math.round(fh/(soft?45:38)));for(let i=1;i<k;i++)shelf(fy0+fh*i/k);for(let i=0;i<k;i++)stacks(x0,x1,fy0+fh*i/k+1,fh/k,d,par,soft)}};

 // decoration helpers
 const books=(x0,x1,y,z0,z1,par)=>{let x=x0+3;const cols=['#3c4a5a','#b9a88f','#7a3b2e','#d8d2c4','#4d5b46','#2b2b2b'];let k=0;while(x<x0+(x1-x0)*.55){const t=2+((k*37)%5),hh=18+((k*13)%8);box(x,x+t,y,y+hh,z0+4,z0+4+Math.min(22,z1-z0-8),new THREE.MeshStandardMaterial({color:cols[k%6],roughness:.8}),par);x+=t+.3;k++}
   const v=new THREE.Mesh(new THREE.CylinderGeometry(4,5,18,24),new THREE.MeshStandardMaterial({color:k%2?'#efece6':'#2a2a2a',roughness:.4}));v.position.set(x1-12,y+9,(z0+z1)/2);v.castShadow=true;(par||S).add(v)};
 const clothes=(x0,x1,ry,z,par,maxLen)=>{const cols=['#3d3a36','#6b5d4f','#8b7b6a','#2c3440','#a08f7a','#55463a','#c9bfb1'];for(let x=x0+5,k=0;x<x1-5;x+=5.5,k++){const len=Math.min(maxLen||999,70+((k*29)%30));if(len<20)continue;box(x-1.2,x+1.2,ry-len,ry-3,z-22,z+22,new THREE.MeshStandardMaterial({color:cols[k%7],roughness:.95}),par)}
   const rod=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,x1-x0-2,16),chrome);rod.rotation.z=Math.PI/2;rod.position.set((x0+x1)/2,ry,z);(par||S).add(rod)};
 // ---------- bedroom pieces ----------
 const fabTex=(base,noise,weave)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);const col=new THREE.Color(base);let sd=3;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<14000;i++){const v=(rn()-.5)*(noise||22);g.fillStyle=`rgba(${Math.max(0,Math.min(255,col.r*255+v))|0},${Math.max(0,Math.min(255,col.g*255+v))|0},${Math.max(0,Math.min(255,col.b*255+v))|0},.55)`;g.fillRect(rn()*256,rn()*256,1.6,1.6)}
  if(weave){g.globalAlpha=.06;g.strokeStyle='#000';for(let y=0;y<256;y+=2){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}for(let x=0;x<256;x+=3){g.beginPath();g.moveTo(x,0);g.lineTo(x,256);g.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
 const FAB={};const fab=(base,o)=>{o=o||{};const k=base+JSON.stringify(o);if(FAB[k])return FAB[k];const t=fabTex(base,o.noise,o.weave);t.repeat.set(o.rep||.04,o.rep||.04);return FAB[k]=new THREE.MeshStandardMaterial({map:t,roughness:o.rough??.95,envMapIntensity:o.env??.25,color:'#ffffff'})};
 const rbox=(w,h,d,r,m,par,pos,rot)=>{r=Math.max(.15,Math.min(r,w/2-.05,h/2-.05,d/2-.05));const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.lineTo(-a,-b);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.02,d-2*r),bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:5,curveSegments:6});g.translate(0,0,-(d-2*r)/2);g.computeVertexNormals();
  const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;if(pos)o.position.set(...pos);if(rot)o.rotation.set(...rot);(par||S).add(o);return o};
 const cyl=(rt,rb,h,m,par,pos,seg,open)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||32,1,!!open),m);o.castShadow=true;o.receiveShadow=true;o.position.set(...pos);(par||S).add(o);return o};
 const BED=J.bed||{};
 const sheetM=fab('#f7f5f0',{rep:.05,noise:10}),pillowM=fab(BED.pillow||'#f2eee6',{rep:.05,noise:12}),duvM=fab(BED.duvet||'#e9e3d8',{rep:.035,noise:16,weave:1}),accM=fab(BED.accent||'#8c6f56',{rep:.05,noise:26,weave:1}),throwT=fab(BED.throw||'#b49a7c',{rep:.08,noise:40,weave:1}),mattM=fab('#f4f2ec',{rep:.05});
 const upM=fab(BED.frame||'#a39a8e',{rep:.045,noise:24,weave:1});
 const bed3d=(m,r,par)=>{const x0=m.x+1,x1=m.x+m.w-1,L=Math.min(r.d,212)-2,cx=(x0+x1)/2,BW=x1-x0,st=m.store||'none',frM=m.frame==='wood'?walnut:upM;
  const bt=st==='none'?33:35;
  if(st==='none'){rbox(BW,13,L,2.2,frM,par,[cx,bt-6.5,L/2]);[[x0+7,8],[x1-7,8],[x0+7,L-8],[x1-7,L-8]].forEach(([x,z])=>cyl(1.6,1.2,bt-13,m.frame==='wood'?walnut:black,par,[x,(bt-13)/2,z],16));
   const sh=new THREE.Mesh(new THREE.PlaneGeometry(BW,L),new THREE.MeshBasicMaterial({color:'#000',transparent:true,opacity:.18,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(cx,.5,L/2);par.add(sh)}
  else{const liftLive=LIVE&&st==='lift';
   if(liftLive){ // hollow base: walls, floor and things stored inside
    [[x0,x0+3,0,L],[x1-3,x1,0,L],[x0,x1,0,3],[x0,x1,L-3,L]].forEach(([a,b,c,d])=>box(a,b,1.5,bt-2,c,d,frM,par));box(x0+3,x1-3,1.5,3,3,L-3,drawerIn,par);
    const cols=['#e9e3d8','#c9b8a6','#8c6f56','#d8cdbd','#a39a8e','#efe9df'];let k=0;for(let z=8;z+50<L-6;z+=58)for(let x=x0+6;x+38<x1-5;x+=43,k++)box(x,x+38,3,3+12+(k%3)*5,z,z+50,new THREE.MeshStandardMaterial({color:cols[k%6],roughness:1}),par)}
   else rbox(BW,bt-1.5,L,2.6,frM,par,[cx,(bt-1.5)/2+1.5,L/2]);
   box(x0+3,x1-3,0,1.5,3,L-3,black,par);
   // side drawers start past the bedside tables, so the two never hit each other; m.side=-1/1 keeps only the outer side
   if(st==='drawers'){const n=2,zz0=84,zz1=m.front?L-60:L-8,lz=(zz1-zz0)/n;[[x0-.6,-1],[x1+.6,1]].filter(([,dir])=>!m.side||m.side===dir).forEach(([sx,dir])=>{for(let k=0;k<n;k++){const za=zz0+k*lz+.6,zb=za+lz-1.2;const pp=LIVE?slider(par,'x',dir*38):par;box(dir<0?sx-.8:sx,dir<0?sx:sx+.8,5,bt-5,za,zb,front,pp);box(dir<0?sx-.5:sx-.3,dir<0?sx+.3:sx+.5,4.4,bt-4.4,za-.9,za-.2,black,pp,false);box(dir<0?sx-2.2:sx+.8,dir<0?sx-.8:sx+2.2,bt-10,bt-8.4,(za+zb)/2-16,(za+zb)/2+16,black,pp);
     if(LIVE){const i0=dir<0?sx:sx-36,i1=dir<0?sx+36:sx;box(i0,i1,5,6,za+1,zb-1,drawerIn,pp);box(i0,i1,6,bt-8,za+1,za+2,drawerIn,pp);box(i0,i1,6,bt-8,zb-2,zb-1,drawerIn,pp);box(dir<0?i1-1:i0,dir<0?i1:i0+1,6,bt-8,za+1,zb-1,drawerIn,pp);
      ['#567062','#c9b8a6','#8c6f56'].forEach((c,q)=>box(i0+3+q*2,i1-3-q*2,6+q*6,11.5+q*6,za+4+q*3,zb-4-q*3,new THREE.MeshStandardMaterial({color:c,roughness:1}),pp))}}})}
   // drawers at the foot end, facing the room
   if(st==='front'||m.front){const n=BW>140?2:1,dw=BW/n;for(let k=0;k<n;k++){const a=x0+k*dw+.6,b=a+dw-1.2,pp=LIVE?slider(par,'z',48):par;
     box(a,b,5,bt-5,L-.2,L+.8,front,pp);box((a+b)/2-16,(a+b)/2+16,bt-10,bt-8.4,L+.8,L+2.2,black,pp);
     if(LIVE){box(a+2,b-2,5,6,L-56,L-.2,drawerIn,pp);box(a+2,a+3,6,bt-8,L-56,L-.2,drawerIn,pp);box(b-3,b-2,6,bt-8,L-56,L-.2,drawerIn,pp);box(a+2,b-2,6,bt-8,L-57,L-56,drawerIn,pp);
      ['#e9e3d8','#567062','#c9b8a6','#8c6f56'].forEach((c,q)=>{const w=(b-a-10)/2,xx=a+4+(q%2)*(w+2);box(xx,xx+w,6+(q>1?7:0),12.5+(q>1?7:0),L-52,L-6,new THREE.MeshStandardMaterial({color:c,roughness:1}),pp)})}}}
   if(st==='lift'){[[x0-.15,x0+.05],[x1-.05,x1+.15]].forEach(([a,b])=>box(a,b,bt-6.3,bt-5.9,6,L-2,black,par,false));box(x0+2,x1-2,bt-6.3,bt-5.9,L-.1,L+.15,black,par,false)}}
  const top=new THREE.Group();par.add(top);if(LIVE&&st==='lift')box(x0+1.5,x1-1.5,bt-2.5,bt-.5,1.5,L-1.5,new THREE.MeshStandardMaterial({color:'#d9cbb5',roughness:.8}),top);
  const mw=BW-5,mT=bt-1,mh=20;rbox(mw,mh,L-6,5,mattM,top,[cx,mT+mh/2,(L-6)/2+3]);
  const dT=mT+mh,dz0=70,dz1=L+1.5;
  rbox(mw+5,6,dz1-dz0,3,duvM,top,[cx,dT+2,(dz0+dz1)/2]);
  [-1,1].forEach(sg=>rbox(3.2,24,dz1-dz0-2,1.6,duvM,top,[cx+sg*(mw/2+1.6),dT-8,(dz0+dz1)/2]));
  rbox(mw+5,24,3.2,1.6,duvM,top,[cx,dT-8,dz1]);
  rbox(mw+5,9,20,4.5,sheetM,top,[cx,dT+3,dz0+4],[.12,0,0]);
  const np=BW>140?2:1,pw=np===2?Math.min(66,(mw-10)/2):Math.min(70,mw-18);
  for(let i=0;i<np;i++){const px=np===2?cx+(i?1:-1)*(pw/2+3):cx;rbox(pw,14,42,6.5,pillowM,top,[px,mT+mh+15,17],[-.55,(i?-1:1)*.03,0])}
  if(m.cush!==0){const cn=np===2?2:1;for(let i=0;i<cn;i++){const px=cn===2?cx+(i?1:-1)*24:cx;rbox(42,12,40,6,accM,top,[px,mT+mh+16,31],[-.38,(i?1:-1)*.12,(i?-1:1)*.05])}
   if(np===2)rbox(52,10,28,5,pillowM,top,[cx,mT+mh+10,44],[-.25,0,0])}
  const tw=Math.min(mw+10,np===2?mw+10:mw+8),tz=L-34;rbox(tw,2.4,48,1.2,throwT,top,[cx,dT+5.6,tz]);[-1,1].forEach(sg=>rbox(2.2,20,48,1,throwT,top,[cx+sg*(tw/2),dT-4,tz]));
  if(LIVE&&st==='lift'){const pv=new THREE.Group();pv.position.set(cx,bt,6);par.add(pv);par.remove(top);top.position.set(-cx,-bt,-6);pv.add(top);pv.userData={kind:'lift',ang:-.6,t:0,to:0};LIVE.parts.push(pv)}};
 const headboard3d=(m,r,par)=>{const x0=m.x-3,x1=m.x+m.w+3,w=x1-x0,cx=(x0+x1)/2,y0=r.y,y1=r.y+r.h,h=y1-y0,st=m.style||'tuft',fm=upM;
  if(st==='wood'){box(x0,x1,y0,y1,0,4.5,walnut,par);box(x0+4,x1-4,y1-.6,y1,4.5,5.2,led,par,false);return}
  if(st==='channel'){const n=Math.max(4,Math.round(w/15)),cw=w/n;for(let i=0;i<n;i++)rbox(cw-.5,h,8,3.6,fm,par,[x0+cw*(i+.5),y0+h/2,4.5]);return}
  rbox(w,h,9,3.5,fm,par,[cx,y0+h/2,4.6]);const bm=new THREE.MeshStandardMaterial({color:new THREE.Color(BED.frame||'#a39a8e').multiplyScalar(.55),roughness:.9});
  for(let yy=y0+h-14,row=0;yy>y0+40;yy-=16,row++)for(let xx=x0+12+(row%2)*9;xx<x1-10;xx+=18){const b=new THREE.Mesh(new THREE.SphereGeometry(1.1,10,8),bm);b.position.set(xx,yy,9.2);b.scale.z=.5;par.add(b)}};
 const panel3d=(m,r,par)=>{const x0=m.x,x1=m.x+m.w,y0=r.y,y1=r.y+r.h,st=m.style;
  if(st==='slat'){box(x0,x1,y0,y1,0,1.2,new THREE.MeshStandardMaterial({color:'#1d1813',roughness:.8}),par);for(let x=x0+.5;x<x1-3;x+=5.6)box(x,x+3.6,y0,y1,1.2,3.6,walnut,par);
   box(x0+2,x1-2,y1-.5,y1,3.6,4.2,led,par,false);const l=new THREE.RectAreaLight('#ffcf8a',4,x1-x0-6,2);l.position.set((x0+x1)/2,y1+1,6);l.lookAt((x0+x1)/2,y0,6);par.add(l);glow(x0+4,x1-4,y1+2,4.5,60,par);return}
  if(st==='uph'){const cols=Math.max(2,Math.round((x1-x0)/46)),rows=Math.max(2,Math.round((y1-y0)/42)),cw=(x1-x0)/cols,ch=(y1-y0)/rows;for(let i=0;i<cols;i++)for(let k=0;k<rows;k++)rbox(cw-.7,ch-.7,5,2.4,upM,par,[x0+cw*(i+.5),y0+ch*(k+.5),2.6]);return}
  if(st==='wood'){box(x0,x1,y0,y1,0,2.2,walnut,par);return}
  box(x0,x1,y0,y1,0,2,new THREE.MeshStandardMaterial({color:new THREE.Color(C2),roughness:.7}),par)};
 const shelf3d=(m,r,par)=>{const x0=m.x,x1=m.x+m.w,y=r.y+r.h,d=r.d||22;box(x0,x1,y-2.6,y,0,d,J.wood?walnut:walnut,par);box(x0+3,x1-3,y-2.9,y-2.6,d-4,d-3,led,par,false);glow(x0+3,x1-3,y-3,d-3.5,40,par);
  if(m.decor===0)return;let x=x0+6,k=0;const cols=['#5b6b6f','#c9b79c','#8a4b3a','#e6dfd2','#4f5d48','#2f2f2f'];const segW=x1-x0;
  while(x<x0+segW*.3){const t=2.2+((k*37)%4),hh=17+((k*13)%7);box(x,x+t,y,y+hh,3,Math.min(20,d-2),new THREE.MeshStandardMaterial({color:cols[k%6],roughness:.85}),par);x+=t+.3;k++}
  cyl(4.5,5.5,20,new THREE.MeshStandardMaterial({color:'#efebe3',roughness:.35}),par,[x0+segW*.5,y+10,d/2]);cyl(3.5,4.5,13,new THREE.MeshStandardMaterial({color:'#2b2723',roughness:.4}),par,[x0+segW*.5+12,y+6.5,d/2]);
  if(segW>120){const fr=box(x0+segW*.72,x0+segW*.72+30,y,y+36,1.5,3,new THREE.MeshStandardMaterial({color:'#1b1b1b',roughness:.5}),par);box(x0+segW*.72+2.5,x0+segW*.72+27.5,y+2.5,y+33.5,3,3.2,new THREE.MeshStandardMaterial({color:'#d9cbb5',roughness:.9}),par);
   const pot=cyl(6,5,11,new THREE.MeshStandardMaterial({color:'#d8d2c8',roughness:.6}),par,[x1-14,y+5.5,d/2]);const lm=new THREE.MeshStandardMaterial({color:'#4b6a3e',roughness:.7});for(let i=0;i<9;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(4,8,6),lm);l.scale.set(.5,1.4,.25);l.position.set(x1-14+Math.cos(i*2.1)*3,y+16+(i%3)*3,d/2+Math.sin(i*2.1)*3);l.rotation.set(Math.sin(i),i,Math.cos(i)*.6);par.add(l)}}};
 const lamp3d=(cx,y,z,par,pend)=>{const shadeM=new THREE.MeshStandardMaterial({color:'#f6ead6',emissive:'#ffcf8f',emissiveIntensity:.55,roughness:.9,side:THREE.DoubleSide,transparent:true,opacity:.96});
  if(pend){const top=H,gy=118;cyl(.25,.25,top-gy-9,black,par,[cx,(top+gy+9)/2,z],6);const g=new THREE.Mesh(new THREE.SphereGeometry(10,32,24),new THREE.MeshStandardMaterial({color:'#fff4e0',emissive:'#ffd59a',emissiveIntensity:.9,roughness:.2,transparent:true,opacity:.95}));g.position.set(cx,gy,z);par.add(g);
   const p=new THREE.PointLight('#ffd49a',.6,260,2);p.position.set(cx,gy-12,z);par.add(p);const sp=new THREE.Mesh(new THREE.PlaneGeometry(80,80),glowM);sp.position.set(cx,gy,z-6);par.add(sp);return}
  cyl(5,6.5,22,new THREE.MeshStandardMaterial({color:'#d9cfc0',roughness:.45}),par,[cx,y+11,z],32);cyl(.5,.5,8,chrome,par,[cx,y+26,z],8);cyl(10,13,20,shadeM,par,[cx,y+36,z],40,true);
  const p=new THREE.PointLight('#ffd49a',.6,230,2);p.position.set(cx,y+34,z);par.add(p);const sp=new THREE.Mesh(new THREE.PlaneGeometry(70,70),glowM);sp.position.set(cx,y+36,z-8);par.add(sp)};
 const gold=new THREE.MeshStandardMaterial({color:'#c9a24e',roughness:.28,metalness:1}),mirM=new THREE.MeshStandardMaterial({color:'#dfe7ea',roughness:.03,metalness:.92,envMapIntensity:1.5});
 const mirror3d=(m,r,par)=>{const x0=m.x,x1=m.x+m.w,y0=r.y,y1=r.y+r.h,cx=(x0+x1)/2,cy=(y0+y1)/2,w=x1-x0,h=y1-y0,st=m.style,z=.3;
  if(st==='round'){const R=Math.min(w,h)/2;const f=cyl(R,R,2.2,gold,par,[cx,cy,z+1.1],96);f.rotation.x=Math.PI/2;const g=cyl(R-2.6,R-2.6,.6,mirM,par,[cx,cy,z+2.4],96);g.rotation.x=Math.PI/2;
   if(m.led){const rg=new THREE.Mesh(new THREE.TorusGeometry(R-1,.9,12,96),led);rg.position.set(cx,cy,z+.2);par.add(rg);glow(cx-R-22,cx+R+22,cy,z+.1,2*R+44,par);glow(cx-R-10,cx+R+10,cy,z+.15,2*R+20,par);const l=new THREE.RectAreaLight('#ffe2b0',2.4,R*1.8,R*1.8);l.position.set(cx,cy,z+2.6);l.lookAt(cx,cy-30,80);par.add(l)}
   return}
  if(st==='arch'){const r0=w/2,sh=(rr,ww,hh)=>{const S=new THREE.Shape();S.moveTo(-ww/2,0);S.lineTo(ww/2,0);S.lineTo(ww/2,hh-rr);S.absarc(0,hh-rr,rr,0,Math.PI,false);S.lineTo(-ww/2,0);return S};
   const e1=new THREE.Mesh(new THREE.ExtrudeGeometry(sh(r0,w,h),{depth:2,bevelEnabled:false,curveSegments:48}),black);e1.position.set(cx,y0,z);e1.castShadow=true;par.add(e1);
   const e2=new THREE.Mesh(new THREE.ExtrudeGeometry(sh(r0-2.2,w-4.4,h-2.2),{depth:.5,bevelEnabled:false,curveSegments:48}),mirM);e2.position.set(cx,y0+1.1,z+2);par.add(e2);return}
  if(st==='led'){box(x0-.5,x1+.5,y0-.5,y1+.5,z,z+1.2,led,par,false);box(x0,x1,y0,y1,z+1.6,z+2.3,mirM,par);glow(x0-14,x1+14,cy,z+.2,h+28,par);
   const l=new THREE.RectAreaLight('#ffe2b0',3,w+8,h+8);l.position.set(cx,cy,z+1);l.lookAt(cx,cy,-20);par.add(l);const l2=new THREE.RectAreaLight('#fff0d8',1.2,w,h);l2.position.set(cx,cy,z+3);l2.lookAt(cx,cy-30,80);par.add(l2);return}
  const fm=st==='bulbs'?new THREE.MeshStandardMaterial({color:new THREE.Color(C2),roughness:.5}):gold,fw=st==='bulbs'?7:4;
  box(x0,x1,y0,y1,z,z+2.6,fm,par);box(x0+fw,x1-fw,y0+fw,y1-fw,z+2.6,z+3.1,mirM,par);
  if(st==='bulbs'){const bm=new THREE.MeshStandardMaterial({color:'#fff6df',emissive:'#ffdca0',emissiveIntensity:1.1,roughness:.2});const n=Math.max(3,Math.round(w/22)),k=Math.max(3,Math.round(h/22));const pts=[];
   for(let i=0;i<n;i++)pts.push([x0+w*(i+.5)/n,y1-fw/2]);for(let i=1;i<k;i++){pts.push([x0+fw/2,y1-fw/2-(h-fw)*i/k]);pts.push([x1-fw/2,y1-fw/2-(h-fw)*i/k])}
   pts.forEach(([bx,by])=>{const b=new THREE.Mesh(new THREE.SphereGeometry(2.3,16,12),bm);b.position.set(bx,by,z+4.2);par.add(b)});
   const p=new THREE.PointLight('#ffd9a0',.7,220,2);p.position.set(cx,cy,z+25);par.add(p);glow(x0-10,x1+10,cy,z+.2,h+20,par)}};
 const stool3d=(m,r,par)=>{const cx=m.x+m.w/2,zc=52,fm=fab(m.style==='pouf'?'#d4c3ab':(BED&&BED.accent)||'#b79a86',{rep:.05,noise:22,weave:1});
  if(m.style==='pouf'){cyl(21,21,34,fm,par,[cx,17,zc],64);const tp=new THREE.Mesh(new THREE.SphereGeometry(21,64,24,0,Math.PI*2,0,Math.PI/2),fm);tp.scale.y=.28;tp.position.set(cx,34,zc);tp.castShadow=true;par.add(tp);const bt=new THREE.Mesh(new THREE.SphereGeometry(1.4,12,8),gold);bt.position.set(cx,39.6,zc);par.add(bt);cyl(21.4,21.4,1.4,gold,par,[cx,.7,zc],64);return}
  rbox(44,9,42,4,fm,par,[cx,44.5,zc]);rbox(42,28,7,3.4,fm,par,[cx,63,zc+18],[-.12,0,0]);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const l=cyl(.9,.7,40,gold,par,[cx+a*18,20,zc+b*16]);l.rotation.z=a*.06;l.rotation.x=-b*.06})};
 const vanity3d=(m,r,par)=>{const x0=m.x,x1=m.x+m.w,y=r.y+r.h,d=r.d||45,w=x1-x0;if(!r.noTop)box(x0,x1,y-2.6,y,0,d,front,par);
  const glass=new THREE.MeshStandardMaterial({color:'#f3e6d0',roughness:.05,metalness:.1,transparent:true,opacity:.55}),amber=new THREE.MeshStandardMaterial({color:'#c98a3c',roughness:.08,transparent:true,opacity:.8});
  const tr=cyl(13,13,1,gold,par,[x0+w*.24,y+.5,d*.55],48);
  [[-5,0,amber,13],[4,-2,glass,10],[0,6,glass,8]].forEach(([dx,dz,mt,hh],i)=>{box(x0+w*.24+dx-2.6,x0+w*.24+dx+2.6,y+1,y+1+hh,d*.55+dz-2,d*.55+dz+2,mt,par);cyl(1.4,1.4,2.6,gold,par,[x0+w*.24+dx,y+2.3+hh,d*.55+dz],16)});
  const jb=box(x1-w*.2-9,x1-w*.2+9,y,y+7,d*.5-6,d*.5+6,new THREE.MeshStandardMaterial({color:'#e9dccb',roughness:.5}),par);box(x1-w*.2-9.4,x1-w*.2+9.4,y+7,y+8,d*.5-6.4,d*.5+6.4,gold,par);
  const vx=x1-w*.12,vz=d*.32;cyl(3.6,2.6,16,new THREE.MeshStandardMaterial({color:'#e8e2d8',roughness:.25}),par,[vx,y+8,vz],32);const fl=new THREE.MeshStandardMaterial({color:'#f2e4e0',roughness:.8});const st2=new THREE.MeshStandardMaterial({color:'#6e7d5a',roughness:.8});
  for(let i=0;i<7;i++){const a=i*.9,rr=2+i%3;cyl(.25,.25,10+i%3*3,st2,par,[vx+Math.cos(a)*rr*.4,y+20+i%3,vz+Math.sin(a)*rr*.4],6);const f=new THREE.Mesh(new THREE.SphereGeometry(2.4+i%2,12,10),fl);f.position.set(vx+Math.cos(a)*rr,y+25+(i%3)*2.6,vz+Math.sin(a)*rr);par.add(f)}
  cyl(2.6,2.6,10,new THREE.MeshStandardMaterial({color:'#2a2826',roughness:.4}),par,[x0+w*.5+14,y+5,d*.3],24);['#c9a77f','#1e1e1e','#d8b8a8'].forEach((c,i)=>cyl(.5,.35,12,new THREE.MeshStandardMaterial({color:c,roughness:.6}),par,[x0+w*.5+13+i*1.2,y+14,d*.3-.5+i*.5],8));};
 const rtable3d=(m,r,par)=>{const x0=m.x,x1=m.x+m.w,w=x1-x0,cx=(x0+x1)/2,d=r.d||48,H=r.y+r.h,ah=16,n=m.n||1;
  const half=(rx,rz,h,mt,y)=>{const sh=new THREE.Shape();sh.moveTo(-rx,0);sh.absellipse(0,0,rx,rz,Math.PI,0,true);sh.lineTo(-rx,0);const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelSize:.6,bevelThickness:.6,bevelSegments:3,curveSegments:64});const me=new THREE.Mesh(g,mt);me.rotation.x=Math.PI/2;me.position.set(cx,y+h,0);me.castShadow=true;me.receiveShadow=true;par.add(me);return me};
  half(w/2,d,3,front,H-3);half(w/2-2,d-2,ah,front,H-3-ah);
  const lg=m.legs==='gold'?gold:new THREE.MeshStandardMaterial({color:'#6b4a2e',roughness:.5});
  [[-.78,.18],[.78,.18],[-.4,.78],[.4,.78]].forEach(([u,v])=>{const lx=cx+u*w/2,lz=v*d*.92;const l=cyl(1.1,.8,H-3-ah,lg,par,[lx,(H-3-ah)/2,lz],16);l.rotation.z=-u*.05});
  for(let i=0;i<n;i++){const t=Math.PI*(i+.5)/n,hx=cx-Math.cos(t)*(w/2-1),hz=Math.sin(t)*(d-1);const h=new THREE.Mesh(new THREE.BoxGeometry(14,1.6,1.2),gold);h.position.set(hx,H-3-ah/2,hz+.6);h.rotation.y=Math.PI/2-t;par.add(h);
   if(i){const t2=Math.PI*i/n,sx=cx-Math.cos(t2)*(w/2-1.4),sz=Math.sin(t2)*(d-1.4);const ln=new THREE.Mesh(new THREE.BoxGeometry(.5,ah-2,.5),new THREE.MeshStandardMaterial({color:'#3a2a1e'}));ln.position.set(sx,H-3-ah/2,sz+.3);par.add(ln)}}};
 const special=(m,r,par)=>{
  if(m.type==='bed'){bed3d(m,r,par);return true}
  if(m.type==='mirror'&&m.style){mirror3d(m,r,par);return true}
  if(m.type==='stool'){stool3d(m,r,par);return true}
  if(m.type==='rtable'){rtable3d(m,r,par);return true}
  if(m.type==='board'&&r.vanity){vanity3d(m,r,par);return true}
  if(m.type==='headboard'){headboard3d(m,r,par);return true}
  if(m.type==='panel'&&m.style){panel3d(m,r,par);return true}
  if(m.type==='board'&&r.decor){shelf3d(m,r,par);return true}
  return false};
 const afterMod=(m,r,par)=>{if(r.lamp&&m.type==='drawers'){const cx=m.x+m.w/2,z=(r.d||40)/2;lamp3d(cx,r.y+r.h,z,par,r.lamp==='pend')}};
 // one wall of units, in local coords: x along wall, z out of wall
 const unitWall=(rows,par)=>{rows.forEach(r=>{const d=r.d||60,y0=r.y,y1=r.y+r.h,pl=r.pl||0;
   if(r.counter){const ms=r.mods.filter(m=>m.type!=='empty'&&!/^fridge/.test(m.type));if(ms.length){const a=Math.min(...ms.map(m=>m.x)),b=Math.max(...ms.map(m=>m.x+m.w));box(a,b,y1-4,y1,0,d+2,stone,par)}}
   if(r.led){const ms=r.mods.filter(m=>m.type!=='empty');if(ms.length){const a=Math.min(...ms.map(m=>m.x))+2,b=Math.max(...ms.map(m=>m.x+m.w))-2;
    if(r.led==='back'){box(a+4,b-4,y1-2.5,y1-1.2,-.4,.6,led,par,false);glow(a-10,b+10,y1+14,.4,46,par)}
    else if(r.led==='under'){box(a,b,y0-.9,y0-.2,d-6,d-4,led,par,false);glow(a,b,y0-1,d-3,30,par)}
    else{box(a,b,y1+.1,y1+.9,d-2.5,d-1.2,led,par,false);glow(a,b,y1+10,d-.5,24,par);if(pl)box(a,b,y0+1,y0+1.8,d-6.2,d-5.6,led,par,false)}}}
   r.mods.forEach(m=>{if(m.type==='empty')return;const keep=[front,carc];if(m.c1)[front,carc]=matsOf(m);try{modOne(m)}finally{[front,carc]=keep}});
   function modOne(m){const PAR=par;{const par=new THREE.Group();PAR.add(par);par.userData.mod=m;const uid='u'+(UID++);par.userData.uid=uid;if(LIVE)LIVE.mods.push(par);
    if(special(m,r,par))return;afterMod(m,r,par);const x0=m.x,x1=m.x+m.w;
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
      const tall=fh>120;if(LIVE)interior(m,x0,x1,fy0,fy1,fh,d,par,uid);else{
      [.06,.17,.28].slice(0,tall?3:1).forEach((t,i)=>{const yy=fy1-fh*t;if(i)box(x0+1.8,x1-1.8,yy-1,yy+1,1,d-5,carc,par);box(x0+3,x1-3,yy-1.6,yy-1,d-9,d-8,led,par,false);rl(x0+3,x1-3,yy-1.7,d-10,d,par,6);glow(x0+3,x1-3,yy-1.6,2,34,par)});
      if(tall){const ry=fy1-fh*.34;clothes(x0+2,x1-2,ry,d/2,par);
       for(let k=0;k<3;k++){const yy=fy0+3+k*fh*.085;box(x0+2.5,x1-2.5,yy,yy+fh*.08,1,d-6,walnut,par);box((x0+x1)/2-6,(x0+x1)/2+6,yy+fh*.06,yy+fh*.065,d-6,d-5.6,black,par)}
       box(x0+1.8,x1-1.8,fy0+3+fh*.255,fy0+5+fh*.255,1,d-5,carc,par)}}
      for(let i=0;i<n;i++){const a=x0+i*lw+.2,b=a+lw-.4,f=1.6,B=leaf(a,b,i%2===0?'L':'R',d,par,uid);
       B(a,a+f,fy0,fy1,d-3.5,d-1.5,black);B(b-f,b,fy0,fy1,d-3.5,d-1.5,black);B(a,b,fy0,fy0+f,d-3.5,d-1.5,black);B(a,b,fy1-f,fy1,d-3.5,d-1.5,black);
       const gl=new THREE.Mesh(new THREE.BoxGeometry(b-a-2*f,fh-2*f,.5),m._light?glassLight:m.tint==='bronze'?glassBronze:glass);gl.position.set((a+b)/2,(fy0+fy1)/2,d-2.5);gl.renderOrder=5;B.add(gl);if(!m._light){const rp=new THREE.Mesh(new THREE.PlaneGeometry(b-a-2*f,fh-2*f),reflM);rp.position.set((a+b)/2,(fy0+fy1)/2,d-2.2);rp.renderOrder=6;B.add(rp)}
       const hx=i%2===0?b-f/2:a+f/2;B(hx-.6,hx+.6,fy0+fh*.4,fy0+fh*.6,d-1.5,d+.8,black)}}
     return}
    if(m.type==='space')return;
    if(m.type==='board'){box(x0,x1,fy1-2,fy1,0,d,carc,par);return}
    if(m.type==='panel'){box(x0,x1,fy0,fy1,0,Math.min(d,6),walnut,par);for(let x=x0+8;x<x1-4;x+=8)box(x-.4,x+.4,fy0,fy1,Math.min(d,6),Math.min(d,6)+.4,black,par);return}
    if(m.type==='bed'){const hb=fy0+fh*.55;box(x0,x1,fy0,hb,0,d,front,par);box(x0+3,x1-3,hb,fy1,4,d-3,soft,par);const pw=(x1-x0-12)/2;[0,1].forEach(i=>box(x0+5+i*(pw+2),x0+5+i*(pw+2)+pw,fy1,fy1+14,6,32,pillow,par));box(x0+2,x1-2,hb+2,fy1+1,d*.45,d-2,throwM,par);return}
    if(m.type==='mirror'){box(x0,x1,fy0,fy1,d-1.8,d,front,par);box(x0+(x1-x0)*.12,x1-(x1-x0)*.12,fy0+fh*.3,fy1-fh*.06,d,d+.6,mirrorM,par);return}
    if(/^fridge/.test(m.type)||m.type==='stove'||m.type==='hood'||m.type==='hob'||m.type==='sink'){
     // what sits on the worktop: a steel sink with a tap, or a black glass hob with 4 burners
     if(r.counter&&m.type==='sink'){const cx=(x0+x1)/2,bw=Math.min(x1-x0-12,62),zc=d*.5;box(cx-bw/2,cx+bw/2,y1,y1+.4,zc-21,zc+21,steel,par);box(cx-bw/2+3,cx+bw/2-3,y1+.4,y1+.5,zc-18,zc+18,black,par);
      const tp=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.6,26,16),steel);tp.position.set(cx,y1+13,zc-25);par.add(tp);const sp=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,16,12),steel);sp.rotation.x=Math.PI/2;sp.position.set(cx,y1+25,zc-18);par.add(sp)}
     if(r.counter&&(m.type==='stove'||m.type==='hob')){const cx=(x0+x1)/2,hw=Math.min(x1-x0-6,58),zc=d*.5;box(cx-hw/2,cx+hw/2,y1,y1+.6,zc-25,zc+25,glassDark,par);
      [[-1,-1,9],[1,-1,7],[-1,1,7],[1,1,9]].forEach(([i,k,rr])=>{const ring=new THREE.Mesh(new THREE.TorusGeometry(rr,.6,8,32),steel);ring.rotation.x=Math.PI/2;ring.position.set(cx+i*hw*.24,y1+.9,zc+k*11);par.add(ring)})}
     if(m.type==='hob'||m.type==='sink'){const n=2;for(let i=0;i<n;i++){const a=fy0+fh*i/n+.2,b=fy0+fh*(i+1)/n-.2;box(x0+.2,x1-.2,a,b,d-1.8,d,front,par)}return}
     box(x0+.5,x1-.5,fy0,fy1,m.type==='hood'?d*.3:2,d,steel,par);if(m.type==='stove')box(x0+(x1-x0)*.1,x1-(x1-x0)*.1,fy0+fh*.25,fy0+fh*.75,d,d+.3,glassDark,par);return}
    if(m.type==='drawers'){const n=m.n||3;for(let i=0;i<n;i++){const a=fy0+fh*i/n+.2,b=fy0+fh*(i+1)/n-.2;if(LIVE){outerDrawer(x0,x1,a,b,d,par,uid);continue}box(x0+.2,x1-.2,a,b,d-1.8,d,front,par);box((x0+x1)/2-12,(x0+x1)/2+12,b-2.2,b-1.4,d,d+1.2,black,par)}return}
    // doors
    const n=m.n||1,lw=(x1-x0)/n;if(LIVE&&m.type==='doors')interior(m,x0,x1,fy0,fy1,fh,d,par,uid);
    for(let i=0;i<n;i++){const a=x0+i*lw+.2,b=a+lw-.4,B=m.slide?slideLeaf(a,b,i,d,par,uid):leaf(a,b,n===1||i%2===0?'L':'R',d,par,uid);B(a,b,fy0,fy1,d-1.8,d,front);
     if(m.mirr)B(a+2.5,b-2.5,fy0+3,fy1-3,d,d+.3,mirrorM);
     if(m.slide){const gx=i%2?a+1.2:b-1.2;B(gx-.5,gx+.5,fy0+fh*.1,fy1-fh*.1,d,d+.6,black);continue}
     const hx=n===1?(b-4):(i%2===0?b-3:a+3);const short=fh<100;const hl=short?Math.min(28,fh*.5):fh*.55;const hy=short?fy0+fh*.25:fy0+fh*.2;
     B(hx-.7,hx+.7,hy,hy+hl,d,d+2.2,black)}
   }}})};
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
 if(LIVE)return {R,S,cam,parts:LIVE.parts,mods:LIVE.mods,led,glowM,W,H,Lw,cp,look:opt.look||[W*.42,125,0]};
 if(opt.path&&opt.onFrame){opt.path.forEach((f,i)=>{cam.position.set(...f[0]);cam.lookAt(...f[1]);R.render(S,cam);opt.onFrame(R.domElement,i)})}
 R.render(S,cam);const out=document.createElement('canvas');out.width=opt.w;out.height=opt.h;out.getContext('2d').drawImage(R.domElement,0,0);
 S.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});pm.dispose();R.dispose();R.forceContextLoss();return out}
window.kolakaReal=build;
