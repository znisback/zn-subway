import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const storage={get(k,f){try{const v=localStorage.getItem(k);return v===null?f:v}catch{return f}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const REDUCED=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
const QUALITY_DEFAULT=innerWidth<760?"high":"ultra";
let QUALITY=storage.get("zn-quality",QUALITY_DEFAULT);
if(!["low","high","ultra"].includes(QUALITY))QUALITY=QUALITY_DEFAULT;
let LOW=QUALITY==="low", ULTRA=QUALITY==="ultra";

const host=document.querySelector("#game");
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x7898b8); scene.fog=new THREE.Fog(0x8297aa,42,150);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,150);
camera.position.set(0,5.0,10.5); camera.lookAt(0,1.25,-5.5);
const probe=document.createElement("canvas");
const gl=probe.getContext("webgl2",{powerPreference:"high-performance"})||probe.getContext("webgl",{powerPreference:"high-performance"});
if(!gl){
  host.innerHTML='<div class="fatal-error"><strong>ZN RUNNER</strong><p>Este navegador ou aparelho não conseguiu iniciar o WebGL 3D.</p><p>Abra no Safari/Chrome atualizado e verifique se a aceleração gráfica está disponível.</p></div>';
  throw new Error("WebGL não disponível");
}
const renderer=new THREE.WebGLRenderer({canvas:probe,context:gl,antialias:true,powerPreference:"high-performance",alpha:false});
const pixelCap=()=>LOW?1:(ULTRA?1.75:1.45);
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,pixelCap())); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=!LOW; renderer.shadowMap.type=ULTRA?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.18; renderer.setClearColor(0x7898b8,1); host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x657080,2));
const sun=new THREE.DirectionalLight(0xfff1d5,3.0); sun.position.set(-8,18,9); sun.castShadow=!LOW;
sun.shadow.mapSize.set(ULTRA?2048:1024,ULTRA?2048:1024);
sun.shadow.camera.near=.5; sun.shadow.camera.far=70;
sun.shadow.camera.left=-19; sun.shadow.camera.right=19;
sun.shadow.camera.top=25; sun.shadow.camera.bottom=-24; sun.shadow.bias=-0.00018; sun.shadow.normalBias=.025; scene.add(sun);
const fill=new THREE.DirectionalLight(0x9fc9ff,1.25); fill.position.set(8,7,-15); scene.add(fill);
const rim=new THREE.DirectionalLight(0x48d8ef,ULTRA?1.05:.72); rim.position.set(-7,5,-25); scene.add(rim);
const ambient=new THREE.AmbientLight(0xffffff,.34); scene.add(ambient);

