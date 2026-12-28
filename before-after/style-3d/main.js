import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

const W=1080,H=1920,TL=window.TL,S=TL.S;
const Q=new URLSearchParams(location.search),MS=+(Q.get('ms')||4),RS=+(Q.get('rs')||1),RW=Math.round(W*RS),RH=Math.round(H*RS);
const R=new THREE.WebGLRenderer({canvas:document.getElementById('gl'),antialias:false,preserveDrawingBuffer:true});
R.setPixelRatio(1);R.setSize(RW,RH,false);R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.VSMShadowMap;
let sd=11;const rnd=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,srgb=true)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const lerp=(a,b,x)=>a+(b-a)*x,cl=x=>Math.min(1,Math.max(0,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mixc=(a,b,x)=>a.map((v,i)=>v+(b[i]-v)*x),rgb=c=>`rgb(${c.map(v=>Math.round(v)).join(',')})`;

/* ---------- scene ---------- */
const scene=new THREE.Scene();
const bgC=cvs(270,480,()=>{}),bgX=bgC.getContext('2d'),bgT=tex(bgC);scene.background=bgT;
function drawBg(c1,c2,glow){const g=bgX.createRadialGradient(135,250,8,135,250,430);g.addColorStop(0,rgb(c1));g.addColorStop(1,rgb(c2));bgX.fillStyle=g;bgX.fillRect(0,0,270,480);
 if(glow>0){const h=bgX.createRadialGradient(40,40,0,40,40,330);h.addColorStop(0,`rgba(255,170,70,${.32*glow})`);h.addColorStop(1,'rgba(255,150,60,0)');bgX.fillStyle=h;bgX.fillRect(0,0,270,480)}
 bgT.needsUpdate=true}
const cam=new THREE.PerspectiveCamera(24,W/H,.1,120);scene.add(cam);

const pm=new THREE.PMREMGenerator(R);
function env(wall,panels){const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(30,48,24),new THREE.MeshBasicMaterial({color:wall,side:THREE.BackSide})));
 for(const p of panels){const m=new THREE.Mesh(new THREE.PlaneGeometry(p[3],p[4]),new THREE.MeshBasicMaterial({color:new THREE.Color(p[6]||0xffffff).multiplyScalar(p[5]),side:THREE.DoubleSide}));m.position.set(p[0],p[1],p[2]);m.lookAt(0,1,0);s.add(m)}
 return pm.fromScene(s,0).texture}
const envStudio=env(0x4a4541,[[-5,7,5,5,3.6,7,0xfff4e8],[6,3,2,1.4,6,3.2],[0,4,-9,9,4,1.1],[0,-4,4,7,3,.45],[-7,2,-2,1,5,2],[3,8,-3,4,2,2.2],[0,1,9,6,3,.8]]);
const envRim=env(0x0b0907,[[-4,2.6,-5,.9,7,18,0xffd9ad],[4,2.6,-5,.9,7,18,0xffd9ad],[0,8,0,3,3,2.2],[0,2,8,6,2,.45,0xffb070],[-6,6,5,3,2,2.4],[5,5,4,2,3,1.2],[-3,4,6,3,2.4,2.6,0xfff0dd]]);
scene.environment=envStudio;

/* textures */
const marble=tex(cvs(1024,1024,(x,w,h)=>{x.fillStyle='#efebe6';x.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){x.fillStyle=`rgba(${150+rnd()*60|0},${140+rnd()*60|0},${130+rnd()*60|0},${.035*rnd()})`;const r=20+rnd()*120;x.beginPath();x.arc(rnd()*w,rnd()*h,r,0,7);x.fill()}
 for(let v=0;v<26;v++){let px=rnd()*w,py=rnd()*h,a=rnd()*7;const big=v<7;x.strokeStyle=`rgba(${110+rnd()*40|0},${100+rnd()*30|0},${92+rnd()*30|0},${big?.55:.28})`;
  for(let k=0;k<(big?260:120);k++){x.lineWidth=(big?2.6:1.1)*(.4+rnd());x.beginPath();x.moveTo(px,py);a+=(rnd()-.5)*.55;px+=Math.cos(a)*9;py+=Math.sin(a)*9;x.lineTo(px,py);x.stroke();
   if(rnd()<.03){const b=a+(rnd()-.5)*2;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(b)*60,py+Math.sin(b)*60);x.stroke()}}}
 x.filter='blur(1.2px)';x.drawImage(x.canvas,0,0)}));
