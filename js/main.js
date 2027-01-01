/* Flying, camera, picture finishing and navigation. */
(function(){
const T=THREE,S=window.SITE,$=s=>document.querySelector(s),KEYS=World.KEYS,V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const Q=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const canvas=$('#view');let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}catch(e){document.documentElement.classList.add('flat');UI.ready();const h=location.hash.slice(1);UI.open(KEYS.includes(h)?h:KEYS[0]);return}
renderer.toneMapping=T.NoToneMapping;renderer.outputColorSpace=T.LinearSRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.autoClear=false;

const world=new T.Scene(),cabin=new T.Scene(),cam=new T.PerspectiveCamera(60,1,1,9000),cam2=new T.PerspectiveCamera(60,1,.05,30);
world.fog=new T.FogExp2('#8a7f86',.00034);
let cock,own,envCube;
/* ---------- light ---------- */
const sun=new T.DirectionalLight('#ffa868',5.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-430,right:430,top:430,bottom:-430,near:10,far:2400});sun.shadow.bias=-.0006;sun.shadow.normalBias=1.1;sun.shadow.radius=3.5;
world.add(sun,sun.target,new T.HemisphereLight('#8ea6d4','#5b5348',.95));
const sun2=new T.DirectionalLight('#ffb276',3.6);sun2.castShadow=true;sun2.shadow.mapSize.set(2048,2048);Object.assign(sun2.shadow.camera,{left:-1.5,right:1.5,top:1.5,bottom:-1.5,near:.1,far:9});sun2.shadow.bias=-.0005;sun2.shadow.normalBias=.006;sun2.shadow.radius=5;
cabin.add(sun2,sun2.target,new T.HemisphereLight('#9fb4dc','#6a5a4e',.8));

