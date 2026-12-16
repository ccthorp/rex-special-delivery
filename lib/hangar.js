import * as THREE from 'three';
/* Procedural 3D hangar. Floor sits at y=0 inside the returned group. Rex stands at the origin. */
const rnd=(()=>{let s=20261225;return()=>(s=(s*16807)%2147483647)/2147483647})();
const R=(a,b)=>a+rnd()*(b-a);
function ctex(w,h,draw,{repeat=[1,1],srgb=true}={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;
}
function inst(geo,mat,items){
  const m=new THREE.InstancedMesh(geo,mat,items.length),d=new THREE.Object3D();
  items.forEach((it,i)=>{d.position.set(...it.p);d.rotation.set(...(it.r||[0,0,0]));d.scale.set(...(it.s||[1,1,1]));d.updateMatrix();m.setMatrixAt(i,d.matrix);if(it.c!==undefined)m.setColorAt(i,new THREE.Color(it.c))});
  m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;return m;
}
const BOX=new THREE.BoxGeometry(1,1,1);
const glow=(inner,outer,sz=128)=>{const c=document.createElement('canvas');c.width=c.height=sz;const x=c.getContext('2d');const g=x.createRadialGradient(sz/2,sz/2,0,sz/2,sz/2,sz/2);g.addColorStop(0,inner);g.addColorStop(1,outer);x.fillStyle=g;x.fillRect(0,0,sz,sz);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};

export function buildHangar({envTex,fantTex}){
  const G=new THREE.Group();
  const X=26,ZF=-44,ZB=28,H=18,RIDGE=24,LEN=ZB-ZF;
  const steel=new THREE.MeshStandardMaterial({color:0x2c323a,metalness:.65,roughness:.5,envMap:envTex,envMapIntensity:.6});

  /* ---------- floor ---------- */
  const floorMap=ctex(1024,1024,(x,w,h)=>{
    x.fillStyle='#454a51';x.fillRect(0,0,w,h);
    for(let i=0;i<240;i++){const px=R(0,w),py=R(0,h),r=R(40,190),g=x.createRadialGradient(px,py,0,px,py,r);const dark=rnd()<.6;g.addColorStop(0,dark?'rgba(0,0,0,.10)':'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
    for(let i=0;i<26000;i++){const v=Math.floor(R(60,150));x.fillStyle=`rgba(${v},${v},${v+4},.08)`;x.fillRect(R(0,w),R(0,h),R(1,3),R(1,3))}
    x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=5;[0,w/2,w].forEach(p=>{x.beginPath();x.moveTo(p,0);x.lineTo(p,h);x.stroke();x.beginPath();x.moveTo(0,p);x.lineTo(w,p);x.stroke()});
    x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=2;[0,w/2].forEach(p=>{x.beginPath();x.moveTo(p+4,0);x.lineTo(p+4,h);x.stroke();x.beginPath();x.moveTo(0,p+4);x.lineTo(w,p+4);x.stroke()});
    x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1.5;for(let i=0;i<16;i++){let px=R(0,w),py=R(0,h);x.beginPath();x.moveTo(px,py);for(let k=0;k<14;k++){px+=R(-30,30);py+=R(-30,30);x.lineTo(px,py)}x.stroke()}
  },{repeat:[8,16]});
  const roughMap=ctex(512,512,(x,w,h)=>{
    x.fillStyle='#8a8a8a';x.fillRect(0,0,w,h);
    for(let i=0;i<5000;i++){const v=Math.floor(R(90,200));x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(R(0,w),R(0,h),R(1,4),R(1,4))}
    for(let i=0;i<26;i++){const px=R(0,w),py=R(0,h),r=R(30,95),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(8,8,8,.95)');g.addColorStop(.6,'rgba(30,30,30,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
  },{repeat:[3,6],srgb:false});
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(2*X,130).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:floorMap,roughnessMap:roughMap,roughness:1,metalness:.3,color:0xb4bdc8,envMap:envTex,envMapIntensity:.9}));
  floor.position.set(0,0,-37);G.add(floor);

  /* ---------- landing pad decal ---------- */
  const padTex=ctex(1024,1024,(x,w,h)=>{
    const c=w/2;x.translate(c,c);x.clearRect(-c,-c,w,h);
    x.fillStyle='rgba(10,12,16,.45)';x.beginPath();x.arc(0,0,470,0,7);x.fill();
    x.strokeStyle='#f1c232';x.lineWidth=16;x.beginPath();x.arc(0,0,462,0,7);x.stroke();
    x.lineWidth=6;x.strokeStyle='#e8e8e8';x.setLineDash([46,30]);x.beginPath();x.arc(0,0,400,0,7);x.stroke();x.setLineDash([]);
    x.strokeStyle='rgba(120,230,255,.85)';x.lineWidth=5;x.beginPath();x.arc(0,0,300,0,7);x.stroke();
    for(let i=0;i<24;i++){x.save();x.rotate(i/24*Math.PI*2);x.fillStyle=i%2?'#f1c232':'#15181d';x.fillRect(-26,-455,52,34);x.restore()}
    x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=4;x.beginPath();x.moveTo(-440,0);x.lineTo(-330,0);x.moveTo(440,0);x.lineTo(330,0);x.moveTo(0,-440);x.lineTo(0,-330);x.moveTo(0,440);x.lineTo(0,330);x.stroke();
    x.fillStyle='rgba(255,255,255,.8)';x.font='bold 70px "Courier New",monospace';x.textAlign='center';x.fillText('REX-07',0,-215);x.font='bold 36px "Courier New",monospace';x.fillStyle='#f1c232';x.fillText('BAY 07 // DELIVERY PAD',0,235);
  },{});
  padTex.wrapS=padTex.wrapT=THREE.ClampToEdgeWrapping;
  const pad=new THREE.Mesh(new THREE.PlaneGeometry(19,19).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:padTex,transparent:true,roughness:.45,metalness:.2,envMap:envTex,envMapIntensity:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false}));
  pad.position.y=.02;G.add(pad);

  /* ---------- walls ---------- */
  const wallTex=ctex(256,256,(x,w,h)=>{
    x.fillStyle='#46505b';x.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){const g=x.createLinearGradient(i*32,0,i*32+32,0);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(.5,'rgba(0,0,0,.22)');g.addColorStop(1,'rgba(255,255,255,.12)');x.fillStyle=g;x.fillRect(i*32,0,32,h)}
    for(let i=0;i<40;i++){x.fillStyle=`rgba(${R(60,120)|0},${R(40,60)|0},20,${R(.03,.12)})`;x.fillRect(R(0,w),R(0,h*.3),R(1,3),R(40,200))}
    x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,h/2-2,w,4);
  });
  const wallMat=new THREE.MeshStandardMaterial({map:wallTex,color:0xc2ccd8,metalness:.5,roughness:.55,envMap:envTex,envMapIntensity:.45,side:THREE.DoubleSide});
  const sideTex=wallTex.clone();sideTex.repeat.set(LEN/4,H/4);sideTex.needsUpdate=true;
  const sideMat=wallMat.clone();sideMat.map=sideTex;
  [-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(LEN,H),sideMat);w.rotation.y=s>0?-Math.PI/2:Math.PI/2;w.position.set(s*X,H/2,(ZF+ZB)/2);G.add(w)});
  const endTex=wallTex.clone();endTex.repeat.set(.25,.25);endTex.needsUpdate=true;
  const endMat=wallMat.clone();endMat.map=endTex;
  function endWall(z,hole){
    const sh=new THREE.Shape();sh.moveTo(-X,0);sh.lineTo(X,0);sh.lineTo(X,H);sh.lineTo(0,RIDGE);sh.lineTo(-X,H);sh.lineTo(-X,0);
    if(hole){const p=new THREE.Path();p.moveTo(-11,0);p.lineTo(-11,14);p.lineTo(11,14);p.lineTo(11,0);p.lineTo(-11,0);sh.holes.push(p)}
    const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),endMat);m.position.z=z;G.add(m);
  }
  endWall(ZF,true);endWall(ZB,false);
  /* roof */
  const roofMat=new THREE.MeshStandardMaterial({color:0x1d2229,metalness:.5,roughness:.7,side:THREE.DoubleSide});
  const slope=Math.hypot(X,RIDGE-H),ang=Math.atan2(RIDGE-H,X);
  [-1,1].forEach(s=>{const r=new THREE.Mesh(new THREE.PlaneGeometry(slope,LEN).rotateX(-Math.PI/2),roofMat);r.rotation.z=-s*ang;r.position.set(s*X/2,(H+RIDGE)/2,(ZF+ZB)/2);G.add(r)});
  /* sky through the doorway */
  const skyTex=ctex(1024,512,(x,w,h)=>{
    const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#070b12');g.addColorStop(.55,'#233140');g.addColorStop(.85,'#55697a');g.addColorStop(1,'#3d4b57');x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let i=0;i<260;i++){const px=R(0,w),py=R(0,h*.8),r=R(40,150),gg=x.createRadialGradient(px,py,0,px,py,r);gg.addColorStop(0,`rgba(150,170,190,${R(.03,.1)})`);gg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gg;x.fillRect(px-r,py-r,r*2,r*2)}
    x.fillStyle='#0a0e13';for(let i=0;i<40;i++){const bx=R(0,w),bw=R(14,50),bh=R(20,90);x.fillRect(bx,h-bh-30,bw,bh)}x.fillRect(0,h-34,w,40);
    for(let i=0;i<70;i++){x.fillStyle=rnd()<.5?'#ff3b30':'#5fe6ff';x.fillRect(R(0,w),h-R(30,70),2,2)}
  },{srgb:true});
  const skyMat=new THREE.MeshBasicMaterial({map:skyTex,fog:false,toneMapped:false});
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(190,70),skyMat);sky.position.set(0,24,-86);G.add(sky);
  fantTex.colorSpace=THREE.SRGBColorSpace;
  const skyF=new THREE.Mesh(new THREE.PlaneGeometry(88,110),new THREE.MeshBasicMaterial({map:fantTex,fog:false,transparent:true,opacity:0,toneMapped:false}));skyF.position.set(0,30,-85.5);G.add(skyF);
  /* door frame */
  G.add(inst(BOX,steel,[{p:[-11.6,7.5,ZF+.3],s:[1.4,15,1.6]},{p:[11.6,7.5,ZF+.3],s:[1.4,15,1.6]},{p:[0,14.6,ZF+.3],s:[24.6,1.6,1.8]},{p:[-12.4,.15,ZF+3],s:[.6,.3,6]},{p:[12.4,.15,ZF+3],s:[.6,.3,6]}]));

  /* ---------- roof trusses ---------- */
  const tr=[];
  for(let z=ZF+4;z<=ZB-4;z+=8){
    [-1,1].forEach(s=>{
      tr.push({p:[s*X/2,(H+RIDGE)/2-.2,z],r:[0,0,s*-ang*-1*-1],s:[slope,.7,.7]});
      tr.push({p:[s*6.5,21,z],r:[0,0,-s*Math.atan2(RIDGE-H,13)*-1],s:[Math.hypot(13,RIDGE-H),.4,.4]});
    });
    tr.push({p:[0,H-.1,z],s:[2*X,.6,.6]});tr.push({p:[0,21,z],s:[.5,6,.5]});
  }
  [-20,-13,-6.5,6.5,13,20].forEach(x=>tr.push({p:[x,H+(RIDGE-H)*(1-Math.abs(x)/X)-.3,(ZF+ZB)/2],s:[.4,.4,LEN]}));
  /* fix rafter tilt direction: left rafter rises toward +x */
  tr.forEach(t=>{if(t.s[0]===slope){t.r[2]=(t.p[0]<0?1:-1)*ang}});
  tr.forEach(t=>{if(Math.abs(t.s[0]-Math.hypot(13,RIDGE-H))<.01){t.r[2]=(t.p[0]<0?1:-1)*Math.atan2(RIDGE-H,13)}});
  G.add(inst(BOX,steel,tr));
  /* pillars with hazard feet */
  const pilTex=ctex(64,512,(x,w,h)=>{x.fillStyle='#2f353d';x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,0,8,h);const y0=h*.78;x.fillStyle='#e8b923';x.fillRect(0,y0,w,h-y0);x.fillStyle='#14171b';for(let i=-4;i<16;i++){x.beginPath();x.moveTo(i*16,h);x.lineTo(i*16+10,h);x.lineTo(i*16+10+(h-y0),y0);x.lineTo(i*16+(h-y0),y0);x.fill()}});
  const pil=[];for(let z=ZF+4;z<=ZB-4;z+=8)[-1,1].forEach(s=>pil.push({p:[s*(X-.7),H/2,z],s:[1.3,H,1.3]}));
  G.add(inst(BOX,new THREE.MeshStandardMaterial({map:pilTex,metalness:.4,roughness:.6,envMap:envTex,envMapIntensity:.4}),pil));
  /* catwalks, pipes */
  const walk=[],pipes=[];
  [-1,1].forEach(s=>{walk.push({p:[s*(X-2.2),9,(ZF+ZB)/2],s:[3,.25,LEN]},{p:[s*(X-3.6),9.55,(ZF+ZB)/2],s:[.12,1.1,LEN]});
    pipes.push({p:[s*(X-.6),12.5,(ZF+ZB)/2],r:[Math.PI/2,0,0],s:[.9,LEN,.9],c:0x8a949f},{p:[s*(X-.6),14.2,(ZF+ZB)/2],r:[Math.PI/2,0,0],s:[.55,LEN,.55],c:0xb2342b},{p:[s*(X-.6),5,(ZF+ZB)/2],r:[Math.PI/2,0,0],s:[.7,LEN,.7],c:0x39424c})});
  G.add(inst(BOX,steel,walk));
  G.add(inst(new THREE.CylinderGeometry(.5,.5,1,12),new THREE.MeshStandardMaterial({metalness:.7,roughness:.4,envMap:envTex,envMapIntensity:.7}),pipes));

  /* ---------- props ---------- */
  const crateTex=ctex(128,128,(x,w,h)=>{x.fillStyle='#5a4a35';x.fillRect(0,0,w,h);x.strokeStyle='#2c2217';x.lineWidth=8;x.strokeRect(4,4,w-8,h-8);x.beginPath();x.moveTo(4,4);x.lineTo(w-4,h-4);x.moveTo(w-4,4);x.lineTo(4,h-4);x.stroke();x.fillStyle='rgba(255,255,255,.7)';x.font='bold 22px monospace';x.fillText('BANDAI',24,60);x.fillText('FRAGILE',22,88)});
  const crates=[];
  [[21,-14],[23,-18],[-22,12],[-20,16],[21,20],[-23,-6],[22,2]].forEach(([x,z],i)=>{const s=R(2.2,3.6);crates.push({p:[x,s/2,z],r:[0,R(-.5,.5),0],s:[s,s,s]});if(i%2===0){const s2=s*.7;crates.push({p:[x+R(-.3,.3),s+s2/2,z],r:[0,R(-.5,.5),0],s:[s2,s2,s2]})}});
  G.add(inst(BOX,new THREE.MeshStandardMaterial({map:crateTex,roughness:.8,metalness:.1}),crates));
  const barrels=[];const bc=[0xb2342b,0x2a5db0,0xe0b31b,0x2f7d3d];
  for(let k=0;k<5;k++){const cx=R(-22,22),cz=R(-30,24);if(Math.hypot(cx,cz)<13)continue;for(let i=0;i<6;i++)barrels.push({p:[cx+R(-1.6,1.6),.7,cz+R(-1.6,1.6)],s:[1.1,1.4,1.1],c:bc[(k+i)%4]})}
  G.add(inst(new THREE.CylinderGeometry(.5,.5,1,14),new THREE.MeshStandardMaterial({metalness:.5,roughness:.5,envMap:envTex,envMapIntensity:.6}),barrels));
  const tanks=[],bands=[];[-26,-12].forEach(z=>{tanks.push({p:[-19,2.7,z],r:[0,0,Math.PI/2],s:[2.7,13,2.7],c:0x8e9aa6});[-4.5,0,4.5].forEach(o=>bands.push({p:[-19+o,2.7,z],r:[0,0,Math.PI/2],s:[2.78,.7,2.78],c:0xb2342b}))});
  G.add(inst(new THREE.CylinderGeometry(1,1,1,28),new THREE.MeshStandardMaterial({metalness:.6,roughness:.4,envMap:envTex,envMapIntensity:.9}),tanks));
  G.add(inst(new THREE.CylinderGeometry(1,1,1,28),new THREE.MeshStandardMaterial({color:0xffffff,metalness:.3,roughness:.5}),bands));
  /* gantry towers flanking the pad, each carrying a red beacon */
  const gan=[],beaconPos=[];
  [[-13.5,-5],[13.5,-5],[-13.5,9],[13.5,9]].forEach(([gx,gz])=>{
    [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]].forEach(([ox,oz])=>gan.push({p:[gx+ox,6.5,gz+oz],s:[.35,13,.35]}));
    for(let y=1.5;y<13;y+=3){gan.push({p:[gx,y,gz-1.4],s:[3,.22,.22]},{p:[gx,y,gz+1.4],s:[3,.22,.22]},{p:[gx-1.4,y,gz],s:[.22,.22,3]},{p:[gx+1.4,y,gz],s:[.22,.22,3]})}
    gan.push({p:[gx-Math.sign(gx)*3.2,10.5,gz],s:[6.4,.4,.8]});beaconPos.push([gx,13.6,gz]);
  });
  G.add(inst(BOX,steel,gan));
  [[-24,17,-30],[24,17,-30],[-24,17,20],[24,17,20]].forEach(p=>beaconPos.push(p));
  /* signs */
  function sign(text,sub,w,h,col){
    const t=ctex(1024,Math.round(1024*h/w),(x,cw,ch)=>{x.fillStyle='rgba(8,10,14,.92)';x.fillRect(0,0,cw,ch);x.strokeStyle=col;x.lineWidth=10;x.strokeRect(8,8,cw-16,ch-16);x.fillStyle=col;x.font=`bold ${ch*.44}px "Courier New",monospace`;x.textAlign='center';x.fillText(text,cw/2,ch*.58);x.font=`${ch*.15}px "Courier New",monospace`;x.fillStyle='#d8e4ee';x.fillText(sub,cw/2,ch*.84)});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));return m;
  }
  const s1=sign('HANGAR 07','METAL GEAR REX // SPECIAL DELIVERY',16,5,'#f1c232');s1.position.set(0,11.5,ZB-.1);s1.rotation.y=Math.PI;G.add(s1);
  const s2=sign('BAY 07','CHOGOKIN DIVISION // HEAVY WEAPONS',12,3.6,'#ff4a3d');s2.position.set(0,17,ZF+.9);G.add(s2);
  const s3=sign('REX-07','CLEARED FOR DELIVERY',10,3,'#5fe6ff');s3.position.set(-X+.1,10.5,-6);s3.rotation.y=Math.PI/2;G.add(s3);
  const s4=sign('CAUTION','RAILGUN TEST ZONE // KEEP CLEAR',10,3,'#f1c232');s4.position.set(X-.1,10.5,6);s4.rotation.y=-Math.PI/2;G.add(s4);

  /* ---------- lamps and light pools ---------- */
  const lampPos=[];for(let z=ZF+8;z<=ZB-4;z+=8)[-9,9].forEach(x=>lampPos.push([x,17.2,z]));
  const lampMat=new THREE.MeshBasicMaterial({color:0xdce8ff,toneMapped:false});
  G.add(inst(BOX,lampMat,lampPos.map(p=>({p,s:[4,.25,.9]}))));
  const gl=glow('rgba(190,215,255,.9)','rgba(120,160,255,0)');
  lampPos.forEach(p=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:gl,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.position.set(p[0],p[1]-.4,p[2]);s.scale.setScalar(9);G.add(s)});
  const poolMat=new THREE.MeshBasicMaterial({map:glow('rgba(190,215,255,.5)','rgba(120,160,255,0)',256),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:.5});
  G.add(inst(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),poolMat,lampPos.map(p=>({p:[p[0],.04,p[2]],s:[15,1,15]}))));
  const key1=new THREE.PointLight(0xc8dcff,1100,80,2);key1.position.set(0,15,2);G.add(key1);
  const key2=new THREE.PointLight(0xc8dcff,900,80,2);key2.position.set(0,15,-22);G.add(key2);
  const key3=new THREE.PointLight(0xaec4ff,700,70,2);key3.position.set(0,14,20);G.add(key3);
  const warn=new THREE.PointLight(0xff3a2a,28,30,2);warn.position.set(0,5,16);G.add(warn);
  const flashL=new THREE.DirectionalLight(0x9fb8ff,0);flashL.position.set(0,6,-8);G.add(flashL);
  /* pad chase lights */
  const padL=[];for(let i=0;i<20;i++){const a=i/20*Math.PI*2;padL.push({p:[Math.cos(a)*8.9,.1,Math.sin(a)*8.9],s:[.2,.12,.2]})}
  const padMat=new THREE.MeshBasicMaterial({color:0x5fe6ff,toneMapped:false});
  const padLights=inst(new THREE.SphereGeometry(1,10,8),padMat,padL);G.add(padLights);

  /* ---------- holiday dressing ---------- */
  const HOL=new THREE.Group();HOL.visible=false;G.add(HOL);
  const tree=new THREE.Group();
  const green=new THREE.MeshStandardMaterial({color:0x105a2c,roughness:.9});
  [[2.7,3.4,1.8],[2.2,3.1,4.2],[1.7,2.8,6.4],[1.2,2.4,8.4]].forEach(([r,h,y])=>{const c=new THREE.Mesh(new THREE.ConeGeometry(r,h,20),green);c.position.y=y;tree.add(c)});
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.5,.6,1.6,10),new THREE.MeshStandardMaterial({color:0x4a2f1b}));trunk.position.y=.8;tree.add(trunk);
  const star=new THREE.Mesh(new THREE.OctahedronGeometry(.7),new THREE.MeshBasicMaterial({color:0xffd24a,toneMapped:false}));star.position.y=10.2;star.scale.set(1,1.3,.5);tree.add(star);
  const starG=new THREE.Sprite(new THREE.SpriteMaterial({map:glow('rgba(255,230,140,1)','rgba(255,200,60,0)'),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));starG.position.y=10.2;starG.scale.setScalar(5);tree.add(starG);
  const orn=[];const oc=[0xe63946,0xffd24a,0x4aa8ff,0xf1faee];
  for(let i=0;i<46;i++){const y=R(2,8.6),rr=(1-(y-1.2)/8.6)*2.6*.95,a=R(0,6.28);orn.push({p:[Math.cos(a)*rr,y,Math.sin(a)*rr],s:[.26,.26,.26],c:oc[i%4]})}
  tree.add(inst(new THREE.SphereGeometry(1,10,8),new THREE.MeshStandardMaterial({metalness:.8,roughness:.2,envMap:envTex,envMapIntensity:1.2}),orn));
  tree.position.set(14,0,-9);tree.scale.setScalar(1.35);HOL.add(tree);
  const tl=new THREE.PointLight(0xffc880,260,34,2);tl.position.set(13,6,-6);HOL.add(tl);
  const gifts=[],ribbons=[];const gc=[0xe63946,0x2a9d8f,0xf4a261,0x4aa8ff,0xb5179e,0xffd24a];
  for(let i=0;i<9;i++){const a=R(2.2,4.2)+i*.5,rd=R(4.5,7.5),gx=14+Math.cos(a)*rd*.7,gz=-9+Math.sin(a)*rd*.7,s=R(1,2);gifts.push({p:[gx,s/2,gz],r:[0,R(0,3),0],s:[s,s,s],c:gc[i%6]});ribbons.push({p:[gx,s/2,gz],r:[0,0,0],s:[s*1.02,s*1.02,.22]})}
  HOL.add(inst(BOX,new THREE.MeshStandardMaterial({roughness:.6}),gifts));
  /* bulbs: truss strings + a ring around the pad + the tree */
  const bulbGroups=[[],[],[],[]];
  for(let z=ZF+4;z<=ZB-4;z+=8)for(let x=-24,i=0;x<=24;x+=2.4,i++){const sag=.55*(1-(x/24)**2);bulbGroups[i%4].push({p:[x,H-.9-sag,z],s:[.17,.17,.17]})}
  for(let i=0;i<40;i++){const a=i/40*Math.PI*2;bulbGroups[i%4].push({p:[Math.cos(a)*10.2,.18,Math.sin(a)*10.2],s:[.22,.22,.22]})}
  const bcCols=[0xff3b30,0x2ee66b,0xffd24a,0x4aa8ff];
  const bulbMeshes=bulbGroups.map((g,i)=>{const m=inst(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:bcCols[i],toneMapped:false}),g);HOL.add(m);return m});
  const hs=sign('MERRY CHRISTMAS','BECKETT. HAPPY HOLIDAYS FROM HANGAR 07',20,5.5,'#ff6a5e');hs.position.set(0,16.6,ZB-.15);hs.rotation.y=Math.PI;HOL.add(hs);

  /* ---------- snow that settles in holiday mode ---------- */
  const snowTex=ctex(1024,1024,(x,w,h)=>{
    x.fillStyle='#eef4fb';x.fillRect(0,0,w,h);
    for(let i=0;i<420;i++){const px=R(0,w),py=R(0,h),r=R(30,150),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.55,'rgba(245,250,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)}
    for(let i=0;i<9000;i++){x.fillStyle=`rgba(255,255,255,${R(.2,.7)})`;x.fillRect(R(0,w),R(0,h),R(1,3),R(1,3))}
  },{repeat:[5,9]});
  const snowFloor=new THREE.Mesh(new THREE.PlaneGeometry(2*X,130).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:snowTex,transparent:true,opacity:0,roughness:.92,metalness:0,color:0xcfdae8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
  snowFloor.position.set(0,.05,-37);snowFloor.renderOrder=3;snowFloor.visible=false;G.add(snowFloor);
  const driftG=new THREE.Group();driftG.visible=false;G.add(driftG);
  const drifts=[];for(let z=ZF+2;z<ZB;z+=3.2)[-1,1].forEach(s=>drifts.push({p:[s*(X-1.3)+R(-.5,.5),.1,z+R(-1,1)],s:[R(2.4,3.8),R(.9,1.6),R(3,5)],c:0xf4f8ff}));
  [ZB-1.5,ZF+1.5].forEach(z=>{for(let x=-X+3;x<X;x+=3.4)drifts.push({p:[x+R(-.5,.5),.1,z],s:[R(3,4.2),R(.8,1.4),R(1.8,2.8)],c:0xf4f8ff}),0});
  for(let i=0;i<14;i++){const a=R(0,6.28);drifts.push({p:[Math.cos(a)*R(10.5,13),.05,Math.sin(a)*R(10.5,13)],s:[R(1.4,2.4),R(.35,.7),R(1.4,2.4)],c:0xffffff})}
  driftG.add(inst(new THREE.SphereGeometry(1,12,8),new THREE.MeshStandardMaterial({roughness:.95,color:0xffffff}),drifts));
  let cover=0;

  /* ---------- lightning bolt visible in the doorway sky ---------- */
  const boltMat=new THREE.MeshBasicMaterial({color:0xdbe7ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false,side:THREE.DoubleSide});
  const boltMesh=new THREE.Mesh(new THREE.BufferGeometry(),boltMat);boltMesh.position.z=-84.4;boltMesh.visible=false;boltMesh.frustumCulled=false;G.add(boltMesh);
  function ribbon(pts,w,out){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],ww=w*(1-i/pts.length*.5);out.push(a[0]-ww,a[1],0,a[0]+ww,a[1],0,b[0]-ww,b[1],0,a[0]+ww,a[1],0,b[0]+ww,b[1],0,b[0]-ww,b[1],0)}}
  function strike(){
    const v=[];let x=R(-34,34),y=64;const main=[[x,y]];while(y>7){y-=R(3,6);x+=R(-4.5,4.5);main.push([x,y]);if(rnd()<.35){const br=[[x,y]];let bx=x,by=y;const dir=rnd()<.5?-1:1;for(let k=0;k<R(3,6);k++){by-=R(2,4);bx+=dir*R(2,5);br.push([bx,by])}ribbon(br,.16,v)}}
    ribbon(main,.42,v);boltMesh.geometry.dispose();boltMesh.geometry=new THREE.BufferGeometry();boltMesh.geometry.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
  }
  const doorL=new THREE.PointLight(0xa8c0ff,0,110,2);doorL.position.set(0,9,-38);G.add(doorL);

  /* ---------- per-frame ---------- */
  const warmLamp=new THREE.Color(0xffd9a0),coolLamp=new THREE.Color(0xdce8ff);
  function update(dt,t,{holiday=0,lightning=0,activity=0}={}){
    skyF.material.opacity=holiday;skyMat.color.setScalar(1+lightning*1.6);
    HOL.visible=holiday>.02;
    lampMat.color.copy(coolLamp).lerp(warmLamp,holiday);
    flashL.intensity=lightning*3.2;doorL.intensity=lightning*(1+.5*Math.sin(t*90))*6000;
    boltMesh.visible=lightning>.1;boltMat.opacity=Math.min(1,lightning*1.5)*(rnd()>.25?1:.4);
    cover=Math.max(0,Math.min(1,cover+dt*(holiday>.5?.12:-.35)));
    snowFloor.visible=cover>.01;snowFloor.material.opacity=Math.min(1,cover*1.6);driftG.visible=cover>.01;driftG.scale.y=Math.max(.001,cover);
    key1.color.copy(coolLamp).lerp(warmLamp,holiday*.6);
    /* pad chase */
    const n=padL.length,m=new THREE.Matrix4(),col=new THREE.Color();
    for(let i=0;i<n;i++){const ph=((i/n)-(t*(.35+activity*1.2)))%1;const v=Math.pow(.5+.5*Math.cos(ph*Math.PI*2),3);
      col.setRGB(.1+.2*v,.55*(.4+.6*v),.8*(.4+.6*v)).multiplyScalar(.5+1.4*v);padLights.setColorAt(i,col)}
    if(padLights.instanceColor)padLights.instanceColor.needsUpdate=true;
    if(HOL.visible){bulbMeshes.forEach((b,i)=>{const on=.15+.85*(.5+.5*Math.sin(t*3+i*1.7));b.material.color.setHex(bcCols[i]).multiplyScalar(on*1.2+.1)});star.rotation.y=t;starG.material.opacity=.7+.3*Math.sin(t*4)}
  }
  return {group:G,update,beaconPos,flashL,strike,floorHalf:X-1.5,zMin:ZF+1,zMax:ZB-1};
}