const mat=(color,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
const railMat=new THREE.MeshStandardMaterial({color:0x42566a,metalness:.35,roughness:.52});
const groundMat=mat(0x59616a,.94), sleeperMat=mat(0x3d3029,.92);
const coinMat=new THREE.MeshStandardMaterial({color:0xffd83d,metalness:.82,roughness:.2,emissive:0x6c4300,emissiveIntensity:.22});
// Textura procedural de concreto/asfalto para quebrar as superfícies chapadas.
const asphalt=document.createElement("canvas"); asphalt.width=asphalt.height=512;
const asphaltCtx=asphalt.getContext("2d"); asphaltCtx.fillStyle="#59616a"; asphaltCtx.fillRect(0,0,512,512);
for(let i=0;i<28000;i++){const v=65+Math.random()*115;asphaltCtx.fillStyle=`rgba(${v|0},${v|0},${v|0},${Math.random()*.16})`;const x=Math.random()*512,y=Math.random()*512;asphaltCtx.fillRect(x,y,1+Math.random()*2,1+Math.random()*2)}
const asphaltTex=new THREE.CanvasTexture(asphalt); asphaltTex.colorSpace=THREE.SRGBColorSpace; asphaltTex.wrapS=THREE.RepeatWrapping; asphaltTex.wrapT=THREE.RepeatWrapping; asphaltTex.repeat.set(1,5); asphaltTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy()); groundMat.map=asphaltTex;
const ground=new THREE.Mesh(new THREE.PlaneGeometry(34,180),groundMat); ground.rotation.x=-Math.PI/2; ground.position.set(0,-.12,-48); ground.receiveShadow=true; scene.add(ground);
const sideMat=mat(0x39414c), concrete=new THREE.MeshStandardMaterial({color:0x77818a,roughness:.72,metalness:.12});
const windowMat=new THREE.MeshStandardMaterial({color:0x9fc0d5,metalness:.1,roughness:.3,emissive:0x274c69,emissiveIntensity:.42});
const scrollingObjects=[];
function addBuilding(x,z,w,h,d,color){
 const g=new THREE.Group(); const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color)); body.position.y=h/2-.1; body.castShadow=true; body.receiveShadow=true; g.add(body);
 for(let y=1.2;y<h-0.5;y+=1.65) for(let xx=-w/2+.55;xx<w/2-.25;xx+=1.15){
  const win=new THREE.Mesh(new THREE.BoxGeometry(.48,.72,.045),windowMat);win.position.set(xx,y,d/2+.026);g.add(win);
 }
 // Faixas de concreto, molduras e letreiro dão profundidade à fachada.
 for(let y=2.1;y<h;y+=3.3){const band=new THREE.Mesh(new THREE.BoxGeometry(w+.08,.075,d+.08),concrete);band.position.y=y;g.add(band);}
 const sign=new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.2,w*.72),.42,.07),new THREE.MeshStandardMaterial({color:0x172d43,emissive:0x12364b,emissiveIntensity:.55,metalness:.25,roughness:.4}));
 sign.position.set(0,Math.min(h-.8,3.6),d/2+.07);g.add(sign);
 g.position.set(x,0,z);scene.add(g);scrollingObjects.push({obj:g,loop:144});
}
for(let i=0;i<12;i++){const z=-i*12-5;addBuilding(-10-(i%3)*1.2,z,5,9+(i%4)*2,5,[0x566477,0x687789,0x48596c][i%3]);addBuilding(10+(i%2),z-4,5,8+(i%5)*1.8,5,[0x5d6b7d,0x738092,0x4c6071][i%3]);}
const wallL=new THREE.Mesh(new THREE.BoxGeometry(.5,2.2,150),sideMat);wallL.position.set(-4.2,1,-48);scene.add(wallL);
const wallR=wallL.clone();wallR.position.x=4.2;scene.add(wallR);
const overhead=[];
let frameIndex=0;
for(let z=5;z>-125;z-=18){
 const frame=new THREE.Group();
 const beam=new THREE.Mesh(new THREE.BoxGeometry(9,.22,.28),concrete);beam.position.set(0,5.4,0);beam.castShadow=true;frame.add(beam);
 for(let x of [-3.7,3.7]){const post=new THREE.Mesh(new THREE.BoxGeometry(.22,5.4,.22),concrete);post.position.set(x,2.7,0);frame.add(post);}
 const lamp=new THREE.Mesh(new THREE.BoxGeometry(.55,.08,.18),new THREE.MeshBasicMaterial({color:0xffe3a8}));lamp.position.set(0,5.18,0);frame.add(lamp);
 frame.position.z=z;scene.add(frame);overhead.push(frame);scrollingObjects.push({obj:frame,loop:144});
 if(frameIndex%3===0&&!LOW){const glow=new THREE.PointLight(0xffd99a,.65,10);glow.position.set(0,5.0,0);frame.add(glow);}
 frameIndex++;
}
for(let lane=-1;lane<=1;lane++){const rail=new THREE.Mesh(new THREE.BoxGeometry(.09,.12,140),railMat);rail.position.set(lane*2.1,.02,-42);scene.add(rail)}
for(let z=8;z>-145;z-=2.4){const s=new THREE.Mesh(new THREE.BoxGeometry(7,.12,.28),sleeperMat);s.position.set(0,-.04,z);s.receiveShadow=true;scene.add(s);scrollingObjects.push({obj:s,loop:156})}
// Trilhos metálicos mais largos, com brilho e travessas bem definidas.
const metalRail=new THREE.MeshStandardMaterial({color:0x9ca8b3,metalness:.78,roughness:.28});
for(let x of [-1.05,1.05]){const r=new THREE.Mesh(new THREE.BoxGeometry(.13,.16,155),metalRail);r.position.set(x,.12,-48);r.castShadow=true;scene.add(r)}
// Filetes laterais de luz azul dão contraste ao trilho sem exigir pós-processamento pesado.
const ledMat=new THREE.MeshStandardMaterial({color:0x38cce6,emissive:0x13a9d0,emissiveIntensity:ULTRA?1.3:.85,metalness:.25,roughness:.3});
for(const x of [-2.18,2.18]){const led=new THREE.Mesh(new THREE.BoxGeometry(.055,.055,155),ledMat);led.position.set(x,.13,-48);scene.add(led)}
// Postes e placas laterais dão escala e profundidade ao cenário.
for(let z=2;z>-130;z-=15){const props=new THREE.Group();for(let x of [-4.8,4.8]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,4.2,8),mat(0x303b48));pole.position.set(x,2,0);pole.castShadow=true;props.add(pole);const sign=new THREE.Mesh(new THREE.BoxGeometry(.9,.55,.12),mat(0xe5d8a6));sign.position.set(x,3.65,0);props.add(sign)}props.position.z=z;scene.add(props);scrollingObjects.push({obj:props,loop:150})}
// Materiais PBR e texturas procedurais: não dependem de imagens externas.
const RUN_Z_ROOT=3;
const mats={
 black:new THREE.MeshStandardMaterial({color:0x090a0d,roughness:.72}),
 dark:new THREE.MeshStandardMaterial({color:0x171b24,roughness:.82}),
 skin:new THREE.MeshStandardMaterial({color:0xc98755,roughness:.78}),
 blonde:new THREE.MeshStandardMaterial({color:0xf2c75c,roughness:.72}),
 white:new THREE.MeshStandardMaterial({color:0xf1f0e9,roughness:.66}),
 red:new THREE.MeshStandardMaterial({color:0xa91f46,roughness:.62}),
 blue:new THREE.MeshStandardMaterial({color:0x203c58,roughness:.62}),
 denim:new THREE.MeshStandardMaterial({color:0x334d68,roughness:.9}),
 shoe:new THREE.MeshStandardMaterial({color:0xe8e8e8,roughness:.38}),
 sole:new THREE.MeshStandardMaterial({color:0xb7c0c8,roughness:.52}),
 metal:new THREE.MeshStandardMaterial({color:0x252a33,metalness:.45,roughness:.32})
};
const segs=()=>LOW?{s:10,sh:7,c:3,cr:5}:{s:20,sh:14,c:5,cr:10};
const TEX_N=LOW?256:(ULTRA?768:512);
function canvasTex(c,srgb){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
// Gera um mapa normal a partir de um mapa de altura (Sobel), sem arquivos externos.
function normalFromHeight(h,strength=2.5){
  const N=h.width, d=h.getContext("2d").getImageData(0,0,N,N).data;
  const out=document.createElement("canvas");out.width=out.height=N;
  const ox=out.getContext("2d"), img=ox.createImageData(N,N), o=img.data;
  const H=(x,y)=>d[(((y+N)%N)*N+((x+N)%N))*4]/255;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let nx=-(H(x+1,y)-H(x-1,y))*strength, ny=(H(x,y+1)-H(x,y-1))*strength, nz=1;
    const l=Math.hypot(nx,ny,nz); nx/=l; ny/=l; nz/=l;
    const i=(y*N+x)*4; o[i]=(nx*.5+.5)*255; o[i+1]=(ny*.5+.5)*255; o[i+2]=(nz*.5+.5)*255; o[i+3]=255;
  }
  ox.putImageData(img,0,0);
  return canvasTex(out,false);
}
// Material de tecido: albedo + normal + roughness. Estampa opcional (ex.: "ZN") no albedo e na altura.
function fabricMat(base,pattern="",roughness=1){
  const N=TEX_N, mk=()=>{const c=document.createElement("canvas");c.width=c.height=N;return c};
  const a=mk(),h=mk(),r=mk(),ax=a.getContext("2d"),hx=h.getContext("2d"),rx=r.getContext("2d");
  ax.fillStyle=base;ax.fillRect(0,0,N,N);
  hx.fillStyle="#7a7a7a";hx.fillRect(0,0,N,N);
  rx.fillStyle="#9a9a9a";rx.fillRect(0,0,N,N);
  const step=N/64;
  for(let y=0;y<N;y+=step){hx.fillStyle=(y/step)%2?"#8c8c8c":"#6a6a6a";hx.fillRect(0,y,N,step/2)}
  for(let x=0;x<N;x+=step){hx.fillStyle=(x/step)%2?"rgba(255,255,255,.12)":"rgba(0,0,0,.12)";hx.fillRect(x,0,step/2,N)}
  for(let i=0;i<N*5;i++){ax.fillStyle=i%2?"rgba(255,255,255,.035)":"rgba(0,0,0,.045)";ax.fillRect(Math.random()*N,Math.random()*N,1.5,2)}
  for(let i=0;i<N*2;i++){const g=Math.random()*255|0;rx.fillStyle=`rgba(${g},${g},${g},.25)`;rx.fillRect(Math.random()*N,Math.random()*N,2,2)}
  if(pattern){
    ax.save();ax.rotate(-.18);ax.font=`900 ${N*.094}px Arial`;ax.fillStyle="rgba(245,245,245,.17)";
    for(let y=-30;y<N*1.2;y+=N*.2)for(let xx=-40;xx<N*1.2;xx+=N*.37)ax.fillText(pattern,xx,y);ax.restore();
    hx.save();hx.rotate(-.18);hx.font=`900 ${N*.094}px Arial`;hx.fillStyle="rgba(255,255,255,.55)";
    for(let y=-30;y<N*1.2;y+=N*.2)for(let xx=-40;xx<N*1.2;xx+=N*.37)hx.fillText(pattern,xx,y);hx.restore();
  }
  return new THREE.MeshStandardMaterial({map:canvasTex(a,true),normalMap:normalFromHeight(h,2.5),normalScale:new THREE.Vector2(.7,.7),roughnessMap:canvasTex(r,false),roughness,color:0xffffff});
}
const znFabric=fabricMat("#08090c","ZN",1);
const hoodieFabric=fabricMat("#343943","",1);
const denimFabric=fabricMat("#263f58","",1);
const lightPantsFabric=fabricMat("#9ca4b1","",.9);
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function sphere(parent,material,x,y,z,sx,sy,sz){const m=new THREE.Mesh(new THREE.SphereGeometry(1,segs().s,segs().sh),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function capsule(parent,material,r,len,x,y,z){const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,segs().c,segs().cr),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function limb(parent,material,r,len,x,y,z){const pivot=new THREE.Group();pivot.position.set(x,y,z);parent.add(pivot);capsule(pivot,material,r,len,0,-len/2,0);return pivot}
function addTextPatch(parent,text,color="#f7f7f7",y=1.65,z=.235,size=38){
 const c=document.createElement("canvas");c.width=256;c.height=128;const x=c.getContext("2d");x.clearRect(0,0,256,128);
 x.fillStyle=color;x.font=`900 ${size}px Arial`;x.textAlign="center";x.fillText(text,128,78);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.48,.24),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 m.position.set(0,y,z);parent.add(m);return m;
}
function addSportMark(parent,x,y,z,w=.22){
 const c=document.createElement("canvas");c.width=256;c.height=128;const ctx=c.getContext("2d");
 ctx.clearRect(0,0,256,128);ctx.fillStyle="#f7f7f7";
 ctx.beginPath();ctx.moveTo(18,84);ctx.quadraticCurveTo(104,72,225,20);
 ctx.quadraticCurveTo(155,82,48,108);ctx.quadraticCurveTo(86,91,18,84);ctx.fill();
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*.5),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 m.position.set(x,y,z);parent.add(m);return m;
}
function makeRunner(id){
 const root=new THREE.Group(),isZN=id==="zn",isGirl=id==="ref1",skin=isGirl?new THREE.MeshStandardMaterial({color:0xf0b27f,roughness:.8}):mats.skin;
 const shirt=isZN?znFabric:(isGirl?mats.white:hoodieFabric);
 const pants=isZN?znFabric:(isGirl?lightPantsFabric:denimFabric);
 const head=new THREE.Group();head.position.y=2.13;root.add(head);
 // torso and neck
 const torso=capsule(root,shirt,.38,.48,0,1.53,0);torso.scale.set(1.05,1.05,.72);
 capsule(root,skin,.13,.12,0,1.92,0);
 sphere(head,skin,0,0,0,.34,.43,.31);
 // ears, nose, mouth and eyes
 for(const side of [-1,1]){sphere(head,skin,side*.34,-.02,0,.075,.11,.08);sphere(head,mats.dark,side*.125,.08,.278,.055,.035,.025)}
 sphere(head,skin,0,-.09,.31,.055,.07,.05);
 const mouth=box(head,.12,.018,.018,mat(0x63372c),0,-.23,.29);
 if(isZN){
   // hood framing the face, cap and dark glasses
   const hood=new THREE.Mesh(new THREE.SphereGeometry(.43,20,16,0,Math.PI*2,0,Math.PI*.83),znFabric);hood.position.set(0,.08,-.045);hood.scale.set(1.08,1.15,.95);hood.castShadow=true;head.add(hood);
   sphere(head,mats.skin,0,-.02,.275,.28,.32,.09);
   box(head,.78,.13,.56,mats.black,0,.39,-.015);box(head,.83,.07,.42,mats.dark,0,.32,.02);
   for(const side of [-1,1]){box(head,.23,.16,.035,mats.metal,side*.13,.04,.34);box(head,.21,.025,.02,mat(0x8fb4c8),side*.13,.045,.36)}
   // hoodie torso overlay and front pocket
   box(root,.63,.22,.035,mats.dark,0,1.28,.25);
   box(root,.42,.035,.02,mats.black,0,1.16,.275);
   addTextPatch(root,"ZN","#f6f6f6",1.7,.275,42);
   // Estampa ZN repetida na malha, mangas, capuz e pernas.
   addTextPatch(root,"ZN","#d8d8d8",1.42,.276,24);
   for(const side of [-1,1]){
     const sleeveMark=addTextPatch(root,"ZN","#e8e8e8",1.58,.24,19);
     sleeveMark.position.x=side*.43;sleeveMark.rotation.y=side*.62;sleeveMark.scale.set(.72,.72,1);
     const legMark=addTextPatch(root,"ZN","#bfc9d4",.78,.19,17);
     legMark.position.x=side*.2;legMark.scale.set(.62,.62,1);
   }
   addTextPatch(head,"ZN","#eafaff",-.24,.31,20);
   for(const side of [-1,1]){box(root,.055,.42,.04,mats.dark,side*.42,1.45,.02)}
   // simple custom white sports emblem above the chest wordmark
   const emblem=box(root,.22,.025,.012,mat(0xf5f5f5),0,1.86,.285);emblem.rotation.z=-.16;
 }else if(isGirl){
   // red beanie, long blonde hair and oversized square glasses
   sphere(head,mats.blonde,-.34,-.04,-.03,.16,.42,.18);sphere(head,mats.blonde,.34,-.04,-.03,.16,.42,.18);
   sphere(head,mats.red,0,.34,-.015,.39,.22,.34);box(head,.72,.08,.32,mats.red,0,.25,.02);
   for(const side of [-1,1]){box(head,.29,.19,.045,mats.metal,side*.14,.04,.34);box(head,.23,.13,.018,mat(0x9acb9a),side*.14,.04,.37)}
   box(root,.66,.08,.42,mats.red,0,1.96,0);
   box(root,.6,.12,.05,mats.red,0,1.02,.12);
 }else{
   // masked white street/ninja outfit, cap, wrapped forearms and dark gloves
   sphere(head,mats.white,0,.34,-.02,.4,.17,.34);box(head,.72,.07,.3,mats.white,0,.25,.02);
   box(head,.62,.22,.04,mats.white,0,-.13,.29);
   box(root,.76,.09,.42,mats.white,0,1.18,0);
   for(const side of [-1,1]){capsule(root,mats.dark,.12,.32,side*.49,1.25,.02);sphere(root,mats.dark,side*.53,.98,.02,.14,.13,.13)}
   // Marca esportiva estilizada no capuz e no peito, sem reproduzir o logotipo oficial.
   addSportMark(head,0,.36,.325,.23);
   addSportMark(root,0,1.58,.275,.30);
   const belt=box(root,.62,.075,.045,mat(0x202833),0,1.04,.205);
   box(root,.12,.09,.055,mat(0xc3a45d),0,1.04,.24);
 }
 // pelvis and articulated limbs
 box(root,.56,.25,.36,pants,0,.98,0);
 const arms=[],legs=[],shins=[],feet=[];
 for(const side of [-1,1]){
   const arm=limb(root,shirt,.115,.48,side*.48,1.78,0);arm.rotation.z=side*.1;arms.push(arm);
   const hand=sphere(arm,skin,0,-.61,.02,.12,.13,.11);
   const leg=limb(root,pants,.15,.48,side*.19,.93,0);legs.push(leg);
   const shin=limb(leg,isZN?znFabric:(isGirl?pants:mats.dark),.12,.36,0,-.48,0);shins.push(shin);
   const foot=new THREE.Group();foot.position.set(0,-.88,.08);leg.add(foot);feet.push(foot);if(isZN)foot.scale.set(1.12,1.2,1.15);
   box(foot,.3,.15,.48,mats.shoe,0,0,.1);box(foot,.31,.055,.49,mats.sole,0,-.075,.1);
   if(isGirl){box(foot,.28,.035,.1,side===1?mats.red:mats.blue,0,.08,.23);box(leg,.22,.12,.16,mats.red,0,-.25,0)}
   if(!isGirl&&!isZN){box(foot,.28,.05,.08,mats.blue,0,.08,.24)}
 }
 let neon=null,auraMat=null,aura=null;
if(isZN){
  neon=new THREE.MeshStandardMaterial({color:0x101418,emissive:0x35e6ff,emissiveIntensity:1,roughness:.4});
  for(const side of [-1,1]) box(root,.03,.78,.02,neon,side*.25,1.5,.285);
  box(root,.5,.025,.02,neon,0,1.1,.285);
  auraMat=new THREE.MeshBasicMaterial({color:0x35e6ff,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide});
  aura=new THREE.Mesh(new THREE.RingGeometry(.5,.7,segs().s*2),auraMat);
  aura.rotation.x=-Math.PI/2;aura.position.set(0,.03,RUN_Z_ROOT);scene.add(aura);
}
// ZN outfit hood drawstrings and shoulder seams
 if(isZN){for(const side of [-1,1]){const cord=capsule(root,mat(0x9a9a9a),.012,.22,side*.11,1.55,.27);cord.rotation.z=side*.12}}
 root.userData={arms,legs,shins,feet,head,phase:Math.random()*6.28,pose:{legs:[0,0],shins:[0,0],arms:[0,0],feet:[0,0]},neon,auraMat,aura,ownMats:isZN?[neon,auraMat]:[]};
 root.position.set(0,0,RUN_Z_ROOT);root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(root);return root;
}