/* ---------- flight ---------- */
const ROUTE=985,ORBIT=345,f={pos:V(0,150,0),heading:0,bank:0,pitch:0,speed:40,ias:105,vs:0,rpm:2300,stickX:0,stickY:0,mode:'free',t:0};
(function(){const a=.62;f.pos.set(Math.sin(a)*ROUTE,150,-Math.cos(a)*ROUTE);f.heading=a-Math.PI/2-.12})();
const fwd=h=>V(Math.sin(h),0,-Math.cos(h)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const keys={};let active=null,hover=null,view='cockpit',lastInput=-99,warp=null,now=0;
const look={x:0,y:0,tx:0,ty:0,drag:false};
function flyTo(k){const I=World.islands[KEYS.indexOf(k)],c=V(I.x,0,I.z);
  /* arrive on the side away from the hill, so the landmark is in view */
  const ph=Math.atan2(Math.cos(I.hill),-Math.sin(I.hill))+Math.PI+.45;
  const end=c.clone().add(V(Math.sin(ph)*ORBIT,0,-Math.cos(ph)*ORBIT)),he=ph-Math.PI/2,L=Math.max(160,f.pos.distanceTo(end));end.y=124;
  const a=f.pos.clone(),b=a.clone().addScaledVector(fwd(f.heading),L*.42),e=end.clone().addScaledVector(fwd(he),-L*.42);b.y=Math.max(a.y,190);e.y=185;
  warp={c:new T.CubicBezierCurve3(a,b,e,end),t:0,d:clamp(L/520,1.4,4.2),I,ph};f.mode='warp'}
function fly(dt){const inX=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),inY=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
  if((inX||inY)&&f.mode==='free')lastInput=now;f.hand=lastInput;f.stickX=damp(f.stickX,f.mode==='free'&&inX?inX:clamp(f.bank*1.2,-1,1)*.5,8,dt);f.stickY=damp(f.stickY,inY,8,dt);
  const old=f.pos.clone(),oh=f.heading;
  if(f.mode==='warp'){warp.t=Math.min(1,warp.t+dt/warp.d);const u=warp.t,e=u*u*(3-2*u),p=warp.c.getPoint(e),g=warp.c.getTangent(Math.min(.999,e));f.pos.copy(p);const h=Math.atan2(g.x,-g.z),dh=wrap(h-f.heading);f.heading+=dh*Math.min(1,dt*9);f.bank=damp(f.bank,clamp(wrap(f.heading-oh)/Math.max(dt,.001)*.55,-.95,.95),5,dt);f.pitch=damp(f.pitch,clamp(g.y*.6,-.25,.25),5,dt);f.rpm=damp(f.rpm,2700,3,dt);f.ias=damp(f.ias,150,2,dt);
    if(u>=1){f.mode='orbit';f.heading=warp.ph-Math.PI/2}}
  else if(f.mode==='orbit'){const I=warp.I,c=V(I.x,0,I.z),d=f.pos.clone().sub(c),ph=Math.atan2(d.x,-d.z)-dt*(calm?.01:.045),r=damp(Math.hypot(d.x,d.z),ORBIT,.6,dt);f.pos.set(I.x+Math.sin(ph)*r,damp(f.pos.y,122+Math.sin(now*.5)*2,.8,dt),I.z-Math.cos(ph)*r);f.heading+=wrap(ph-Math.PI/2-f.heading)*Math.min(1,dt*3);f.bank=damp(f.bank,-.20+Math.sin(now*.7)*.015,1.6,dt);f.pitch=damp(f.pitch,.02,2,dt);f.rpm=damp(f.rpm,2150,2,dt);f.ias=damp(f.ias,92,1,dt)}
  else{let tb,tp;if(now-lastInput<5){tb=inX*.85;tp=-inY*-.32;if(f.pos.length()>2600)tb=.5*Math.sign(wrap(Math.atan2(-f.pos.x,f.pos.z)-f.heading))}
    else{const a=Math.atan2(f.pos.x,-f.pos.z)-.34,g=V(Math.sin(a)*ROUTE,0,-Math.cos(a)*ROUTE).sub(f.pos);tb=clamp(wrap(Math.atan2(g.x,-g.z)-f.heading)*1.5,-.42,.42);tp=clamp((150-f.pos.y)*.006,-.14,.14)}
    f.bank=damp(f.bank,tb+Math.sin(now*.9)*.012,1.7,dt);f.pitch=damp(f.pitch,tp+Math.sin(now*.6)*.006,1.9,dt);f.heading+=9.81*Math.tan(f.bank)/f.speed*dt;const v=f.speed*(calm?.4:1);f.pos.addScaledVector(fwd(f.heading),v*dt);f.pos.y=clamp(f.pos.y+Math.sin(f.pitch)*v*dt*1.1,Math.max(28,World.height(f.pos.x,f.pos.z)+30),420);
    f.rpm=damp(f.rpm,2320+f.pitch*900,2,dt);f.ias=damp(f.ias,105-f.pitch*90,1,dt)}
  f.vs=damp(f.vs,clamp((f.pos.y-old.y)/Math.max(dt,.001),-12,12),4,dt)}

