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
const ROUTE=985,ORBIT=345,f={pos:V(0,150,0),heading:0,bank:0,pitch:0,speed:40,ias:105,vs:0,rpm:2300,stickX:0,stickY:0,mode:'free',t:0,turn:0,slip:0,fpa:[0,0],ils:null};
const sim=f.sim=Sim.fresh(),FD=World.field,touch=matchMedia('(pointer:coarse)').matches;sim.help=1;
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
function fly(dt){if(f.mode==='hand')return hand(dt);idle(dt);f.stickX=damp(f.stickX,clamp(f.bank*1.2,-1,1)*.5,8,dt);f.stickY=damp(f.stickY,0,8,dt);
  const old=f.pos.clone(),oh=f.heading;
  if(f.mode==='warp'){warp.t=Math.min(1,warp.t+dt/warp.d);const u=warp.t,e=warp.land?clamp((u*u*u-2*u*u+u)*Math.min(3,warp.m0)+u*u*(3-2*u)+(u*u*u-u*u)*Math.min(3,warp.m1),0,1):u*u*(3-2*u),p=warp.c.getPoint(e),g=warp.c.getTangent(Math.min(.999,e));f.pos.copy(p);const h=Math.atan2(g.x,-g.z),dh=wrap(h-f.heading);f.heading+=dh*Math.min(1,dt*9);f.bank=damp(f.bank,clamp(wrap(f.heading-oh)/Math.max(dt,.001)*.55,-.95,.95),5,dt);f.pitch=damp(f.pitch,clamp(g.y*.6,-.25,.25),5,dt);f.rpm=damp(f.rpm,2700,3,dt);f.ias=damp(f.ias,150,2,dt);
    if(u>=1){if(warp.land){const t=warp.land,k=f.dest;f.heading=t.a;sim.gear=1;Sim.settle(sim,f.pos,t.a,72,-(t.slope||Math.tan(Sim.SLOPE)),2,1);begin();f.dest=k;sim.auto={ip:0,it:sim.thr,t:0};show(sim)}else{f.mode='orbit';f.heading=warp.ph-Math.PI/2}}}
  else if(f.mode==='orbit'){const I=warp.I,c=V(I.x,0,I.z),d=f.pos.clone().sub(c),ph=Math.atan2(d.x,-d.z)-dt*(calm?.01:.045),r=damp(Math.hypot(d.x,d.z),ORBIT,.6,dt);f.pos.set(I.x+Math.sin(ph)*r,damp(f.pos.y,122+Math.sin(now*.5)*2,.8,dt),I.z-Math.cos(ph)*r);f.heading+=wrap(ph-Math.PI/2-f.heading)*Math.min(1,dt*3);f.bank=damp(f.bank,-.20+Math.sin(now*.7)*.015,1.6,dt);f.pitch=damp(f.pitch,.02,2,dt);f.rpm=damp(f.rpm,2150,2,dt);f.ias=damp(f.ias,78,1,dt)}
  else{let tb,tp;
    {const a=Math.atan2(f.pos.x,-f.pos.z)-.34,g=V(Math.sin(a)*ROUTE,0,-Math.cos(a)*ROUTE).sub(f.pos);tb=clamp(wrap(Math.atan2(g.x,-g.z)-f.heading)*1.5,-.42,.42);tp=clamp((150-f.pos.y)*.006,-.14,.14)}
    f.bank=damp(f.bank,tb+Math.sin(now*.9)*.012,1.7,dt);f.pitch=damp(f.pitch,tp+Math.sin(now*.6)*.006,1.9,dt);f.heading+=9.81*Math.tan(f.bank)/f.speed*dt;const v=f.speed*(calm?.4:1);f.pos.addScaledVector(fwd(f.heading),v*dt);f.pos.y=clamp(f.pos.y+Math.sin(f.pitch)*v*dt*1.1,Math.max(28,World.height(f.pos.x,f.pos.z)+30),420);
    f.rpm=damp(f.rpm,2320+f.pitch*900,2,dt);f.ias=damp(f.ias,80-f.pitch*60,1,dt)}
  f.vs=damp(f.vs,clamp((f.pos.y-old.y)/Math.max(dt,.001),-12,12),4,dt);f.turn=damp(f.turn,wrap(f.heading-oh)/Math.max(dt,.001),4,dt);f.slip=0}