let selected="zn", runner=makeRunner(selected), state="menu";
let score=0,coins=0,speed=18,lane=0,vy=0,slideT=0,sliding=false,spawnClock=0;
let best=Number(storage.get("zn-best",0))||0;
const obstacles=[],coinObjects=[],particles=[];
const RUN_Z=3, RUN_HALF_W=.38, RUN_HALF_D=.32, STAND_H=2.4, SLIDE_H=1.55;
// Obstáculos: block = tem de trocar de faixa; low = tem de pular; high = tem de deslizar por baixo.
const OBS={
  block:{w:1.15,h:1.25,d:.85,y:0},
  low:{w:1.15,h:.5,d:.85,y:0},
  high:{w:1.15,h:.5,d:.85,y:1.75}
};
const obsMats={block:mat(0xd34b37),low:mat(0xe0a030),high:mat(0x3b7dd8)};
const $=s=>document.querySelector(s);
function showPanel(name){for(const id of ["menu","gameover","pause"])$("#"+id).classList.toggle("hidden",id!==name)}
function setMessage(t){$("#message").textContent=t}
function setQuality(q,save=true){
  QUALITY=q; LOW=q==="low"; ULTRA=q==="ultra";
  if(save)storage.set("zn-quality",q);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,pixelCap()));
  renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.enabled=!LOW; renderer.shadowMap.type=ULTRA?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
  sun.castShadow=!LOW; sun.shadow.mapSize.set(ULTRA?2048:(LOW?512:1024),ULTRA?2048:(LOW?512:1024));
  sun.shadow.needsUpdate=true; ledMat.emissiveIntensity=ULTRA?1.3:(LOW?.45:.85);
  scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});
  $("#quality").textContent="Gráficos: "+(LOW?"Leve":ULTRA?"Ultra":"Alta");
}
function fitCamera(){
  camera.aspect=innerWidth/Math.max(1,innerHeight);
  camera.fov=innerHeight>innerWidth?74:62; // celular em pé: campo de visão maior
  camera.updateProjectionMatrix(); renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,pixelCap())); renderer.setSize(innerWidth,innerHeight);
}
function disposeRunner(r){
  scene.remove(r);
  if(r.userData.aura){scene.remove(r.userData.aura);r.userData.aura.geometry.dispose()}
  (r.userData.ownMats||[]).forEach(m=>m.dispose());
  r.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.type==="MeshBasicMaterial"){o.material.map?.dispose();o.material.dispose()}}});
}
function removeObj(arr,i){
  const o=arr[i]; scene.remove(o.mesh);
  o.mesh.traverse?.(child=>{if(child.geometry)child.geometry.dispose()});
  if(o.mesh.geometry)o.mesh.geometry.dispose();
  arr.splice(i,1);
}
function clearObjects(arr){while(arr.length)removeObj(arr,arr.length-1)}
function ui(){$("#coins").textContent=coins;$("#best").textContent=best}

