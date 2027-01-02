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

A.build=function(inside,far){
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
  const disc=new T.Mesh(new T.CircleGeometry(1.05,48),new T.ShaderMaterial({uniforms:{on:{value:1}},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float on;void main(){float r=length(p),a=atan(p.y,p.x);float k=clamp(.5+.5*cos(a*2.),0.,1.),b=mix(smoothstep(.985,.992,k)*1.4,pow(k,5.)*.34+.05,on);if(on<.5&&r>1.)discard;b+=(1.-smoothstep(.0,.06,abs(r-.98)))*.08;gl_FragColor=vec4(mix(vec3(.10,.11,.13),vec3(.55,.52,.48),smoothstep(.9,.93,r)),b*.7*(1.-smoothstep(1.03,1.05,r)));}`}));prop.add(disc);g.add(prop);
  /* parts that move: flaps, ailerons, elevator, rudder and the wheels */
  const parts={fl:[],ai:[],gear:[]};let pose=()=>{};
  if(!inside&&!far){const hinge=(w,c,x,y,z,mt,yaw)=>{const h=new T.Group();h.position.set(x,y,z);const m=new T.Mesh(new T.BoxGeometry(w,.035,c).translate(0,0,c/2),mt);m.castShadow=m.receiveShadow=true;h.add(m);g.add(h);return h};
    for(const q of[-1,1]){parts.fl.push(hinge(2.2,.42,q*1.75,wy+.035,.52,white));parts.ai.push(hinge(1.9,.34,q*3.95,wy+.035,.60,line))}
    parts.el=hinge(3.4,.34,0,.42,5.25,line);parts.ru=new T.Group();parts.ru.position.set(0,1.15,5.28);const rm=new T.Mesh(new T.BoxGeometry(.07,1.5,.34).translate(0,0,.17),line);rm.castShadow=true;parts.ru.add(rm);g.add(parts.ru);
    const strut=std({color:'#c3c8cc',roughness:.35,metalness:.6}),tyre=std({color:'#15181a',roughness:.9});
    for(const[x,z,r,q]of[[0,-1.75,.22,0],[-1.25,.42,.27,-1],[1.25,.42,.27,1]]){const h=new T.Group();h.position.set(q*.45,-.38,z);const ln=Math.hypot(x-q*.45,1.25-.38-r),an=Math.atan2(x-q*.45,1.25-.38-r);const leg=new T.Mesh(new T.CylinderGeometry(.045,.06,ln,10).translate(0,-ln/2,0),strut),wh=new T.Mesh(new T.CylinderGeometry(r,r,.16,20).rotateZ(Math.PI/2),tyre),hub=new T.Mesh(new T.CylinderGeometry(r*.5,r*.5,.18,16).rotateZ(Math.PI/2),strut);leg.rotation.z=an;wh.position.set(x-q*.45,-(1.25-.38-r),0);hub.position.copy(wh.position);for(const m of[leg,wh,hub])m.castShadow=true;h.add(leg,wh,hub);g.add(h);parts.gear.push({h,q})}
    for(const q of[-1,1])g.add(tube([q*.56,-.2,-.25],[q*2.6,wy+.02,-.2],.035,white,8));
    pose=c=>{for(const h of parts.fl)h.rotation.x=(c.flap||0)*D;parts.ai[0].rotation.x=c.sx*.32;parts.ai[1].rotation.x=-c.sx*.32;parts.el.rotation.x=-c.sy*.4;parts.ru.rotation.y=-c.rud*.4;for(const{h,q}of parts.gear){h.visible=c.gear>.02;const k=1-c.gear;if(q)h.rotation.z=-q*k*1.5;else h.rotation.x=k*1.5}if(c.still)disc.material.uniforms.on.value=.0};pose({flap:0,sx:0,sy:0,rud:0,gear:0})}
  return{group:g,prop,pose,disc}};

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
  /* ---------- standby dials on the left ---------- */
  const art=(w,h,f)=>{const q=screen(w,h);f(q.g,w,h);q.t.needsUpdate=true;return q.t},lit=t=>new T.MeshBasicMaterial({map:t,color:new T.Color(.92,.9,.86)});
  const T2=(g,t,x,y,s,c='#e9ecee',w=600,al='center')=>{g.font=`${w} ${s}px ${FONT}`;g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.fillText(t,x,y)};
  const dials=C.dials={},face=(name,f)=>art(256,256,g=>{g.fillStyle='#0d1013';g.fillRect(0,0,256,256);g.translate(128,128);f(g);T2(g,name,0,46,19,'#9fb0bd')});
  const arc=(g,a,b,c,r=108,w=9)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,(a-90)*D,(b-90)*D);g.stroke()},tick=(g,a,l=14,w=3,c='#fff')=>{g.save();g.rotate(a*D);g.fillStyle=c;g.fillRect(-w/2,-116,w,l);g.restore()},num=(g,t,a,r=78,s=21)=>T2(g,t,Math.sin(a*D)*r,-Math.cos(a*D)*r,s);
  const kA=k=>20+(k-40)*2.9,rA=r=>-130+r/3000*260;
  const mk=(id,x,y,tex,needle)=>{const v=new T.Group();v.position.set(x,y,.002);P.add(v);add(new T.TorusGeometry(.0465,.0042,10,40),trim,0,0,.004,v);add(new T.CircleGeometry(.0455,40),lit(tex),0,0,.003,v).castShadow=false;const n=new T.Group();n.position.z=.0062;v.add(n);needle(n);dials[id]=n;return v};
  const white=new T.MeshBasicMaterial({color:'#f4f2ea'}),pin=(n,l=.036,w=.0032,m=white)=>{const q=new T.Mesh(new T.ShapeGeometry(shape([[-w/2,-l*.25],[w/2,-l*.25],[w/2,l*.8],[0,l],[-w/2,l*.8]])),m);n.add(q);const c=new T.Mesh(new T.CircleGeometry(.0048,18),black);c.position.z=.0006;n.add(c)};
  mk('asi',-.700,.128,face('KNOTS',g=>{arc(g,kA(42),kA(85),'#f2f2ee',92,6);arc(g,kA(48),kA(120),'#3fae62');arc(g,kA(120),kA(140),'#e0b53c');arc(g,kA(140)-1,kA(140)+2,'#e0382c',110,14);for(let k=40;k<=140;k+=10){tick(g,kA(k),k%20?10:17);if(!(k%20))num(g,k,kA(k),74,22)}}),n=>pin(n));
  mk('rpm',-.595,.128,face('RPM x100',g=>{arc(g,rA(2000),rA(2700),'#3fae62');arc(g,rA(2700)-1,rA(2700)+2,'#e0382c',110,14);for(let r=0;r<=3000;r+=250){tick(g,rA(r),r%500?9:16);if(!(r%500))num(g,r/100,rA(r),80,22)}}),n=>pin(n));
  mk('alt',-.490,.128,face('FEET',g=>{for(let i=0;i<50;i++)tick(g,i*7.2,i%5?8:16,i%5?2:3.5);for(let i=0;i<10;i++)num(g,i,i*36,82,25)}),n=>{pin(n,.038);const h=dials.alt2=new T.Group();h.position.z=-.0004;n.parent.add(h);h.position.z=.0056;pin(h,.024,.006)});
  mk('vsi',-.700,.022,face('FT/MIN x100',g=>{for(const v of[-20,-15,-10,-5,0,5,10,15,20]){const a=-90+v*8;tick(g,a,v%10?10:17);if(!(v%10))num(g,Math.abs(v),a,80,22)}}),n=>pin(n));
  mk('turn',-.595,.022,face('',g=>{for(const a of[-90,-70,70,90])tick(g,a,18,5);g.fillStyle='#e9ecee';g.fillRect(-46,58,92,22);T2(g,'L',-96,52,20);T2(g,'R',96,52,20);g.fillStyle='#0d1013';g.fillRect(-15,58,3,22);g.fillRect(12,58,3,22)}),n=>{for(const[w,h,x,y]of[[.066,.0036,0,0],[.003,.014,0,.006],[.018,.003,0,.011]]){const q=new T.Mesh(new T.PlaneGeometry(w,h),white);q.position.set(x,y,0);n.add(q)}const q=new T.Mesh(new T.CircleGeometry(.006,16),white);n.add(q);const b=dials.ball=new T.Mesh(new T.CircleGeometry(.0036,16),new T.MeshBasicMaterial({color:'#15181b'}));b.position.set(0,-.0245,.0062);n.parent.add(b)});
  mk('oil',-.490,.022,face('OIL     FUEL',g=>{arc(g,200,320,'#3fae62',96,8);arc(g,40,62,'#e0382c',96,8);arc(g,62,160,'#3fae62',96,8);for(const a of[200,260,320,40,100,160])tick(g,a,16);T2(g,'F',58,-74,20);T2(g,'E',58,18,20)}),n=>{pin(n,.030,.0028);const f=dials.fuel=new T.Group();f.position.z=.0066;n.parent.add(f);pin(f,.030,.0028)});

  /* ---------- levers on the right: wheels, flaps, throttle, mixture, trim ---------- */
  const LV=C.levers={},red=std({color:'#a8202c',roughness:.35}),ivory=std({color:'#d9d5c9',roughness:.5}),knob=std({color:'#767d85',roughness:.4,emissive:'#23272b'});
  const plate=art(1024,512,(g,w,h)=>{g.fillStyle='#2a3036';g.fillRect(0,0,w,h);const X=x=>(x-.395)/.40*w,Y=y=>(.185-y)/.20*h,slot=x=>{g.fillStyle='#050607';g.fillRect(X(x)-9,Y(.150),18,Y(-.002)-Y(.150))};
    for(const[x,t]of[[.432,'GEAR'],[.518,'FLAPS'],[.608,'POWER'],[.676,'MIX'],[.755,'TRIM']])T2(g,t,X(x),Y(.172),27,'#cdd6dc');for(const x of[.432,.518,.608,.676])slot(x);
    T2(g,'UP',X(.432)+62,Y(.128),22);T2(g,'DOWN',X(.432)+72,Y(.030),22);[0,10,20,30].forEach((f,i)=>{const y=.142-i*.045;T2(g,f+'°',X(.518)+52,Y(y),24);g.fillStyle='#cdd6dc';g.fillRect(X(.518)+14,Y(y)-1.5,14,3)});
    for(const[y,t]of[[.140,'FULL'],[.010,'IDLE']])T2(g,t,X(.608)+46,Y(y),20);T2(g,'RUN',X(.676)+46,Y(.140),20);T2(g,'CUT',X(.676)+46,Y(.010),20);T2(g,'NOSE DOWN',X(.748),Y(.143),19);T2(g,'NOSE UP',X(.748),Y(.006),19)});
  add(new T.PlaneGeometry(.40,.20),new T.MeshBasicMaterial({map:plate,color:new T.Color(.9,.88,.84)}),.595,.085,.0012,P).castShadow=false;
  const lever=(id,x,y0,y1,hit)=>{const v=new T.Group();v.position.set(x,y0,0);P.add(v);const h=new T.Mesh(new T.BoxGeometry(hit,.20,.05),new T.MeshBasicMaterial({visible:false}));h.position.set(x,.075,.03);h.userData.lever=id;P.add(h);C.pick.push(h);LV[id]={v,y0,y1,x};const s=add(new T.CylinderGeometry(.0042,.0042,.034,12),trim,0,0,.017,v);s.rotation.x=Math.PI/2;return v};
  {let v=lever('gear',.432,.128,.014,.062);const w=add(new T.CylinderGeometry(.0155,.0155,.013,26),ivory,0,0,.036,v);w.rotation.z=Math.PI/2;const r=add(new T.TorusGeometry(.0150,.0042,8,26),black,0,0,.036,v);r.rotation.y=Math.PI/2;
   v=lever('flap',.518,.142,.007,.070);add(new T.ExtrudeGeometry(rbox(.034,.013,.004),{depth:.012,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:2}),ivory,0,0,.030,v);
   v=lever('throttle',.608,.006,.142,.060);add(new T.SphereGeometry(.0165,22,14),knob,0,0,.037,v).scale.set(1.15,.9,1);
   v=lever('mix',.676,.006,.142,.058);const m=add(new T.CylinderGeometry(.0135,.0135,.016,10),red,0,0,.036,v);m.rotation.x=Math.PI/2;for(let i=0;i<10;i++){const a=i/10*6.283;const b=add(new T.BoxGeometry(.0035,.0035,.016),red,Math.cos(a)*.0135,Math.sin(a)*.0135,.036,v);b.rotation.z=a}
   const t=C.trimWheel=new T.Group();t.position.set(.755,.075,.004);P.add(t);const tw=add(new T.CylinderGeometry(.045,.045,.017,40),knob,0,0,0,t);tw.rotation.z=Math.PI/2;for(let i=0;i<20;i++){const a=i/20*6.283,b=add(new T.BoxGeometry(.018,.004,.004),shell,0,Math.sin(a)*.045,Math.cos(a)*.045,t);b.rotation.x=-a}const dot=add(new T.BoxGeometry(.019,.006,.004),ivory,0,0,.0455,t);
   const h=new T.Mesh(new T.BoxGeometry(.05,.13,.06),new T.MeshBasicMaterial({visible:false}));h.position.set(.755,.075,.03);h.userData.lever='trim';P.add(h);C.pick.push(h)}
  /* three green lights for the wheels, and a row of warning lights */
  C.lamps=[[.462,.088],[.452,.072],[.472,.072]].map(([x,y],i)=>{const m=add(new T.SphereGeometry(.0052,14,10),new T.MeshBasicMaterial({color:'#12301d'}),x,y,.006,P);m.castShadow=false;return m});
  const ann=screen(1024,64);C.warn=add(new T.PlaneGeometry(.330,.0205),new T.MeshBasicMaterial({map:ann.t}),.188,-.0385,.004,P);C.warn.castShadow=false;
  const drawWarn=(l)=>{const g=ann.g;g.fillStyle='#0b0d0f';g.fillRect(0,0,1024,64);l.forEach(([t,on,c],i)=>{const x=i*171;g.fillStyle=on?c:'#171b1e';g.fillRect(x+4,6,163,52);T2(g,t,x+85,33,25,on?'#0b0d0f':'#4a5358')});ann.t.needsUpdate=true};

  /* ---------- the control wheel ---------- */
  {const Y=C.yoke=new T.Group(),h=C.horn=new T.Group();Y.position.set(0,.268,-.575);root.add(Y);Y.add(h);h.scale.setScalar(.86);const grip=std({color:'#44494f',roughness:.7,bumpMap:grain(8,90,166),bumpScale:.3}),pipe=(p,r,m)=>{const q=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),40,r,12),m);q.castShadow=q.receiveShadow=true;h.add(q)};
    for(const q of[-1,1]){pipe([[q*.02,-.012,0],[q*.085,-.016,0],[q*.130,.006,0],[q*.142,.060,0],[q*.132,.108,-.004]],.0125,grip);const e=add(new T.SphereGeometry(.0126,14,10),grip,q*.132,.108,-.004,h);const b=add(new T.CylinderGeometry(.0052,.0052,.008,12),q<0?red:ivory,q*.1335,.098,.012,h);b.rotation.x=Math.PI/2}
    add(new T.ExtrudeGeometry(rbox(.088,.052,.014),{depth:.020,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:3}),shell,0,-.014,-.010,h);const pl=art(256,128,g=>{g.fillStyle='#6d1428';g.fillRect(0,0,256,128);T2(g,'KN 2027',128,66,44,'#f6eef0')});add(new T.PlaneGeometry(.052,.022),new T.MeshBasicMaterial({map:pl,color:new T.Color(.7,.7,.7)}),0,-.014,.0146,h).castShadow=false;
    const sh_=add(new T.CylinderGeometry(.010,.010,.24,16),black,0,-.014,-.13,Y);sh_.rotation.x=Math.PI/2;const pl2=new T.PointLight('#ffe6c8',.11,1.1,1.5);pl2.position.set(0,.43,-.52);root.add(pl2)}

  /* ---------- drawing the displays ---------- */
  const IS=World.islands;let acc=9,acc2=9;
  const txt=(g,t,x,y,s,c,al='left',w=500)=>{g.font=`${w} ${s}px ${FONT}`;g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.fillText(t,x,y)};
  function drawPFD(s){const{g,w,h}=pfd,cx=w*.47,cy=h*.44,k=9.2;g.save();g.fillStyle='#0b0e12';g.fillRect(0,0,w,h);
    g.translate(cx,cy);g.rotate(-s.bank);const p=s.pitch*57.3*k;let q=g.createLinearGradient(0,p-420,0,p);q.addColorStop(0,'#0f3f78');q.addColorStop(1,'#4f93c9');g.fillStyle=q;g.fillRect(-900,p-1200,1800,1200);q=g.createLinearGradient(0,p,0,p+420);q.addColorStop(0,'#6b5340');q.addColorStop(1,'#2e241d');g.fillStyle=q;g.fillRect(-900,p,1800,1200);g.fillStyle='#fff';g.fillRect(-900,p-1.5,1800,3);
    for(let d=-30;d<=30;d+=5){if(!d)continue;const W=d%10?34:72;g.fillRect(-W,p-d*k-1,W*2,2.4);if(!(d%10)){txt(g,Math.abs(d),-W-12,p-d*k,20,'#fff','right');txt(g,Math.abs(d),W+12,p-d*k,20,'#fff')}}g.restore();
    g.save();g.translate(cx,cy);g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(0,0,205,-Math.PI*.833,-Math.PI*.167);g.stroke();for(const a of[-60,-45,-30,-20,-10,10,20,30,45,60]){g.save();g.rotate(a*D);g.fillStyle='#fff';g.fillRect(-1.5,-(a%30?217:225),3,a%30?12:20);g.restore()}g.fillStyle='#fff';g.beginPath();g.moveTo(0,-206);g.lineTo(-10,-226);g.lineTo(10,-226);g.fill();g.rotate(-s.bank);g.beginPath();g.moveTo(0,-202);g.lineTo(-10,-182);g.lineTo(10,-182);g.fill();g.restore();
    g.strokeStyle='#0b0e12';g.lineWidth=12;const mark=()=>{g.beginPath();g.moveTo(cx-170,cy);g.lineTo(cx-70,cy);g.lineTo(cx-70,cy+20);g.moveTo(cx+170,cy);g.lineTo(cx+70,cy);g.lineTo(cx+70,cy+20);g.stroke()};mark();g.strokeStyle='#f4f4f0';g.lineWidth=6;mark();g.fillStyle='#f4f4f0';g.fillRect(cx-5,cy-5,10,10);
    const tape=(x,W,v,step,px,al,big,f)=>{g.save();g.fillStyle='rgba(8,11,15,.62)';g.fillRect(x,40,W,h-170);g.beginPath();g.rect(x,40,W,h-170);g.clip();const c0=Math.round(v/step);for(let i=c0-7;i<=c0+7;i++){const y=cy-(i*step-v)*px;g.fillStyle='#fff';const r=al==='right';g.fillRect(r?x+W-(i%big?10:18):x,y-1,i%big?10:18,2);if(!(i%big)&&i>=0)txt(g,f(i*step),r?x+W-26:x+26,y,24,'#e6eaee',al)}g.restore();g.fillStyle='#0b0e12';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.rect(x-(al==='right'?0:6),cy-25,W+6,50);g.fill();g.stroke();txt(g,f(Math.round(v)),al==='right'?x+W-14:x+18,cy+1,34,'#fff',al,600)};
    tape(44,104,s.ias,5,7.6,'right',2,i=>i);tape(w-250,132,s.pos.y*3.281,20,2.3,'left',5,i=>i);txt(g,'kt',96,24,20,'#9fb0bd','center');txt(g,'ft',w-184,24,20,'#9fb0bd','center');
    if(s.ils){const r=s.ils,dia=(x,y)=>{g.fillStyle='#e07bea';g.beginPath();g.moveTo(x,y-11);g.lineTo(x+11,y);g.lineTo(x,y+11);g.lineTo(x-11,y);g.fill()};g.fillStyle='rgba(8,11,15,.62)';g.fillRect(cx-130,h-158,260,30);g.fillRect(w-286,cy-130,30,260);g.strokeStyle='#fff';g.lineWidth=2;for(const d of[-100,-50,50,100]){g.beginPath();g.arc(cx+d,h-143,5,0,7);g.stroke();g.beginPath();g.arc(w-271,cy+d,5,0,7);g.stroke()}g.fillStyle='#fff';g.fillRect(cx-1,h-156,2,26);g.fillRect(w-284,cy-1,26,2);
      dia(cx+Math.max(-120,Math.min(120,-r.lx*100)),h-143);if(r.gs!=null)dia(w-271,cy+Math.max(-120,Math.min(120,r.gs*100)));txt(g,r.name,cx-205,68,22,'#e07bea','left',600);txt(g,r.km+' km',cx+205,68,22,'#e07bea','right',600)}
    /* where the aircraft is really going */
    if(s.hand3d){const vx=s.fpa[0]*57.3*k,vy=s.fpa[1]*57.3*k;g.save();g.beginPath();g.rect(160,44,w-460,h-210);g.clip();g.strokeStyle='#62d394';g.lineWidth=4;g.beginPath();g.arc(cx+vx,cy+vy,11,0,7);g.moveTo(cx+vx-11,cy+vy);g.lineTo(cx+vx-28,cy+vy);g.moveTo(cx+vx+11,cy+vy);g.lineTo(cx+vx+28,cy+vy);g.moveTo(cx+vx,cy+vy-11);g.lineTo(cx+vx,cy+vy-22);g.stroke();g.restore()}
    g.fillStyle='rgba(8,11,15,.62)';g.fillRect(w-96,90,44,h-270);g.fillStyle='#62d394';const vy=Math.max(-130,Math.min(130,-s.vs*14));g.fillRect(w-92,cy+Math.min(0,vy),14,Math.abs(vy)+2);
    g.fillStyle='rgba(8,11,15,.72)';g.fillRect(0,h-112,w,112);const hd=((s.heading/D)%360+360)%360;for(let a=Math.ceil((hd-48)/5)*5;a<hd+48;a+=5){const x=cx+(a-hd)*9.4,n=((a%360)+360)%360;g.fillStyle='#fff';g.fillRect(x-1,h-112,2,a%10?10:18);if(!(a%30))txt(g,{0:'N',90:'E',180:'S',270:'W'}[n]||n/10,x,h-76,26,'#fff','center',600);else if(!(a%10))txt(g,n/10,x,h-76,19,'#a9b6c0','center')}
    g.fillStyle='#fff';g.beginPath();g.moveTo(cx,h-110);g.lineTo(cx-9,h-126);g.lineTo(cx+9,h-126);g.fill();txt(g,String(Math.round(hd)).padStart(3,'0')+'°',cx,h-32,30,'#fff','center',600);txt(g,C.mode||'',44,h-32,22,'#62d394');pfd.t.needsUpdate=true}
  /* chart of the real coastline, drawn once */
  const chart=screen(700,588),MS=.245;{const g=chart.g,im=g.createImageData(700,588);for(let y=0;y<588;y++)for(let x=0;x<700;x++){const v=World.height((x-350)/MS,(y-294)/MS),k=(y*700+x)*4,c=v>22?[74,82,78]:v>6?[56,70,64]:v>0?[92,96,86]:v>-9?[24,52,66]:[13,27,38];im.data[k]=c[0];im.data[k+1]=c[1];im.data[k+2]=c[2];im.data[k+3]=255}g.putImageData(im,0,0);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.setLineDash([2,8]);g.beginPath();g.arc(350,294,985*MS,0,7);g.stroke();const F=World.field,X=350+F.x*MS,Y=294+F.z*MS,sx=Math.sin(F.a)*F.L/2*MS,sy=-Math.cos(F.a)*F.L/2*MS;g.setLineDash([]);g.strokeStyle='#e07bea';g.lineWidth=7;g.beginPath();g.moveTo(X-sx,Y-sy);g.lineTo(X+sx,Y+sy);g.stroke();g.strokeStyle='rgba(224,123,234,.5)';g.lineWidth=2;g.setLineDash([7,7]);g.beginPath();g.moveTo(X-sx,Y-sy);g.lineTo(X-sx*3.6,Y-sy*3.6);g.stroke();g.setLineDash([]);for(const i of World.islands){const t=i.strip,a=350+t.x*MS,b=294+t.z*MS,u=Math.sin(t.a)*t.L/2*MS,v=-Math.cos(t.a)*t.L/2*MS;g.strokeStyle='#dfe9a8';g.lineWidth=5;g.beginPath();g.moveTo(a-u,b-v);g.lineTo(a+u,b+v);g.stroke()}}
  const DEST=IS.concat({key:'field',x:World.field.x,z:World.field.z});
  C.mapPick=(u,v)=>{const x=u*1024,y=(1-v)*588;if(x>700){const i=Math.floor((y-62)/74);return i>=0&&i<DEST.length?'land:'+DEST[i].key:null}let b=null,bd=52;for(const i of DEST){const d=Math.hypot(350+i.x*MS-x,294+i.z*MS-y);if(d<bd){bd=d;b='land:'+i.key}}return b};
  function drawMFD(s,active,hover){const{g,w,h}=mfd;g.drawImage(chart.c,0,0);g.fillStyle='#0e1317';g.fillRect(700,0,324,h);txt(g,'Click to land there',728,36,22,'#9fb0bd');
    DEST.forEach((i,n)=>{const x=350+i.x*MS,y=294+i.z*MS,on=i.key===(s.dest||active),hv=hover==='land:'+i.key,fd=i.key==='field',d=Math.hypot(i.x-s.pos.x,i.z-s.pos.z);g.strokeStyle=on?'#62d394':hv?'#dfe9a8':fd?'#e07bea':'#fff';if(hv){g.fillStyle='rgba(223,233,168,.22)';g.beginPath();g.arc(x,y,44,0,7);g.fill()}g.fillStyle=on?'#62d394':'#0e1317';g.lineWidth=3;g.beginPath();g.moveTo(x,y-11);g.lineTo(x+11,y);g.lineTo(x,y+11);g.lineTo(x-11,y);g.closePath();g.fill();g.stroke();
      const Y=62+n*74;if(on||hv){g.fillStyle=on?'#1d4a38':'#39443c';g.fillRect(712,Y+4,300,66)}txt(g,fd?'Airfield':site[i.key].button,728,Y+38,27,on?'#bff0d5':'#f2f4f5');txt(g,(d/1000).toFixed(1)+' km',996,Y+38,20,'#9fb0bd','right')});
    const x=350+s.pos.x*MS,y=294+s.pos.z*MS;g.save();g.translate(Math.max(16,Math.min(684,x)),Math.max(16,Math.min(572,y)));g.rotate(s.heading);g.fillStyle='#fff';g.strokeStyle='#0e1317';g.lineWidth=4;g.beginPath();g.moveTo(0,-20);g.lineTo(13,15);g.lineTo(0,8);g.lineTo(-13,15);g.closePath();g.stroke();g.fill();g.restore();mfd.t.needsUpdate=true}
  const ny=(k,v)=>{const L=LV[k];L.v.position.y+=(L.y0+(L.y1-L.y0)*v-L.v.position.y)*.25},ease=(o,k,v,q=.18)=>{o[k]+=(v-o[k])*q};let wa=9;
  const ON=new T.Color(.35,3.2,.9),MV=new T.Color(3,.9,.1),OFF=new T.Color('#12301d');
  C.update=function(s,dt,t,active,hover){C.prop.rotation.z+=dt*(4+s.rpm*.016);ex.disc.material.uniforms.on.value=s.rpm<300?0:1;C.mode=s.mode==='hand'?(s.sim.auto?'Autoland':s.sim.ground?'On the ground':'Manual'):s.mode==='free'?'Autopilot':s.mode==='warp'?'En route':'Holding';
    /* needles */
    dials.asi.rotation.z=-kA(Math.max(36,Math.min(146,s.ias)))*D;dials.rpm.rotation.z=-rA(s.rpm)*D;const ft=Math.max(0,s.pos.y*3.281);dials.alt.rotation.z=-(ft%1000)/1000*6.2832;dials.alt2.rotation.z=-ft/10000*6.2832;dials.vsi.rotation.z=Math.PI/2-Math.max(-21,Math.min(21,s.vs*1.9685))*8*D;
    dials.turn.rotation.z=-Math.max(-35,Math.min(35,s.turn*57.3*6.7))*D;dials.ball.position.x=Math.max(-.014,Math.min(.014,s.slip*.09));dials.oil.rotation.z=-(200+Math.min(1,s.rpm/2300)*78)*D;dials.fuel.rotation.z=-(62+18)*D;
    /* levers, wheel and lights */
    ny('gear',s.sim.gearSet);ny('flap',s.sim.flap/30);ny('throttle',s.sim.thr);ny('mix',s.sim.mix);ease(C.trimWheel.rotation,'x',s.sim.trim*9);C.horn.rotation.z=-s.stickX*1.05;C.yoke.position.z=-.575+s.stickY*.045;
    for(const k in LV){const on=hover==='lever:'+k;ease(LV[k].v.scale,'z',on?1.22:1);LV[k].v.scale.x=LV[k].v.scale.y=LV[k].v.scale.z}
    for(const m of C.lamps)m.material.color.copy(s.sim.gear>.98?ON:s.sim.gear>.02?MV:OFF);
    wa+=dt;if(wa>.15){wa=0;const bl=t%.5<.3;drawWarn([['STALL',s.sim.stall>.5&&bl&&s.mode==='hand'&&!s.sim.ground,'#ff5a46'],['LAND',!!s.dest,'#62d394'],['WHEELS',s.sim.gear>.98,'#62d394'],['BRAKE',s.sim.brake>.1,'#ffb03a'],['AP',s.mode!=='hand','#62d394'],['ILS',!!s.ils,'#e07bea']])}acc+=dt;acc2+=dt;if(acc>.07){acc=0;drawPFD(s)}if(acc2>.16||hover!==C.hv||active!==C.ac){acc2=0;C.hv=hover;C.ac=active;drawMFD(s,active,hover)}};
  return C};
})();