/* ---------- flying it yourself ---------- */
/* while the autopilot has the aircraft, the wheels and flaps tuck themselves away */
function idle(dt){const L=f.mode==='warp'&&warp.land&&warp.t>.5;sim.gearSet=L?1:0;sim.flapSet=L?1:0;sim.brake=0;sim.mix=1;sim.stall=0;sim.gear=clamp(sim.gear+(L?.4:-.28)*dt,0,1);sim.flap=clamp(sim.flap+(L?5:-5)*dt,0,L?10:30);sim.thr=damp(sim.thr,f.mode==='warp'?.95:.6,2,dt);f.ils=null;f.hand3d=f.warnGear=f.warnSink=false}
const pad={x:0,y:0,brake:0},ctl={x:0,y:0,r:0},dr={on:false,v:0,near:null,tip:0},PLACE=k=>k==='field'?FD:World.islands.find(i=>i.key===k).strip,NAME=k=>k==='field'?'the airfield':'the '+S[k].button+' island';
let rise=null,coachAt=0,said='';FD.key='field';
sim.wind.set(-Math.sin(FD.a)*2,0,Math.cos(FD.a)*2);
const flying=()=>f.mode==='hand'||f.mode==='warp'&&!!warp.land;
function begin(){f.mode='hand';sim.auto=null;sim.ref=null;dr.on=false;rise=null;sim.hit=0;sim.ground=0;sim.air=9;sim.stall=0;lastInput=now;look.tx=look.ty=0;pad.brake=0;Deck.on(true)}
/* steady flight from here, the right way up */
function level(h,kt,climb){const fl=sim.flap,g=sim.gear,gs=sim.gearSet;Sim.settle(sim,f.pos,h,kt,climb,0,0);sim.flap=fl;sim.gear=g;sim.gearSet=gs;sim.ref=null;sim.hit=0;sim.ground=0;sim.air=9}
function take(){if(active||f.mode==='hand')return;const b=f.bank;level(f.heading,Math.max(78,Math.min(110,f.ias)),0);sim.q.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),-b));Sim.attitude(sim);begin();f.dest=null;say(touch?'You have control. Drag the pad to steer.':'You have control. Arrow keys steer, R and F work the throttle.',5)}
/* fly to an island and land there without any help */
function landAt(k){const t=PLACE(k);if(active)close();rise=null;dr.on=false;sim.auto=null;const far=k==='field'?520:400,al=-t.L/2+(t.aim||75)-far,sl=t.slope||Math.tan(Sim.SLOPE),end=V(t.x+Math.sin(t.a)*al,t.y+1.25+far*sl,t.z-Math.cos(t.a)*al),L=Math.max(260,f.pos.distanceTo(end)),a=f.pos.clone(),b=a.clone().addScaledVector(fwd(f.heading),L*.4),e=end.clone().addScaledVector(fwd(t.a),-L*.42);b.y=Math.max(a.y+20,170);e.y=end.y+L*.42*sl*1.25;
  const d=clamp(L/260,2.6,6.5);warp={c:new T.CubicBezierCurve3(a,b,e,end),t:0,d,land:t,m0:f.speed*d/(1.2*L),m1:37*d/(1.26*L),s0:now};f.mode='warp';f.dest=k;Deck.on(true);look.tx=look.ty=0;say('Flying to '+NAME(k)+'.',4)}
function pilot(msg){if(!flying())return;if(f.pos.y<70){Deck.blink();f.pos.y=120;f.pitch=f.bank=0;chaseInit=false}f.speed=40;f.mode='free';f.bank=clamp(f.bank,-.5,.5);f.pitch=clamp(f.pitch,-.2,.25);sim.auto=null;dr.on=false;rise=null;f.dest=null;warp=null;Deck.on(false);say(msg||'',5)}
/* straight back to the tour, already circling this chapter's island */
function tour(k){const I=World.islands[KEYS.indexOf(k)];Deck.blink();Deck.on(false);sim.auto=null;dr.on=false;rise=null;f.dest=null;const ph=Math.atan2(Math.cos(I.hill),-Math.sin(I.hill))+Math.PI+.45;f.pos.set(I.x+Math.sin(ph)*ORBIT,124,I.z-Math.cos(ph)*ORBIT);f.heading=ph-Math.PI/2;f.bank=-.2;f.pitch=.02;f.speed=40;warp={I,ph,t:1,d:1};f.mode='orbit';sim.gear=sim.gearSet=0;chaseInit=false;look.x=look.y=0}
function say(t,hold){if(t!==said){said=t;Deck.coach(t)}coachAt=now+(hold||0)}
/* lift off on its own and hand over once it is clear of everything */
function lift(){dr.on=false;rise={v:Math.max(6,Math.abs(dr.v)||0,Math.min(40,Math.hypot(sim.vel.x,sim.vel.z))),vy:0};sim.auto=null;f.dest=null;sim.gearSet=0;say('Up you go.',3)}
/* settle upright on the ground and drive */
function settle(v){dr.on=true;dr.v=v;dr.since=now;dr.near=null;sim.auto=null;sim.gearSet=1;sim.gear=Math.max(sim.gear,.99);sim.stall=0;f.dest=null;lastInput=now;
  const g=World.ground(f.pos.x,f.pos.z);say((g.isle?'Welcome to '+NAME(g.isle.key)+'. ':'')+(touch?'Use the pad to drive around, and slide the power up to take off.':'Drive with the arrow keys, drag to look around, and hold R to take off.'),7)}