function spawn(){
  const laneN=Math.floor(Math.random()*3)-1;
  if(Math.random()<.42){
    const coinGroup=new THREE.Group();
    const mesh=new THREE.Mesh(new THREE.TorusGeometry(.32,.09,ULTRA?16:10,ULTRA?32:22),coinMat); mesh.castShadow=true; coinGroup.add(mesh);
    const core=new THREE.Mesh(new THREE.CircleGeometry(.235,ULTRA?32:20),new THREE.MeshStandardMaterial({color:0xffed9a,metalness:.52,roughness:.24,emissive:0x8a5700,emissiveIntensity:.3})); core.position.z=.012; coinGroup.add(core);
    coinGroup.position.set(laneN*2.1,1.1,-65);scene.add(coinGroup);
    coinObjects.push({mesh:coinGroup,lane:laneN,coin:true});return;
  }
  const r=Math.random(), type=r<.4?"block":r<.7?"low":"high", c=OBS[type];
  const mesh=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(c.w,c.h,c.d),obsMats[type]); body.castShadow=true; body.receiveShadow=true; mesh.add(body);
  const edgeColor=type==="block"?0xff8b73:type==="low"?0xffdf75:0x8cc8ff;
  const edge=new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry),new THREE.LineBasicMaterial({color:edgeColor,transparent:true,opacity:.92})); edge.scale.set(1.012,1.012,1.012); mesh.add(edge);
  const band=new THREE.Mesh(new THREE.BoxGeometry(c.w*.92,.07,c.d*1.015),new THREE.MeshBasicMaterial({color:edgeColor})); band.position.y=type==="high"?-c.h*.25:c.h*.25; mesh.add(band);
  mesh.position.set(laneN*2.1,c.y+c.h/2,-65);scene.add(mesh);
  obstacles.push({mesh,lane:laneN,type});
}