/* ---------- finishing: occlusion, bloom, sunbeams, film grade ---------- */
const FS=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.Camera();quad.frustumCulled=false;qs.add(quad);
const pass=(fs,un)=>new T.ShaderMaterial({vertexShader:FS,fragmentShader:'varying vec2 u;\nvec3 ok(vec3 c){return any(isnan(c))||any(isinf(c))?vec3(.05):clamp(c,0.,40.);}\n'+fs,uniforms:un,depthTest:false,depthWrite:false}),run=(m,t)=>{quad.material=m;renderer.setRenderTarget(t);renderer.render(qs,qc)};
const rt=(o={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,...o}),depthRT=n=>{const r=rt({depthBuffer:true,samples:n});r.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);return r};
let A=depthRT(4),B=depthRT(4);const AO=rt({type:T.UnsignedByteType}),AO2=rt({type:T.UnsignedByteType}),R1=rt(),R2=rt(),B1=rt(),B2=rt(),B3=rt(),B4=rt(),val=v=>({value:v});
const LIN=`float lin(float d,vec2 n){return n.x*n.y/(n.y-d*(n.y-n.x));}`;
const ao=pass(LIN+`uniform sampler2D dA,dB;uniform vec2 px;uniform float useB,tn;const vec2 nA=vec2(1.,9000.),nB=vec2(.05,30.);
float D(vec2 p,out float s){float b=useB>.5?texture2D(dB,p).r:1.;if(b<1.){s=1.;return lin(b,nB);}s=0.;return lin(texture2D(dA,p).r,nA);}
void main(){float s,t;float d=D(u,s);if(s<.5&&d>1800.){gl_FragColor=vec4(1);return;}float R=s>.5?.075:9.;float r=R/(d*tn)*.5;r=clamp(r,2.*px.y,.09);
 float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.;vec2 as=vec2(px.x/px.y,1.);
 for(int i=0;i<10;i++){float k=float(i)+.5,q=sqrt(k/10.);vec2 v=vec2(cos(a+k*2.4),sin(a+k*2.4))*q*r*as;float e=D(u+v,t),e2=D(u-v,t);float c=(d-e)+(d-e2);c=c*.5-(s>.5?0.:d*d*px.y*tn*.014);o+=smoothstep(R*.04,R*.38,c)*(1.-smoothstep(R*.9,R*2.2,c));}
 gl_FragColor=vec4(vec3(1.-o/10.*.95*(s>.5?1.:1.-smoothstep(350.,900.,d))),1.);}`,{dA:val(0),dB:val(0),px:val(new T.Vector2()),useB:val(1),tn:val(1)});
const aob=pass(`uniform sampler2D t;uniform vec2 px;void main(){float s=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++)s+=texture2D(t,u+(vec2(x,y)+.5)*px).r;gl_FragColor=vec4(vec3(s/16.),1.);}`,{t:val(0),px:val(new T.Vector2())});
/* light shafts: bright sky smeared away from the sun, blocked by clouds, land and the window frame */
const ray=pass(`uniform sampler2D tA,dA,tB;uniform vec2 sp;uniform float useB,w;void main(){vec2 st=(sp-u)/26.*.92;vec2 p=u+st*fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);vec3 c=vec3(0);float k=1.;
 for(int i=0;i<26;i++){vec3 s=ok(texture2D(tA,p).rgb);float m=step(.9999,texture2D(dA,p).r);m*=useB>.5?1.-min(1.,texture2D(tB,p).a):1.;float l=max(s.r,max(s.g,s.b));c+=min(s,vec3(6.))*smoothstep(.62,1.7,l)*m*k;k*=.955;p+=st;}
 float e=length((sp-u)*vec2(1.5,1.));gl_FragColor=vec4(c/26.*w*(1.-smoothstep(.1,1.5,e)),1.);}`,{tA:val(0),dA:val(0),tB:val(0),sp:val(new T.Vector2()),useB:val(1),w:val(1)});