function show(s){f.pos.copy(s.pos);f.heading=s.heading;f.pitch=s.pitch;f.bank=s.bank;f.ias=s.tas*Sim.KT;f.vs=s.vs;f.rpm=s.rpm;f.speed=s.tas}
const HQ=new T.Euler(0,0,0,'YXZ'),put=()=>{sim.q.setFromEuler(HQ.set(f.pitch,-f.heading,-f.bank,'YXZ'));sim.pos.copy(f.pos);sim.heading=f.heading;sim.pitch=f.pitch;sim.bank=f.bank;sim.w.set(0,0,0)};
function hand(dt){const s=sim,k=keys,X=(k.ArrowRight||k.KeyD?1:0)-(k.ArrowLeft||k.KeyA?1:0),Y=(k.ArrowDown||k.KeyS?1:0)-(k.ArrowUp||k.KeyW?1:0),Z=(k.KeyE?1:0)-(k.KeyQ?1:0),th=(k.KeyR||k.PageUp?1:0)-(k.KeyF||k.PageDown?1:0),tr=(k.Period?1:0)-(k.Comma?1:0);
  ctl.x=X||pad.x;ctl.y=Y||pad.y;ctl.r=Z;const used=ctl.x||ctl.y||Z||th;if(used||tr||k.KeyB||pad.brake)lastInput=now;f.warnGear=f.warnSink=false;s.gear+=clamp(s.gearSet-s.gear,-.28*dt,.28*dt)*(dr.on||up?1:0);
  if(dr.on)return drive(dt,k.KeyB||pad.brake,th);if(rise)return climb(dt);
  if(s.auto&&used){s.auto=null;f.dest=null;say('You have control.',3)}
  if(th)s.thr=clamp(s.thr+th*dt*.42,0,1);if(tr)s.trim=clamp(s.trim+tr*dt*.03,-.12,.24);
  if(s.auto)Sim.autoland(s,PLACE(f.dest),ctl,dt);else s.brake=k.KeyB||pad.brake?1:0;
  const oh=s.heading,g=World.ground(s.pos.x,s.pos.z),agl=s.pos.y-g.y;s.wind.y=0;
  /* the wheels look after themselves */
  if(!s.auto&&g.kind!=='sea'&&agl<26&&s.vel.y<1)s.gearSet=1;
  Sim.step(s,ctl,dt,g);show(s);f.stickX=s.auto||s.ground?s.sx:s.hx;f.stickY=s.auto||s.ground?s.sy:s.hy;f.turn=damp(f.turn,wrap(s.heading-oh)/Math.max(dt,.001),4,dt);f.slip=damp(f.slip,s.beta,5,dt);f.hand3d=s.tas>12;f.fpa=[damp(f.fpa[0],wrap(Math.atan2(s.vel.x,-s.vel.z)-s.heading),8,dt),damp(f.fpa[1],s.pitch-Math.asin(clamp(s.vel.y/Math.max(s.vel.length(),1),-1,1)),8,dt)];
  const t=f.dest?PLACE(f.dest):FD,r=Sim.approach(s,t),near=r.to>-t.L&&r.to<3200&&Math.abs(r.x)<900&&Math.abs(r.turn)<1.2;
  f.ils=near?{lx:Math.atan2(r.x,Math.max(60,r.go+t.L*.6))/.0436,gs:r.go>40?(Math.atan2(r.h,r.go)-Math.atan(t.slope||Math.tan(Sim.SLOPE)))/.0122:null,km:(Math.max(0,r.to)/1000).toFixed(1),name:t===FD?'ILS 25':'ILS'}:null;
  /* nothing here ends a flight: the sea bounces you back up, walls turn you aside, and the ground sets you upright */
  const G=World.ground(s.pos.x,s.pos.z),h=s.pos.y-G.y,v=Math.hypot(s.vel.x,s.vel.z);
  if(G.kind==='sea'&&h<2.4)return lift();
  if(h<2.1||s.ground){const soft=G.run&&s.hit<4&&Math.abs(s.bank)<.4&&Math.abs(s.pitch)<.4&&s.gear>.6;if(!soft||v<(s.auto?10:9)&&s.thr<.5)return settle(Math.min(v,24))}
  if(!s.auto&&!s.ground){const o=World.push(s.pos.x,s.pos.z,6,s.pos.y-1,1.2);if(o.hit){const tx=-o.nz,tz=o.nx,q=Math.sin(s.heading)*tx-Math.cos(s.heading)*tz<0?-1:1;f.pos.set(o.x+o.nx,s.pos.y+.5,o.z+o.nz);level(Math.atan2(tx*q+o.nx*.35,-(tz*q+o.nz*.35)),76,.10);show(s)}}
  if(s.pos.length()>3300)return pilot('You flew a long way out, so the autopilot is bringing you back.');
  if(!s.ground&&!s.auto&&now-lastInput>90)return pilot('The autopilot has taken over again.');
  if(now>coachAt)say(s.mix<=.15?'The engine is off. Push the red lever back up to restart it.':s.auto?'Landing at '+NAME(f.dest)+'.':s.stall>.5?'Getting slow. Let the nose drop and add power.':s.ground&&s.thr>.5?(touch?'Pull the pad down to lift off.':'Hold the down arrow to lift off.'):'',0);Deck.sync(s)}