// Hitboxes em caixas alinhadas aos eixos (AABB).
function runnerBox(){
  const h=sliding?SLIDE_H:STAND_H, y=runner.position.y, x=runner.position.x;
  return {x0:x-RUN_HALF_W,x1:x+RUN_HALF_W,y0:y,y1:y+h,z0:RUN_Z-RUN_HALF_D,z1:RUN_Z+RUN_HALF_D};
}
function boxOf(o){
  const p=o.mesh.position;
  if(o.coin)return {x0:p.x-.4,x1:p.x+.4,y0:p.y-.4,y1:p.y+.4,z0:p.z-.4,z1:p.z+.4};
  const c=OBS[o.type];
  return {x0:p.x-c.w/2,x1:p.x+c.w/2,y0:c.y,y1:c.y+c.h,z0:p.z-c.d/2,z1:p.z+c.d/2};
}
const overlap=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.y0<b.y1&&a.y1>b.y0&&a.z0<b.z1&&a.z1>b.z0;

function burst(position,color=0xffd83d,count=12){
  for(let i=0;i<count;i++){
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(.045,6,5),new THREE.MeshBasicMaterial({color,transparent:true}));
    mesh.position.copy(position);scene.add(mesh);
    particles.push({mesh,vel:new THREE.Vector3((Math.random()-.5)*4,Math.random()*4,(Math.random()-.5)*3),life:.55});
  }
}
function updateParticles(dt){
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.life-=dt;p.mesh.position.addScaledVector(p.vel,dt);p.vel.y-=8*dt;
    p.mesh.scale.setScalar(Math.max(.01,p.life/.55));
    if(p.life<=0){scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();particles.splice(i,1)}
  }
}