marble.wrapS=marble.wrapT=THREE.RepeatWrapping;marble.repeat.set(2.2,2.2);
const fade=tex(cvs(256,256,(x,w,h)=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(.45,'#fff');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,w,h)}),false);
const label=tex(cvs(600,360,(x,w,h)=>{x.fillStyle='#0f0c09';x.beginPath();x.roundRect(0,0,w,h,28);x.fill();x.strokeStyle='#caa257';x.lineWidth=5;x.beginPath();x.roundRect(16,16,w-32,h-32,20);x.stroke();
 x.fillStyle='#e2be72';x.textAlign='center';x.font='700 118px "Liberation Serif",serif';x.letterSpacing='14px';x.fillText('ATTAR',w/2+7,195);x.font='600 34px DM';x.letterSpacing='8px';x.fillStyle='#bf9c5b';x.fillText('N° 07 · ALIGARH',w/2+4,268)}));
const soft=tex(cvs(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
const hexb=tex(cvs(256,256,(x)=>{x.filter='blur(2.5px)';x.beginPath();for(let i=0;i<6;i++){const a=i/6*Math.PI*2+Math.PI/6;x.lineTo(128+108*Math.cos(a),128+108*Math.sin(a))}x.closePath();
 const g=x.createRadialGradient(128,128,0,128,128,112);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(.82,'rgba(255,255,255,.72)');g.addColorStop(1,'rgba(255,255,255,1)');x.fillStyle=g;x.fill()}));
const shadowT=tex(cvs(256,256,(x)=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.4,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}));
const petal=tex(cvs(512,512,(x)=>{x.filter='blur(16px)';const g=x.createLinearGradient(120,80,400,440);g.addColorStop(0,'#5a0716');g.addColorStop(1,'#c9364a');x.fillStyle=g;x.beginPath();x.moveTo(256,70);x.bezierCurveTo(470,130,450,390,256,450);x.bezierCurveTo(70,390,50,140,256,70);x.fill()}));

/* bottle */
const cPl=new THREE.Color('#d4ccc4'),cWh=new THREE.Color('#ffffff'),cCapPl=new THREE.Color('#a19c97'),cGold=new THREE.Color('#e8bb5c');
const glassM=new THREE.MeshPhysicalMaterial({color:cPl.clone(),roughness:.8,transmission:0,thickness:0,ior:1.5,clearcoat:0,clearcoatRoughness:.04,specularIntensity:1,envMapIntensity:1.5,attenuationColor:'#efe7da',attenuationDistance:1.6});
const glowT=tex(cvs(64,256,(x)=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#3a1a03');g.addColorStop(.55,'#c8701c');g.addColorStop(1,'#ffb54a');x.fillStyle=g;x.fillRect(0,0,64,256)}));
const liqM=new THREE.MeshPhysicalMaterial({color:'#7c3d07',roughness:.06,clearcoat:1,emissive:'#ffffff',emissiveMap:glowT,emissiveIntensity:.12,envMapIntensity:1.4});
const capM=new THREE.MeshPhysicalMaterial({color:cCapPl.clone(),metalness:0,roughness:.6,flatShading:true,envMapIntensity:3.4});
const labM=new THREE.MeshStandardMaterial({map:label,roughness:.4,metalness:.15});
const B=new THREE.Group();scene.add(B);
const body=new THREE.Mesh(new RoundedBoxGeometry(.92,1.18,.56,8,.14),glassM);body.position.y=.59;body.castShadow=true;B.add(body);
const liq=new THREE.Mesh(new RoundedBoxGeometry(.7,.76,.36,6,.08),liqM);liq.position.y=.13+.38;liq.castShadow=true;B.add(liq);
const collar=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.09,48),capM);collar.position.y=1.225;collar.castShadow=true;B.add(collar);
const cap=new THREE.Mesh(new THREE.CylinderGeometry(.17,.22,.38,8),capM);cap.position.y=1.46;cap.castShadow=true;B.add(cap);
const lab=new THREE.Mesh(new THREE.PlaneGeometry(.5,.3),labM);lab.position.set(0,.6,.282);B.add(lab);
const M=B.clone();M.scale.y=-1;M.traverse(o=>o.castShadow=false);scene.add(M);

/* floors */
const greyM=new THREE.MeshStandardMaterial({color:'#a3a3a3',roughness:1,transparent:true,alphaMap:fade,depthWrite:false});
const fG=new THREE.Mesh(new THREE.PlaneGeometry(18,18),greyM);fG.rotation.x=-Math.PI/2;fG.receiveShadow=true;scene.add(fG);
const marM=new THREE.MeshPhysicalMaterial({map:marble,roughness:.16,clearcoat:1,clearcoatRoughness:.06,transparent:true,opacity:0,alphaMap:fade,depthWrite:false});
const fM=new THREE.Mesh(new THREE.PlaneGeometry(18,18),marM);fM.rotation.x=-Math.PI/2;fM.position.y=.001;fM.receiveShadow=true;fM.renderOrder=1;scene.add(fM);
const csM=new THREE.MeshBasicMaterial({map:shadowT,transparent:true,opacity:0,depthWrite:false});
const cs=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.05),csM);cs.rotation.x=-Math.PI/2;cs.position.y=.003;cs.renderOrder=2;scene.add(cs);

