/* The aircraft: outside shape, and the cockpit you sit in. Nose points to -z. */
(function(){
const T=THREE,A=window.Aircraft={};
/* smooth body through a row of rounded sections: [z, half width, half height, centre y] */
function loft(S,seg=28,sq=2.6){const pos=[],idx=[],uv=[];
  S.forEach(([z,w,h,y],i)=>{for(let k=0;k<=seg;k++){const a=k/seg*6.28319,c=Math.cos(a),s=Math.sin(a);pos.push(Math.sign(c)*Math.pow(Math.abs(c),2/sq)*w,y+Math.sign(s)*Math.pow(Math.abs(s),2/sq)*h,z);uv.push(k/seg,i/(S.length-1))}});
  const n=seg+1;for(let i=0;i<S.length-1;i++)for(let k=0;k<seg;k++){const a=i*n+k,b=a+n;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
const shape=p=>{const s=new T.Shape();p.forEach((q,i)=>q.length===2?(i?s.lineTo(...q):s.moveTo(...q)):s.quadraticCurveTo(...q));return s};
function tube(a,b,r,mat,n=10){const A_=new T.Vector3(...a),B=new T.Vector3(...b),m=new T.Mesh(new T.CylinderGeometry(r,r,A_.distanceTo(B),n),mat);m.position.copy(A_).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A_).normalize());m.castShadow=true;return m}
const std=o=>new T.MeshStandardMaterial(o);

A.build=function(inside){
  const g=new T.Group(),white=std({color:'#e4e5e6',roughness:.28,metalness:.1}),col=white,dark=std({color:'#1c2024',roughness:.5}),line=std({color:'#7a1830',roughness:.35,metalness:.15});
  const add=(geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
  add(loft([[-3.05,.02,.02,-.02],[-3.02,.36,.30,-.02],[-2.7,.50,.40,0],[-2,.57,.46,0],[-1.28,.60,.47,.0]]),col);
  if(!inside){
    add(loft([[-1.28,.60,.47,0],[.7,.60,.52,.02],[2.0,.44,.40,.10],[3.4,.24,.26,.22],[5.3,.07,.12,.34],[5.34,.01,.01,.34]]),white);
    add(loft([[-1.42,.42,.06,.44],[-.7,.52,.46,.66],[.6,.52,.46,.66],[1.9,.16,.14,.5]],28,3),std({color:'#1a222a',roughness:.05,metalness:.7,envMapIntensity:1.5}));
    const fin=new T.ExtrudeGeometry(shape([[3.5,.42],[4.75,1.95],[5.3,1.95],[5.25,.3]]),{depth:.08,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});fin.rotateY(-Math.PI/2);add(fin,col,.04);
    add(new T.BoxGeometry(3.5,.07,.85),col,0,.42,4.85);
  }
  const foil=shape([[-.72,0],[-.74,.17,-.35,.19],[.2,.17,.82,.02],[.2,-.03,-.72,0]]),wg=(w)=>{const e=new T.ExtrudeGeometry(foil,{depth:w,bevelEnabled:false,curveSegments:8});e.translate(0,0,-w/2);e.rotateY(-Math.PI/2);return e};
  const wy=inside?1.27:1.12;
  add(wg(9.6),white,0,wy,.1);for(const s of[-1,1]){add(wg(.8),line,s*5.2,wy,.1);const t=add(new T.SphereGeometry(.09,10,8),std({color:s<0?'#ff2a1f':'#1fd05a',emissive:s<0?'#ff2a1f':'#1fd05a',emissiveIntensity:1.5}),s*5.63,wy+.09,-.4);t.castShadow=false;
    }
  const prop=new T.Group();prop.position.set(0,0,-3.12);const sp=new T.Mesh(new T.ConeGeometry(.2,.42,20),std({color:'#c9cdd1',roughness:.2,metalness:.8}));sp.rotation.x=-Math.PI/2;prop.add(sp);
  const disc=new T.Mesh(new T.CircleGeometry(1.05,48),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;void main(){float r=length(p),a=atan(p.y,p.x);float b=pow(clamp(.5+.5*cos(a*2.),0.,1.),5.)*.34+.05;b+=(1.-smoothstep(.0,.06,abs(r-.98)))*.08;gl_FragColor=vec4(mix(vec3(.10,.11,.13),vec3(.55,.52,.48),smoothstep(.9,.93,r)),b*.7*(1.-smoothstep(1.03,1.05,r)));}`}));prop.add(disc);g.add(prop);
  return{group:g,prop}};

/* ================= flight deck ================= */
const FONT='Montserrat,Verdana,sans-serif',D=Math.PI/180;
function screen(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;return{t,c,g:c.getContext('2d'),w,h}}
function grain(rep,lo,hi){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256),R=World.rng(3);for(let i=0;i<65536;i++){const v=lo+R()*(hi-lo);im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255}g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);return t}
const rbox=(w,h,r)=>shape([[-w/2+r,-h/2],[w/2-r,-h/2],[w/2,-h/2,w/2,-h/2+r],[w/2,h/2-r],[w/2,h/2,w/2-r,h/2],[-w/2+r,h/2],[-w/2,h/2,-w/2,h/2-r],[-w/2,-h/2+r],[-w/2,-h/2,-w/2+r,-h/2]]);

A.cockpit=function(scene,site){
  const C={pick:[]},root=new T.Group();scene.add(root);C.root=root;
  const shell=std({color:'#2a2e33',roughness:.62,metalness:.25,bumpMap:grain(6,110,146),bumpScale:.18}),pad=std({color:'#17191c',roughness:.86,bumpMap:grain(5,80,176),bumpScale:.45}),trim=std({color:'#8d949b',roughness:.24,metalness:.95}),black=std({color:'#0c0e10',roughness:.38}),hide=std({color:'#5c1524',roughness:.6,bumpMap:grain(4,90,166),bumpScale:.35}),liner=std({color:'#3a3d41',roughness:.9});
  const add=(geo,mat,x,y,z,p=root)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
  const ex=A.build(true);ex.group.position.y=-.06;root.add(ex.group);C.prop=ex.prop;

  /* main panel */
  const P=new T.Group();P.position.set(0,.2,-.82);P.rotation.x=-.16;root.add(P);
  add(new T.ExtrudeGeometry(shape([[-.80,-.5],[-.80,.12],[-.80,.212,-.70,.212],[.70,.212],[.80,.212,.80,.12],[.80,-.5]]),{depth:.03,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:3}),shell,0,0,-.04,P);
  /* soft glareshield with a low binnacle over the displays */
  const gs=new T.ExtrudeGeometry(shape([[-.86,-.012],[-.86,.012,-.74,.018],[-.50,.022,-.44,.036],[0,.052,.44,.036],[.50,.022,.74,.018],[.86,.012,.86,-.012]]),{depth:.37,bevelEnabled:true,bevelSize:.010,bevelThickness:.014,bevelSegments:5,curveSegments:24});add(gs,pad,0,.424,-1.19);
  const st=new T.InstancedMesh(new T.BoxGeometry(.012,.0022,.002),std({color:'#a8324a',roughness:.7,emissive:'#5c1524',emissiveIntensity:.5}),78),M4=new T.Matrix4();for(let i=0;i<78;i++){const x=-.72+i*.0187,a=Math.abs(x),y=a>.5?.418+.0135*(1-(a-.5)*.6):.432+.012*(1-a/.5);M4.makeTranslation(x,y,-.8055);st.setMatrixAt(i,M4)}root.add(st);
  /* frame, doors, roof */
  for(const s of[-1,1]){root.add(tube([s*.82,.40,-1.18],[s*.68,1.18,-.56],.019,shell,14));root.add(tube([s*.68,1.18,-.56],[s*.68,1.18,.9],.022,shell,14));root.add(tube([s*.82,.34,-1.18],[s*.82,.34,.9],.026,pad,14));root.add(tube([s*.82,.34,.52],[s*.68,1.18,.52],.022,shell,14));
    add(new T.BoxGeometry(.05,.9,2.2),hide,s*.835,-.12,-.1);root.add(tube([s*.800,.285,-1.1],[s*.800,.285,.9],.0035,trim,8))}
  root.add(tube([-.68,1.18,-.56],[.68,1.18,-.56],.022,shell,14));add(new T.BoxGeometry(1.38,.03,1.6),liner,0,1.21,.24);
  /* windscreen */
  const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uS:{value:new T.Vector3(0,1,0)}},vertexShader:`varying vec3 n,v;void main(){n=normal;v=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 uS;varying vec3 n,v;void main(){vec3 N=normalize(n),V=normalize(v);float f=pow(clamp(1.-abs(dot(N,V)),0.,1.),3.);float g=pow(clamp(dot(-V,uS),0.,1.),12.)*.10;gl_FragColor=vec4(vec3(1.,.80,.60),clamp(f*.10+g,0.,.3));}`});C.glass=glass;
  const wg=new T.PlaneGeometry(1,1,16,10),wp=wg.attributes.position;for(let i=0;i<wp.count;i++){const u=wp.getX(i)*2,t=wp.getY(i)+.5;wp.setXYZ(i,u*(.82-.14*t),.42+.76*t,-1.18+.62*t-.10*Math.sin(t*3.14)*(1-u*u)-.08*(1-u*u))}wg.computeVertexNormals();
  const ws=new T.Mesh(wg,glass);ws.renderOrder=8;root.add(ws);

  /* two displays */
  const DW=.330,DH=.1895,pfd=screen(1024,588),mfd=screen(1024,588),disp=(x,s)=>{add(new T.ExtrudeGeometry(rbox(DW+.026,DH+.022,.010),{depth:.006,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:2}),black,x,.080,-.006,P);
    const m=add(new T.PlaneGeometry(DW,DH),new T.MeshBasicMaterial({map:s.t,color:new T.Color(1.05,1.05,1.05)}),x,.080,.0035,P);m.castShadow=m.receiveShadow=false;
    const gl=add(new T.PlaneGeometry(DW,DH),new T.MeshPhysicalMaterial({transparent:true,opacity:.06,roughness:.16,color:'#fff'}),x,.080,.005,P);gl.castShadow=false;return m};
  disp(-.188,pfd);const ms=disp(.188,mfd);ms.userData.map=true;C.pick.push(ms);
  /* ---------- the fox phone holder from secondary school: the head slides down to grip the phone ---------- */
  {const fox=C.fox=new T.Group(),head=C.foxHead=new T.Group();fox.scale.setScalar(.000205);fox.add(head);root.add(fox);
  const wood=std({color:'#dca06a',roughness:.78,bumpMap:grain(.01,100,156),bumpScale:.25,emissive:'#5a3014',emissiveIntensity:.55}),e={depth:60,bevelEnabled:true,bevelSize:5,bevelThickness:5,bevelSegments:2};
  add(new T.ExtrudeGeometry(shape([[30,-65],[150,-185],[230,-180],[310,-135,520,-150],[680,-15],[662,-300],[700,-325],[807,-330],[800,-400],[560,-520],[255,-555],[85,-630],[140,-520],[85,-540],[150,-400]]),e),wood,-400,1150,40,head);
  add(new T.ExtrudeGeometry(shape([[250,-540],[570,-520],[560,-830],[605,-890],[605,-1010],[210,-1010],[190,-920],[265,-830]]),e),wood,-400,1150,0,fox);add(new T.BoxGeometry(430,60,330),wood,0,125,120,fox);add(new T.BoxGeometry(430,90,40),wood,0,160,270,fox);
  C.eye=add(new T.IcosahedronGeometry(42,1),std({color:'#ff2338',roughness:.1,emissive:'#ff1030',emissiveIntensity:.7,flatShading:true}),152,830,112,head);
  for(const[dy,r]of[[0,52],[-38,46]]){const a=new T.Mesh(new T.TorusGeometry(r,9,8,20,2.5),black);a.position.set(-78,800+dy,108);a.rotation.z=.25;head.add(a)}
  add(new T.SphereGeometry(18,10,8),black,38,640,108,head);
  const hit=new T.Mesh(new T.BoxGeometry(960,1250,420),new T.MeshBasicMaterial({visible:false}));hit.position.set(20,600,100);hit.userData.fox=true;fox.add(hit);C.pick.push(hit);
  const lamp=new T.PointLight('#ffd9b0',.25,1.0,1.6);root.add(lamp);
  let hv=0,tap=-9;C.tapFox=t=>{tap=t};
  /* keep it in view on narrow screens */
  C.placeFox=asp=>{const x=Math.max(.13,Math.min(.47,asp*.34));fox.position.set(x,.424+.030*(1-Math.max(0,x-.3)/.5)+.012,-.93);fox.rotation.y=-.16-x*.5;lamp.position.set(x-.30,.86,-.62);fox.scale.setScalar(asp<1?.00015:.000205)};
  C.moveFox=(t,dt,over)=>{hv+=((over?1:0)-hv)*Math.min(1,dt*9);const k=(t-tap)/.7,p=k>0&&k<1?Math.sin(k*Math.PI):0;head.position.y=hv*55-p*95;head.rotation.z=Math.sin(t*1.3)*.012*(1-hv)+hv*.05;C.eye.material.emissiveIntensity=.6+Math.pow(Math.max(0,Math.sin(t*1.2)),8)*1.6+hv*1.8+p*4}}
  /* vents, standby dials, knobs */
  for(const s of[-1,1]){const v=new T.Group();v.position.set(s*.60,.10,.0);P.add(v);add(new T.TorusGeometry(.046,.005,12,40),trim,0,0,.003,v);add(new T.CircleGeometry(.045,36),black,0,0,.001,v).castShadow=false;for(let i=-3;i<4;i++){const w=1.72*Math.sqrt(Math.max(.0001,.00185-i*i*.000126));add(new T.BoxGeometry(w,.003,.016),shell,0,i*.0112,.003,v).rotation.x=.5}
    const k=new T.Group();k.position.set(s*.465,.03,0);P.add(k);for(const[y,r]of[[.13,.0125],[.065,.0165],[0,.0125]]){const a=add(new T.CylinderGeometry(r,r*1.08,.018,28),black,0,y,.012,k);a.rotation.x=Math.PI/2;const b=add(new T.CylinderGeometry(r*.72,r*.72,.006,28),trim,0,y,.022,k);b.rotation.x=Math.PI/2}}

  /* ---------- drawing the displays ---------- */
  const IS=World.islands;let acc=9,acc2=9;
  const txt=(g,t,x,y,s,c,al='left',w=500)=>{g.font=`${w} ${s}px ${FONT}`;g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.fillText(t,x,y)};
  function drawPFD(s){const{g,w,h}=pfd,cx=w*.47,cy=h*.44,k=9.2;g.save();g.fillStyle='#0b0e12';g.fillRect(0,0,w,h);
    g.translate(cx,cy);g.rotate(-s.bank);const p=s.pitch*57.3*k;let q=g.createLinearGradient(0,p-420,0,p);q.addColorStop(0,'#0f3f78');q.addColorStop(1,'#4f93c9');g.fillStyle=q;g.fillRect(-900,p-1200,1800,1200);q=g.createLinearGradient(0,p,0,p+420);q.addColorStop(0,'#6b5340');q.addColorStop(1,'#2e241d');g.fillStyle=q;g.fillRect(-900,p,1800,1200);g.fillStyle='#fff';g.fillRect(-900,p-1.5,1800,3);
    for(let d=-30;d<=30;d+=5){if(!d)continue;const W=d%10?34:72;g.fillRect(-W,p-d*k-1,W*2,2.4);if(!(d%10)){txt(g,Math.abs(d),-W-12,p-d*k,20,'#fff','right');txt(g,Math.abs(d),W+12,p-d*k,20,'#fff')}}g.restore();
    g.save();g.translate(cx,cy);g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(0,0,205,-Math.PI*.833,-Math.PI*.167);g.stroke();for(const a of[-60,-45,-30,-20,-10,10,20,30,45,60]){g.save();g.rotate(a*D);g.fillStyle='#fff';g.fillRect(-1.5,-(a%30?217:225),3,a%30?12:20);g.restore()}g.fillStyle='#fff';g.beginPath();g.moveTo(0,-206);g.lineTo(-10,-226);g.lineTo(10,-226);g.fill();g.rotate(-s.bank);g.beginPath();g.moveTo(0,-202);g.lineTo(-10,-182);g.lineTo(10,-182);g.fill();g.restore();
    g.strokeStyle='#0b0e12';g.lineWidth=12;const mark=()=>{g.beginPath();g.moveTo(cx-170,cy);g.lineTo(cx-70,cy);g.lineTo(cx-70,cy+20);g.moveTo(cx+170,cy);g.lineTo(cx+70,cy);g.lineTo(cx+70,cy+20);g.stroke()};mark();g.strokeStyle='#f4f4f0';g.lineWidth=6;mark();g.fillStyle='#f4f4f0';g.fillRect(cx-5,cy-5,10,10);
    const tape=(x,W,v,step,px,al,big,f)=>{g.save();g.fillStyle='rgba(8,11,15,.62)';g.fillRect(x,40,W,h-170);g.beginPath();g.rect(x,40,W,h-170);g.clip();const c0=Math.round(v/step);for(let i=c0-7;i<=c0+7;i++){const y=cy-(i*step-v)*px;g.fillStyle='#fff';const r=al==='right';g.fillRect(r?x+W-(i%big?10:18):x,y-1,i%big?10:18,2);if(!(i%big)&&i>=0)txt(g,f(i*step),r?x+W-26:x+26,y,24,'#e6eaee',al)}g.restore();g.fillStyle='#0b0e12';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.rect(x-(al==='right'?0:6),cy-25,W+6,50);g.fill();g.stroke();txt(g,f(Math.round(v)),al==='right'?x+W-14:x+18,cy+1,34,'#fff',al,600)};
    tape(44,104,s.ias,5,7.6,'right',2,i=>i);tape(w-250,132,s.pos.y*3.281*10,100,.42,'left',2,i=>i);txt(g,'kt',96,24,20,'#9fb0bd','center');txt(g,'ft',w-184,24,20,'#9fb0bd','center');
    g.fillStyle='rgba(8,11,15,.62)';g.fillRect(w-96,90,44,h-270);g.fillStyle='#62d394';const vy=Math.max(-130,Math.min(130,-s.vs*14));g.fillRect(w-92,cy+Math.min(0,vy),14,Math.abs(vy)+2);
    g.fillStyle='rgba(8,11,15,.72)';g.fillRect(0,h-112,w,112);const hd=((s.heading/D)%360+360)%360;for(let a=Math.ceil((hd-48)/5)*5;a<hd+48;a+=5){const x=cx+(a-hd)*9.4,n=((a%360)+360)%360;g.fillStyle='#fff';g.fillRect(x-1,h-112,2,a%10?10:18);if(!(a%30))txt(g,{0:'N',90:'E',180:'S',270:'W'}[n]||n/10,x,h-76,26,'#fff','center',600);else if(!(a%10))txt(g,n/10,x,h-76,19,'#a9b6c0','center')}
    g.fillStyle='#fff';g.beginPath();g.moveTo(cx,h-110);g.lineTo(cx-9,h-126);g.lineTo(cx+9,h-126);g.fill();txt(g,String(Math.round(hd)).padStart(3,'0')+'°',cx,h-32,30,'#fff','center',600);txt(g,C.mode||'',44,h-32,22,'#62d394');pfd.t.needsUpdate=true}
  /* chart of the real coastline, drawn once */
  const chart=screen(700,588),MS=.245;{const g=chart.g,im=g.createImageData(700,588);for(let y=0;y<588;y++)for(let x=0;x<700;x++){const v=World.height((x-350)/MS,(y-294)/MS),k=(y*700+x)*4,c=v>22?[74,82,78]:v>6?[56,70,64]:v>0?[92,96,86]:v>-9?[24,52,66]:[13,27,38];im.data[k]=c[0];im.data[k+1]=c[1];im.data[k+2]=c[2];im.data[k+3]=255}g.putImageData(im,0,0);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.setLineDash([2,8]);g.beginPath();g.arc(350,294,985*MS,0,7);g.stroke()}
  C.mapPick=(u,v)=>{const x=u*1024,y=(1-v)*588;if(x>700){const i=Math.floor((y-74)/78);return i>=0&&i<IS.length?IS[i].key:null}let b=null,bd=46;for(const i of IS){const d=Math.hypot(350+i.x*MS-x,294+i.z*MS-y);if(d<bd){bd=d;b=i.key}}return b};
  function drawMFD(s,active,hover){const{g,w,h}=mfd;g.drawImage(chart.c,0,0);g.fillStyle='#0e1317';g.fillRect(700,0,324,h);txt(g,'Chapters',728,40,22,'#9fb0bd');
    IS.forEach((i,n)=>{const x=350+i.x*MS,y=294+i.z*MS,on=i.key===active,hv=i.key===hover,d=Math.hypot(i.x-s.pos.x,i.z-s.pos.z);g.strokeStyle=on?'#62d394':'#fff';g.fillStyle=on?'#62d394':'#0e1317';g.lineWidth=3;g.beginPath();g.moveTo(x,y-11);g.lineTo(x+11,y);g.lineTo(x,y+11);g.lineTo(x-11,y);g.closePath();g.fill();g.stroke();
      const Y=74+n*78;if(on||hv){g.fillStyle=on?'#1d4a38':'#242c33';g.fillRect(712,Y+4,300,70)}txt(g,(n+1)+'  '+site[i.key].button,728,Y+40,27,on?'#bff0d5':'#f2f4f5');txt(g,(d/1000).toFixed(1)+' km',996,Y+40,20,'#9fb0bd','right')});
    const x=350+s.pos.x*MS,y=294+s.pos.z*MS;g.save();g.translate(Math.max(16,Math.min(684,x)),Math.max(16,Math.min(572,y)));g.rotate(s.heading);g.fillStyle='#fff';g.strokeStyle='#0e1317';g.lineWidth=4;g.beginPath();g.moveTo(0,-20);g.lineTo(13,15);g.lineTo(0,8);g.lineTo(-13,15);g.closePath();g.stroke();g.fill();g.restore();mfd.t.needsUpdate=true}
  C.update=function(s,dt,t,active,hover){C.prop.rotation.z+=dt*38;C.mode=s.mode==='free'?(t-s.hand<5?'Manual':'Autopilot'):s.mode==='warp'?'En route':'Holding';acc+=dt;acc2+=dt;if(acc>.07){acc=0;drawPFD(s)}if(acc2>.16||hover!==C.hv||active!==C.ac){acc2=0;C.hv=hover;C.ac=active;drawMFD(s,active,hover)}};
  return C};
})();
