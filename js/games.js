/* Helpers, sound and the games. Each game function returns one element for a slide. */
const MAT='assets/mat.jpg';
const $=s=>document.querySelector(s);
const el=html=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('talebot-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('talebot-'+k,JSON.stringify(v))}catch{}}};

/* ---------- sound ---------- */
let ac,muted=store.get('muted',false),song=null;
const audio=()=>{try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}return ac};
function tone(f,at,d,type='triangle',v=.16){if(!ac||muted)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(.001,at+d);o.connect(g).connect(ac.destination);o.start(at);o.stop(at+d)}
const hz=n=>440*2**((n-69)/12);
function sfx(k){if(!audio()||muted)return;const t=ac.currentTime;if(k==='tap')tone(620,t,.09);if(k==='turn')tone(440,t,.14),tone(560,t+.08,.14);if(k==='go')tone(330,t,.16),tone(494,t+.1,.18);if(k==='yes')[60,64,67,72].forEach((n,i)=>tone(hz(n+7),t+i*.1,.3));if(k==='no')tone(262,t,.2),tone(220,t+.16,.28);if(k==='ding')[0,.35,.7].forEach(d=>tone(880,t+d,.4))}
const TUNE=[72,76,79,81,79,76, 74,77,81,83,81,77, 71,74,79,81,79,74, 72,76,79,84,0,79],BASS=[48,53,55,48];
function music(speed=1){music.stop();if(!audio())return;let i=0,at=ac.currentTime+.06;const step=.2/speed;song=setInterval(()=>{while(at<ac.currentTime+.3){const n=TUNE[i%24],b=BASS[Math.floor(i%24/6)];if(n)tone(hz(n),at,.24,'square',.045);if(i%6===0)tone(hz(b),at,.3,'triangle',.2);else if(i%2===0)tone(hz(b+16),at,.13,'triangle',.07);at+=step;i++}},90)}
music.stop=()=>{clearInterval(song);song=null};

/* ---------- pieces ---------- */
const CN={F:'Forward',L:'Turn Left',R:'Turn Right'},KC={F:'#1B8A4C',L:'#1F6FCB',R:'#D96200'};
const arrow=k=>`<svg viewBox="-24 -24 48 48" aria-hidden="true">${k==='F'?`<g transform="translate(0,1)">${arrowIn('F',KC.F,1.1)}</g>`:arrowIn(k,KC[k],1.25)}</svg>`;
const card=(k,c='',tag='span')=>`<${tag} class="card ${k} ${c}" data-k="${k}">${arrow(k)}${CN[k]}</${tag}>`;
const pic=(name,s=1.6)=>`<svg viewBox="-52 -52 104 104" aria-hidden="true">${G(0,0,s,(ICON[name]||mascot)())}</svg>`;
const ICON={lion,balloons,icecream,ferris,teacups,coaster,popcorn,carousel,bumper,swing};
const WALLS=['lion','balloons','icecream','ferris'],SEE={lion:'the lion',balloons:'the balloon',icecream:'the ice cream',ferris:'the Ferris wheel'};
function confetti(){if(calm)return;const c=[RED,YELLOW,BLUE,GREEN,ORANGE,PINK],d=el('<div class="confetti"></div>');d.innerHTML=Array.from({length:70},(_,i)=>`<i style="left:${Math.random()*100}%;background:${c[i%6]};animation-delay:${Math.random()*.9}s"></i>`).join('');document.body.append(d);setTimeout(()=>d.remove(),4200)}
const nb=s=>s.replaceAll('Tale-Bot','<span class="nb">Tale-Bot</span>');
function sayer(node){return (t,ok)=>{node.innerHTML=nb(t);node.classList.toggle('yes',!!ok)}}
const segs=(names,cur,fn)=>{const d=el('<div class="seg"></div>');names.forEach((n,i)=>{const b=el(`<button class="btn" aria-pressed="${i===cur}">${n}</button>`);b.onclick=()=>{[...d.children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i));sfx('tap');fn(i)};d.append(b)});return d};
const btn=(t,fn,c='')=>{const b=el(`<button class="btn ${c}">${t}</button>`);b.onclick=()=>{audio();fn(b)};return b};

/* ---------- Carnival Town ---------- */
const ROWS={10:['Food Street sign',0,'Tables','Burgers','Road','Balloon Ride','Zoo',0,'Space Centre','Museum',0,'Cinema','Aquarium',0,'Farm',0,'Can Toss','Ring Toss',0,'Game Alley sign'],9:[0,'Lemonade','Tables',0,...Array(11).fill('Road'),'Bubble Fun','Hook-a-Duck','START 3','Face Painting',0],8:['Cupcakes','START 2','Donuts','Bakery','Road','Picnic','Park','Frog Pond','Circus Tent','Lion Show',0,'Music Stage','Football Field',0,'Road','Hoop Shoot','the purple star','Bouncy Castle',0,0],7:[0,'Hot Dogs','the purple star','Pizza','Road','Police Station',0,...Array(6).fill('Road'),'Café','Road','Kite Stall','Puppet Show','Magic Show',0,'Trampolines'],4:['Balloons',0,'Roller Coaster','Ferris Wheel','Swing Ride','Road','Hair Salon',...Array(6).fill('Road'),'Music School','Hotel','Road','Fire Station','the purple star','Pet Shop',0],3:[0,0,'Teacups','the purple star','Popcorn','Road','Ticket Booth','Noodle Shop',0,0,'Cotton Candy','Swimming Pool','Dentist',0,'Butterfly Park','Road','Bus Stop','Playground','START 4','Flower Shop'],2:[0,'Carousel','START 1','Bumper Cars','Big Slide',...Array(11).fill('Road'),0,0,'Toy Shop',0],1:['Ride Land sign',0,'Ice Cream',0,'Prize Booth','Veggie Garden','Camping','Skate Park',0,'Pancake House','Fountain','Mini Golf',0,'Swan Boats',0,'Road','Library',0,0,'Town Side sign']};
const COL='ABCDEFGHIJKLMNOPQRST';
const ZONE=[{n:'Ride Land',x0:0,y0:0,s:[2,1,0],c:'#D9303E'},{n:'Food Street',x0:0,y0:6,s:[1,1,1],c:'#9A6B00'},{n:'Game Alley',x0:15,y0:6,s:[2,2,2],c:'#1F6FCB'},{n:'Town Side',x0:15,y0:0,s:[3,2,3],c:'#1B8A4C'}];
const UM={X:34.5,Y:35.4,W:96.47,H:93.06};
const DX=[0,1,0,-1],DY=[1,0,-1,0];
const sim=([x,y,d],cs)=>{for(const k of cs)k==='R'?d=(d+1)%4:k==='L'?d=(d+3)%4:(x+=DX[d],y+=DY[d]);return [x,y,d]};