/* lights */
const hemi=new THREE.HemisphereLight(0xffffff,0x8a8a8a,2.6);scene.add(hemi);
const key=new THREE.SpotLight(0xfff1e2,0,0,.55,1,2);key.position.set(-3.6,6.2,3.4);key.target.position.set(0,.6,0);scene.add(key,key.target);
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=14;key.shadow.blurSamples=16;key.shadow.bias=-.0004;key.shadow.camera.near=2;key.shadow.camera.far=16;
const fill=new THREE.DirectionalLight(0xffffff,0);fill.position.set(4,3,4);scene.add(fill);
const rims=[-1,1].map(s=>{const l=new THREE.SpotLight(0xffd8a6,0,0,.45,.8,2);l.position.set(2.5*s,2.6,-3.4);l.target.position.set(0,.8,0);scene.add(l,l.target);return l});

/* bokeh, petals, dust */
const boks=[];for(let i=0;i<24;i++){const m=new THREE.SpriteMaterial({map:hexb,color:new THREE.Color().setHSL(.07+rnd()*.06,.85,.5+rnd()*.25),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
 const s=new THREE.Sprite(m);s.position.set((rnd()-.5)*9,.3+rnd()*4.2,-4.5-rnd()*6);s.userData={k:.6+rnd()*.8,ph:rnd()*6.3};scene.add(s);boks.push(s)}
const pets=[[-.14,-.26,-1.5,.24,.4]].map(p=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:petal,transparent:true,opacity:0,depthWrite:false,rotation:p[4]}));s.position.set(p[0],p[1],p[2]);s.scale.set(p[3],p[3],1);cam.add(s);return s});
const DN=170,dg=new THREE.BufferGeometry(),dp=new Float32Array(DN*3),dbase=[];for(let i=0;i<DN;i++)dbase.push([(rnd()-.5)*3.4,.1+rnd()*2.6,(rnd()-.5)*2.4,rnd()*6.3,.4+rnd()]);
dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
const dM=new THREE.PointsMaterial({map:soft,color:'#ffc46b',size:.055,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});scene.add(new THREE.Points(dg,dM));