/* driving: over the grass and the paths, round the trees, never into the sea */
function drive(dt,brake,th){const s=sim;if(th>0)return lift();const gas=-ctl.y,want=brake?0:gas>0?gas*15:gas*6,ease=Math.abs(dr.v)>15.5?11:brake||want*dr.v<0?13:gas?7:5;dr.v+=clamp(want-dr.v,-ease*dt,ease*dt);
  const turn=ctl.x+ctl.r,rate=turn*1.15*Math.min(1,(Math.abs(dr.v)+1.6)/5)/(1+Math.max(0,Math.abs(dr.v)-10)*.05)*(dr.v<-.3?-1:1);f.heading=wrap(f.heading+rate*dt);
  const g=World.ground(f.pos.x,f.pos.z),y0=g.y,sx=Math.sin(f.heading)*dr.v*dt,sz=-Math.cos(f.heading)*dr.v*dt;let x=f.pos.x+sx,z=f.pos.z+sz;
  const H=World.height,dry=(a,b)=>{const q=H(a,b);return q>1||q>y0};if(!dry(x,z)){if(dry(f.pos.x+sx,f.pos.z))z=f.pos.z;else if(dry(f.pos.x,f.pos.z+sz))x=f.pos.x;else{x=f.pos.x;z=f.pos.z}dr.v*=Math.exp(-4*dt)}
  const o=World.push(x,z,6.2,f.pos.y,1.5);if(o.hit&&dry(o.x,o.z)){x=o.x;z=o.z;dr.v*=Math.exp(-2.5*dt)}else if(o.hit){x=f.pos.x;z=f.pos.z;dr.v=0}
  const fx=Math.sin(f.heading),fz=-Math.cos(f.heading),hc=H(x,z),hf=H(x+fx*3,z+fz*3),hb=H(x-fx*3,z-fz*3),hr=H(x-fz*2.5,z+fx*2.5),hl=H(x+fz*2.5,z-fx*2.5),y=Math.max(hc,(hf+hb)/2,(hr+hl)/2)+1.17;
  f.pos.set(x,f.pos.y>y+.6?Math.max(y,f.pos.y-14*dt):damp(f.pos.y,y,14,dt),z);f.pitch=damp(f.pitch,clamp(Math.atan2(hf-hb,6),-.5,.5),7,dt);f.bank=damp(f.bank,clamp(Math.atan2(hl-hr,5),-.4,.4),7,dt);put();s.vel.set(fx*dr.v,0,fz*dr.v);s.ground=1;s.hit=0;s.tas=Math.abs(dr.v);
  s.thr=damp(s.thr,.12+.25*Math.abs(gas),5,dt);s.flapSet=0;s.flap=Math.max(0,s.flap-8*dt);s.brake=brake?1:0;f.rpm=damp(f.rpm,900+Math.abs(gas)*900,3,dt);s.rpm=f.rpm;f.ias=Math.abs(dr.v)*Sim.KT;f.vs=damp(f.vs,0,5,dt);f.stickX=damp(f.stickX,ctl.x,8,dt);f.stickY=damp(f.stickY,ctl.y*.4,8,dt);s.rud=f.stickX;f.turn=damp(f.turn,rate,5,dt);f.slip=0;f.hand3d=false;f.ils=null;
  /* name whatever you have stopped beside */
  let n=null,bd=1e9;if(g.isle)Items.spots[g.isle.key].forEach((p,i)=>{const d=Math.hypot(p.x-x,p.z-z)-p.r;if(d<bd){bd=d;n=i}});dr.tall=damp(dr.tall||0,bd<22&&g.isle?clamp(Items.spots[g.isle.key][n].top*.34-2,0,10):0,1.6,dt);
  const sign=bd<15&&S.islandSigns&&S.islandSigns[g.isle.key]&&S.islandSigns[g.isle.key][n];
  if(sign&&now-dr.since>2.5)say(sign,0);else if(now>coachAt)say('',0);Deck.sync(s)}
