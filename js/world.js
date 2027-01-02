/* The world outside: sky, sea, islands, trees, buildings, clouds, balloons. */
(function(){
const T=THREE, W=window.World={};
/* ---------- random and noise ---------- */
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v}
const fbm=(x,y)=>noise(x,y)*.5+noise(x*2.1+9,y*2.1)*.25+noise(x*4.3,y*4.3+5)*.125;
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
W.rng=rng;W.smooth=smooth;

/* ---------- shared sky, used by the dome, the sea and the fog ---------- */
W.sun=new T.Vector3(-.74,.165,-.66).normalize();
W.time={value:0};
const SKY=W.SKY=`
uniform vec3 uSun;
vec3 skyCol(vec3 d){
  float h=clamp(d.y,0.,1.), mu=clamp(dot(d,uSun),0.,1.), az=clamp(dot(normalize(d.xz+1e-5),normalize(uSun.xz))*.5+.5,0.,1.);
  vec3 hor=mix(vec3(.27,.27,.37),vec3(.92,.47,.22),pow(az,2.6));
  vec3 c=mix(vec3(.022,.066,.175),vec3(.115,.195,.345),exp(-h*3.6));
  c=mix(c,hor,exp(-h*8.5)*.94);
  c+=vec3(1.,.56,.27)*(pow(mu,6.)*.10+pow(mu,40.)*.34)+vec3(1.,.74,.46)*pow(mu,260.)*.9;
  return c;
}
vec3 sunDisc(vec3 d){
  float a=degrees(acos(clamp(dot(d,uSun),-1.,1.)));
  return vec3(1.,.80,.55)*((1.-smoothstep(.95,1.15,a))*24.+exp(-a*a*.09)*1.1);
}`;
const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
W.skyMesh=function(disc){
  const m=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
    uniforms:{uSun:{value:W.sun}},
    vertexShader:`varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader:SKY+`varying vec3 v;void main(){vec3 d=normalize(v);vec3 c=skyCol(d)${disc?'+sunDisc(d)':''};
      if(d.y<0.)c=mix(c,vec3(.05,.08,.12),1.-smoothstep(-.25,0.,d.y));gl_FragColor=vec4(c,1.);}`}));
  m.frustumCulled=false;m.renderOrder=-10;return m};

/* ---------- islands: one for each section ---------- */
const KEYS=W.KEYS=['about','skills','projects','experience','activities','goals'];
W.RING=900;
const SCALE=3200;              // size of the mapped sea, in metres
W.islands=KEYS.map((k,i)=>{const a=-i/KEYS.length*Math.PI*2+.15;
  return{key:k,i,a,x:Math.sin(a)*W.RING,z:-Math.cos(a)*W.RING,R:[205,185,215,200,195,190][i],seed:i*13.7+3,
    hill:a+Math.PI*(.25+.5*hash(i,3)) ,hh:28+22*hash(i,8)}});
/* a grass landing strip on each island, on the side away from the hill */
for(const s of W.islands){const ux=-Math.cos(s.hill),uz=-Math.sin(s.hill),o=s.R*.5;s.strip={key:s.key,x:s.x+ux*o,z:s.z+uz*o,y:6,L:260,W:18,aim:30,slope:.083,ux,uz,a:Math.atan2(-uz,-ux)}}
const onStrip=(t,x,z)=>{const dx=x-t.x,dz=z-t.z,s=Math.sin(t.a),c=Math.cos(t.a);return[dx*s-dz*c,dx*c+dz*s]};W.onStrip=onStrip;
/* how close this spot is to the path that loops past everything: 1 on it, 0 away from it */
W.path=(s,x,z)=>{const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz),q=Math.acos(Math.max(-1,Math.min(1,(dx*s.strip.ux+dz*s.strip.uz)/Math.max(d,1))));return q>2.35?0:1-smooth(4,8,Math.abs(d-s.R*.5))};
const LIGHT={key:null,i:9,x:70,z:30,R:150,seed:91,hill:2.2,hh:30};
const extras=[[-420,180,70,22],[330,-330,80,30],[1290,420,90,34],[-1250,-500,110,42],[-700,1230,80,26],[620,1300,95,30],[1180,-820,70,20]]
  .map((e,i)=>({x:e[0],z:e[1],R:e[2],hh:e[3],seed:i*7.3+60,hill:i,wild:1}));
const ALL=W.islands.concat(LIGHT,extras);
function islH(s,x,z){
  const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz);if(d>s.R*1.7)return -30;
  const an=Math.atan2(dz,dx),wob=.82+.36*fbm(Math.cos(an)*1.6+s.seed,Math.sin(an)*1.6+s.seed);
  const r=d/(s.R*wob);
  let h=(1-r)*34;h=h>0?8*(1-Math.exp(-h/7)):h*1.05;
  const hx=dx-Math.cos(s.hill)*s.R*(s.wild?.1:.56),hz=dz-Math.sin(s.hill)*s.R*(s.wild?.1:.56);
  const b=Math.exp(-(hx*hx+hz*hz)/(s.R*s.R*(s.wild?.11:.05)));
  h+=b*s.hh*(.7+.6*fbm(x*.03,z*.03));
  const pad=s.wild?1:smooth(.34,.55,d/s.R);
  h+=r<1?(fbm(x*.045+s.seed,z*.045)-.4)*7*pad*smooth(1,.7,r):0;
  if(s.strip){const t=s.strip,[a,b]=onStrip(t,x,z),e=Math.hypot(Math.max(0,Math.abs(a)-t.L/2-5),Math.max(0,Math.abs(b)-t.W/2-4));if(e<24)h+=(t.y-h)*(1-smooth(0,24,e))}
  return h}
/* the airfield: a long strip of reclaimed land between the islands. a is the heading you land on */
const FD=W.field={x:171,z:437,y:3.2,L:700,W:30,hx:395,hz:72,a:4.339};
W.onField=(x,z)=>{const dx=x-FD.x,dz=z-FD.z,s=Math.sin(FD.a),c=Math.cos(FD.a);return[dx*s-dz*c,dx*c+dz*s]};
const fieldH=(x,z)=>{const[a,b]=W.onField(x,z),u=Math.max(0,Math.abs(a)-FD.hx),v=Math.max(0,Math.abs(b-26)-FD.hz),d=Math.hypot(u,v);return d?Math.max(-30,FD.y-d*.34):FD.y};
W.height=(x,z)=>{let h=fieldH(x,z);for(const s of ALL)h=Math.max(h,islH(s,x,z));return h};
/* what is under the wheels */
const gnd={y:0,kind:'sea',soft:1,run:0};
W.ground=(x,z)=>{const h=W.height(x,z),[a,b]=W.onField(x,z);gnd.isle=null;gnd.run=Math.abs(a)<FD.L/2+6&&Math.abs(b)<FD.W/2+3?1:0;const f=Math.abs(a)<FD.hx&&Math.abs(b-26)<FD.hz;gnd.soft=f&&!gnd.run&&!(b>34&&b<84&&Math.abs(a)<210)&&!(b>0&&b<40&&Math.abs(Math.abs(a)-150)<11)?1:0;gnd.kind=f?'field':h>.4?'land':'sea';gnd.y=Math.max(0,h);
  if(!f)for(const s of W.islands)if((s.x-x)**2+(s.z-z)**2<s.R*s.R*1.7){gnd.isle=s;const[p,q]=onStrip(s.strip,x,z);if(Math.abs(p)<s.strip.L/2+4&&Math.abs(q)<s.strip.W/2+3){gnd.run=1;gnd.soft=0}break}
  return gnd};
/* land from whichever end has the clearer way in */
for(const s of W.islands){const t=s.strip,room=a=>{let m=99;for(let g=80;g<760;g+=20){const d=g+t.L/2-t.aim,x=t.x-Math.sin(a)*d,z=t.z+Math.cos(a)*d;m=Math.min(m,t.y+g*t.slope-Math.max(0,W.height(x,z))-(d>s.R*.9?11:0))}return m},p=room(t.a),q=room(t.a+Math.PI);if(q>p)t.a+=Math.PI;t.room=Math.max(p,q);t.a=Math.atan2(Math.sin(t.a),Math.cos(t.a))}
/* ---------- solid things: buildings, trees and the big items ---------- */
const CELL=24,cells=new Map(),cell=(i,j)=>i*4096+j;W.solids=0;
W.solid=(x,z,hw,hd,top,r=0)=>{const o={x,z,hw,hd,top,r};W.solids++;for(let i=Math.floor((x-hw-r-8)/CELL);i<=Math.floor((x+hw+r+8)/CELL);i++)for(let j=Math.floor((z-hd-r-8)/CELL);j<=Math.floor((z+hd+r+8)/CELL);j++){const k=cell(i,j);cells.has(k)?cells.get(k).push(o):cells.set(k,[o])}};
/* slide a round shape out of whatever it is touching */
const out={x:0,z:0,nx:0,nz:0,hit:false};
W.push=(x,z,r,y,slim)=>{out.hit=false;for(let n=0;n<3;n++){let any=false;for(const o of cells.get(cell(Math.floor(x/CELL),Math.floor(z/CELL)))||[]){if(y>o.top)continue;const R=(o.hw||o.r>3?r:slim)+o.r,cx=Math.max(o.x-o.hw,Math.min(o.x+o.hw,x)),cz=Math.max(o.z-o.hd,Math.min(o.z+o.hd,z));let dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d>=R)continue;
      if(d<1e-4){const px=o.hw-Math.abs(x-o.x),pz=o.hd-Math.abs(z-o.z);if(px<pz){dx=Math.sign(x-o.x)||1;dz=0;x+=dx*(px+R)}else{dz=Math.sign(z-o.z)||1;dx=0;z+=dz*(pz+R)}}else{dx/=d;dz/=d;x=cx+dx*R;z=cz+dz*R}out.nx=dx;out.nz=dz;out.hit=any=true}if(!any)break}out.x=x;out.z=z;return out};
/* the top of anything near this spot */
W.top=(x,z)=>{let h=Math.max(0,W.height(x,z));for(const o of cells.get(cell(Math.floor(x/CELL),Math.floor(z/CELL)))||[])if(Math.abs(x-o.x)<o.hw+o.r+9&&Math.abs(z-o.z)<o.hd+o.r+9)h=Math.max(h,o.top);return h};

function landMaterial(){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const v=215+40*(hash(x,y)-.5)+30*(noise(x/9,y/9)-.5),k=(y*256+x)*4;im.data[k]=im.data[k+1]=im.data[k+2]=v;im.data[k+3]=255}
  g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({vertexColors:true,map:t,roughness:.95,envMapIntensity:.55})}
function buildLand(scene){
  const mat=landMaterial(),col=new T.Color(),sand=new T.Color('#cbb48c'),wet=new T.Color('#8f7c60'),gr=new T.Color('#5d7340'),gr2=new T.Color('#3c5632'),rock=new T.Color('#77695e');
  for(const s of ALL){const n=s.wild?56:s.strip?136:88,L=s.R*3,g=new T.PlaneGeometry(L,L,n,n);g.rotateX(-Math.PI/2);
    const p=g.attributes.position,c=new Float32Array(p.count*3),uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){const x=p.getX(i)+s.x,z=p.getZ(i)+s.z,h=islH(s,x,z);p.setXYZ(i,x,h,z);uv.setXY(i,x/14,z/14)}
    g.computeVertexNormals();const N=g.attributes.normal;
    for(let i=0;i<p.count;i++){const h=p.getY(i),x=p.getX(i),z=p.getZ(i);
      col.copy(wet).lerp(sand,smooth(-.6,1.2,h)).lerp(gr,smooth(2.6,4.6,h+2*fbm(x*.05,z*.05))).lerp(gr2,smooth(9,26,h)*.8+.35*fbm(x*.02,z*.02)*smooth(4,6,h)).lerp(rock,smooth(.80,.66,N.getY(i))*smooth(3,8,h));
      if(s.strip){const[a,b]=onStrip(s.strip,x,z),q=W.path(s,x,z)*smooth(1.5,3,h);col.lerp(sand,q*.75);if(Math.abs(a)<s.strip.L/2+6&&Math.abs(b)<s.strip.W/2+4)col.set(Math.floor((a+400)/16)%2?'#7f9450':'#8fa35c')}
      c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b}
    g.setAttribute('color',new T.BufferAttribute(c,3));
    const m=new T.Mesh(g,mat);m.receiveShadow=true;m.castShadow=true;scene.add(m)}
  /* the airfield's grass and its rock edge */
  {const g=new T.PlaneGeometry((FD.hx+30)*2,(FD.hz+30)*2,110,44);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3),uv=g.attributes.uv,S=Math.sin(FD.a),C=Math.cos(FD.a);
    for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getZ(i)+26,x=FD.x+a*S+b*C,z=FD.z-a*C+b*S,e=Math.max(Math.abs(a)-FD.hx,Math.abs(b-26)-FD.hz),h=Math.max(-8,FD.y-.06-Math.max(0,e)*.34+(e>0?1.1*(noise(x*.4,z*.4)-.5):0));p.setXYZ(i,x,h,z);uv.setXY(i,x/14,z/14);
      const q=noise(x*.03,z*.03);e>1?col.set('#6f675e').lerp(wet,.3+.5*noise(x*.3,z*.3)):col.copy(gr).lerp(gr2,q*.55).lerp(sand,Math.max(0,noise(x*.012+4,z*.05)-.55)*.7);c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b}
    const ix=g.index;g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();if(g.attributes.normal.getY(60*111+50)<0){const A=ix.array;for(let i=0;i<A.length;i+=3){const t=A[i];A[i]=A[i+1];A[i+1]=t}g.computeVertexNormals()}
    const m=new T.Mesh(g,mat);m.receiveShadow=true;scene.add(m)}
}
/* ---------- the sea: depth colour, caustics in the shallows, foam, sun glitter ---------- */
function buildSea(scene){
  const N=512,d=new Uint8Array(N*N*4);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i/(N-1)-.5)*SCALE,z=(j/(N-1)-.5)*SCALE,v=Math.max(0,Math.min(255,(W.height(x,z)+30)*6)),k=(j*N+i)*4;d[k]=d[k+1]=d[k+2]=v;d[k+3]=255}
  const t=new T.DataTexture(d,N,N);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
  const m=new T.Mesh(new T.PlaneGeometry(24000,24000).rotateX(-Math.PI/2),new T.ShaderMaterial({
    uniforms:{uSun:{value:W.sun},uT:W.time,uH:{value:t},uS:{value:SCALE}},
    vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:SKY+NOISE+`
varying vec3 w;uniform float uT,uS;uniform sampler2D uH;
float waves(vec2 p){float t=uT;return vn(p*.045+vec2(t*.10,t*.06))*1.3+vn(p*.12-vec2(t*.17,-t*.1))*.6+vn(p*.33+vec2(-t*.3,t*.35))*.25;}
/* light focused by the ripples: bright threads where two drifting fields cross */
float caustic(vec2 p){p+=1.5*vec2(vn(p*.45+uT*.35),vn(p*.45-uT*.3+17.));
  float a=abs(vn(p*.62+uT*.22)-vn(p*.7-uT*.2+31.)),b=abs(vn(p*1.1-uT*.3+8.)-vn(p*1.2+uT*.26+3.));
  return pow(1.-smoothstep(0.,.20,a),3.)+.6*pow(1.-smoothstep(0.,.17,b),3.);}
void main(){
  vec3 V=cameraPosition-w;float dist=length(V);V/=dist;
  float e=.9,k=1./(1.+dist*.0035),h0=waves(w.xz);
  vec3 n=normalize(vec3((h0-waves(w.xz+vec2(e,0)))*.55*k,1.,(h0-waves(w.xz+vec2(0,e)))*.55*k));
  vec2 uv=w.xz/uS+.5;float inside=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
  float bed=mix(-30.,texture2D(uH,uv+n.xz*.004).r*42.5-30.,inside),dep=max(0.,-bed);
  vec3 floorC=vec3(.62,.50,.34)*(.62+.9*caustic(w.xz*.34+n.xz*3.)*exp(-dist*.0016));
  vec3 absorb=exp(-dep*vec3(.42,.085,.06));
  vec3 deep=mix(vec3(.006,.045,.095),vec3(.008,.150,.190),exp(-dep*.055));
  vec3 c=mix(deep,floorC*absorb+vec3(.0,.085,.095)*(1.-absorb.r),exp(-dep*.11));
  float f=.02+.98*pow(1.-clamp(dot(n,V),0.,1.),5.);
  vec3 r=reflect(-V,n);r.y=abs(r.y);c=mix(c,skyCol(normalize(r)),clamp(f,0.,.82));
  float g=pow(clamp(dot(normalize(r),uSun),0.,1.),620.);c+=vec3(1.,.66,.36)*g*7.+vec3(1.,.55,.28)*pow(clamp(dot(normalize(r),uSun),0.,1.),48.)*.32;
  float edge=(1.-smoothstep(0.,2.4,dep))*(.55+.45*sin(dep*4.2-uT*1.4+vn(w.xz*.09)*7.));
  c=mix(c,vec3(.86,.74,.66),clamp(edge*step(.01,inside)*(.45+.8*vn(w.xz*.5+uT*.2)),0.,.9));
  c=mix(c,skyCol(normalize(vec3(-V.x,.015,-V.z))),1.-exp(-pow(dist/4300.,1.9)));
  gl_FragColor=vec4(c,1.);}`}));
  m.frustumCulled=false;scene.add(m);return m}

/* ---------- trees grown with the space colonization algorithm ----------
   Scatter points where leaves could be. Each step, every branch tip grows
   towards the points nearest to it, and points that are reached disappear. */
function growTree(seed,o){
  const R=rng(seed),pts=[],nodes=[{p:new T.Vector3(0,0,0),par:-1,kids:0}];
  while(pts.length<o.n){const v=new T.Vector3(R()*2-1,R()*2-1,R()*2-1);if(v.lengthSq()>1||v.lengthSq()<.12)continue;if(v.y<-.35)continue;
    pts.push(v.multiply(o.crown).add(new T.Vector3(0,o.h,0)))}
  for(let y=o.step;y<o.h*.52;y+=o.step)nodes.push({p:new T.Vector3((R()-.5)*.25,y,(R()-.5)*.25),par:nodes.length-1,kids:0});
  for(let it=0;it<70&&pts.length;it++){const pull=new Map();
    for(const q of pts){let b=-1,bd=1e9;for(let i=0;i<nodes.length;i++){const d=nodes[i].p.distanceToSquared(q);if(d<bd){bd=d;b=i}}
      if(bd<o.reach*o.reach||nodes.length<12){const v=pull.get(b)||new T.Vector3();v.add(q.clone().sub(nodes[b].p).normalize());pull.set(b,v)}}
    if(!pull.size)break;const was=nodes.length;
    for(const[i,v]of pull){v.y+=.12;nodes.push({p:nodes[i].p.clone().addScaledVector(v.normalize(),o.step),par:i,kids:0})}
    for(let k=pts.length-1;k>=0;k--)for(let i=was;i<nodes.length;i++)if(nodes[i].p.distanceToSquared(pts[k])<o.kill*o.kill){pts.splice(k,1);break}
    if(nodes.length>520)break}
  for(const n of nodes)n.r=0;
  for(let i=nodes.length-1;i>0;i--){const n=nodes[i];if(!n.r)n.r=.075,n.tip=1;else if(n.r<.16&&i%2)n.tip=1;const p=nodes[n.par];p.r=Math.pow(Math.pow(p.r,2.4)+Math.pow(n.r,2.4),1/2.4)}
  const pos=[],nor=[],idx=[],S=3,up=new T.Vector3(0,1,0),q=new T.Quaternion(),v=new T.Vector3();
  for(const n of nodes){if(n.par<0)continue;const a=nodes[n.par];if(n.r<.17)continue;
    q.setFromUnitVectors(up,v.copy(n.p).sub(a.p).normalize());const base=pos.length/3;
    for(const[e,r]of[[a.p,Math.min(a.r,n.r*1.35)],[n.p,n.r]])for(let k=0;k<S;k++){const t=k/S*6.283;v.set(Math.cos(t),0,Math.sin(t)).applyQuaternion(q);nor.push(v.x,v.y,v.z);pos.push(e.x+v.x*r,e.y+v.y*r,e.z+v.z*r)}
    for(let k=0;k<S;k++){const a0=base+k,b0=base+(k+1)%S;idx.push(a0,a0+S,b0,b0,a0+S,b0+S)}}
  const wood=new T.BufferGeometry();wood.setAttribute('position',new T.Float32BufferAttribute(pos,3));wood.setAttribute('normal',new T.Float32BufferAttribute(nor,3));wood.setIndex(idx);
  /* leaf clusters on the tips, lit as one rounded crown */
  const lp=[],ln=[],lu=[],li=[],mid=new T.Vector3(0,o.h-o.crown.y*.35,0),ax=new T.Vector3(),ay=new T.Vector3();
  const tips=nodes.filter(n=>n.tip);tips.forEach((n,t)=>{if(t%2)return;for(let k=0;k<2;k++){const s=o.leaf*(1.0+.6*R());
    ax.set(R()-.5,(R()-.5)*.5,R()-.5).normalize();ay.set(R()-.5,R()-.5,R()-.5).cross(ax).normalize();
    const b=lp.length/3;v.copy(n.p).sub(mid).normalize();
    for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const x=n.p.x+(ax.x*a+ay.x*c)*s,y=n.p.y+(ax.y*a+ay.y*c)*s,z=n.p.z+(ax.z*a+ay.z*c)*s;lp.push(x,y,z);ln.push(v.x,v.y+.25,v.z);lu.push((a+1)/2,(c+1)/2)}
    li.push(b,b+1,b+2,b,b+2,b+3)}});
  const leaf=new T.BufferGeometry();leaf.setAttribute('position',new T.Float32BufferAttribute(lp,3));leaf.setAttribute('normal',new T.Float32BufferAttribute(ln,3));leaf.setAttribute('uv',new T.Float32BufferAttribute(lu,2));leaf.setIndex(li);
  return{wood,leaf}}
function leafTexture(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),R=rng(5);
  for(let i=0;i<46;i++){const a=R()*6.28,r=Math.sqrt(R())*46,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,l=200+R()*55|0;g.save();g.translate(x,y);g.rotate(R()*6.28);g.fillStyle=`rgb(${l},${l},${l*.9|0})`;g.beginPath();g.ellipse(0,0,15,7,0,0,6.3);g.fill();g.restore()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
W.groves=[];
function buildTrees(scene){
  const V3=(x,y,z)=>new T.Vector3(x,y,z);
  const kinds=[growTree(11,{n:190,h:10,crown:V3(7.6,2.7,7.6),step:.85,reach:9,kill:1.35,leaf:2.25}),   // rain tree, wide and flat
    growTree(23,{n:120,h:9,crown:V3(3.9,4.6,3.9),step:.8,reach:8,kill:1.3,leaf:1.95}),
    growTree(37,{n:90,h:6,crown:V3(3.4,2.8,3.4),step:.7,reach:7,kill:1.2,leaf:1.8})];
  const wood=new T.MeshStandardMaterial({color:'#3b2f28',roughness:1,envMapIntensity:.3}),lt=leafTexture();
  const leaf=new T.MeshStandardMaterial({map:lt,alphaTest:.45,side:T.DoubleSide,roughness:.75,envMapIntensity:.5});
  /* translucent leaves: sunlight from behind glows through, yellow-green */
  leaf.onBeforeCompile=s=>{s.uniforms.uSunV={value:W.sunView};
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uSunV;').replace('#include <clipping_planes_fragment>','if(length(vViewPosition)<15.+7.*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))))discard;')
      .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;')
      .replace('#include <opaque_fragment>',`float thru=pow(clamp(dot(-normalize(vViewPosition),uSunV),0.,1.),2.)+.25*max(-dot(normal,uSunV),0.);
        outgoingLight+=diffuseColor.rgb*vec3(1.35,1.0,.34)*thru*.8;\n#include <opaque_fragment>`)};
  const R=rng(77),spots=[[],[],[]],cols=['#4f6f35','#3f6136','#64803c','#35563a','#748a45','#4f6f35','#3f6136'];
  for(const s of ALL){const n=s.wild?230:250;let tries=0,ok=0;
    while(ok<n&&tries++<n*14){const a=R()*6.283,d=Math.sqrt(R())*s.R*.98,x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;
      if(!s.wild&&d<s.R*.50&&!(d>s.R*.40&&R()<.4))continue;const h=W.height(x,z);if(h<3.4||fbm(x*.02+5,z*.02)<.30)continue;
      if(s.strip){const[p,q]=onStrip(s.strip,x,z);if(Math.abs(q)<19||W.path(s,x,z)>0)continue}if((W.clear||[]).some(q=>(q[0]-x)**2+(q[1]-z)**2<q[2]*q[2]))continue;const k=R()<.4?0:R()<.6?1:2;spots[k].push([x,h-.3,z,(.50+R()*.36),R()*6.28,cols[R()<.07?5+(R()*2|0):R()*5|0]]);ok++}}
  const ab=W.islands[0];spots[0].push([ab.x+34,W.height(ab.x+34,ab.z+30)-.4,ab.z+30,1.5,1,'#56773a']);   // one big rain tree by the flats
  for(const L of spots)for(const t of L)W.solid(t[0],t[2],0,0,t[1]+11*t[3],.9);
  const M=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color();
  kinds.forEach((k,i)=>{const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:lt,alphaTest:.45});
    for(const s0 of ALL){const L=spots[i].filter(s=>{let b=null,bd=1e9;for(const q0 of ALL){const d=(q0.x-s[0])**2+(q0.z-s[2])**2;if(d<bd){bd=d;b=q0}}return b===s0});if(!L.length)continue;
      const a=new T.InstancedMesh(k.wood,wood,L.length),b=new T.InstancedMesh(k.leaf,leaf,L.length);b.customDepthMaterial=dm;
      L.forEach((s,j)=>{M.compose(V3(s[0],s[1],s[2]),q.setFromAxisAngle(V3(0,1,0),s[4]),V3(s[3],s[3],s[3]));a.setMatrixAt(j,M);b.setMatrixAt(j,M);b.setColorAt(j,c.set(s[5]))});
      a.castShadow=b.castShadow=b.receiveShadow=true;a.computeBoundingSphere();b.computeBoundingSphere();W.groves.push({a,b,x:s0.x,z:s0.z,R:s0.R});scene.add(a,b)}});
  W.treeCount=spots.reduce((a,b)=>a+b.length,0)}

