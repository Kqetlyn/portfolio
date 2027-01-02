/* Turns content.js into the logbook you read. */
(function(){
const S=window.SITE,$=s=>document.querySelector(s),KEYS=World.KEYS,root=document.documentElement,K=window.STICKERS,draft=!!S.showDraftNotes;
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const n in a){if(n==='class')e.className=a[n];else if(n==='html')e.innerHTML=a[n];else if(n.startsWith('on'))e.addEventListener(n.slice(2),a[n]);else if(a[n]!=null)e.setAttribute(n,a[n])}k.flat(Infinity).forEach(c=>c!=null&&c!==false&&e.append(c));return e};
/* **bold**, *italic* and [reminder] */
const fmt=t=>String(t||'').split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\])/).filter(Boolean).map(p=>p.startsWith('**')?el('strong',{},p.slice(2,-2)):/^\*.+\*$/.test(p)?el('em',{},p.slice(1,-1)):/^\[.+\]$/.test(p)?(draft?el('mark',{class:'todo'},p.slice(1,-1)):null):p);
const real=t=>!!String(t||'').replace(/\[[^\]]*\]/g,'').trim(),show=t=>draft?!!t:real(t),P=(t,c)=>show(t)?el('p',{class:c},fmt(t)):null,keep=l=>(l||[]).filter(x=>!x.hidden);
const ytid=u=>(u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)||[])[1],sub=(t,i)=>el('h3',{class:'sub'+(i?' tagged':'')},t,i?el('span',{class:'mini',html:K[i]}):null),ext=u=>/^http/.test(u)?'_blank':null;
const rows=(c,l)=>{l=l.filter(r=>show(r[1]));return l.length?el('dl',{class:c},l.map(([a,b])=>el('div',{},el('dt',{},a),el('dd',{},fmt(b))))):null};

function media(p,hint){const t=String(p.title||p.caption||'').replace(/[\[\]]/g,'');
  if(p.video)return el('div',{class:'media'+(p.tall?' tall':'')},el('video',{src:p.video,controls:'',playsinline:'',preload:'metadata',poster:p.image||null}));
  if(p.youtube&&ytid(p.youtube))return el('div',{class:'media'},el('iframe',{src:'https://www.youtube-nocookie.com/embed/'+ytid(p.youtube),title:t+' video',allow:'fullscreen; picture-in-picture',loading:'lazy'}));
  if(p.image)return el('div',{class:'media'+(p.fit==='contain'?' contain':'')},el('img',{src:p.image,alt:t,loading:'lazy'}));
  return draft?el('div',{class:'slot'},hint||'Photo or video'):null}
/* photo prints with a sticker on the corner */
const prints=l=>{l=keep(l).filter(p=>p.image||p.video||draft);return l.length?el('div',{class:'prints'},l.map(p=>el('figure',{class:p.wide?'wide':''},!p.image?media(p,'Photo'):p.video?media(p):el('button',{type:'button','aria-label':'Enlarge photo: '+p.caption,onclick:()=>big(p.image,p.caption)},el('img',{src:p.image,alt:p.caption,loading:'lazy',style:p.focus?'object-position:'+p.focus:null}),p.me?el('span',{class:'me',style:`left:${p.me[0]}%;top:${p.me[1]}%`,html:'<b>me!</b><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M12 3c14 3 17 15 11 34M12 27l11 12 10-13"/></svg>'}):null),el('figcaption',{},fmt(p.caption)),p.sticker&&K[p.sticker]?el('span',{class:'sticker pin',html:K[p.sticker]}):null))):null};
const link=(h,t,c)=>el('a',{class:c||'btn line',href:h,target:ext(h),rel:'noopener'},t);