/* the climb away: always clears what is ahead */
function climb(dt){const s=sim,u=rise;u.v=Math.min(39,u.v+11*dt);const fx=Math.sin(f.heading),fz=-Math.cos(f.heading);let need=World.top(f.pos.x,f.pos.z)+38;for(let d=15;d<170;d+=14)need=Math.max(need,World.top(f.pos.x+fx*d,f.pos.z+fz*d)+14);
  const low=f.pos.y-Math.max(0,World.height(f.pos.x,f.pos.z)),vy=u.v<14&&low<2.5?0:clamp((need-f.pos.y)*.8,2,20);u.vy=damp(u.vy,vy,3,dt);const wall=f.pos.y<need-12?clamp(1-(need-f.pos.y-20)/60,.25,1):1;
  f.heading=wrap(f.heading+ctl.x*.5*dt*(low>3?1:.3));f.pos.x+=fx*u.v*wall*dt;f.pos.z+=fz*u.v*wall*dt;const g=Math.max(0,World.height(f.pos.x,f.pos.z))+1.17;f.pos.y=Math.max(g,f.pos.y+u.vy*dt);const o=World.push(f.pos.x,f.pos.z,6,f.pos.y,1.5);if(o.hit){f.pos.x=o.x;f.pos.z=o.z}
  f.pitch=damp(f.pitch,clamp(Math.atan2(u.vy,u.v*wall)*.85,0,.5),4,dt);f.bank=damp(f.bank,low>4?ctl.x*.4:0,4,dt);put();s.vel.set(fx*u.v,u.vy,fz*u.v);s.ground=low<2?1:0;s.thr=damp(s.thr,1,4,dt);s.tas=u.v;f.ias=u.v*Sim.KT;f.rpm=damp(f.rpm,2650,3,dt);s.rpm=f.rpm;f.vs=damp(f.vs,u.vy,5,dt);f.stickX=damp(f.stickX,ctl.x,8,dt);f.stickY=damp(f.stickY,.35,5,dt);f.hand3d=false;f.ils=null;lastInput=now;
  if(f.pos.y>need-1.5&&u.v>34){rise=null;sim.gearSet=0;level(f.heading,80,.05);show(s);say(touch?'You have control.':'You have control. Pick any island on the map to land there.',4)}Deck.sync(s)}
/* the levers: dragged in the cockpit, tapped on a phone, or worked with keys */
function lever(id,v){if(active)return;take();if(f.mode!=='hand'||rise)return;lastInput=now;
  if(dr.on){if(id==='throttle'&&v>.55)lift();else if(id==='gear')say('The wheels stay down while you are on the ground.',3);if(id!=='brake'&&id!=='mix')return}
  if(sim.auto&&id!=='trim'){sim.auto=null;f.dest=null;say('You have control.',3)}
  if(id==='throttle')sim.thr=clamp(v,0,1);else if(id==='mix')sim.mix=dr.on?1:clamp(v,0,1)<.12?0:clamp(v,0,1);else if(id==='flap')sim.flapSet=clamp(Math.round(v*3),0,3);else if(id==='gear')sim.gearSet=v>.5?1:0;else if(id==='trim')sim.trim=clamp(v,-.12,.24);else if(id==='brake')pad.brake=v;Deck.sync(sim)}