/* ---------- buildings: a small shape grammar that only ever places boxes ---------- */
const kit={box:[],glass:[],cyl:[],cone:[],ball:[],lamp:[]},hsl={},pc=new T.Color();
const quiet=c=>{pc.set(c).getHSL(hsl);return '#'+pc.setHSL(hsl.h,hsl.s*.10,.20+hsl.l*.38).getHexString()};
function put(k,s,x,y,z,w,h,d,c,ry=0,rx=0){kit[k].push([s.x+x,(s.y0||0)+y+(k==='cone'||k==='cyl'||k==='box'||k==='glass'?h/2:0),s.z+z,w,h,d,k==='glass'||k==='lamp'?c:quiet(c),ry,rx])}
const lamp=(s,x,y,z,r=.55)=>kit.lamp.push([s.x+x,s.y0+y,s.z+z,r,r,r,'#fff',0,0]);
const block=(s,...a)=>put('box',s,...a),glass=(s,...a)=>put('glass',s,...a),cyl=(s,...a)=>put('cyl',s,...a),cone=(s,...a)=>put('cone',s,...a),ball=(s,...a)=>put('ball',s,...a);
/* rules:  Flat -> Ground + Floors + Roof ;  Floors -> Floor* ;  Floor -> Slab + Bays ;  Bay -> window | window+planter | service */
function flats(s,x,z,floors,bays,pal,R,turn){
  const bw=3.6,fh=3,L=bays*bw,D=10,W_=turn?[D,L]:[L,D];
  const B=(k,lx,y,lz,w,h,d,c)=>turn?put(k,s,x+lz,y,z+lx,d,h,w,c):put(k,s,x+lx,y,z+lz,w,h,d,c);
  for(let i=0;i<=bays;i+=2)B('box',-L/2+i*bw,0,0,.7,3.4,D-.6,'#fff6e6');           // open ground floor on pillars
  B('box',0,3.4,0,L,floors*fh,D-1.4,pal[0]);
  for(let f=0;f<floors;f++){const y=3.4+f*fh;B('box',0,y-.12,0,L+.5,.34,D+.4,'#fffaf0');
    for(let b=0;b<bays;b++){const lx=-L/2+(b+.5)*bw,r=R();
      for(const sd of[1,-1]){B('glass',lx,y+.9,sd*(D/2-.62),bw*.62,1.45,.24,'#5fb6d9');
        if(r<.26)B('box',lx,y+.3,sd*(D/2+.05),bw*.7,.62,.5,pal[2]);else if(r>.9)B('box',lx+bw*.36,y+.3,sd*(D/2-.5),.5,2.2,.5,pal[1])}}}
  const top=3.4+floors*fh;for(const e of[-1,1])B('box',e*(L/2+.9),0,0,2,top+2.4,D+.9,pal[1]);              // coloured end walls
  B('box',0,top,0,L+.4,.5,D+.3,'#fffaf0');B('box',-L*.22,top+.5,0,5,2.8,5,'#fff6e6');B('box',L*.24,top+.5,0,4,2.2,4,pal[2])}