/* folded until someone asks for it */
const fold=(what,...k)=>{const box=el('div',{class:'folded',hidden:''},k),b=el('button',{type:'button',class:'btn line more','aria-expanded':'false','aria-label':S.skills.showMore+': '+what,onclick:()=>{box.hidden=!box.hidden;b.setAttribute('aria-expanded',!box.hidden);b.setAttribute('aria-label',(box.hidden?S.skills.showMore:S.skills.showLess)+': '+what);b.firstChild.textContent=box.hidden?S.skills.showMore:S.skills.showLess}},el('span',{},S.skills.showMore),el('i',{html:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>'}));return[b,box]};

/* ---------- project selector ---------- */
const cats=S.projects.categories.map(c=>({name:c.name,list:keep(c.list).filter(p=>draft||real(p.title)&&p.details.some(d=>real(d[1])))})).filter(c=>c.list.length),all=cats.flatMap(c=>c.list.map((p,i)=>({p,c,i})));
const art=(p,c)=>el('span',{class:'sticker '+(c||''),html:K[p.icon]||K.plane}),shots=p=>(p.media||[]).filter(m=>m.image||m.video||m.youtube);
function route(p){return p.stages?el('ol',{class:'route'},p.stages.map((t,i)=>el('li',{class:i+1<p.now?'done':i+1===p.now?'now':'','aria-current':i+1===p.now?'step':null},el('i',{html:i+1===p.now?K.mark:''}),t))):null}
function selector(s){const grid=el('div',{class:'tiles',role:'tabpanel'}),tabs=cats.map((c,n)=>el('button',{type:'button',role:'tab',onclick:()=>pick(n),onkeydown:e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){const t=(n+d+cats.length)%cats.length;pick(t);tabs[t].focus()}}},c.name));
  function pick(n){tabs.forEach((t,i)=>{t.setAttribute('aria-selected',i===n);t.tabIndex=i===n?0:-1});grid.setAttribute('aria-label',cats[n].name+' projects');grid.replaceChildren(...cats[n].list.map(p=>{const m=shots(p).find(x=>x.image);return el('button',{type:'button',class:'tile',onclick:()=>view(all.findIndex(a=>a.p===p))},el('span',{class:'cover'},m?el('img',{src:m.image,alt:'',loading:'lazy'}):art(p)),el('span',{class:'cap'},el('b',{},fmt(p.title)),el('span',{},fmt(p.summary))))}))}
  pick(0);selector.pick=pick;return[P(s.hint),el('div',{class:'hangar'},el('div',{class:'tabs',role:'tablist','aria-label':'Project types'},tabs),grid)]}

let at=-1,viewFrom=null,story=false;const began=S.projects.dashboard,beganAt=began?all.findIndex(a=>a.p.title===began.project):-1;
function view(n,dir,tale){story=!!tale;const D=$('#detail');D.classList.toggle('tale',story);$('#dback').textContent=story?began.back:'All projects';if(at<0)viewFrom=document.activeElement.closest('.tile')?null:document.activeElement;at=(n+all.length)%all.length;const {p,c,i}=all[at],list=shots(p),stage=el('div',{class:'stage'}),thumbs=el('div',{class:'thumbs'});
  const show1=m=>{const box=media({...m,title:p.title});if(!m.video&&!m.youtube){const b=el('button',{type:'button',class:'zoom','aria-label':'Enlarge picture',onclick:()=>big(m.image,show(m.caption)?String(m.caption).replace(/[\[\]*]/g,''):p.title)});b.append(...box.childNodes);box.append(b)}stage.replaceChildren(el('figure',{},box,show(m.caption)||m.youtube?el('figcaption',{},fmt(m.caption),m.youtube?[' ',el('a',{href:m.youtube,target:'_blank',rel:'noopener'},'Watch on YouTube')]:null):null));[...thumbs.children].forEach((t,x)=>t.setAttribute('aria-pressed',list[x]===m))};
  if(list.length){if(list.length>1)list.forEach((m,x)=>thumbs.append(el('button',{type:'button','aria-label':'Show item '+(x+1)+' of '+list.length,onclick:()=>show1(m)},m.image?el('img',{src:m.image,alt:''}):el('span',{},'Video'))));show1(list[0])}
  else stage.append(el('div',{class:'empty'},art(p,'large'),draft?el('mark',{class:'todo'},'Photos, slides or video go here'):null));
  const row=el('div',{class:'row'});if(p.demo)row.append(el('button',{type:'button',class:'btn',onclick:()=>play(p)},'Play the live demo'));if(p.link)row.append(link(p.link,p.linkText||'Open'));if(story)row.append(el('button',{type:'button',class:'btn',onclick:()=>view(0,1)},began.next));
  const card=el('article',{class:'sheet'+(dir?dir>0?' fromright':' fromleft':'')},el('div',{class:'left'},stage,list.length>1?thumbs:null,row.childNodes.length?row:null),el('div',{class:'right'},el('h3',{id:'dname',tabindex:'-1'},fmt(p.title)),P(p.tag,'tag'),route(p),rows('rows',p.details)));
  $('#dwhere').textContent=story?began.label.replace(/^./,x=>x.toUpperCase()):c.name+', '+(i+1)+' of '+c.list.length;$('#dstop').hidden=true;D.classList.remove('playing');$('#dslot').replaceChildren(card);D.hidden=false;for(const q of ['#top','#stage','#signs'])$(q).inert=true;if(window.Flight)Flight.paused=true;
  $('#prev').setAttribute('aria-label','Previous project: '+all[(at-1+all.length)%all.length].p.title);$('#next').setAttribute('aria-label','Next project: '+all[(at+1)%all.length].p.title);if(!dir)$('#dname').focus({preventScroll:true})}
function play(p){$('#detail').classList.add('playing');const f=el('iframe',{src:p.demo,title:p.title+', live demo'});$('#dslot').replaceChildren(el('div',{class:'gamebox'},f));$('#dstop').hidden=false;f.addEventListener('load',()=>f.focus())}
function unview(){if(at<0)return;const was=story,c=cats.indexOf(all[at].c),t=all[at].i;at=-1;$('#detail').hidden=true;$('#dslot').replaceChildren();for(const q of ['#top','#stage','#signs'])$(q).inert=false;if(window.Flight)Flight.paused=false;selector.pick(c);if(!current&&!was&&closing!==true){go('projects');return}const b=viewFrom&&viewFrom.isConnected?viewFrom:document.querySelectorAll('.tile')[t];b&&b.focus({preventScroll:true})}
$('#prev').addEventListener('click',()=>view(at-1,-1));$('#next').addEventListener('click',()=>view(at+1,1));$('#dback').addEventListener('click',unview);$('#dstop').addEventListener('click',()=>view(at));
addEventListener('keydown',e=>{if(at<0||!$('#big').hidden||e.altKey||e.metaKey||e.ctrlKey||/VIDEO|INPUT/.test(e.target.tagName)||$('#detail').classList.contains('playing'))return;if(e.key==='ArrowRight')view(at+1,1);else if(e.key==='ArrowLeft')view(at-1,-1)});
let sx=null;$('#dslot').addEventListener('touchstart',e=>{sx=e.target.closest('video,iframe,.thumbs')?null:[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});$('#dslot').addEventListener('touchend',e=>{if(!sx)return;const x=e.changedTouches[0].clientX-sx[0],y=e.changedTouches[0].clientY-sx[1];sx=null;if(Math.abs(x)>70&&Math.abs(x)>2*Math.abs(y))view(at+(x<0?1:-1),x<0?1:-1)},{passive:true});

const logs=l=>el('ul',{class:'log'},l.map(r=>el('li',{},el('time',{},r[0]),el('p',{},el('strong',{},r[1]),el('br'),fmt(r[2])))));
const page={
  about:s=>[(c=>el('section',{class:'licence','aria-label':c.title},el('header',{},el('h3',{},c.title),el('span',{},c.number)),el('div',{class:'in'},el('img',{src:c.photo,alt:'Portrait of '+S.shortName+' wearing a drawn-on pilot’s cap'}),el('div',{},el('p',{class:'name'},el('span',{},'Name'),el('b',{},c.name)),el('ul',{},c.lines.filter(show).map(t=>el('li',{},fmt(t)))))),el('span',{class:'stamp',html:K.stamp})))(s.licence),
    el('div',{class:'row'},link('mailto:'+S.email,S.email,'mail'),S.linkedin?link(S.linkedin,'LinkedIn'):null),s.highlights&&s.highlights.length?[sub(s.highlightsTitle,'mark'in K?'ticket':null),el('div',{class:'best'},s.highlights.map(h=>{const n=h.project?all.findIndex(a=>a.p.title===h.project):-1;return n<0&&!h.chapter?null:el('button',{type:'button',onclick:()=>n>=0?view(n):go(h.chapter)},el('img',{src:h.image,alt:''}),el('b',{},h.title||h.project),el('span',{},fmt(h.line)))}))]:null,sub(s.disciplineTitle,'cloud'),P(s.discipline)],
  skills:s=>[P(s.intro),el('div',{class:'skills'},s.groups.map(g=>el('section',{},sub(g.name),el('ul',{},g.skills.map(k=>el('li',{},el('b',{},k.name),el('p',{},fmt(k.proof)),k.tags&&k.tags.length?el('p',{class:'used'},k.tags.map(t=>el('span',{class:t==='AI-assisted'?'ai':''},t))):null)))))),
    sub(s.qualificationsTitle,'wings'),el('ul',{class:'log'},s.qualifications.map(q=>el('li',{},el('time',{},q[0]),el('p',{},fmt(q[1]))))),
    sub(s.certificatesTitle,'ticket'),P(s.certificatesHint),s.certificates.map(g=>(x=>g.more?fold(s.certificatesTitle,x):x)([el('h4',{class:'group'},g.group),el('div',{class:'certs'},g.list.map(c=>el('button',{type:'button',onclick:()=>big(c.image,c.title+', '+c.by)},el('span',{class:'pic'},el('img',{src:c.image,alt:'',loading:'lazy'})),el('strong',{},c.title),el('small',{},c.by))))]))],
  projects:s=>selector(s),
  experience:s=>[sub(s.internshipTitle,'tower'),keep(s.internships).map(j=>el('article',{class:'job'},el('div',{class:'firm'},j.logo?el('img',{class:'logo',src:j.logo,alt:j.company+' logo'}):null,el('div',{},el('h4',{},j.role),el('p',{},j.company),el('p',{class:'tag'},j.dates))),el('ul',{class:'points'},j.points.map(p=>el('li',{},fmt(p)))),el('p',{class:'stack'},el('b',{},'Tech stack'),j.stack.join(', ')),
    j.challenges?[el('h4',{class:'group'},j.challengesTitle),el('dl',{class:'hurdles'},j.challenges.map(c=>el('div',{},el('dt',{},c[0]),el('dd',{},fmt(c[1])))))]:null,
    j.gained?[el('h4',{class:'group'},j.gainedTitle),el('dl',{class:'gained'},j.gained.map(c=>el('div',{},el('dt',{},c[0]),el('dd',{},fmt(c[1])))))]:null,
    j.learnt?[el('h4',{class:'group'},j.learntTitle),P(j.learnt)]:null,prints(j.photos))),
    el('section',{class:'people'},sub(s.otherTitle,'suitcase'),P(s.otherIntro),el('ul',{},keep(s.other).map(o=>el('li',{},el('b',{},o.role),el('span',{class:'tag'},o.place+', '+o.dates.replace(/^S(?=ince)/,'s')),el('p',{},fmt(o.skill))))),prints(s.otherPhotos))],
  activities:s=>[s.sections.map(g=>[sub(g.name,g.sticker),el('ul',{class:'log'},g.list.map(r=>el('li',{},el('time',{},r[0]),el('p',{},el('strong',{},r[1]),el('br'),fmt(r[2]))))),prints(g.photos),g.older?fold(g.name,logs(g.older.list),prints(g.older.photos)):null]),
    (l=>l.length?[sub(s.photosTitle),el('div',{class:'photos'},l)]:null)((s.photos||[]).map(p=>{const m=media(p);return m?el('figure',{},m,show(p.caption)?el('figcaption',{},fmt(p.caption)):null):null}).filter(Boolean))],
  goals:s=>[P(s.statement,'lead'),sub(s.workTitle,'bird'),P(s.work),all.some(a=>a.p.title===s.workProject)?el('div',{class:'row'},el('button',{type:'button',class:'btn line',onclick:()=>view(all.findIndex(a=>a.p.title===s.workProject))},'See the project')):null,
    s.upcoming.length?[sub(s.upcomingTitle,'suitcase'),el('ul',{class:'log'},s.upcoming.map(r=>el('li',{},el('time',{},r[0]),el('p',{},el('strong',{},r[1]),el('br'),fmt(r[2])))))]:null,
    sub(s.attitudeTitle,'paper'),el('div',{class:'invest'},s.attitude.map(r=>el('div',{},el('h4',{},r[0]),P(r[1])))),
    el('section',{class:'cta'},el('h3',{},s.ctaTitle),P(s.ctaText),el('div',{class:'row'},link('mailto:'+S.email,S.email,'mail'),S.linkedin?link(S.linkedin,'Connect on LinkedIn'):null,s.cv?el('a',{class:'btn line',href:s.cv,download:''},'Download my CV'):null))]};
const ART={about:'headset',skills:'horizon',projects:'prop',experience:'sock',activities:'drone',goals:'compass'};

let bigFrom=null;
function big(src,cap){bigFrom=document.activeElement;$('#big img').src=src;$('#big img').alt=cap;$('#big figcaption').textContent=cap;$('#big').hidden=false;$('#big button').focus()}
function shutBig(){$('#big').hidden=true;bigFrom&&bigFrom.focus()}
$('#big').addEventListener('click',e=>{if(e.target.tagName!=='IMG')shutBig()});

/* one logbook, six chapters */
const B=$('#body'),ch={};KEYS.forEach((k,i)=>B.append(ch[k]=el('section',{class:'chapter',id:'ch-'+k},el('header',{},el('h2',{},S[k].title),el('span',{class:'sticker',html:K[ART[k]]})),page[k](S[k]))));
if(draft)B.prepend(el('p',{class:'rbf'},el('b',{},'Remove before flight'),el('span',{},'Dotted boxes are reminders only you should see. Set showDraftNotes to false in content.js before you share this.')));
B.append(el('span',{class:'sticker tail',html:K.plane}));

const go=k=>window.Flight?Flight.go(k):UI.open(k);let current=null,from=null,wait=0,hold=0,closing=false;
function mark(k){current=k;const i=KEYS.indexOf(k);document.querySelectorAll('#signs button').forEach(b=>b.dataset.k===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));if(k){$('#signs').style.setProperty('--at',i);$('#title').textContent='Chapter '+(i+1)+' of '+KEYS.length;try{history.replaceState(null,'','#'+k)}catch(e){}}}
/* reading on past the end of a chapter flies you to the next one */
B.addEventListener('scroll',()=>{if(!current||performance.now()<hold)return;const y=B.scrollTop+B.clientHeight*.4;let k=KEYS[0];for(const n of KEYS)if(ch[n].offsetTop<=y)k=n;if(B.scrollTop+B.clientHeight>=B.scrollHeight-4)k=KEYS[KEYS.length-1];if(k!==current){mark(k);clearTimeout(wait);wait=setTimeout(()=>window.Flight&&Flight.active&&Flight.track(current),450)}},{passive:true});
const UI=window.UI={
  open(k){if(!current)from=document.activeElement;clearTimeout(wait);hold=performance.now()+400;mark(k);root.classList.add('open');$('#panel').setAttribute('aria-hidden','false');$('#howto').hidden=true;B.scrollTop=k===KEYS[0]?0:ch[k].offsetTop+3;B.focus({preventScroll:true})},
  shut(){closing=true;clearTimeout(wait);mark(null);root.classList.remove('open');$('#panel').setAttribute('aria-hidden','true');unview();closing=false;document.querySelectorAll('#body video').forEach(v=>v.pause());from&&from.focus&&from.focus({preventScroll:true});try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}},
  escape(){if(!$('#big').hidden)shutBig();else if(at>=0)$('#detail').classList.contains('playing')?view(at):unview();else if(current)window.Flight?Flight.close():UI.shut();else $('#howto').hidden=true},
  cover(){const w=$('#panel').offsetWidth,W=$('#stage').clientWidth;return w<W*.8?{x:Math.min(.62,w/W),y:0}:{x:0,y:.66}},
  story(){if(beganAt>=0&&at<0)view(beganAt,0,true)},hover(){},label:k=>marks[k],data(){},view(v){$('#cam').textContent=v==='outside'?'Flight deck':'Exterior view'},ready(){root.classList.add('ready')}};
$('#shut').addEventListener('click',()=>window.Flight?Flight.close():UI.shut());
$('#begin').addEventListener('click',()=>go(KEYS[0]));
$('#cam').addEventListener('click',()=>window.Flight&&Flight.toggleView());
$('#help').addEventListener('click',()=>{const h=$('#howto');h.hidden=!h.hidden;$('#help').setAttribute('aria-expanded',!h.hidden)});
addEventListener('keydown',e=>{if(e.code==='Escape'&&!window.Flight)UI.escape()});
/* if the 3D view hasn't appeared after nine seconds, open the logbook anyway */
setTimeout(()=>{if(!root.classList.contains('on')&&!current&&at<0)go(KEYS[0])},9000);
$('#who h1').textContent=S.name;$('#who p').textContent=S.role;
const marks={};if(beganAt>=0)$('#marks').append(marks.fox=el('button',{type:'button',class:'foxtag',tabindex:'-1','aria-label':began.label+': '+began.project,onclick:()=>window.Flight&&Flight.fox(),html:'<b></b><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M12 3c14 3 17 15 11 34M12 27l11 12 10-13"/></svg>'})),marks.fox.firstChild.textContent=began.label;$('#signs').append(el('i',{class:'flyer',html:K.mark,'aria-hidden':'true'}));
KEYS.forEach((k,i)=>{$('#signs').append(el('button',{type:'button','data-k':k,onclick:()=>go(k)},S[k].button));$('#marks').append(marks[k]=el('button',{type:'button',class:'mark',tabindex:'-1',onclick:()=>window.Flight&&Flight.flying?Flight.landAt(k):go(k)},el('span',{},S[k].button),el('small')))});
$('#marks').append(marks.field=el('button',{type:'button',class:'mark',tabindex:'-1','aria-label':'Land at the airfield',onclick:()=>window.Flight&&Flight.landAt('field')},el('span',{},'Airfield'),el('small')));
})();
