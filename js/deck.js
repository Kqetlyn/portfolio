/* The small controls around the view while you fly: hints, result card, and the phone controls. */
(function(){
const $=s=>document.querySelector(s),root=document.documentElement,F=()=>window.Flight;let hide=0;
const Deck=window.Deck={
  on(v){root.classList.toggle('hand',v);$('#fly').textContent=v?'Autopilot on':'Fly and land';$('#deck').hidden=!v;if(v)$('#howto').hidden=true;if(!v)Deck.center()},
  coach(t){const c=$('#coach');clearTimeout(hide);if(t){c.textContent=t;c.classList.add('in');if(!root.classList.contains('hand'))hide=setTimeout(()=>c.classList.remove('in'),5200)}else c.classList.remove('in')},
  blink(){const s=$('#stage');s.classList.remove('blink');void s.offsetWidth;s.classList.add('blink')},
  result(r){const c=$('#result');if(!r){c.hidden=true;return}$('#result h2').textContent=r.title;$('#result p').textContent=r.text;$('#again').textContent=r.auto?'Now you try':r.bad?'Try again':'Land again';$('#home').textContent=r.bad?'Close':'Back to the tour';c.hidden=false},
  sync(s){const t=$('#thr');if(document.activeElement!==t||s.auto)t.value=Math.round(s.thr*100);const a=(id,x,on)=>{const b=$(id);if(b.lastChild.textContent!==x)b.lastChild.textContent=x;b.setAttribute('aria-pressed',!!on)};
    a('#wheels',s.gear>.98?'Down':s.gear<.02?'Up':'Moving',s.gearSet);$('#flapv').textContent=[0,10,20,30][s.flapSet]+'°';$('#steady').textContent='Steady hands: '+(s.help?'on':'off')},
  center(){if(F()){F().pad.x=F().pad.y=F().pad.brake=0}const k=$('#knob');if(k)k.style.transform=''}};
$('#fly').addEventListener('click',()=>{root.classList.contains('hand')?F().pilot('The autopilot has the aircraft.'):F().approach(false);$('#fly').blur()});
$('#again').addEventListener('click',()=>{F().approach(false);document.activeElement.blur()});$('#watch').addEventListener('click',e=>{F().approach(true);e.target.blur()});$('#redo').addEventListener('click',e=>{F().approach(false);e.target.blur()});
$('#home').addEventListener('click',()=>{Deck.result(null);F().pilot()});$('#steady').addEventListener('click',e=>{F().steady();e.target.blur()});
/* phone controls */
$('#thr').addEventListener('input',e=>F().lever('throttle',e.target.value/100));$('#wheels').addEventListener('click',()=>F().lever('gear',F().sim.gearSet?0:1));
$('#fup').addEventListener('click',()=>F().lever('flap',(F().sim.flapSet-1)/3));$('#fdn').addEventListener('click',()=>F().lever('flap',(F().sim.flapSet+1)/3));
const br=$('#brake'),b1=v=>e=>{e.preventDefault();F().pad.brake=v;br.setAttribute('aria-pressed',!!v)};br.addEventListener('pointerdown',b1(1));for(const n of['pointerup','pointercancel','pointerleave'])br.addEventListener(n,b1(0));br.addEventListener('contextmenu',e=>e.preventDefault());
const P=$('#pad');let id=null;const mv=e=>{const r=P.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/(R*.72),y=(e.clientY-r.top-R)/(R*.72);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}const z=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.10)/.90;F().pad.x=z(x)*Math.abs(z(x))**.35;F().pad.y=z(y)*Math.abs(z(y))**.35;$('#knob').style.transform=`translate(${x*R*.6}px,${y*R*.6}px)`};
P.addEventListener('pointerdown',e=>{id=e.pointerId;P.setPointerCapture(id);mv(e)});P.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});const off=e=>{if(e.pointerId!==id)return;id=null;F().pad.x=F().pad.y=0;$('#knob').style.transform=''};P.addEventListener('pointerup',off);P.addEventListener('pointercancel',off);
})();