function landmarks(){
  const I=W.islands,R=rng(9);for(const s of I.concat(LIGHT))s.y0=W.height(s.x,s.z)-.3;
  /* 1  about: a housing estate, like home in Woodlands */
  let s=I[0];flats(s,-34,-28,13,11,['#ffe9c9','#ff7d5c','#ffc53d'],R);flats(s,24,-42,16,8,['#e3f4ff','#2f9fd6','#ffc53d'],R);flats(s,-58,20,9,9,['#fff','#35b58d','#ff9ec0'],R,1);flats(s,2,24,7,7,['#fff1d6','#f2b01e','#ff7d5c'],R);
  block(s,48,0,-4,16,.5,24,'#f08a5d');for(const z of[-10,2])cyl(s,48,.5,z,.5,5,.5,'#fff');
  /* 2  skills: control tower and terminal */
  s=I[1];cyl(s,0,0,0,9,42,9,'#fffaf0');for(let i=0;i<5;i++)cyl(s,0,7+i*7,0,9.3,2,9.3,'#ff5f4a');cyl(s,0,42,0,17,2,17,'#fff');put('glass',s,0,44,0,14.4,6.4,14.4,'#4bb7d8',.4);put('glass',s,0,44,0,14.4,6.4,14.4,'#4bb7d8',1.18);cyl(s,0,50.4,0,18,1.6,18,'#ff5f4a');cyl(s,0,52,0,.7,11,.7,'#fff');
  for(let i=0;i<7;i++){block(s,-40+i*13.4,0,30,12.6,8+2.5*Math.sin(i),22,'#fff8e8');glass(s,-40+i*13.4,1.5,41.2,11.4,5,.4,'#5fb6d9');block(s,-40+i*13.4,8+2.5*Math.sin(i),30,14,.9,25,'#ffc53d',0,.10)}
  /* 6  goals: a rocket on its pad */
  s=I[5];cyl(s,0,0,0,64,1.6,64,'#e9e3d8');cyl(s,0,1.6,0,26,3,26,'#c9c2b6');cyl(s,0,7,0,9,38,9,'#fffdf7');cyl(s,0,20,0,9.2,4,9.2,'#ff5f4a');cyl(s,0,36,0,9.2,2,9.2,'#17324d');cone(s,0,45,0,9,15,9,'#ff5f4a');
  for(let i=0;i<4;i++){const a=i*1.571+.78;block(s,Math.sin(a)*6.4,4.6,Math.cos(a)*6.4,5.4,11,.7,'#ff5f4a',a+1.571);cyl(s,Math.sin(a)*2.6,4.4,Math.cos(a)*2.6,2.8,3,2.8,'#17324d')}
  for(let y=0;y<15;y++){for(const[x,z]of[[-17,-3],[-17,3],[-11,-3],[-11,3]])block(s,x,1.6+y*4,z,.7,4,.7,'#ffb400');block(s,-14,1.6+y*4,0,7,.5,7,'#ffcf5a')}for(const y of[24,40])block(s,-7.6,y,0,8,1,1.6,'#ffb400');
  cyl(s,34,0,-26,10,12,10,'#fff');ball(s,34,12,-26,10,8,10,'#fff');cyl(s,34,0,-10,8,9,8,'#ffe3a8');
  for(let i=0;i<16;i++){const a=i/16*6.283;lamp(s,Math.sin(a)*31,2.2,Math.cos(a)*31,.7)}for(let y=0;y<5;y++)lamp(s,-10.4,9+y*11,0,.6);
  /* 3  projects: runway, hangar, a little Mars dome */
  s=I[2];block(s,0,0,38,150,.45,22,'#5a6472');for(let i=0;i<13;i++)block(s,-66+i*11,.35,38,5.5,.2,.8,'#fff');for(const e of[-1,1])for(let i=0;i<5;i++)block(s,e*70,.35,31+i*3.5,7,.2,1.6,'#fff');
  block(s,0,0,-16,54,13,36,'#2f9fd6');for(let i=0;i<9;i++)cyl(s,-24+i*6,0,-16,1.2,15.5,37.5,'#fff');for(let i=0;i<9;i++)put('cyl',s,0,8.5+6*Math.sin((i+.5)/9*Math.PI),-16+15*-Math.cos((i+.5)/9*Math.PI),.1,.1,.1,'#fff');
  block(s,0,13,-16,56,1.2,40,'#ffc53d');block(s,0,14.2,-16,44,2.4,26,'#ffc53d');block(s,0,16.6,-16,30,1.8,14,'#ffc53d');block(s,0,0,2.2,38,10.5,.5,'#fff6e6');ball(s,52,0,-20,26,24,26,'#fff');for(let i=0;i<19;i++)for(const e of[-1,1])lamp(s,-72+i*8,.9,38+e*12,.62);for(let i=0;i<7;i++)lamp(s,-24+i*8,9,3,.7);
  /* 4  experience: the plant */
  s=I[3];for(let i=0;i<6;i++){block(s,-45+i*17,0,-12,16.4,11,46,'#fff8ec');block(s,-45+i*17-3,11,-12,11,3.4,46,'#ff7d5c',0);glass(s,-45+i*17+3,11,-12,1.2,5.6,44,'#5fb6d9');for(let j=0;j<4;j++)glass(s,-45+i*17,4,11.2,10,3.4,.4,'#5fb6d9')}
  for(const x of[-58,-66]){cyl(s,x,0,-24,5,34,5,'#fff');cyl(s,x,26,-24,5.2,4,5.2,'#ff5f4a')}for(let i=0;i<34;i++)block(s,-44+(i%9)*11,(i/18|0)*3,28+(((i/9)|0)%2)*7,10,2.9,5,['#ff7d5c','#2f9fd6','#ffc53d','#35b58d'][R()*4|0]);
  W.smoke=[[s.x-58,s.y0+36,s.z-24],[s.x-66,s.y0+36,s.z-24]];
  /* 5  activities: a campus around a courtyard */
  s=I[4];const wing=(x,z,w,d,f)=>{block(s,x,0,z,w,f*4,d,'#fff');for(let y=0;y<f;y++){const n=Math.round(Math.max(w,d)/5);for(let i=0;i<n;i++)for(const e of[-1,1])w>d?glass(s,x-w/2+(i+.5)*w/n,y*4+.9,z+e*(d/2),w/n*.72,2.3,.4):glass(s,x+e*(w/2),y*4+.9,z-d/2+(i+.5)*d/n,.4,2.3,d/n*.72)}block(s,x,f*4,z,w+1.6,.6,d+1.6,'#ddd')};
  wing(0,-38,84,15,5);wing(-42,2,15,62,3);wing(42,2,15,62,4);block(s,0,0,-24,9,38,9,'#fff');glass(s,0,30,-19.4,5,5,.4);block(s,0,38,-24,6,5,6,'#ddd');block(s,0,0,4,62,.4,44,'#bbb');for(let i=0;i<8;i++)lamp(s,-28+i*8,3,26,.6);
  /* the lighthouse in the middle: lighthouse and dish */
  s=LIGHT;for(let i=0;i<8;i++)cyl(s,0,i*5,0,11-i*.62,5,11-i*.62,i%2?'#ff5f4a':'#fffaf0');cyl(s,0,40,0,10,1,10,'#fff');put('glass',s,0,41,0,5,5,5,'#ffe27a');cone(s,0,46,0,9,5,9,'#ff5f4a');W.lampAt=[s.x,s.y0+43.5,s.z];
  block(s,40,0,10,16,8,16,'#fff8ec');block(s,40,8,10,18,1,18,'#2f9fd6');W.dishAt=[s.x+40,s.y0+9,s.z+10];for(let y=0;y<9;y++)block(s,-38,y*5,8,3.6-y*.34,5,3.6-y*.34,y%2?'#ff5f4a':'#fff')}