const KEY={KeyG:()=>lever('gear',sim.gearSet?0:1),BracketRight:()=>lever('flap',(sim.flapSet+1)/3),BracketLeft:()=>lever('flap',(sim.flapSet-1)/3),KeyP:()=>pilot('The autopilot has the aircraft.')};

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
let dirty=0,sit=0;
function lens(dt){const asp=W/H;let v=view==='cockpit'?clamp(2*Math.atan(.50/Math.max(asp,.7))*57.3,50,66):40;if(asp<.95&&view!=='cockpit')v=52;if(view==='cockpit')v+=sit*(asp<1?2:7);
  const open=active?UI.cover():{x:0,y:0};shift=damp(shift,open.x,5,dt||1);lens.y=damp(lens.y||0,open.y,5,dt||1);
  for(const c of[cam,cam2]){c.fov=v;c.aspect=asp;c.setViewOffset(W,H,shift*W/2,lens.y*H/2,W,H);c.updateProjectionMatrix()}}

/* ---------- camera ---------- */
const plane=new T.Object3D(),EYE=V(0,.735,-.02),chase=V(0,0,0);let chaseInit=false;
function aim(dt){plane.position.copy(f.pos);plane.rotation.set(f.pitch,-f.heading,-f.bank,'YXZ');plane.updateMatrixWorld();
  let ty=look.tx,tx=look.ty;if(active&&f.mode==='orbit')ty+=-1.45,tx+=.035;else if(f.mode==='warp')ty+=-.12;
  if(dr.on&&!down&&Math.abs(dr.v)>4){look.tx=damp(look.tx,0,1.2,dt);look.ty=damp(look.ty,0,1.2,dt)}
  look.x=damp(look.x,ty,active?2.2:6,dt);look.y=damp(look.y,tx,6,dt);
  sit=damp(sit,flying()?1:0,2.5,dt);const rum=f.mode==='hand'&&sim.ground?Math.min(1,sim.tas/30)*.0016:0;
  cam2.position.copy(EYE).add(V((f.mode==='hand'?0:f.stickX*.012)+f.bank*.015,Math.sin(now*9)*.0006+sit*.045+Math.sin(now*61)*rum,0));cam2.rotation.set(-.165-sit*.085+look.y+Math.sin(now*.43)*.0016,-look.x+Math.sin(now*.31)*.0022,0,'YXZ');cam2.updateMatrixWorld();
  if(view==='cockpit'){cam.matrixAutoUpdate=false;cam.matrix.multiplyMatrices(plane.matrixWorld,cam2.matrixWorld);cam.matrix.decompose(cam.position,cam.quaternion,cam.scale);cam.updateMatrixWorld(true);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();chaseInit=false}
  else{cam.matrixAutoUpdate=true;const on=dr.on?1:0,a=f.heading+look.x*1.6+(on?.16:.42)+(active?-.75:0),e=(on?.25:.20)-look.y*1.1,r=active?17:on?25+(dr.tall||0)*1.4:15;const p=f.pos.clone().add(V(-Math.sin(a)*Math.cos(e)*r,Math.sin(e)*r+.6,Math.cos(a)*Math.cos(e)*r));if(!chaseInit){chase.copy(p);chaseInit=true}
    const gy=World.height(p.x,p.z)+1.2;if(p.y<gy)p.y=gy;if(f.mode==='warp')chase.copy(p);else chase.lerp(p,1-Math.exp(-6*dt));cam.position.copy(chase);const at=f.pos.clone().addScaledVector(fwd(f.heading),4);if(on)at.y+=3.4+(dr.tall||0);if(active&&warp)at.lerp(V(warp.I.x,60,warp.I.z),.06);cam.up.set(-Math.sin(-f.bank*.25),1,0);cam.up.set(0,1,0);cam.lookAt(at);cam.updateMatrixWorld()}
  cam.updateMatrixWorld()}