const bri=pass(`uniform sampler2D tA,tB;uniform float useB;void main(){vec4 b=useB>.5?texture2D(tB,u):vec4(0);vec3 c=min(ok(texture2D(tA,u).rgb*(1.-min(1.,b.a))+b.rgb),vec3(14.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.0,2.0,l),1.);}`,{tA:val(0),tB:val(0),useB:val(1)});
const blur=pass(`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.196;c+=(texture2D(t,u+d*1.41).rgb+texture2D(t,u-d*1.41).rgb)*.297;c+=(texture2D(t,u+d*3.29).rgb+texture2D(t,u-d*3.29).rgb)*.095;c+=(texture2D(t,u+d*5.2).rgb+texture2D(t,u-d*5.2).rgb)*.01;gl_FragColor=vec4(c,1.);}`,{t:val(0),d:val(new T.Vector2())});
const fin=pass(`uniform sampler2D tA,tB,tO,tR,b1,b2;uniform float useB,time,rush,asp;
vec3 film(vec3 x){x*=1.02;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 c0=u-.5;vec3 w=ok(texture2D(tA,u).rgb);if(rush>.01){vec3 s=w;for(int i=1;i<7;i++)s+=texture2D(tA,u-c0*float(i)*.016*rush).rgb;w=s/7.;}
 w+=texture2D(tR,u).rgb;vec4 b=useB>.5?texture2D(tB,u):vec4(0);vec3 c=ok(w*(1.-min(1.,b.a))+b.rgb);c*=mix(vec3(.16,.20,.30),vec3(1.),texture2D(tO,u).r);
 c+=texture2D(b1,u).rgb*.16+texture2D(b2,u).rgb*.30;c=film(c);
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.04);c=mix(c*vec3(.94,1.0,1.07),c*vec3(1.035,1.0,.955),smoothstep(.08,.62,l));c=mix(c,c*c*(3.-2.*c),.50);
 c*=1.-.46*smoothstep(.30,.98,length(c0*vec2(min(asp,1.6)/1.25,1.)));
 c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)*.026;gl_FragColor=vec4(c,1.);}`,{tA:val(0),tB:val(0),tO:val(0),tR:val(0),b1:val(0),b2:val(0),useB:val(1),time:val(0),rush:val(0),asp:val(1)});

/* ---------- size and quality ---------- */
let W=1,H=1,q=Q.has('q')?+Q.get('q'):Math.min(devicePixelRatio||1,1.25),shift=0;
function size(){const r=canvas.getBoundingClientRect();W=Math.max(2,Math.round(r.width*q));H=Math.max(2,Math.round(r.height*q));renderer.setPixelRatio(1);renderer.setSize(W,H,false);A.setSize(W,H);B.setSize(W,H);
  const s=(t,k)=>t.setSize(Math.max(2,W/k|0),Math.max(2,H/k|0));s(AO,2);s(AO2,2);s(R1,4);s(R2,4);s(B1,4);s(B2,4);s(B3,12);s(B4,12);fin.uniforms.asp.value=W/H}
/* 0 full, 1 lighter edges and shadows, 2 simpler clouds of light, 3 and 4 smaller picture */
let tier=Q.has('tier')?+Q.get('tier'):0;const Q0=q;
function quality(){const sm=[4,2,2,0,0][tier];if(A.samples!==sm){A.dispose();B.dispose();A=depthRT(sm);B=depthRT(Math.max(sm,tier<4?2:0))}
  const ms=tier?1024:2048;for(const l of[sun,sun2])if(l.shadow.mapSize.x!==ms){l.shadow.mapSize.set(ms,ms);if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null}}
  q=Q.has('q')?q:Math.max(.75,Math.min(Q0,[9,1.25,1,.85,.75][tier]));World.clouds&&World.clouds(tier>1?.6:1);dirty=0;size()}
let dirty=0;
function lens(dt){const asp=W/H;let v=view==='cockpit'?clamp(2*Math.atan(.50/Math.max(asp,.7))*57.3,50,66):40;if(asp<.95&&view!=='cockpit')v=52;
  const open=active?UI.cover():{x:0,y:0};shift=damp(shift,open.x,5,dt||1);lens.y=damp(lens.y||0,open.y,5,dt||1);
  for(const c of[cam,cam2]){c.fov=v;c.aspect=asp;c.setViewOffset(W,H,shift*W/2,lens.y*H/2,W,H);c.updateProjectionMatrix()}}