function solidKit(){for(const k of['box','cyl','cone','ball'])for(const b of kit[k]){const lo=k==='ball'?b[1]:b[1]-b[4]/2,hi=k==='ball'?b[1]+b[4]/2:b[1]+b[4]/2,g=Math.max(0,W.height(b[0],b[2]));if(lo-g>4.6||hi-g<1.7)continue;const t=b[7]?Math.max(b[3],b[5])*.5:0;W.solid(b[0],b[2],t||b[3]/2,t||b[5]/2,hi)}}
function flushKit(scene){
  const geo={box:new T.BoxGeometry(1,1,1),glass:new T.BoxGeometry(1,1,1),lamp:new T.IcosahedronGeometry(1,1),cyl:new T.CylinderGeometry(.5,.5,1,36),cone:new T.ConeGeometry(.5,1,20),ball:new T.SphereGeometry(.5,24,12,0,6.284,0,1.571)};
  const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color();W.boxCount=0;
  for(const k in kit){const L=kit[k];W.boxCount+=L.length;if(!L.length)continue;
    const mat=k==='lamp'?new T.MeshBasicMaterial({color:new T.Color(6,3.6,1.7)}):new T.MeshStandardMaterial(k==='glass'?{roughness:.10,metalness:.6,envMapIntensity:1.3}:{roughness:.78,envMapIntensity:.7});
    /* about half the windows have their lights on */
    if(k==='glass')mat.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','if(vColor.r>.3)totalEmissiveRadiance+=vec3(1.5,.80,.34)*vColor.r;')};const LR=rng(4);
    const m=new T.InstancedMesh(k==='cone'&&0?geo.cone:geo[k],mat,L.length);
    L.forEach((b,i)=>{M.compose(new T.Vector3(b[0],b[1],b[2]),q.setFromEuler(e.set(b[8],b[7],0)),new T.Vector3(b[3],b[4],b[5]));m.setMatrixAt(i,M);m.setColorAt(i,k==='glass'?(LR()<.48?c.setRGB(.45+LR()*.5,.5,.5):c.setRGB(.06,.09,.12)):c.set(b[6]))});
    m.castShadow=k!=='glass'&&k!=='lamp';m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}
  const dish=W.dish=new T.Group();const bowl=new T.Mesh(new T.SphereGeometry(13,32,12,0,6.284,0,.85),new T.MeshStandardMaterial({color:'#fff',side:T.DoubleSide,roughness:.5}));bowl.rotation.x=Math.PI;bowl.position.y=13;const horn=new T.Mesh(new T.ConeGeometry(.9,8,10),new T.MeshStandardMaterial({color:'#8b9096'}));horn.position.y=5;const tilt=new T.Group();tilt.rotation.x=-.9;tilt.position.y=7;tilt.add(bowl,horn);dish.add(tilt);dish.position.set(...W.dishAt);bowl.castShadow=true;scene.add(dish);
  /* lighthouse beam: a soft cone of lit air */
  const beam=W.beam=new T.Group(),bg=new T.CylinderGeometry(1,16,120,24,1,true);bg.translate(0,-60,0);bg.rotateX(Math.PI/2);
  const bm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec2 u;varying vec3 n,v;void main(){float e=pow(clamp(abs(dot(normalize(n),normalize(v))),0.,1.),2.);gl_FragColor=vec4(vec3(1.,.9,.55)*e*pow(clamp(u.y,0.,1.),2.2)*.5,1.);}`});
  for(const r of[0,Math.PI]){const b=new T.Mesh(bg,bm);b.rotation.y=r;beam.add(b)}beam.position.set(...W.lampAt);scene.add(beam)}

/* ---------- clouds: instanced puffs, lit by the sun, soft where you fly through ---------- */
function puffTexture(){const S=128,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),im=g.createImageData(S,S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S*2-1,v=y/S*2-1,r=Math.hypot(u,v),n=fbm(x/17+3,y/17)*1.15,a=smooth(1,.12,r+(.5-n)*.75)*smooth(1,.85,r),k=(y*S+x)*4;im.data[k]=n*255;im.data[k+1]=im.data[k+2]=255;im.data[k+3]=a*255}
  g.putImageData(im,0,0);return new T.CanvasTexture(c)}
function buildClouds(scene){
  const R=rng(42),P=[],SP=5200;
  for(let c=0;c<64;c++){const low=c<16,cx=(R()-.5)*SP,cz=(R()-.5)*SP,cy=low?150+R()*60:250+R()*230,L=70+R()*130,n=10+R()*7|0;
    for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*2,a=R()*6.28,w=(1-t*t*.75);P.push([cx+Math.cos(c)*t*L+Math.cos(a)*24*w,cy+R()*34*w,cz+Math.sin(c)*t*L+Math.sin(a)*24*w,(34+R()*42)*(.45+.65*w),R()*6.28,R()])}}
  const g=new T.InstancedBufferGeometry();g.index=new T.BufferAttribute(new Uint16Array([0,1,2,0,2,3]),1);g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));
  const A=new T.InstancedBufferAttribute(new Float32Array(P.length*4),4),B=new T.InstancedBufferAttribute(new Float32Array(P.length*2),2);g.setAttribute('a',A);g.setAttribute('b',B);g.instanceCount=P.length;let share=1;W.clouds=k=>{share=k};
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uSun:{value:W.sun},uM:{value:puffTexture()}},
    vertexShader:`attribute vec4 a;attribute vec2 b;varying vec2 u;varying vec3 w,R,U;varying float f,s;
      void main(){vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),q=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
      R=r;U=q;u=position.xy;s=b.x;vec3 p=a.xyz+(r*position.x+q*position.y*.82)*a.w;w=p;f=b.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:SKY+`uniform sampler2D uM;varying vec2 u;varying vec3 w,R,U;varying float f,s;
      void main(){float cs=cos(s),sn=sin(s);vec4 t=texture2D(uM,mat2(cs,-sn,sn,cs)*u*.5*.98+.5);vec3 V=w-cameraPosition;float d=length(V);V/=d;
      float a=t.a*smoothstep(18.,110.,d)*(1.-smoothstep(1900.,2550.,d));if(a<.004)discard;
      vec3 n=normalize(R*u.x+U*(u.y+.25)-V*.55);float l=dot(n,uSun)*.5+.5,mu=max(dot(V,uSun),0.);
      vec3 c=mix(vec3(.36,.33,.415),vec3(1.16,.78,.55),smoothstep(.18,.86,l+(t.r-.5)*.05));
      c+=vec3(1.7,.95,.48)*pow(mu,9.)*(1.-t.a)*1.2;                       /* bright rim when the sun is behind */
      c=mix(c,skyCol(normalize(vec3(V.x,max(V.y,.02),V.z))),smoothstep(700.,2600.,d)*.7);
      gl_FragColor=vec4(c,a*.93);}`});
  const m=new T.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=5;scene.add(m);
  const ord=P.map((_,i)=>i),D=new Float32Array(P.length);let tick=0;
  W.updateClouds=(cam,dt)=>{const drift=W.time.value*3.2;if(tick++%6===0||dt===0){
      for(let i=0;i<P.length;i++){const p=P[i];let x=p[0]+drift,z=p[2];x-=Math.round((x-cam.x)/SP)*SP;z-=Math.round((z-cam.z)/SP)*SP;p[6]=x;p[7]=z;D[i]=(x-cam.x)**2+(p[1]-cam.y)**2+(z-cam.z)**2}
      ord.sort((i,j)=>D[j]-D[i]);let m=0;for(let k=0;k<ord.length;k++){const p=P[ord[k]];if(share<1&&ord[k]%5>=share*5)continue;const K=m++;A.setXYZW(K,p[6],p[1],p[7],share<1?p[3]*1.18:p[3]);B.setXY(K,p[4],p[5])}g.instanceCount=m;A.needsUpdate=B.needsUpdate=true}}}