/* ---------- drawing one frame ---------- */
const tmp=V(0,0,0),m3=new T.Matrix4();
function draw(dt){const inC=view==='cockpit',ub=inC?1:0;own.group.visible=!inC;own.group.position.copy(f.pos);own.group.quaternion.copy(plane.quaternion);own.prop.rotation.z+=dt*(3+f.rpm*.016);own.disc.material.uniforms.on.value=f.rpm<300?0:1;if(!inC)own.pose({flap:sim.flap,gear:sim.gear,sx:f.stickX,sy:f.stickY,rud:sim.rud});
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
function pickAt(e){if(view!=='cockpit')return null;const r=canvas.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);rc.setFromCamera(mp,cam2);const h=rc.intersectObjects(cock.pick,false)[0];if(!h)return null;const u=h.object.userData;return u.fox?'fox':u.lever?'lever:'+u.lever:cock.mapPick(h.uv.x,h.uv.y)}
/* turn the pointer's place on the screen into a lever position */
const l0=V(0,0,0),l1=V(0,0,0);let grab=null;
function pull(e){const r=canvas.getBoundingClientRect();if(grab.id==='trim'){lever('trim',grab.v-(e.clientY-grab.y)*.0011);return}const L=cock.levers[grab.id],pr=(o,y)=>{o.set(L.x,y,.05);L.v.parent.localToWorld(o).project(cam2);return(-o.y*.5+.5)*r.height+r.top},a=pr(l0,L.y0),b=pr(l1,L.y1);lever(grab.id,(e.clientY-a)/(b-a))}
/* quiet labels that sit on the islands ahead */
const PLACES=World.islands.concat({key:'field',x:FD.x,z:FD.z,up:30}),lp=V(0,0,0);function labels(){const r=canvas.clientWidth,hh=canvas.clientHeight,F=UI.label('fox');let fx=-999,fy=-999;if(F){lp.set(0,1230,0).applyMatrix4(cock.fox.matrixWorld).project(cam2);fx=(lp.x*.5+.5)*r;fy=(-lp.y*.5+.5)*hh;const on=!active&&view==='cockpit'&&(f.mode==='free'||f.mode==='hand'&&f.pos.y>90)&&lp.z<1&&fx>20&&fx<r-20;F.classList.toggle('in',on);F.tabIndex=on?0:-1;if(on)F.style.transform=`translate(${fx.toFixed(1)}px,${fy.toFixed(1)}px)`;else fx=-999}
  for(const I of PLACES){const el=UI.label(I.key);if(!el)continue;const d=Math.hypot(I.x-f.pos.x,I.z-f.pos.z);lp.set(I.x,I.up||82,I.z).project(cam);const x=(lp.x*.5+.5)*r,y=(-lp.y*.5+.5)*hh,ok=!active&&(f.mode==='free'||f.mode==='hand'&&f.pos.y>45&&!sim.auto)&&(Math.abs(x-fx)>150||Math.abs(y-fy+30)>70)&&lp.z<1&&d>190&&d<(I.up?3200:1500)&&x>60&&x<r-90&&y>34&&y<hh*(view==='cockpit'?.60:.9);el.classList.toggle('in',ok);if(ok){el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;el.lastChild.textContent=(d/1000).toFixed(1)+' km'}}}
canvas.addEventListener('pointerdown',e=>{const k0=!active&&pickAt(e);if(k0&&k0.startsWith('lever:')){grab={id:k0.slice(6),y:e.clientY,v:sim.trim};canvas.setPointerCapture(e.pointerId);if(grab.id==='gear'){lever('gear',sim.gearSet?0:1)}else pull(e);return}down={x:e.clientX,y:e.clientY,lx:look.tx,ly:look.ty,m:0};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(grab){if(grab.id!=='gear')pull(e);canvas.style.cursor='grabbing';return}if(down){const dx=e.clientX-down.x,dy=e.clientY-down.y;down.m=Math.max(down.m,Math.hypot(dx,dy));if(down.m>6){look.tx=clamp(down.lx-dx*.0032,-1.9,1.9);look.ty=clamp(down.ly+dy*.0026,-.55,.6);canvas.style.cursor='grabbing'}}else{hover=pickAt(e);canvas.style.cursor=hover?'pointer':'grab';UI.hover(hover)}});
const up=e=>{if(grab){grab=null;canvas.style.cursor='pointer';return}if(down&&down.m<=6&&e.type==='pointerup'){const k=pickAt(e);if(k==='fox')fox();else if(k&&k.startsWith('land:'))landAt(k.slice(5))}if(down&&down.m>6&&!dr.on){look.tx=look.ty=0}down=null;canvas.style.cursor='grab'};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('pointerleave',()=>{hover=null;UI.hover(null)});
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;if(e.code==='Escape'){UI.escape();return}
  if(active)return;if(/^(Arrow|Key[WASDQERFB]$|Page|Comma|Period)/.test(e.code)){if(!keys[e.code]&&f.mode!=='hand'){if((f.mode==='free'||flying())&&!/^(Key[FB]|Comma|Period)/.test(e.code))take()}keys[e.code]=true;if(/^(Arrow|Page)/.test(e.code))e.preventDefault()}if(e.repeat)return;if(e.code==='KeyC')toggleView();else if(KEY[e.code]){if(flying()||/KeyG|Bracket/.test(e.code))KEY[e.code]()}});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