/* ---------- camera ---------- */
const plane=new T.Object3D(),EYE=V(0,.735,-.02),chase=V(0,0,0);let chaseInit=false;
function aim(dt){plane.position.copy(f.pos);plane.rotation.set(f.pitch,-f.heading,-f.bank,'YXZ');plane.updateMatrixWorld();
  let ty=look.tx,tx=look.ty;if(active&&f.mode==='orbit')ty+=-1.45,tx+=.035;else if(f.mode==='warp')ty+=-.12;
  look.x=damp(look.x,ty,active?2.2:6,dt);look.y=damp(look.y,tx,6,dt);
  cam2.position.copy(EYE).add(V(f.stickX*.012+f.bank*.015,Math.sin(now*9)*.0006,0));cam2.rotation.set(-.165+look.y+Math.sin(now*.43)*.0016,-look.x+Math.sin(now*.31)*.0022,0,'YXZ');cam2.updateMatrixWorld();
  if(view==='cockpit'){cam.matrixAutoUpdate=false;cam.matrix.multiplyMatrices(plane.matrixWorld,cam2.matrixWorld);cam.matrix.decompose(cam.position,cam.quaternion,cam.scale);cam.updateMatrixWorld(true);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();chaseInit=false}
  else{cam.matrixAutoUpdate=true;const a=f.heading+look.x*1.6+.42+(active?-.75:0),e=.20-look.y*1.1,r=active?17:15;const p=f.pos.clone().add(V(-Math.sin(a)*Math.cos(e)*r,Math.sin(e)*r+.6,Math.cos(a)*Math.cos(e)*r));if(!chaseInit){chase.copy(p);chaseInit=true}
    if(f.mode==='warp')chase.copy(p);else chase.lerp(p,1-Math.exp(-6*dt));cam.position.copy(chase);const at=f.pos.clone().addScaledVector(fwd(f.heading),4);if(active&&warp)at.lerp(V(warp.I.x,60,warp.I.z),.06);cam.up.set(-Math.sin(-f.bank*.25),1,0);cam.up.set(0,1,0);cam.lookAt(at);cam.updateMatrixWorld()}
  cam.updateMatrixWorld()}