/* A square board in units of 100. skin: mat (one Carnival Town corner), floor (taped copy of Ride Land), blank */
function makeBoard(o){
 const B={cols:o.cols||5,rows:o.rows||4,zone:o.zone||0,bots:[],view:0,marks:{}};
 const svg=B.el=el('<svg role="group" aria-label="Game board"><g class="world"><g class="base"></g><g class="marks"></g><g class="hits"></g><g class="top"></g></g></svg>');
 const [base,marks,hits,top]=svg.firstElementChild.children;
 const X=x=>x*100+50,Y=y=>(B.rows-1-y)*100+50;
 B.name=(x,y)=>o.skin==='blank'?COL[x]+(y+1):(ROWS[ZONE[B.zone].y0+y+1]?.[ZONE[B.zone].x0+x]||'an empty square');
 B.draw=()=>{const w=B.cols*100,h=B.rows*100;let s='';
  if(o.skin==='mat'){const z=ZONE[B.zone];s=`<svg width="${w}" height="${h}" viewBox="${UM.X+z.x0*UM.W} ${UM.Y+(10-z.y0-B.rows)*UM.H} ${B.cols*UM.W} ${B.rows*UM.H}" preserveAspectRatio="none"><image href="${MAT}" width="2000" height="1000"/></svg><rect width="${w}" height="${h}" fill="none" stroke="${OUT}" stroke-width="5"/>`}
  else{const line=o.skin==='floor'?'#CF9A4C':'#7FA6D9';s=`<rect width="${w}" height="${h}" fill="${o.skin==='floor'?'#F6E9D3':'#fff'}"/>`;
   if(o.signs){const [sx,sy]=[X(2),Y(1)];s+=`<rect x="${sx-44}" y="${sy-44}" width="88" height="88" rx="8" fill="#F6B3B9"/>`+T(sx,sy+40,'START',15,900,'#A81526');
    for(const [k,x,y,t] of [['balloons',0,3,'Balloons'],['coaster',2,3,'Coaster'],['ferris',3,3,'Ferris Wheel'],['swing',4,3,'Swing Ride'],['teacups',2,2,'Teacups'],['popcorn',4,2,'Popcorn'],['carousel',1,1,'Carousel'],['bumper',3,1,'Bumper Cars'],['icecream',2,0,'Ice Cream']])s+=`<rect x="${X(x)-42}" y="${Y(y)-44}" width="84" height="88" rx="6" fill="#fff" stroke="#B9A48A" stroke-width="2"/>`+G(X(x),Y(y)-8,.95,ICON[k]())+T(X(x),Y(y)+38,t,13,800);
    s+=star(X(3),Y(2),34,'#B99AF0',3)}
   for(let i=0;i<=B.cols;i++)s+=`<path d="M${i*100},0V${h}" stroke="${line}" stroke-width="6" stroke-linecap="round"/>`;
   for(let i=0;i<=B.rows;i++)s+=`<path d="M0,${i*100}H${w}" stroke="${line}" stroke-width="6" stroke-linecap="round"/>`}
  if(o.skin!=='floor'){const z=o.skin==='mat'?ZONE[B.zone]:{x0:0,y0:0};for(let i=0;i<B.cols;i++)s+=T(X(i),h+26,COL[z.x0+i],20,900);for(let i=0;i<B.rows;i++)s+=T(-18,Y(i)+7,z.y0+i+1,20,900)}
  base.innerHTML=s;const turn=B.view%2,W=(turn?h:w)+76,H=(turn?w:h)+76;svg.setAttribute('viewBox',`${w/2-W/2} ${h/2-H/2} ${W} ${H}`);svg.firstElementChild.setAttribute('transform',`rotate(${-90*B.view} ${w/2} ${h/2})`);
  hits.innerHTML=o.onTap?Array.from({length:B.cols*B.rows},(_,i)=>{const x=i%B.cols,y=Math.floor(i/B.cols);return `<rect class="hit" x="${x*100+3}" y="${Y(y)-47}" width="94" height="94" rx="8" role="button" tabindex="0" data-x="${x}" data-y="${y}" aria-label="${B.name(x,y)}"/>`}).join(''):''};
 const tap=e=>{const r=e.target.closest('.hit');if(r&&(e.type==='click'||e.key==='Enter'||e.key===' ')){if(e.type!=='click')e.preventDefault();audio();o.onTap(+r.dataset.x,+r.dataset.y)}};
 svg.addEventListener('click',tap);svg.addEventListener('keydown',tap);
 B.look=()=>o.who==='kid'?kidTop(0,0,0,RED,{robot:1,s:1.05}):`<g transform="scale(.95)">${mascotTop()}</g>`;
 const pose=(b,jump)=>{b.g.classList.toggle('jump',!!jump);b.g.style.transform=`translate(${X(b.x)}px,${Y(b.y)}px) rotate(${b.a}deg)`};
 B.place=list=>{top.innerHTML='';B.bots=list.map(([x,y,d],i)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','bot jump');g.style.pointerEvents='none';g.innerHTML=o.bodies?o.bodies(i):B.look();top.append(g);const b={x,y,d,a:d*90,g};pose(b,1);return b});void svg.getBoundingClientRect()};
 B.act=async k=>{for(const b of B.bots)if(k==='F'){const nx=b.x+DX[b.d],ny=b.y+DY[b.d];if(nx<0||ny<0||nx>=B.cols||ny>=B.rows)return false}
  for(const b of B.bots){if(k==='F'){b.x+=DX[b.d];b.y+=DY[b.d]}else{const s=k==='R'?1:-1;b.d=(b.d+s+4)%4;b.a+=90*s}pose(b)}sfx(k==='F'?'go':'turn');await wait(720);return true};
 B.mark=(id,x,y,html)=>{B.marks[id]=x===null?'':`<g transform="translate(${X(x)},${Y(y)})"><g transform="rotate(${90*B.view})">${html}</g></g>`;marks.innerHTML=Object.values(B.marks).join('')};
 B.clear=()=>{B.marks={};marks.innerHTML=''};
 B.draw();return B}
const GUESS=`<rect x="-47" y="-47" width="94" height="94" rx="10" fill="none" stroke="#7B3FC9" stroke-width="7" stroke-dasharray="14 8"/>`+star(31,-31,19,YELLOW,3);
const GIFT=`<g transform="translate(28,-28) rotate(8)"><rect x="-19" y="-19" width="38" height="38" fill="#FFE97A" ${sw(2.5)}/>${star(0,2,13,RED,2)}</g>`;
const RING=`<rect x="-47" y="-47" width="94" height="94" rx="10" fill="none" stroke="#FFD23F" stroke-width="10"/>`;
const CUP=`<ellipse cy="24" rx="24" ry="7" fill="#0002"/><path d="M-22,-22H22L15,22H-15Z" fill="#fff" ${sw(3.5)}/><path d="M-20,-8H20L18,3H-18Z" fill="${RED}"/>`;

/* ---------- game: code the robot ---------- */
function codeGame(o){
 const root=el('<div class="play code"><div class="row picks"></div><div class="stage"></div><div class="side"><p class="ask"></p><div class="row strip"></div><div class="track" aria-label="Card track"></div><div class="row tray"></div><div class="row acts"></div><p class="msg" aria-live="polite"></p></div></div>');
 const q=s=>root.querySelector(s),say=sayer(q('.msg'));let zi=0,mi=0,track=[],at=0,guess=null,busy=false,run=0;
 const B=makeBoard({...o,onTap(x,y){if(busy||!o.guess||at)return;guess=[x,y];sfx('tap');B.mark('guess',x,y,GUESS);say(o.laid?'Good guess! Now play the cards.':'Star on '+B.name(x,y)+'. Now press Play.')}});
 q('.stage').append(B.el);
 const M=()=>o.missions[mi],start=()=>M().start||(o.starts?ZONE[zi].s:o.start),goal=()=>sim(start(),M().cards);
 const slots=()=>{const n=Math.max(o.max||M().cards.length,track.length);q('.track').innerHTML=Array.from({length:n},(_,i)=>track[i]?card(track[i],'s '+(i<at?(o.laid?'':'flip'):'')):`<span class="slot">${i+1}</span>`).join('')};
 function reset(keep){run++;busy=false;at=0;if(!keep)track=o.laid?[...M().cards]:[];guess=null;B.view=root.back?start()[2]:0;B.zone=zi;B.clear();B.draw();B.place([start()]);
  (M().dots||[]).forEach(([x,y],i)=>B.mark('dot'+i,x,y,`<circle r="24" fill="${[RED,YELLOW,BLUE][i%3]}" ${sw(3)}/>`));
  if(M().gift){const [x,y]=goal();B.mark('gift',x,y,GIFT)}if(M().star){const [x,y]=goal();B.mark('gift',x,y,star(0,0,32,YELLOW,3))}if(o.cup)B.mark('cup',...o.cup,CUP);
  q('.ask').textContent=typeof M().ask==='function'?M().ask(B.name(...goal())):M().ask;
  q('.strip').innerHTML=o.strip&&!M().secret?'<b>Read:</b>'+[...M().cards].map(k=>card(k,'s')).join(''):'';slots();
  say(o.guess?'Where will '+(o.who==='kid'?'the coaster':'Tale-Bot')+' stop? Tap that square.':'Lay the cards, then press Play.')}
 async function go(one){if(busy)return;if(!track.length)return say('Lay the cards first.');if(at>=track.length||at===0){if(at)B.place([start()]);at=0}
  busy=true;const me=++run;do{const k=track[at];const c=q('.track').children[at];c.classList.add('now');say(CN[k]+'!');const ok=await B.act(k);if(me!==run)return;if(!ok){busy=false;B.el.classList.add('wig');setTimeout(()=>B.el.classList.remove('wig'),420);sfx('no');at=0;slots();B.place([start()]);return say('Oops, off the edge! Change the cards and try again.')}
   at++;slots();if(M().dots){const b=B.bots[0];if(M().dots.some(d=>d[0]===b.x&&d[1]===b.y)&&k==='F')say('Choo-choo!')}if(!one)await wait(o.laid?420:160);if(me!==run)return}while(at<track.length&&!one);
  busy=false;if(at<track.length){const k=track[at-1];return say(k==='F'?'One square. What is the next card?':'Which way do you face NOW?')}finish()}
 function finish(){const b=B.bots[0],g=goal(),hit=b.x===g[0]&&b.y===g[1],face=b.d===g[2],here=B.name(b.x,b.y);let bull=guess&&guess[0]===b.x&&guess[1]===b.y;
  B.mark('end',b.x,b.y,RING);
  if(hit&&(face||!M().face)){sfx('yes');say((bull?'Bullseye! ':'')+(M().win||'Choo-choo! It stopped at '+here+'.'),1);if(bull||M().gift)confetti()}
  else if(hit){sfx('no');say('Right square! Now turn it back to face up the hill.')}
  else{sfx('no');say(`It stopped at ${here}. Press X and try again.`)}}
 const add=k=>{if(busy)return;if(at){at=0;B.place([start()]);B.mark('end',null)}if(track.length>=(o.max||M().cards.length))return say('The track is full. Press Play!');track.push(k);sfx('tap');slots()};
 if(o.starts)q('.picks').append(segs(ZONE.map((z,i)=>'START '+(i+1)),0,i=>{zi=i;reset()}));
 if(o.missions.length>1)q('.picks').append(segs(o.missions.map(m=>m.n),0,i=>{mi=i;reset()}));
 if(o.starts){const b=btn('Backpack view',()=>{root.back=!root.back;b.setAttribute('aria-pressed',root.back);reset(true)});b.setAttribute('aria-pressed',false);q('.picks').append(b)}
 if(!o.laid)'LFR'.split('').forEach(k=>{const c=el(card(k,'','button'));c.onclick=()=>{audio();add(k)};q('.tray').append(c)});
 const acts=q('.acts');acts.append(btn(o.laid?'Play all':'Play',()=>go(),'go'));if(o.laid||o.step)acts.append(btn('Next card',()=>go(true)));
 acts.append(btn(o.laid?'Start again':'X Clear',()=>{sfx('tap');if(M().fresh)M().fresh();reset()}));
 if(!o.laid){acts.append(btn('Undo',()=>{if(busy||!track.length)return;track.pop();at=0;B.place([start()]);sfx('tap');slots()}));if(!o.strip)acts.append(btn('Hint',()=>{if(busy)return;reset();track=[...M().cards];slots();say('Read the cards, then press Play.')}))}
 reset();root.leave=()=>{run++;busy=false};return root}

/* ---------- game: which way do I face? ---------- */
function turnGame(o){
 const root=el('<div class="play"><div class="stage"></div><div class="side"><div class="picks"></div><div class="row cards"></div><p class="ask"></p><div class="row tray"></div><div class="row acts"></div><p class="msg" aria-live="polite"></p></div></div>');
 const q=s=>root.querySelector(s),say=sayer(q('.msg')),wheel=o.who==='wheel',P=[[320,wheel?96:66],[wheel?484:560,260],[320,wheel?424:454],[wheel?156:80,260]];
 let n=o.two?2:1,d=0,a=0,cards='',busy=false,run=0,last='',ri=0;
 const spot=(k,i)=>{const [x,y]=P[i];return `<g class="spot" role="button" tabindex="0" data-i="${i}" aria-label="${o.plain?['Same way as the start','To the right','Behind','To the left'][i]:SEE[k]}" style="cursor:pointer"><g class="hl"></g>${o.plain?`<circle cx="${x}" cy="${y}" r="48" fill="#FFF6E3" ${sw(4)}/><g transform="translate(${x},${y}) rotate(${i*90}) scale(1.9)">${arrowIn('F',OUT)}</g>`:`<rect x="${x-54}" y="${y-54}" width="108" height="108" rx="20" fill="#fff" ${sw(4)}/>`+G(x,y,1.35,ICON[k]())}</g>`};
 const kids=o.crew?[220,320,420].map((x,i)=>kidTop(x,x===320?372:356,0,[BLUE,PINK,GREEN][i],{s:.95})).join(''):'';
 q('.stage').innerHTML=`<svg viewBox="0 0 640 520">${wheel?`<circle cx="320" cy="260" r="248" fill="#fff" ${sw(5)}/><circle cx="320" cy="260" r="236" fill="none" stroke="#D8CEC2" stroke-width="4" stroke-dasharray="3 12"/>`:o.plain?'':`<rect x="24" y="14" width="592" height="492" rx="26" fill="#FFF3DC" stroke="#E5CFA4" stroke-width="6"/>`}${wheel?'':`<circle cx="320" cy="260" r="${o.crew?72:104}" fill="#FBE1A6" stroke="#CF9A4C" stroke-width="8" stroke-dasharray="26 12"/>`}<path class="beam" d="M320,260" stroke="${ORANGE}" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 18"/>${kids}${WALLS.map(spot).join('')}<g class="bot"></g></svg>`;
 const bot=q('.bot');bot.style.pointerEvents='none';bot.innerHTML=o.who==='kid'?kidTop(0,0,0,RED,{robot:1,s:o.crew?1.6:2.1}):`<g transform="scale(${wheel?1.9:1.7})">${mascotTop()}</g>`;
 const pose=j=>{bot.classList.toggle('jump',!!j);bot.style.transform=`translate(320px,260px) rotate(${a}deg)`;q('.beam').setAttribute('d',`M320,260L${P[d][0]},${P[d][1]}`)};
 const glow=(i,c)=>root.querySelectorAll('.hl').forEach((g,j)=>{const [x,y]=P[j];g.innerHTML=j===i?`<rect x="${x-66}" y="${y-66}" width="132" height="132" rx="28" fill="${c}"/>`:''});
 const see=i=>o.plain?['the same way as the start','to the right','BEHIND','to the left'][i]:SEE[WALLS[i]];
 const face=(i,j)=>{d=i;const w=((a/90)%4+4)%4;a+=((i-w+4)%4)*90;pose(j)};
 const turn=async k=>{const s=k==='R'?1:-1;d=(d+s+4)%4;a+=90*s;pose();sfx('turn');await wait(850)};
 const paint=i=>q('.cards').innerHTML=[...cards].map((k,j)=>card(k,'big '+(j===i?'now':''))).join('');
 function deal(){run++;busy=false;glow(-1);if(o.rounds){const r=o.rounds[ri++%o.rounds.length];face(r[0],1);cards=r[1]}else{face(0,1);const set=n===2?['RR','RL','LL','LR']:['R','L'];cards=pick(set.filter(c=>n===1||c!==last));last=cards}
  paint();q('.ask').textContent=(o.plain?'Tale-Bot starts here, looking up.':`Now: looking at ${see(d)}.`);say(o.plain?'Where will it look? Tap an arrow.':'What comes next? Tap the picture.')}
 async function reveal(g){if(busy||!cards)return;busy=true;const me=++run;if(g!=null){glow(g,'#CDB3F5');sfx('tap')}
  for(let i=0;i<cards.length;i++){paint(i);say(CN[cards[i]]+'!');await turn(cards[i]);if(me!==run)return;if(i<cards.length-1){say('Now it looks at a new front. Turn again!');await wait(900);if(me!==run)return}}
  glow(d,YELLOW);const two=cards.length===2?(cards[0]===cards[1]?' Same turn twice: turn around!':' There and back: same face again!'):'';const me2=o.who==='kid'?'I face ':'It looks at ',txt=o.plain?`It looks ${see(d)}.${two}`:me2+see(d)+'!'+two;
  if(g==null||g===d){sfx('yes');say((g==null?'':'Yes! ')+txt,1)}else{sfx('no');say(txt+' Try one more!')}cards='';busy=false}
 const tap=e=>{const s=e.target.closest('.spot');if(!s||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();audio();if(!cards){if(!busy)say('Take a new card first.');return}reveal(+s.dataset.i)};
 q('.stage').addEventListener('click',tap);q('.stage').addEventListener('keydown',tap);
 if(o.pick)q('.picks').append(segs(['1 card','2 cards'],n-1,i=>{n=i+1;deal()}));
 q('.acts').append(btn(o.rounds?'Next question':'New card'+(o.two?'s':''),()=>{sfx('tap');deal()},'go'),btn('Show me',()=>cards?reveal():deal()));
 if(o.free){const r=el('<div class="row free" style="flex-wrap:nowrap;align-items:flex-start;gap:20px"><div style="display:grid;gap:12px;justify-items:start"><b>Or just turn:</b></div></div>');q('.cards').before(r);r.prepend(q('.cards'));q('.cards').style.cssText='flex-wrap:nowrap;min-height:150px';for(const k of 'LR'){const c=el(card(k,'','button'));c.onclick=async()=>{if(busy)return;audio();cards='';q('.cards').innerHTML='';glow(-1);busy=true;const me=++run;await turn(k);if(me!==run)return;busy=false;say(`I face ${see(d)}! New face, same hoop!`,1)};r.lastElementChild.append(c)}}
 face(0,1);deal();root.leave=()=>{run++;busy=false;if(cards)paint()};return root}

/* ---------- game: freeze dance ---------- */
function freezeGame(o){
 const root=el('<div class="floor"><div class="stage"></div><div class="row acts"></div></div>'),stage=root.firstElementChild,acts=root.lastElementChild;let round=0,cards='',timer=0,seen=[];
 stage.innerHTML=`<svg viewBox="0 0 1100 400" width="100%" height="100%" preserveAspectRatio="xMidYMax slice"><rect width="1100" height="400" fill="#FFF3DC"/><path d="M0,320H1100V400H0Z" fill="#E9B45C"/><path d="M0,0H1100V26Q1045,60 990,26T880,26T770,26T660,26T550,26T440,26T330,26T220,26T110,26T0,26Z" fill="#D9303E"/><g>${[BLUE,PINK,0,GREEN,ORANGE].map((c,i)=>`<g transform="translate(${150+i*200},${c?232:262}) scale(${c?1:1.75})"><g class="d">${c?kidFront(c)+`<path d="M-43,-14Q0,-36 43,-14L42,-27Q0,-50 -42,-27Z" fill="${[RED,YELLOW,0,PINK,BLUE][i]}" ${sw(3)}/>`+star(0,-32,14):mascot()}</g></g>`).join('')}</g></svg><div class="show" hidden></div>`;
 const show=stage.querySelector('.show'),svg=stage.querySelector('svg');
 const stop=()=>{clearTimeout(timer);music.stop();svg.classList.remove('dance')};
 async function freeze(){if(!svg.classList.contains('dance'))return;stop();sfx('ding');const set=o.two?['RR','RL','LL','LR']:['R','L'];if(!seen.length)seen=shuffle(o.two?set:[...set,...set]);cards=seen.pop();show.hidden=false;show.innerHTML='<div class="ans">Freeze!</div>';const mine=cards;await wait(1100);if(cards!==mine||show.hidden)return;show.innerHTML='';for(const k of cards){show.append(el(card(k,'big')));sfx('tap');await wait(o.two?1500:0);if(cards!==mine||show.hidden)return}}
 const on=btn('Music on',()=>{stop();cards='';show.hidden=true;round++;svg.style.setProperty('--t',Math.max(.38,.76-round*.06)+'s');svg.classList.add('dance');music(Math.min(1.6,.95+round*.08));if(auto.getAttribute('aria-pressed')==='true')timer=setTimeout(freeze,6000+Math.random()*6000)},'go');
 const auto=btn('Stops by itself',()=>{auto.setAttribute('aria-pressed',auto.getAttribute('aria-pressed')!=='true')});auto.setAttribute('aria-pressed',true);
 acts.append(on,btn('Freeze!',freeze),btn('Show the answer',()=>{if(!cards)return;const d=sim([0,0,0],cards)[2];sfx('yes');show.innerHTML=[...cards].map(k=>card(k,'big')).join('')+`<div class="ans">${pic(WALLS[d])}I face ${SEE[WALLS[d]]}!${o.two?`<br>${d===2?'Turned around':'Same face again'}`:''}</div>`}),auto);
 root.leave=()=>{stop();cards='';show.hidden=true};return root}

/* ---------- game: cut and stick train, then read it ---------- */
function trainGame(o){
 const want=[...'FRFL'],root=el(`<div class="play"><div class="panel"><div class="loose"></div><div class="train"><svg viewBox="-56 -60 114 98" style="transform:scaleX(-1)">${engine()}</svg>${[1,2,3,4].map(i=>`<div class="box">${i}</div>`).join('')}</div></div><div class="side"><div class="stage" style="flex:1;min-height:200px;background:#fff;border:4px solid var(--ink);border-radius:22px"></div><div class="row acts"></div><p class="msg" aria-live="polite"></p></div></div>`);
 const q=s=>root.querySelector(s),say=sayer(q('.msg')),box=root.querySelectorAll('.box'),B=makeBoard({skin:'blank',cols:3,rows:3});q('.stage').append(B.el);let n=0,r=0,busy=false,run=0;
 const fill=i=>{box[i].innerHTML=card(want[i])};
 function begin(done){run++;busy=false;n=done?4:0;r=0;B.place([[0,0,0]]);box.forEach((b,i)=>{b.classList.remove('now');done?fill(i):b.textContent=i+1});q('.loose').innerHTML='';q('.loose').hidden=!!done;
  if(!done){let s;do s=shuffle(want);while(s.join('')==='FRFL');s.forEach(k=>{const c=el(card(k,'','button'));c.onclick=()=>{audio();if(k!==want[n]){sfx('no');c.classList.add('wig');setTimeout(()=>c.classList.remove('wig'),420);return say(`That is ${CN[k]}. Find ${CN[want[n]]}!`)}sfx('go');c.style.visibility='hidden';c.disabled=true;fill(n++);say(n<4?`Box ${n+1}: find ${CN[want[n]]}!`:'The train is ready. Let us read it!',n===4)};q('.loose').append(c)});say('Box 1: find Forward!')}
  else say('Read your train from the engine.')}
 const next=btn('Read the next carriage',async()=>{if(busy)return;if(n<4)return say(`First box ${n+1}: find ${CN[want[n]]}!`);if(r===4){r=0;B.place([[0,0,0]])}busy=true;const me=++run;box.forEach((b,i)=>b.classList.toggle('now',i===r));say(['Go!','Turn!','Go!','Turn back!'][r]);await B.act(want[r]);if(me!==run)return;r++;busy=false;if(r===4){sfx('yes');box.forEach(b=>b.classList.remove('now'));say('ONE stair step! It looks up the hill again.',1)}},'go');
 q('.acts').append(next,btn(o.done?'Read again':'Start again',()=>{sfx('tap');begin(o.done)}));begin(o.done);root.leave=()=>{run++;busy=false};return root}

/* ---------- game: tap-to-steer ---------- */
function steerGame(){
 const root=el('<div class="play"><div class="stage"></div><div class="side"><p class="ask">Tap the car like a driver:</p><div class="car"></div><div class="row acts"></div><p class="msg" aria-live="polite"></p></div></div>'),q=s=>root.querySelector(s),say=sayer(q('.msg')),B=makeBoard({skin:'floor',cols:5,rows:4,who:'kid'});q('.stage').append(B.el);let cup,busy=false,run=0;
 q('.car').innerHTML=`<svg viewBox="-150 -92 300 220" style="max-height:250px;width:100%" role="group" aria-label="The car, seen from behind"><path d="M-84,124Q-84,42 0,40Q84,42 84,124Z" fill="${RED}" ${sw(4)}/><rect x="-15" y="24" width="30" height="24" fill="${SKIN}" ${sw(3)}/><circle cx="-47" cy="-6" r="10" fill="${SKIN}" ${sw(3)}/><circle cx="47" cy="-6" r="10" fill="${SKIN}" ${sw(3)}/><circle cy="-10" r="46" fill="#5B3A29" ${sw(4)}/><path d="M-45,-20Q0,-4 45,-20L43,-34Q0,-18 -43,-34Z" fill="${YELLOW}" ${sw(3)}/>${[['L',-62,64],['F',0,-52],['R',62,64]].map(([k,x,y])=>`<g class="tapz" role="button" tabindex="0" data-k="${k}" aria-label="${CN[k]}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="33" fill="${KC[k]}" stroke="#fff" stroke-width="5"/>${G(x,y,k==='F'?1.5:1.35,arrowIn(k,'#fff'))}</g>`).join('')}${T(-112,28,'left',18,900)+T(112,28,'right',18,900)}</svg>`;
 function fresh(){run++;busy=false;B.place([[2,0,0]]);do cup=[Math.floor(Math.random()*5),1+Math.floor(Math.random()*3)];while(cup[0]===2&&cup[1]<2);B.mark('cup',...cup,CUP);say('Drive to the cup!')}
 async function press(k){if(busy)return;audio();busy=true;const me=++run;say(k==='F'?'Go! One step.':'Turn! No step.');const ok=await B.act(k);if(me!==run)return;busy=false;if(!ok){sfx('no');return say('That is the edge. Turn first!')}const b=B.bots[0];if(b.x===cup[0]&&b.y===cup[1]){sfx('yes');confetti();say('Beep beep! Swap drivers!',1)}}
 const h=e=>{const z=e.target.closest('.tapz');if(z&&(e.type==='click'||e.key==='Enter'||e.key===' ')){e.preventDefault();press(z.dataset.k)}};q('.car').addEventListener('click',h);q('.car').addEventListener('keydown',h);
 q('.acts').append(btn('New cup',()=>{sfx('tap');fresh()},'go'));fresh();root.leave=()=>{run++;busy=false};return root}

/* ---------- town tour and I spy ---------- */
function townGame(){
 const root=el('<div class="floor"><div class="stage"></div><div class="row acts"></div></div>'),stage=root.firstElementChild,all=[0,0,2000,1000];
 stage.innerHTML=`<svg viewBox="${all.join(' ')}" width="100%" height="100%" role="img" aria-label="Carnival Town mat"><image href="${MAT}" width="2000" height="1000"/></svg><div class="msg" aria-live="polite" style="position:absolute;left:14px;bottom:14px;margin:0;min-height:0;background:#fff;border:3px solid var(--ink);border-radius:14px;padding:8px 16px;max-width:90%" hidden></div>`;
 const svg=stage.querySelector('svg'),cap=stage.querySelector('.msg');let cur=all,run=0;
 const box=(x0,y0,c,r)=>[UM.X+x0*UM.W-20,UM.Y+(10-y0-r)*UM.H-20,c*UM.W+40,r*UM.H+40];
 const stops=[['Whole town',all,''],['Ride Land',box(0,0,5,4),'Ride Land. START 1 looks up, at the Teacups.'],['Food Street',box(0,6,5,4),'Food Street. START 2 looks right, at the Donuts.'],['Game Alley',box(15,6,5,4),'Game Alley. START 3 looks down, at the Bouncy Castle.'],['Town Side',box(15,0,5,5),'Town Side. START 4 looks left, at the Playground.'],['The big gate',box(7,4,6,3),'The big gate is in the middle. Roads are squares too!']];
 root.lastElementChild.append(segs(stops.map(s=>s[0]),0,async i=>{const me=++run,a=cur,b=stops[i][1];cap.hidden=!stops[i][2];cap.textContent=stops[i][2];const t0=performance.now(),D=calm?1:900;const f=t=>{if(me!==run)return;const p=Math.min(1,(t-t0)/D),e=p<.5?4*p**3:1-((-2*p+2)**3)/2;cur=a.map((v,j)=>v+(b[j]-v)*Math.max(0,e));svg.setAttribute('viewBox',cur.join(' '));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}));return root}
function spyGame(){
 const root=el('<div class="play"><div class="stage"></div><div class="side"><div class="row picks"></div><p class="ask">Sit behind Tale-Bot. Point with that hand!</p><div class="row acts"></div><p class="msg" aria-live="polite"></p></div></div>'),q=s=>root.querySelector(s),say=sayer(q('.msg'));let zi=0,side='L',back=false,open=true,last='';
 const B=makeBoard({skin:'mat',onTap(x,y){if(!open)return say('Press “I spy” for a new one.');const s=ZONE[zi].s,g=sim(s,side+'F'),o=sim(s,(side==='L'?'R':'L')+'F'),n=B.name(x,y),w=side==='L'?'LEFT':'RIGHT';if(x===g[0]&&y===g[1]){open=false;sfx('yes');B.mark('m',x,y,RING);say(`Yes! ${n} is on Tale-Bot’s ${w}!`,1)}else{sfx('no');say(x===o[0]&&y===o[1]?`${n} is on the other side. Which hand is ${w.toLowerCase()}?`:`That is ${n}. Look right next to Tale-Bot!`)}}});
 q('.stage').append(B.el);
 const show=()=>{B.zone=zi;B.view=back?ZONE[zi].s[2]:0;B.clear();B.draw();B.place([ZONE[zi].s]);};
 const ask=()=>{side=last.endsWith('LL')?'R':last.endsWith('RR')?'L':pick(['L','R']);last+=side;open=true;B.mark('m',null);say(`I spy something on Tale-Bot’s ${side==='L'?'LEFT':'RIGHT'}!`)};
 q('.picks').append(segs(ZONE.map((z,i)=>'START '+(i+1)),0,i=>{zi=i;show();ask()}));const b=btn('Backpack view',()=>{back=!back;b.setAttribute('aria-pressed',back);show();if(!open)ask()});b.setAttribute('aria-pressed',false);q('.picks').append(b);
 q('.acts').append(btn('I spy…',()=>{sfx('tap');ask()},'go'));show();ask();return root}

/* ---------- small activities ---------- */
function headband(){
 const root=el('<div class="play"><div class="stage"></div><div class="side"><p class="ask">1. Pick a colour for your band.</p><div class="row sw"></div><p class="ask">2. Stick on the FRONT star.</p><div class="row acts"></div><p class="msg" aria-live="polite"></p></div></div>'),q=s=>root.querySelector(s),say=sayer(q('.msg'));let c='#fff',on=false;
 const draw=()=>q('.stage').innerHTML=`<svg viewBox="-130 -84 260 214"><rect x="-130" y="-84" width="260" height="214" fill="#FFF3DC"/>${kidFront(BLUE)}<path d="M-44,-13Q0,-35 44,-13L43,-28Q0,-51 -43,-28Z" fill="${c}" ${sw(3.5)}/>${on?star(0,-34,17,YELLOW,3):''}</svg>`;
 [[RED,'Red'],['#8E5BD0','Purple'],[BLUE,'Blue'],[GREEN,'Green'],[PINK,'Pink'],[ORANGE,'Orange']].forEach(([v,n])=>{const b=el(`<button class="swatch" style="--c:${v}" aria-label="${n}"></button>`);b.onclick=()=>{audio();sfx('tap');c=v;draw()};q('.sw').append(b)});
 q('.acts').append(btn('Stick the star',()=>{on=true;sfx('yes');draw();say('The star is your front. Where your star looks, you are facing!',1)},'go'));draw();say('Make your robot headband.');return root}
function wheelMaker(){
 const root=el('<div class="play"><div class="stage"></div><div class="side"><p class="ask">Put the pictures on the plate, going round like a clock.</p><div class="row bits"></div><div class="row acts"></div><p class="msg" aria-live="polite"></p></div></div>'),q=s=>root.querySelector(s),say=sayer(q('.msg')),P=[[0,-164],[164,0],[0,164],[-164,0]];let n=0,a=0;
 q('.stage').innerHTML=`<svg viewBox="-260 -260 520 520"><circle r="248" fill="#fff" ${sw(5)}/><circle r="234" fill="none" stroke="#D8CEC2" stroke-width="4" stroke-dasharray="3 12"/><g class="on"></g><g class="bot jump" style="transform:rotate(0deg)"></g></svg>`;
 const draw=()=>{q('.on').innerHTML=P.map(([x,y],i)=>i<n?G(x,y,1.6,ICON[WALLS[i]]()):`<circle cx="${x}" cy="${y}" r="54" fill="${i===n?'#FFE79A':'#F5EFE6'}" stroke="${OUT}" stroke-width="4" stroke-dasharray="10 9"/>`+T(x,y+14,i+1,40,900,'#8D7B70')).join('');q('.bot').innerHTML=n>3?`<g transform="scale(1.9)">${mascotTop()}</g>`:''};
 const spin=k=>{if(n<4)return say('Finish the plate first!');q('.bot').classList.remove('jump');a+=k==='R'?90:-90;q('.bot').style.transform=`rotate(${a}deg)`;sfx('turn');say(`${CN[k]}: it looks at ${SEE[WALLS[((a/90)%4+4)%4]]}!`,1)};
 function begin(){n=0;a=0;q('.bot').style.transform='rotate(0deg)';draw();q('.bits').innerHTML='';let s;do s=shuffle(WALLS);while(s[0]==='lion');s.forEach(k=>{const b=el(`<button class="btn" style="width:92px;padding:4px" aria-label="${SEE[k]}">${pic(k,1.4)}</button>`);b.onclick=()=>{audio();if(k!==WALLS[n]){sfx('no');return say(`Look at our walls. Spot ${n+1} is ${SEE[WALLS[n]]}.`)}b.style.visibility='hidden';n++;sfx('go');draw();say(n<4?`Next: spot ${n+1}!`:'Your teacher adds the pin. Now spin it!',n===4)};q('.bits').append(b)});say('The lion goes at the top.')}
 for(const k of 'LR'){const c=el(card(k,'','button'));c.onclick=()=>{audio();spin(k)};q('.acts').append(c)}q('.acts').append(btn('Start again',begin));begin();return root}
function conga(){
 const col=[RED,BLUE,GREEN,PINK],home=[[1,3,0],[1,2,0],[1,1,0],[1,0,0]],cards='FRFLFRFL';
 const root=el('<div class="play"><div class="stage"></div><div class="side"><p class="ask">The whole train does each card together.</p><div class="row now"></div><div class="row acts"></div><p class="msg" aria-live="polite"></p></div></div>'),q=s=>root.querySelector(s),say=sayer(q('.msg'));let i=0,busy=false,run=0;
 const B=makeBoard({skin:'floor',cols:6,rows:6,bodies:j=>kidTop(0,0,0,col[j],{s:1.15,robot:j===0})});q('.stage').append(B.el);
 const reset=()=>{run++;busy=false;i=0;B.place(home);q('.now').innerHTML='';say('Hands on the shoulders in front!')};
 q('.acts').append(btn('Next card',async()=>{if(busy)return;if(i===8)reset();busy=true;const me=++run,k=cards[i++];q('.now').innerHTML=card(k,'big');say(CN[k]+'!');await B.act(k);if(me!==run)return;busy=false;if(i===8){sfx('yes');confetti();q('.now').innerHTML='';say('Arms up for the big drop: WHEEE!',1)}else if(i===4)say('One stair step! Again!',1)},'go'),btn('Music',b=>{const on=!song;on?music(1):music.stop();b.setAttribute('aria-pressed',on)}),btn('Start again',()=>{sfx('tap');reset()}));
 reset();root.leave=()=>{music.stop();run++;busy=false;q('.acts').children[1].setAttribute('aria-pressed',false)};return root}
function pattern(){
 const all=[...'FRFLFRFL'],root=el(`<div class="floor"><div class="panel" style="flex:1"><div class="train eight">${all.map(()=>'<div class="box"></div>').join('')}</div><p class="msg" aria-live="polite" style="margin:0;text-align:center"></p></div><div class="row acts" style="justify-content:center"></div></div>`),q=s=>root.querySelector(s),box=root.querySelectorAll('.box'),say=sayer(q('.msg'));let n;
 const begin=()=>{n=4;box.forEach((b,i)=>{b.style.background='';b.innerHTML=i<4?card(all[i]):i+1});say('Here is one stair step. What comes next?')};
 for(const k of 'LFR'){const c=el(card(k,'','button'));c.onclick=()=>{audio();if(n>7)return;if(k!==all[n]){sfx('no');return say('Read it from the start. What comes next?')}box[n].innerHTML=card(k);n++;sfx('go');if(n===8){sfx('yes');box.forEach((b,i)=>b.classList.toggle('now',i<4));setTimeout(()=>box.forEach((b,i)=>b.classList.toggle('now',i>3)),1300);setTimeout(()=>box.forEach(b=>b.classList.remove('now')),2600);say('The same cards come again and again. That is a pattern!',1)}else say('Yes! What comes next?')};q('.acts').append(c)}
 q('.acts').append(btn('Start again',begin));begin();return root}
function quiz(list){const root=el('<div class="quiz"></div>');list.forEach(([a,b])=>{const c=el(`<button aria-expanded="false"><div>${nb(a)}</div><span>Tap for the answer</span></button>`);c.onclick=()=>{audio();const on=c.getAttribute('aria-expanded')!=='true';c.setAttribute('aria-expanded',on);sfx(on?'yes':'tap');c.lastElementChild.remove();c.append(el(on?`<em>${b}</em>`:'<span>Tap for the answer</span>'))};root.append(c)});return root}
const SPOTS=[['teacups','Teacups'],['bumper','Bumper Cars'],['coaster','Coaster Train'],['coaster','Build a Coaster'],['tent','Bunting'],['carousel','Carousel'],['popcorn','Games Day'],['balloons','Grand Parade']];
function ticket(wk){
 const root=el('<div class="floor"><svg class="ticket" viewBox="0 0 1000 440" role="group" aria-label="Carnival ticket"></svg></div>'),svg=root.firstElementChild;
 const draw=()=>{const got=store.get('stamps',[]);svg.innerHTML=`<path d="M30,14H970A16,16 0 0 1 986,30V190A30,30 0 0 0 986,250V410A16,16 0 0 1 970,426H30A16,16 0 0 1 14,410V250A30,30 0 0 0 14,190V30A16,16 0 0 1 30,14Z" fill="#fff" ${sw(6)}/>`+`<text x="500" y="68" font-size="42" fill="#D9303E" text-anchor="middle" font-family="'Lilita One','Arial Rounded MT Bold',sans-serif">Tale-Bot Carnival ticket</text>`+SPOTS.map(([k,n],i)=>{const x=155+i%4*230,y=152+Math.floor(i/4)*166,on=i<wk||got.includes(i),me=i===wk;return `<g ${me?`class="me" role="button" tabindex="0" aria-label="Stamp ${n}" style="cursor:pointer"`:''}><circle cx="${x}" cy="${y}" r="58" fill="${me&&!on?'#FFE79A':'#FFF8EA'}" stroke="${OUT}" stroke-width="${me?6:3}" ${me?'':'stroke-dasharray="9 8"'}/><g opacity="${i<=wk?1:.35}">${G(x,y,1.35,(ICON[k]||tent)())}</g>${on?`<g transform="translate(${x+32},${y-28}) rotate(12)"><circle r="31" fill="#D9303E" stroke="#fff" stroke-width="4"/>${star(0,0,20,'#fff',0)}</g>`:''}${T(x,y+84,n,21,900)}</g>`}).join('')};
 const hit=e=>{if(!e.target.closest('.me')||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;e.preventDefault();audio();const got=store.get('stamps',[]);store.set('stamps',got.includes(wk)?got.filter(i=>i!==wk):[...got,wk]);if(!got.includes(wk)){sfx('yes');confetti()}draw()};
 svg.addEventListener('click',hit);svg.addEventListener('keydown',hit);draw();return root}
const story=(art,text)=>()=>el(`<div class="story"><svg viewBox="-260 -170 520 340" aria-hidden="true">${art()}</svg><div>${text.map(t=>`<p>${nb(t)}</p>`).join('')}</div></div>`);