/* the fox pushes its head down, the way it grips a phone, then opens its story */
let foxT=0;function fox(){if(foxT)return;cock.tapFox(now);foxT=setTimeout(()=>{foxT=0;UI.story()},calm?60:720)}
function go(k){if(!KEYS.includes(k))return;say('');const fl=flying();const n=active!==k;active=k;look.tx=look.ty=0;if(fl)tour(k);else if(n)flyTo(k);UI.open(k)}
/* the reader has scrolled into another chapter */
function track(k){if(k&&k!==active){active=k;flyTo(k)}}
function close(){active=null;if(f.mode!=='free'){f.mode='free';lastInput=-99}UI.shut()}
function toggleView(){view=view==='cockpit'?'outside':'cockpit';look.tx=look.ty=0;UI.view(view)}
window.Flight={mapAt(x,z){const m=cock.pick[0],r=canvas.getBoundingClientRect(),u=(350+x*.245)/1024-.5,v=.5-(294+z*.245)/588,o=V(u*.33,v*.1895,0);m.localToWorld(o).project(cam2);return[(o.x*.5+.5)*r.width+r.left,(-o.y*.5+.5)*r.height+r.top]},where(id){const r=canvas.getBoundingClientRect(),L=cock.levers[id],q=y=>{const o=V(L.x,y,.02);L.v.parent.localToWorld(o).project(cam2);return[(o.x*.5+.5)*r.width+r.left,(-o.y*.5+.5)*r.height+r.top]},a=q(L.y0),b=q(L.y1);return[(a[0]+b[0])/2,a[1],b[1]]},go,fox,track,close,toggleView,take,landAt,pilot,lever,pad,say,sim,dr,get flying(){return flying()},steer(k,on){keys[k]=on},paused:false,state:f,get active(){return active}};

/* ---------- start ---------- */
async function start(){
  try{await Promise.all([document.fonts.load('400 20px Montserrat'),document.fonts.load('600 20px Montserrat')])}catch(e){}
  World.build(world);own=Aircraft.build(false);world.add(own.group);cock=Aircraft.cockpit(cabin,S);
  const es=new T.Scene();es.add(World.skyMesh(false));const pm=new T.PMREMGenerator(renderer);const env=pm.fromScene(es,0,.1,100).texture;world.environment=env;cabin.environment=env;world.environmentIntensity=.75;cabin.environmentIntensity=.95;
  quality();lens(0);new ResizeObserver(()=>{size();lens(0)}).observe(canvas);
  const h=location.hash.slice(1);if(KEYS.includes(h))go(h);addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(KEYS.includes(k)&&k!==active)go(k)});
  if(Q.has('t'))Flight.info=renderer.info,Flight.skip=n=>{for(let i=0;i<n*30;i++){now+=1/30;World.time.value=now;fly(1/30);lens(1/30);aim(1/30)}};
  let last=performance.now(),sum=0,cnt=0,n=0;const shotT=Q.has('t')?+Q.get('t'):null;
  if(shotT!=null){for(let i=0;i<shotT*30;i++){now+=1/30;World.time.value=now;fly(1/30);aim(1/30);lens(1/30)}}
  function frame(t){requestAnimationFrame(frame);if(Flight.paused||document.hidden){last=t;return}if(active&&f.mode==='orbit'&&t-last<30)return;const raw=Math.max(.001,(t-last)/1000);last=t;const dt=Math.min(raw,flying()?.12:.05);now+=dt;World.time.value=now;fly(dt);lens(dt);aim(dt);draw(dt);labels();if(n%6===0)UI.data(f);
    if(n===2){document.documentElement.classList.add('on');UI.ready()}
    if(++n>40&&raw<.4){sum+=raw;if(++cnt>=45){const fps=cnt/sum;sum=cnt=0;if(fps<36&&tier<4&&!Q.has('q')){tier++;quality();n=20}}}}
  requestAnimationFrame(frame)}
start();
})();