/* ---------- drawing one frame ---------- */
const tmp=V(0,0,0),m3=new T.Matrix4();
function draw(dt){const inC=view==='cockpit',ub=inC?1:0;own.group.visible=!inC;own.group.position.copy(f.pos);own.group.quaternion.copy(plane.quaternion);own.prop.rotation.z+=dt*38;
  if(dirty<=0){const c=tmp.copy(f.pos).addScaledVector(fwd(f.heading+look.x),290);c.y=0;const g=430/1024;c.x=Math.round(c.x/g)*g;c.z=Math.round(c.z/g)*g;if(!inC)c.copy(f.pos),c.y=40;sun.target.position.copy(c);sun.position.copy(c).addScaledVector(World.sun,1200)}
  sun.shadow.autoUpdate=false;if(dirty--<=0){dirty=f.mode==='warp'?1:tier>1?5:3;sun.shadow.needsUpdate=true}
  World.update(cam,dt);
  renderer.setRenderTarget(A);renderer.setClearColor(0x8a7f86,1);renderer.clear();renderer.render(world,cam);
  if(inC){const s=World.sun.clone().transformDirection(m3.copy(plane.matrixWorld).invert());sun2.target.position.set(0,.45,-.6);sun2.position.copy(sun2.target.position).addScaledVector(s,4.5);cock.glass.uniforms.uS.value.copy(s);cabin.environmentRotation&&cabin.environmentRotation.set(0,f.heading,0);
    cock.placeFox(W/H);cock.moveFox(now,dt,hover==='fox'||UI.label('fox')===document.activeElement);cock.update(f,dt,now,active,hover);renderer.setRenderTarget(B);renderer.setClearColor(0,0);renderer.clear();renderer.render(cabin,cam2)}
  renderer.setClearColor(0,1);
  ao.uniforms.dA.value=A.depthTexture;ao.uniforms.dB.value=B.depthTexture;ao.uniforms.useB.value=ub;ao.uniforms.px.value.set(1/AO.width,1/AO.height);ao.uniforms.tn.value=Math.tan(cam.fov/114.6);run(ao,AO);aob.uniforms.t.value=AO.texture;aob.uniforms.px.value.set(1/AO.width,1/AO.height);run(aob,AO2);
  const sp=cam.position.clone().addScaledVector(World.sun,1000).project(cam),vis=sp.z<1?1:0,far=Math.max(Math.abs(sp.x),Math.abs(sp.y));
  ray.uniforms.tA.value=A.texture;ray.uniforms.dA.value=A.depthTexture;ray.uniforms.tB.value=B.texture;ray.uniforms.useB.value=ub;ray.uniforms.sp.value.set(sp.x*.5+.5,sp.y*.5+.5);ray.uniforms.w.value=vis*clamp(2.0-far,0,1)*.55;run(ray,R1);blur.uniforms.t.value=R1.texture;blur.uniforms.d.value.set(1/R1.width,1/R1.height);run(blur,R2);
  bri.uniforms.tA.value=A.texture;bri.uniforms.tB.value=B.texture;bri.uniforms.useB.value=ub;run(bri,B1);const bl=(a,b,x,y)=>{blur.uniforms.t.value=a.texture;blur.uniforms.d.value.set(x/b.width,y/b.height);run(blur,b)};bl(B1,B2,1,0);bl(B2,B1,0,1);bl(B1,B4,1,0);bl(B4,B3,0,1);bl(B3,B4,2,0);bl(B4,B3,0,2);
  const n=fin.uniforms;n.tA.value=A.texture;n.tB.value=B.texture;n.tO.value=AO2.texture;n.tR.value=R2.texture;n.b1.value=B1.texture;n.b2.value=B3.texture;n.useB.value=ub;n.time.value=now%10;n.rush.value=f.mode==='warp'?Math.sin(Math.min(1,warp.t)*Math.PI)*.9:0;run(fin,null)}

/* ---------- pointing and clicking ---------- */
const rc=new T.Raycaster(),mp=new T.Vector2();let down=null;
function pickAt(e){if(view!=='cockpit')return null;const r=canvas.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);rc.setFromCamera(mp,cam2);const h=rc.intersectObjects(cock.pick,false)[0];return h?h.object.userData.fox?'fox':cock.mapPick(h.uv.x,h.uv.y):null}
/* quiet labels that sit on the islands ahead */
const lp=V(0,0,0);function labels(){const r=canvas.clientWidth,hh=canvas.clientHeight,F=UI.label('fox');let fx=-999,fy=-999;if(F){lp.set(0,1230,0).applyMatrix4(cock.fox.matrixWorld).project(cam2);fx=(lp.x*.5+.5)*r;fy=(-lp.y*.5+.5)*hh;const on=!active&&view==='cockpit'&&f.mode==='free'&&lp.z<1&&fx>20&&fx<r-20;F.classList.toggle('in',on);F.tabIndex=on?0:-1;if(on)F.style.transform=`translate(${fx.toFixed(1)}px,${fy.toFixed(1)}px)`;else fx=-999}
  for(const I of World.islands){const el=UI.label(I.key);if(!el)continue;const d=Math.hypot(I.x-f.pos.x,I.z-f.pos.z);lp.set(I.x,82,I.z).project(cam);const x=(lp.x*.5+.5)*r,y=(-lp.y*.5+.5)*hh,ok=!active&&f.mode==='free'&&(Math.abs(x-fx)>150||Math.abs(y-fy+30)>70)&&lp.z<1&&d>190&&d<1500&&x>60&&x<r-90&&y>34&&y<hh*(view==='cockpit'?.60:.9);el.classList.toggle('in',ok);if(ok){el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;el.lastChild.textContent=(d/1000).toFixed(1)+' km'}}}
canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,lx:look.tx,ly:look.ty,m:0};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(down){const dx=e.clientX-down.x,dy=e.clientY-down.y;down.m=Math.max(down.m,Math.hypot(dx,dy));if(down.m>6){look.tx=clamp(down.lx-dx*.0032,-1.9,1.9);look.ty=clamp(down.ly+dy*.0026,-.55,.6);canvas.style.cursor='grabbing'}}else{hover=pickAt(e);canvas.style.cursor=hover?'pointer':'grab';UI.hover(hover)}});
const up=e=>{if(down&&down.m<=6&&e.type==='pointerup'){const k=pickAt(e);if(k==='fox')fox();else if(k)go(k)}if(down&&down.m>6){look.tx=look.ty=0}down=null;canvas.style.cursor='grab'};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('pointerleave',()=>{hover=null;UI.hover(null)});
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;if(e.code==='Escape'){UI.escape();return}
  if(active)return;if(/^(Arrow|Key[WASD]$)/.test(e.code)){keys[e.code]=true;if(e.code.startsWith('Arrow'))e.preventDefault()}if(e.code==='KeyC')toggleView()});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
/* the fox pushes its head down, the way it grips a phone, then opens its story */
let foxT=0;function fox(){if(foxT)return;cock.tapFox(now);foxT=setTimeout(()=>{foxT=0;UI.story()},calm?60:720)}
function go(k){if(!KEYS.includes(k))return;const n=active!==k;active=k;look.tx=look.ty=0;if(n)flyTo(k);UI.open(k)}
/* the reader has scrolled into another chapter */
function track(k){if(k&&k!==active){active=k;flyTo(k)}}
function close(){active=null;if(f.mode!=='free'){f.mode='free';lastInput=-99}UI.shut()}
function toggleView(){view=view==='cockpit'?'outside':'cockpit';look.tx=look.ty=0;UI.view(view)}
window.Flight={go,fox,track,close,toggleView,steer(k,on){keys[k]=on},paused:false,state:f,get active(){return active}};

/* ---------- start ---------- */
async function start(){
  try{await Promise.all([document.fonts.load('400 20px Montserrat'),document.fonts.load('600 20px Montserrat')])}catch(e){}
  World.build(world);own=Aircraft.build(false);world.add(own.group);cock=Aircraft.cockpit(cabin,S);
  const es=new T.Scene();es.add(World.skyMesh(false));const pm=new T.PMREMGenerator(renderer);const env=pm.fromScene(es,0,.1,100).texture;world.environment=env;cabin.environment=env;world.environmentIntensity=.75;cabin.environmentIntensity=.95;
  quality();lens(0);new ResizeObserver(()=>{size();lens(0)}).observe(canvas);
  const h=location.hash.slice(1);if(KEYS.includes(h))go(h);addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(KEYS.includes(k)&&k!==active)go(k)});
  let last=performance.now(),sum=0,cnt=0,n=0;const shotT=Q.has('t')?+Q.get('t'):null;
  if(shotT!=null){for(let i=0;i<shotT*30;i++){now+=1/30;World.time.value=now;fly(1/30);aim(1/30);lens(1/30)}}
  function frame(t){requestAnimationFrame(frame);if(Flight.paused||document.hidden){last=t;return}if(active&&f.mode==='orbit'&&t-last<30)return;const raw=Math.max(.001,(t-last)/1000);last=t;const dt=Math.min(raw,.05);now+=dt;World.time.value=now;fly(dt);lens(dt);aim(dt);draw(dt);labels();if(n%6===0)UI.data(f);
    if(n===2){document.documentElement.classList.add('on');UI.ready()}
    if(++n>40&&raw<.4){sum+=raw;if(++cnt>=45){const fps=cnt/sum;sum=cnt=0;if(fps<36&&tier<4&&!Q.has('q')){tier++;quality();n=20}}}}
  requestAnimationFrame(frame)}
start();
})();