// Poses com transição suave (blend) entre idle, corrida, pulo e deslize.
const POSE_RATE=12;
function animateRunner(now,dt){
  const u=runner.userData, P=u.pose;
  const T={legs:[0,0],shins:[0,0],arms:[0,0],feet:[0,0]};
  const t=now/155+u.phase;
  const airborne=runner.position.y>.05;
  if(sliding){T.legs=[-1.2,-1.2];T.shins=[.5,.5];T.arms=[-.9,-.9]}
  else if(airborne){T.legs=[-.6,.35];T.shins=[.2,.5];T.arms=[-2.4,-2.4]}
  else if(state==="playing"){
    for(let i=0;i<2;i++){
      T.legs[i]=Math.sin(t+i*Math.PI)*.68;
      T.shins[i]=Math.max(0,Math.sin(t+i*Math.PI))*-.55;
      T.arms[i]=Math.sin(t+i*Math.PI+Math.PI)*.58;
      T.feet[i]=Math.sin(t+i*Math.PI)*.18;
    }
  }else{const b=Math.sin(now/520)*.05;T.arms=[b,-b]}
  const k=1-Math.exp(-POSE_RATE*dt);
  for(const key of ["legs","shins","arms","feet"])for(let i=0;i<2;i++)P[key][i]+=(T[key][i]-P[key][i])*k;
  u.legs.forEach((l,i)=>{l.rotation.x=P.legs[i]});
  u.shins.forEach((l,i)=>{l.rotation.x=P.shins[i]});
  u.arms.forEach((a,i)=>{a.rotation.x=P.arms[i]});
  u.feet.forEach((f,i)=>{f.rotation.x=P.feet[i]});
  u.head.rotation.z=Math.sin(t*.5)*.025*(state==="playing"?1:.4);
}
// Efeito neon do ZN: tiras pulsantes e halo no chão que acompanha o personagem.
function updateFx(now){
  const r=runner, u=r.userData;
  if(!u.neon)return;
  const k=.5+.5*Math.sin(now/260), air=r.position.y>.05;
  u.neon.emissiveIntensity=(sliding?1.6:.9)+.8*k;
  u.auraMat.opacity=(.22+.14*k)*(air?.45:1);
  u.aura.position.x=r.position.x;
  u.aura.scale.setScalar(sliding?1.25:1+.05*k);
}