/* post */
const rt=new THREE.WebGLRenderTarget(RW,RH,{type:THREE.HalfFloatType,samples:MS});
const comp=new EffectComposer(R,rt);comp.setPixelRatio(1);comp.setSize(RW,RH);
comp.addPass(new RenderPass(scene,cam));
const bloom=new UnrealBloomPass(new THREE.Vector2(RW/2,RH/2),.2,.5,.93);comp.addPass(bloom);
comp.addPass(new OutputPass());
const dof=new ShaderPass({uniforms:{tDiffuse:{value:null},amt:{value:0},fc:{value:new THREE.Vector2(.5,.5)},fr:{value:new THREE.Vector2(.2,.2)},res:{value:new THREE.Vector2(W,H)}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float amt;uniform vec2 fc,fr,res;varying vec2 vUv;
 void main(){vec2 d=(vUv-fc)/fr;float m=smoothstep(1.,2.1,length(d));float r=amt*m*15.;vec4 c=texture2D(tDiffuse,vUv);
 if(r<.6){gl_FragColor=c;return;}vec4 s=vec4(0.);for(int i=0;i<14;i++){float f=float(i);float a=f*2.39996;float rr=sqrt((f+.5)/14.)*r;s+=texture2D(tDiffuse,vUv+vec2(cos(a),sin(a))*rr/res);}gl_FragColor=s/14.;}`});
comp.addPass(dof);
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},warm:{value:0},vig:{value:.15},sat:{value:1},con:{value:1},leak:{value:0},flash:{value:0},sy:{value:2},sa:{value:0},fade:{value:0},dull:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float warm,vig,sat,con,leak,flash,sy,sa,fade,dull;varying vec2 vUv;
 void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;
 c=mix(c,c*vec3(1.08,1.,.84)+vec3(.014,.006,0.),warm);
 float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;
 c=mix(c,vec3(l)*.92+.04,dull);
 float lk=exp(-pow(distance(vUv*vec2(1.,1.78),vec2(.02,1.76)),2.)/.32);c+=leak*lk*vec3(1.,.6,.24)*.16;
 vec2 q=vUv-.5;c*=1.-vig*smoothstep(.22,.82,length(q*vec2(1.,1.22)));
 float dy=(vUv.y-sy)*1920.;c+=sa*(exp(-dy*dy/420.)*vec3(1.,.86,.58)*1.15+exp(-dy*dy/36000.)*vec3(1.,.72,.34)*.16);
 c=mix(c,vec3(1.),flash);c*=1.-fade;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`});
comp.addPass(grade);

/* ---------- state ---------- */
const BG={bad:[hx('#a7a7a7'),hx('#a7a7a7')],std:[hx('#ece6df'),hx('#9c938a')],dark:[hx('#2c1f15'),hx('#050403')],warm:[hx('#40260f'),hx('#070302')]};
const KEY=190,RIM=70,V3=new THREE.Vector3();
function prog(t){if(t<TL.cut)return[1,1,1,1,1,1,1];const p=[0];for(let k=0;k<6;k++)p.push(sm(S[k]+.05,S[k]+.85,t));return p}
function camAt(t,p){let a,d,h,ly=.84;
 if(t<TL.cut){const u=t/TL.cut;a=.42-.14*u;d=9.4-.5*u;h=1.3+.1*u;ly=.9}
 else if(t<S[0]){const u=(t-TL.cut)/(S[0]-TL.cut);a=.02*Math.sin(t*.4);d=10.4-.5*u;h=1.75}
 else{const u=(t-S[0])/(TL.END-S[0]);a=-.34+.7*u+.04*Math.sin(t*.5);d=9.9-1.2*sm(0,1,u);h=1.7+.15*Math.sin(t*.27);
  for(const s of S){const k=t-s;if(k>0&&k<2.2)d-=.42*Math.sin(Math.PI*k/2.2)**2}}
 cam.position.set(Math.sin(a)*d,h,Math.cos(a)*d);cam.lookAt(0,ly,0);cam.updateMatrixWorld()}
function apply(t){const p=prog(t),[,p1,p2,p3,p4,p5,p6]=p;
 camAt(t,p);const ry=.32*Math.sin(t*.23)+(t<TL.cut?.25:0);B.rotation.y=ry;M.rotation.y=ry;
 hemi.intensity=lerp(2.6,.28,p1)*lerp(1,.12,p4);
 key.intensity=KEY*p1*lerp(1,.6,p4)*(1+.35*p6);key.shadow.intensity=.9*p1;fill.intensity=.5*p1*(1-p4*.7);
 scene.environmentIntensity=p1*(1+.2*p6);scene.environment=p4>.5?envRim:envStudio;
 glassM.color.lerpColors(cPl,cWh,p2);glassM.roughness=lerp(lerp(.82,.5,p1),.03,p2);glassM.transmission=p2;glassM.thickness=.75*p2;glassM.clearcoat=p2;
 capM.color.lerpColors(cCapPl,cGold,p2);capM.metalness=p2;capM.roughness=lerp(.6,.13,p2);body.castShadow=p2<.5;
 greyM.color.set(rgb(mixc(hx('#a7a7a7'),hx('#d9d1c8'),p1)));greyM.opacity=1-p3;marM.opacity=.74*p3;M.visible=p3>.002;
 marM.color.set(rgb(mixc(hx('#ffffff'),hx('#cdb9a4'),p4*.6)));
 csM.opacity=.55*p1;
 let c1=mixc(BG.bad[0],BG.std[0],p1),c2=mixc(BG.bad[1],BG.std[1],p1);c1=mixc(c1,BG.dark[0],p4);c2=mixc(c2,BG.dark[1],p4);c1=mixc(c1,BG.warm[0],p6);c2=mixc(c2,BG.warm[1],p6);drawBg(c1,c2,p6);
 for(const l of rims)l.intensity=RIM*p4*(1+.25*p6);liqM.emissiveIntensity=.12+.38*p4+.12*p6;
 for(const s of boks){const u=s.userData,tw=.85+.15*Math.sin(t*1.3+u.ph);s.material.opacity=p4*lerp(.9,.3,p5)*tw*(1-.25*p6);const sc=lerp(.06,.95,p5)*u.k;s.scale.set(sc,sc,1)}
 for(const s of pets)s.material.opacity=.55*p5;
 for(let i=0;i<DN;i++){const b=dbase[i];dp[i*3]=b[0]+.12*Math.sin(t*.3*b[4]+b[3]);dp[i*3+1]=b[1]+((t*.05*b[4]+b[3])%1-.5)*.5;dp[i*3+2]=b[2]+.12*Math.cos(t*.25*b[4]+b[3])}
 dg.attributes.position.needsUpdate=true;dM.opacity=p6*.9;
 bloom.strength=.06+.12*p4+.2*p6;bloom.enabled=p4>.01;
 dof.enabled=p5>.002;dof.uniforms.amt.value=p5;
 if(dof.enabled){V3.set(0,.8,0).project(cam);const cx=(V3.x+1)/2,cy=(V3.y+1)/2;V3.set(0,1.66,0).project(cam);const hy=Math.abs((V3.y+1)/2-cy);dof.uniforms.fc.value.set(cx,cy);dof.uniforms.fr.value.set(hy*1.04*H/W*.62,hy*1.08)}
 const g=grade.uniforms;g.warm.value=p6;g.vig.value=.16+.24*p4+.14*p6;g.sat.value=1+.1*p6;g.con.value=1+.07*p6;g.leak.value=p6;g.dull.value=t<TL.cut?0:.22*(1-p1);
 let sa=0,sy=2;for(const s of S){const k=t-s;if(k>-.05&&k<.75){sy=1.05-1.15*sm(0,.7,k);sa=Math.sin(Math.PI*cl(k/.7))}}g.sy.value=sy;g.sa.value=sa;
 g.flash.value=Math.max(0,.75*(1-Math.abs(t-TL.cut)/.16));g.fade.value=sm(TL.END-.35,TL.END,t);
}
window.anchor=(x,y,z,local=true)=>{V3.set(x,y,z);if(local)B.localToWorld(V3);V3.project(cam);return[(V3.x+1)/2*W,(1-V3.y)/2*H]};
R.shadowMap.autoUpdate=false;let lastSh=-9;
window.render3d=t=>{const f=Math.round(t*30);if(Math.abs(f-lastSh)>=2){R.shadowMap.needsUpdate=true;lastSh=f}apply(t);comp.render()};
window.ready3d=true;