/* ---------- little aircraft sharing the sky, and boats ---------- */
function buildTraffic(scene){const mk=()=>{const g=Aircraft.build(false,true);scene.add(g.group);return g};
  W.traffic=[{a:mk('#2f9fd6'),r:520,h:205,v:.085,p:1},{a:mk('#ffbf1f'),r:1420,h:190,v:-.03,p:3.4},{a:mk('#35b58d'),r:700,h:250,v:-.06,p:5}];
  const hull=new T.ConeGeometry(2.4,12,4);hull.rotateX(Math.PI/2);hull.scale(1,.5,1);const sail=new T.BufferGeometry();sail.setAttribute('position',new T.Float32BufferAttribute([0,1,-4,0,16,0,0,1,5],3));sail.computeVertexNormals();
  W.boats=[];for(let i=0;i<9;i++){const g=new T.Group(),h=new T.Mesh(hull,new T.MeshStandardMaterial({color:'#fff'})),s=new T.Mesh(sail,new T.MeshStandardMaterial({color:'#e9e4da',side:T.DoubleSide}));s.castShadow=true;g.add(h,s);g.userData={r:560+(i%5)*190,p:i*1.7,v:(i%2?1:-1)*(.004+.002*(i%3))};scene.add(g);W.boats.push(g)}}