function update(dt){
  score+=dt*10; speed=Math.min(30,18+score/250);
  // O cenário desliza em direção à câmera para reforçar a sensação de corrida.
  for(const item of scrollingObjects){
    item.obj.position.z+=speed*dt;
    if(item.obj.position.z>14)item.obj.position.z-=item.loop;
  }
  spawnClock+=dt;
  if(spawnClock>Math.max(.7,1.25-score/900)){spawn();spawnClock=0}
  runner.position.x+=(lane*2.1-runner.position.x)*Math.min(1,dt*12);
  vy-=20*dt; runner.position.y=Math.max(0,runner.position.y+vy*dt); if(runner.position.y===0)vy=0;
  slideT=Math.max(0,slideT-dt); sliding=slideT>0;
  runner.scale.y+=((sliding?.6:1)-runner.scale.y)*Math.min(1,dt*18);
  const rb=runnerBox();
  for(const arr of [obstacles,coinObjects]){
    for(let i=arr.length-1;i>=0;i--){
      const o=arr[i]; o.mesh.position.z+=speed*dt;
      if(o.coin)o.mesh.rotation.y+=dt*3;
      if(o.mesh.position.z>4){removeObj(arr,i);continue}
      if(!overlap(rb,boxOf(o)))continue;
      if(o.coin){coins++;burst(o.mesh.position,0xffd84a,REDUCED?0:(LOW?5:14));removeObj(arr,i)}
      else{burst(runner.position.clone().add(new THREE.Vector3(0,1,0)),0xff684f,REDUCED?0:18);end();return}
    }
  }
  ui();
}

