/* Home page, slides, teacher notes, timer and keyboard */
(()=>{
/* ---------- shell ---------- */
let L=null,cur=0,secs=0,tick=0;const deck=$('#deck');
function home(){const got=store.get('stamps',[]);$('#rides').innerHTML=LESSONS.map((l,i)=>`<a class="ride" href="#week-${l.week}" style="--c:${l.color}">${pic(l.icon,1.5)}<span>Week ${l.week}${got.includes(i)?', stamped':''}</span><h2>${l.name}</h2><span>${l.day}</span></a>`).join('')}
function route(){const m=/^#week-(\d+)(?:-(\d+))?$/.exec(location.hash),l=m&&LESSONS.find(x=>x.week===+m[1]);if(!l)return close();const i=Math.min(l.slides.length-1,Math.max(0,(+m[2]||1)-1));if(L!==l)open(l,i);else if(i!==cur)goTo(i)}
function close(){leave();L=null;deck.innerHTML='';$('#lesson').hidden=true;$('#home').hidden=false;document.body.style.setProperty('--ride','#D9303E');home()}
const leave=()=>{music.stop();deck.children[cur]?.lastElementChild?.leave?.()};
function open(l,i){leave();L=l;cur=i;$('#home').hidden=true;$('#lesson').hidden=false;document.body.style.setProperty('--ride',l.color);$('#lname').textContent=`Week ${l.week}: ${l.name}`;$('#day').textContent=l.day;
 deck.innerHTML='';l.slides.forEach(s=>{const d=el(`<section class="slide" aria-label="${s.t}"><h2>${nb(s.t)}</h2>${s.lead?`<p class="lead">${nb(s.lead)}</p>`:''}</section>`);d.append(s.make());deck.append(d)});
 $('#dots').innerHTML=l.slides.map((s,j)=>`<button aria-label="${j+1}. ${s.t}" title="${s.t}"><i></i></button>`).join('');[...$('#dots').children].forEach((b,j)=>b.onclick=()=>goTo(j));deck.scrollLeft=i*deck.clientWidth;sync()}
function goTo(i){if(!L||i<0||i>=L.slides.length)return;const far=Math.abs(i-cur)>1;moving=i;clearTimeout(settle);settle=setTimeout(()=>{moving=-1;if(L)deck.scrollTo({left:cur*deck.clientWidth,behavior:'instant'})},1600);if(i!==cur){leave();cur=i;sync()}deck.scrollTo({left:i*deck.clientWidth,behavior:calm||far?'instant':'smooth'})}
let moving=-1,settle=0;
deck.addEventListener('scroll',()=>{if(!L)return;const i=Math.round(deck.scrollLeft/deck.clientWidth);if(moving>=0){if(Math.abs(deck.scrollLeft-moving*deck.clientWidth)<2)moving=-1;return}if(i!==cur&&deck.children[i]){leave();cur=i;sync()}},{passive:true});
function sync(){[...deck.children].forEach((s,j)=>s.inert=j!==cur);[...$('#dots').children].forEach((b,j)=>{b.classList.toggle('was',j<cur);j===cur?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});$('#prev').disabled=cur===0;$('#next').textContent=cur===L.slides.length-1?'All rides':'Next';const h=`#week-${L.week}-${cur+1}`;if(location.hash!==h)location.replace(h);notes()}
function notes(){const s=L.slides[cur],n=$('#notes');n.innerHTML=`<h3>${s.t}</h3><p>${s.min?`About ${s.min} minutes`:'Any time'}</p>${s.min?'<div class="timer"></div>':''}${s.say?`<p class="say" style="margin-top:10px">Say: “${s.say}”</p>`:''}<ul>${s.do.map(d=>`<li>${d}</li>`).join('')}</ul>${s.tip?`<p class="tip"><b>Tip:</b> ${s.tip}</p>`:''}`;n.scrollTop=0;
 if(s.min)n.querySelector('.timer').append(btn(`Start ${s.min}:00`,()=>{secs=s.min*60;run()}),btn('Stop',()=>{clearInterval(tick);secs=0;$('#clock').textContent=''}))}
function run(){clearInterval(tick);const end=Date.now()+secs*1000,f=()=>{const r=Math.max(0,Math.round((end-Date.now())/1000));$('#clock').textContent=Math.floor(r/60)+':'+String(r%60).padStart(2,'0');if(!r){clearInterval(tick);sfx('ding')}};f();tick=setInterval(f,500)}
$('#prev').onclick=()=>goTo(cur-1);$('#next').onclick=()=>cur===L.slides.length-1?location.hash='#rides':goTo(cur+1);$('#back').onclick=()=>location.hash='#rides';
$('#nbtn').onclick=()=>{const n=$('#notes');n.hidden=!n.hidden;$('#nbtn').setAttribute('aria-pressed',!n.hidden)};
const muteBtn=()=>{$('#mute').textContent=muted?'Sound off':'Sound on';$('#mute').setAttribute('aria-pressed',muted)};$('#mute').onclick=()=>{muted=!muted;store.set('muted',muted);muteBtn()};muteBtn();
$('#full').onclick=()=>{const d=document;(d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen?.())?.catch?.(()=>{})};
addEventListener('keydown',e=>{if(!L||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();goTo(cur+1)}if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();goTo(cur-1)}if(e.key==='n'||e.key==='N')$('#nbtn').click();if(e.key==='f'||e.key==='F')$('#full').click()});
const fit=new ResizeObserver(()=>{if(L)deck.scrollLeft=cur*deck.clientWidth});fit.observe(deck);
addEventListener('hashchange',route);

/* ---------- home picture ---------- */
{const pts=[];for(let i=0;i<=60;i++){const x=560+i*13;pts.push([x,250+110*Math.sin(i/60*Math.PI*3+.6)*(1-i/110)])}
const line=pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' L');
const big=(x,y,s,c1,c2)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-120,0L-96,-92H96L120,0Z" fill="${c1}" ${sw(4)}/><path d="M-72,0L-58,-92H-20L-26,0ZM26,0L20,-92H58L72,0Z" fill="${c2}"/><path d="M-24,0V-44Q0,-74 24,-44V0Z" fill="${OUT}"/><path d="M-116,-92Q-30,-120 0,-190Q30,-120 116,-92Q100,-72 84,-92Q63,-72 42,-92Q21,-72 0,-92Q-21,-72 -42,-92Q-63,-72 -84,-92Q-100,-72 -116,-92Z" fill="${c2}" ${sw(4)}/><path d="M-42,-92Q-10,-130 0,-190Q10,-130 42,-92Q21,-72 0,-92Q-21,-72 -42,-92Z" fill="${c1}"/><path d="M0,-190V-222" ${sw(4)}/><path d="M0,-222L34,-211L0,-200Z" fill="${YELLOW}" ${sw(3)}/></g>`;
let s=`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#5FBCE6"/><stop offset="1" stop-color="#DDF3FB"/></linearGradient></defs><rect width="1280" height="560" fill="url(#sky)"/><circle cx="1130" cy="92" r="52" fill="#FFE27A"/>`;
for(const [x,y,k] of [[610,70,1],[930,46,.8],[90,250,.7]])s+=`<g transform="translate(${x},${y}) scale(${k})" fill="#fff"><circle r="30"/><circle cx="36" cy="-12" r="38"/><circle cx="78" r="30"/><rect x="0" y="0" width="80" height="30"/></g>`;
s+=`<path d="M0,430Q250,350 560,410T1280,380V560H0Z" fill="#A9DDB0"/><g opacity=".55">${big(500,414,.5,'#F7A9B0','#fff')}${big(1240,404,.55,'#F7A9B0','#fff')}</g>`;
s+=pts.filter((_,i)=>i%4===0).map(([x,y])=>`<path d="M${x},${y}V470" stroke="#8D6E63" stroke-width="5"/>`).join('')+`<path d="M${line}" fill="none" stroke="${OUT}" stroke-width="15"/><path d="M${line}" fill="none" stroke="${RED}" stroke-width="8"/>`;
[17,20,23].forEach((i,j)=>{const [x,y]=pts[i],[u,v]=pts[i+1],a=Math.atan2(v-y,u-x)*180/Math.PI;s+=`<g transform="translate(${x},${y}) rotate(${a})"><circle cx="-6" cy="-32" r="9" fill="${SKIN}" ${sw(2.5)}/><circle cx="9" cy="-32" r="9" fill="${SKIN}" ${sw(2.5)}/><rect x="-18" y="-26" width="38" height="20" rx="7" fill="${[YELLOW,BLUE,PINK][j]}" ${sw(3)}/></g>`});
s+=`<g transform="translate(1118,262)"><path d="M0,0L-66,214M0,0L66,214" ${sw(9)}/><g class="wheel"><circle r="132" fill="none" ${sw(8)}/><circle r="104" fill="none" ${sw(3)}/>${Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,x=132*Math.cos(a),y=132*Math.sin(a);return `<path d="M0,0L${x},${y}" ${sw(4)}/><circle cx="${x}" cy="${y}" r="21" fill="${[RED,YELLOW,BLUE,PINK,'#fff'][i%5]}" ${sw(4)}/>`}).join('')}</g><circle r="18" fill="${YELLOW}" ${sw(4)}/></g>`;
s+=`<path d="M0,480Q340,420 700,462T1280,446V560H0Z" fill="#6CC07E"/>`+big(800,506,1.05,'#D9303E','#fff')+`<path d="M560,560Q700,500 800,506Q850,520 1000,560Z" fill="#F4DDA6"/>`+G(212,478,2.35,teacups())+G(420,488,2.3,bumper())+G(610,474,1.55,mascot())+G(1000,484,1.05,kidFront(BLUE))+G(1092,490,1,kidFront(PINK));
$('#scene').innerHTML=s}
home();route();
})();
