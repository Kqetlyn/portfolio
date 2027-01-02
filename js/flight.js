/* How the aircraft flies: lift, drag, thrust, stall, wheels and brakes.
   The numbers are typical of a four-seat, high-wing light aircraft. Nose points to -z. */
(function(){
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const Sim=window.Sim={KT:1.944,FT:3.281,FLAPS:[0,10,20,30]};
const MASS=1040,AREA=16.2,SPAN=11,CHORD=1.49,G=9.81,RHO=1.21,I3=V(1825,2667,1285);   // pitch, yaw, roll inertia
/* wheels, and the belly if they are still up: [x, y, z, spring, damper, brakes, steers] */
const WHEELS=[[0,-1.25,-1.75,36000,3600,0,1],[-1.25,-1.25,.42,62000,7200,1,0],[1.25,-1.25,.42,62000,7200,1,0]],BELLY=[[0,-.52,-1.9,90000,9000,0,0],[-.3,-.52,.9,90000,9000,0,0],[.3,-.52,.9,90000,9000,0,0]];
Sim.fresh=()=>({pos:V(0,150,0),vel:V(0,0,-45),q:new T.Quaternion(),w:V(0,0,0),thr:.6,pow:.6,mix:1,rpm:2300,flapSet:0,flap:0,gearSet:0,gear:0,trim:0,brake:0,sx:0,sy:0,rud:0,alpha:0,beta:0,tas:45,load:1,ground:0,wheels:0,stall:0,thrust:0,hit:0,heading:0,pitch:0,bank:0,vs:0,wind:V(0,0,0)});
const lift=(a,fl,el)=>.31+5.14*a+.022*fl+.43*el;
/* the trim that holds this angle of attack with hands off */
const trimFor=(a,fl)=>(.89*a+.015+.0016*fl)/1.28;
/* point the aircraft along a heading and settle it in steady flight at this speed and climb angle */
Sim.settle=(s,pos,heading,kt,climb,fl,gear)=>{const v=kt/Sim.KT;s.pos.copy(pos);s.flap=Sim.FLAPS[s.flapSet=fl];s.gear=s.gearSet=gear;s.w.set(0,0,0);s.brake=s.sx=s.sy=s.rud=0;s.mix=1;
  const cl=MASS*G*Math.cos(climb)/(.5*RHO*v*v*AREA);let a=0;for(let i=0;i<9;i++)a=(cl-.31-.022*s.flap+.43*trimFor(a,s.flap)*1)/5.14;s.trim=trimFor(a,s.flap);
  const d=.5*RHO*v*v*AREA*drag(cl,s.flap,gear,1),need=d+MASS*G*Math.sin(climb);s.thr=s.pow=clamp(need/thrustMax(v),.02,1);
  s.q.setFromEuler(new T.Euler(climb+a,-heading,0,'YXZ'));s.vel.set(Math.sin(heading)*Math.cos(climb),Math.sin(climb),-Math.cos(heading)*Math.cos(climb)).multiplyScalar(v).add(s.wind);attitude(s)};
const drag=(cl,fl,gear,ge)=>.031+.054*cl*cl*ge+fl*fl*.000035+fl*.0009+gear*.012,thrustMax=v=>2750*(1-clamp(v,0,110)*.0086);
const f3=V(0,0,0),u3=V(0,0,0),r3=V(0,0,0),vb=V(0,0,0),qi=new T.Quaternion(),F=V(0,0,0),M=V(0,0,0),tq=V(0,0,0),p=V(0,0,0),pv=V(0,0,0),dq=new T.Quaternion();
function attitude(s){f3.set(0,0,-1).applyQuaternion(s.q);u3.set(0,1,0).applyQuaternion(s.q);r3.set(1,0,0).applyQuaternion(s.q);s.heading=Math.atan2(f3.x,-f3.z);s.pitch=Math.asin(clamp(f3.y,-1,1));s.bank=Math.atan2(-r3.y,u3.y)}
Sim.attitude=attitude;
/* c = {x,y,r}: stick right, stick back, right rudder, each -1 to 1 */
Sim.step=function(s,c,dt,ground){const n=Math.max(1,Math.ceil(dt*240)),h=dt/n;for(let i=0;i<n;i++)sub(s,c,h,ground)};
function sub(s,c,dt,ground){
  s.sx=damp(s.sx,c.x,5,dt);s.sy=damp(s.sy,c.y,c.y?3.2:6,dt);s.rud=damp(s.rud,c.r,5,dt);
  s.pow=damp(s.pow,s.mix>.15?s.thr:0,1.6,dt);const ft=Sim.FLAPS[s.flapSet];s.flap+=clamp(ft-s.flap,-5*dt,5*dt);s.gear+=clamp(s.gearSet-s.gear,-.28*dt,.28*dt);
  attitude(s);qi.copy(s.q).invert();vb.copy(s.vel).sub(s.wind).applyQuaternion(qi);
  const u=-vb.z,v=vb.x,w=-vb.y,va=Math.hypot(u,v,w),V0=Math.max(va,6),Q=.5*RHO*va*va,a=Math.atan2(w,Math.max(u,.5)),b=va>2?Math.asin(clamp(v/V0,-1,1)):0;
  s.alpha=a;s.beta=b;s.tas=va;const P=-s.w.z,Qr=s.w.x,R=-s.w.y;
  /* controls get heavier as the air gets faster; holding the stick slowly trims the load away */
  const feel=clamp(Math.pow(38/V0,2),.28,1.15);if(!s.ground&&Math.abs(s.hy||0)>.05&&(s.help||c.y))s.trim=clamp(s.trim+(s.help&&!s.auto?s.hy*.05:c.y*.022)*dt*feel,-.12,.24);
  let sx=s.sx,sy=s.sy;
  /* steady hands: the keys choose an attitude, and the stick moves by itself to hold it */
  if(s.help&&!s.ground&&!s.auto){if(s.ref==null)s.ref=s.pitch,s.ri=0;s.ref=clamp(s.ref+c.y*.095*dt,s.pitch-.10,s.pitch+.10);s.ref=clamp(s.ref,-.30,.30);if(s.stall>.9&&a>.24)s.ref-=.35*dt;const hh=s.pos.y-ground.y-1.25;if(ground.run&&hh<8&&s.thr<.25&&s.vel.y<-(.5+hh*.25))s.ref=Math.min(s.ref+.075*dt,.13);
    const e=s.ref-s.pitch;s.ri=clamp(s.ri+e*dt*1.6,-.8,.8);sy=clamp(e*6+s.ri-s.w.x*1.6,-1,1);
    if(!c.x){const g=Math.abs(s.bank)<.12?-s.bank*1.6:0;sx=clamp(g+s.w.z*.5,-.5,.5)}s.hx=sx;s.hy=sy}else{s.ref=null;s.hx=s.sx;s.hy=s.sy}
  if(!s.ground){if(sx*s.bank>0)sx*=1-sm(.7,1.05,Math.abs(s.bank));if(sy*s.pitch>0)sy*=1-sm(.3,.6,Math.abs(s.pitch))}
  const el=s.trim+sy*.15*feel,da=sx*.20,dr=s.rud*.22-b*.15*0;
  /* lift grows with angle of attack until the wing stalls */
  const crit=.285-s.flap*.0012,st=sm(crit-.015,crit+.085,a);s.stall=damp(s.stall,sm(crit-.075,crit-.02,a)*(va>12?1:0),9,dt);
  const hg=Math.max(.6,s.pos.y-ground.y+.6),gk=Math.pow(16*hg/SPAN,2),ge=.35+.65*gk/(1+gk);
  let cl=lift(a,s.flap,-el)+.5*CHORD/V0*3.9*Qr;cl=(1-st)*cl+st*1.05*Math.sin(2*a);if(a<-.2)cl=Math.max(cl,-.9);
  const cd=drag(cl,s.flap,s.gear,ge)+st*.35+Math.abs(b)*.15,cy=-.45*b+.187*dr;
  s.thrust=s.pow*thrustMax(va)-(s.pow<.08?90:0);const idle=s.mix>.15?.045:0;s.thrust+=idle*700*(1-va/60);
  const L=Q*AREA*cl,D=Q*AREA*cd,ca=Math.cos(a),sa=Math.sin(a);
  F.set(Q*AREA*cy,L*ca+D*sa,-(s.thrust+L*sa-D*ca)).applyQuaternion(s.q);s.load=L/(MASS*G);
  const k2=SPAN/2/V0,kc=CHORD/2/V0;
  const Cm=-.015-.89*a+1.28*el-.0016*s.flap-12.4*kc*Qr-st*.12,Cl=-.075*b-.47*k2*P+.08*k2*R+.178*da*(1-st*.6)+.0147*dr+st*.012*Math.sin(s.pos.x*.05),Cn=.065*b-.03*k2*P-.115*k2*R+.066*dr-.010*da;
  M.set(Cm*Q*AREA*CHORD,-Cn*Q*AREA*SPAN,-Cl*Q*AREA*SPAN);
  F.y-=MASS*G;
  /* wheels, as springs and tyres */
  let on=0,sink=0;const pts=s.gear>.6?WHEELS:BELLY,belly=s.gear<=.6;
  if(s.pos.y-ground.y<2.6)for(const[x,y,z,k,cc,br,steer]of pts){p.set(x,y,z).applyQuaternion(s.q);const dep=ground.y-(s.pos.y+p.y);if(dep<=0)continue;
    pv.copy(s.w).cross(tq.set(x,y,z)).applyQuaternion(s.q).add(s.vel);const N=Math.max(0,k*dep-cc*pv.y);if(!N)continue;on++;sink=Math.max(sink,-pv.y);
    const gs=Math.hypot(s.vel.x,s.vel.z),ang=s.heading+(steer?clamp(c.x+c.r,-1,1)*.42/(1+gs*.24):0),fx=Math.sin(ang),fz=-Math.cos(ang),vf=pv.x*fx+pv.z*fz,vl=-pv.x*fz+pv.z*fx;
    const mu=belly?.42:ground.soft?.09:.018,bk=belly?0:br*s.brake*.46,ff=-(mu+bk)*N*clamp(vf/.35,-1,1),fl=-clamp(vl*(belly?1200:5200),-(belly?.4:.55)*N,(belly?.4:.55)*N);
    tq.set(ff*fx-fl*fz,N,ff*fz+fl*fx);F.add(tq);p.cross(tq).applyQuaternion(qi);M.add(p)}
  if(on&&!s.ground)s.hit=Math.max(s.hit,-s.vel.y);s.wheels=on;s.air=on?0:(s.air||0)+dt;s.ground=on?1:s.air>.4?0:s.ground;
  s.vel.addScaledVector(F,dt/MASS);s.w.x+=M.x/I3.x*dt;s.w.y+=M.y/I3.y*dt;s.w.z+=M.z/I3.z*dt;s.w.clampLength(0,3);
  s.pos.addScaledVector(s.vel,dt);dq.set(s.w.x*dt/2,s.w.y*dt/2,s.w.z*dt/2,0);dq.premultiply(s.q);s.q.set(s.q.x+dq.x,s.q.y+dq.y,s.q.z+dq.z,s.q.w+dq.w).normalize();
  s.vs=damp(s.vs,s.vel.y,6,dt);s.rpm=damp(s.rpm,s.mix>.15?680+s.pow*(1560+va*8.5):va*9,3,dt)}

/* Where you are compared with the runway: metres to the threshold, metres right of the centreline, metres above the 3.5 degree path */
Sim.SLOPE=3.5*Math.PI/180;
Sim.approach=(s,f)=>{const dx=s.pos.x-f.x,dz=s.pos.z-f.z,al=dx*Math.sin(f.a)-dz*Math.cos(f.a),x=dx*Math.cos(f.a)+dz*Math.sin(f.a),h=s.pos.y-f.y-1.25,aim=-f.L/2+(f.aim||75),go=aim-al;return{al,x,h,to:-f.L/2-al,go,off:h-Math.max(0,go)*(f.slope||Math.tan(Sim.SLOPE)),turn:Math.atan2(Math.sin(f.a-s.heading),Math.cos(f.a-s.heading))}};
/* an autoland that moves the same stick, throttle, flaps and brakes you do */
Sim.autoland=function(s,f,c,dt){const r=Sim.approach(s,f),kt=s.tas*Sim.KT,m=s.auto||(s.auto={ip:0,it:s.thr,t:0});m.t+=dt;
  s.gearSet=1;if(r.go<1500)s.flapSet=Math.max(s.flapSet,2);if(r.go<950)s.flapSet=3;
  const gs=Math.hypot(s.vel.x,s.vel.z);
  if(s.ground){s.thr=damp(s.thr,0,6,dt);c.y=clamp((.03-s.pitch)*3,0,.25);c.x=0;c.r=clamp((r.turn*2.6-clamp(r.x*.045,-.25,.25)*2.2+s.w.y*.9),-1,1);s.brake=f.slope?(s.wheels>1?1:0):s.wheels===3&&r.al>-160?.55:0;return}
  const track=Math.atan2(s.vel.x,-s.vel.z),te=Math.atan2(Math.sin(f.a-track),Math.cos(f.a-track)),hc=te-clamp(r.x*.011,-.5,.5),low=r.h<7,bk=clamp(hc*1.5,low?-.1:-.42,low?.1:.42);
  c.x=clamp((bk-s.bank)*2.4+s.w.z*.55,-1,1);c.r=clamp(-s.beta*-1.2+(low?r.turn*1.5:0),-.6,.6);
  const flare=r.h<(f.slope?9:7.5)&&r.go<260,want=flare?-(.28+r.h*.27):-gs*(f.slope||Math.tan(Sim.SLOPE))-clamp(r.off*.16,-2.2,2.2),e=want-s.vel.y;m.ip=clamp(m.ip+e*dt*(flare?.10:.025),-.25,.25);
  const pt=clamp(s.pitch+(0),-1,1),goal=clamp(m.ip+e*(flare?.07:.045)+(flare?.075:0),-.16,.17);c.y=clamp((goal-pt)*3.4-s.w.x*1.5,-.8,.9);
  const vt=flare?0:r.go<950?60:72;if(flare)s.thr=damp(s.thr,0,1.6,dt);else{const ev=vt-kt;m.it=clamp(m.it+ev*dt*.005,0,1);s.thr=damp(s.thr,clamp(m.it+ev*.035,0,1),2,dt)}s.brake=0};
})();