function reset(){
  clearObjects(obstacles);clearObjects(coinObjects);
  disposeRunner(runner);runner=makeRunner(selected);
  lane=0;vy=0;slideT=0;sliding=false;score=0;coins=0;speed=18;spawnClock=0;
  state="playing";showPanel(null);
  $("#touch-controls").classList.remove("hidden");
  setMessage("Deslize, use as setas ou os botões. P pausa.");
  ui();
}
function pause(){if(state!=="playing")return;state="paused";showPanel("pause");$("#touch-controls").classList.add("hidden");setMessage("Jogo pausado")}
function resume(){if(state!=="paused")return;state="playing";showPanel(null);$("#touch-controls").classList.remove("hidden");setMessage("Continue correndo!")}
function togglePause(){state==="playing"?pause():resume()}
function toMenu(){clearObjects(obstacles);clearObjects(coinObjects);state="menu";showPanel("menu");$("#touch-controls").classList.add("hidden");setMessage("Escolha um personagem")}
function end(){
  state="over";
  const s=Math.floor(score), isRecord=s>best;
  if(isRecord){best=s;storage.set("zn-best",String(best))}
  $("#finalScore").textContent=s;
  $("#recordMsg").textContent=isRecord&&s>0?"Novo recorde!":"";
  showPanel("gameover");$("#touch-controls").classList.add("hidden");
  setMessage("Fim de corrida");ui();
}
function move(a){
  if(state!=="playing")return;
  if(a==="left")lane=Math.max(-1,lane-1);
  if(a==="right")lane=Math.min(1,lane+1);
  if(a==="jump"&&runner.position.y<.03){vy=8.2;slideT=0}
  if(a==="slide"){slideT=.6;if(runner.position.y>.03)vy=-14}
}
function selectCharacter(id,btn){
  if(state!=="menu")return;
  selected=id;
  document.querySelectorAll(".character").forEach(x=>{const on=x===btn;x.classList.toggle("selected",on);x.setAttribute("aria-pressed",on)});
  disposeRunner(runner);runner=makeRunner(id);
}

// Controles: swipe no canvas, botões touch, teclado e pausa.
let touchStart=null;
const canvas=renderer.domElement;
canvas.addEventListener("pointerdown",e=>{touchStart={x:e.clientX,y:e.clientY}});
canvas.addEventListener("pointercancel",()=>{touchStart=null});
canvas.addEventListener("contextmenu",e=>e.preventDefault());
canvas.addEventListener("pointerup",e=>{
  if(!touchStart)return;
  const dx=e.clientX-touchStart.x, dy=e.clientY-touchStart.y; touchStart=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
  if(Math.abs(dx)>Math.abs(dy))move(dx>0?"right":"left");else move(dy<0?"jump":"slide");
});
document.querySelectorAll("[data-move]").forEach(b=>b.addEventListener("pointerdown",e=>{e.preventDefault();move(b.dataset.move)}));
document.querySelectorAll(".character").forEach(b=>b.addEventListener("click",()=>selectCharacter(b.dataset.character,b)));
const keyMap={arrowleft:"left",a:"left",arrowright:"right",d:"right",arrowup:"jump",w:"jump"," ":"jump",arrowdown:"slide",s:"slide"};
addEventListener("keydown",e=>{
  const k=e.key.toLowerCase();
  if(k==="p"||k==="escape"){togglePause();return}
  if(state!=="playing")return;
  if(keyMap[k]){e.preventDefault();move(keyMap[k])}
});
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
$("#start").onclick=reset; $("#again").onclick=reset; $("#back").onclick=toMenu;
$("#pause-btn").onclick=pause; $("#resume").onclick=resume; $("#restart").onclick=reset; $("#to-menu").onclick=toMenu;
$("#quality").onclick=()=>setQuality(LOW?"high":QUALITY==="high"?"ultra":"low");

let last=performance.now();
function frame(now){
  const dt=Math.min((now-last)/1000,.04); last=now;
  if(state==="playing")update(dt);
  animateRunner(now,dt);
  updateFx(now);
  updateParticles(dt);
  renderer.render(scene,camera);
}
renderer.setAnimationLoop(frame);
fitCamera(); setQuality(QUALITY,false); ui(); setMessage("Escolha um personagem");
addEventListener("resize",fitCamera);