W.build=function(scene){
  W.sunView=new T.Vector3();scene.add(W.sky=W.skyMesh(true));window.Items&&Items.plan();buildLand(scene);W.sea=buildSea(scene);buildTrees(scene);landmarks();solidKit();flushKit(scene);buildClouds(scene);buildTraffic(scene);window.Items&&Items.build(scene)};
W.update=function(cam,dt){const t=W.time.value;
  W.sky.position.copy(cam.position);W.sea.position.set(cam.position.x,0,cam.position.z);W.sunView.copy(W.sun).transformDirection(cam.matrixWorldInverse);W.updateClouds(cam.position,dt);
  for(const g of W.groves){const d=Math.hypot(g.x-cam.position.x,g.z-cam.position.z);g.a.visible=d<700}        // trunks are too small to see further away
  window.Items&&Items.update(cam,dt,t);
  W.dish.rotation.y=t*.25;W.beam.rotation.y=t*.7;
  for(const o of W.traffic){const a=o.p+t*o.v,g=o.a.group,d=Math.sign(o.v);g.position.set(Math.sin(a)*o.r,o.h+Math.sin(t*.3+o.p)*6,-Math.cos(a)*o.r);g.rotation.set(0,-(a+d*Math.PI/2),-d*.25,'YXZ');o.a.prop.rotation.z+=dt*40}
  for(const b of W.boats){const u=b.userData,a=u.p+t*u.v;b.position.set(Math.sin(a)*u.r,.4+Math.sin(t+u.p)*.3,-Math.cos(a)*u.r);b.visible=W.height(b.position.x,b.position.z)<-4;b.rotation.y=-(a+Math.sign(u.v)*Math.PI/2);b.rotation.z=Math.sin(t*.8+u.p)*.06}};
})();
