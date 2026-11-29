
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(a,b,w,h,r){r=Math.min(Array.isArray(r)?r[0]:r||0,w/2,h/2);this.moveTo(a+r,b);this.arcTo(a+w,b,a+w,b+h,r);this.arcTo(a+w,b+h,a,b+h,r);this.arcTo(a,b+h,a,b,r);this.arcTo(a,b,a+w,b,r);this.closePath()};
// ===== CONFIG: pro multiplayer real, URL do servidor WebSocket (veja README) =====
const WS_URL=new URLSearchParams(location.search).get("ws")||"";
const $=id=>document.getElementById(id),cv=$('c');let x=cv.getContext('2d');const X0=x;
const C=1800,R=1500;let cw,ch,T=0;
let dpr=1;function rs(){dpr=Math.min(devicePixelRatio||1,2);cw=innerWidth;ch=innerHeight;cv.width=cw*dpr;cv.height=ch*dpr;cv.style.width=cw+"px";cv.style.height=ch+"px";$("mm").width=$("mm").height=96*dpr;const v=$("pv");v.width=140*dpr;v.height=170*dpr;v.style.width="140px";v.style.height="170px"}addEventListener('resize',rs);rs();
const cols=['#ff5a5f','#ffb400','#2ec4b6','#4361ee','#9b5de5','#f15bb5'];let sel=cols[0];
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const me={id:'u'+Math.random().toString(36).slice(2,8),x:C,y:C+160,vx:0,vy:0,kx:0,ky:0,name:'',color:sel,car:null,coins:0,say:'',sayT:0,emo:'',emoT:0,spin:0,hurt:0,h:'',p:''};
const others=new Map(),pops=[],pt=[];let started=false,tgt=null,sh=0,own=new Set();
// ===== loja =====
const items=[['h','🌺',20],['h','🕶️',35],['h','🎩',60],['h','🏴‍☠️',80],['h','👑',150],['p','🐢',50],['p','🦜',90],['p','🐙',120],['ch','🦖',200],['ch','🤖',250],['ch','🧜',300],['ch','👽',350],['ch','🐲',500],['hw','🟨',25],['hw','🟦',25],['hw','🟩',25],['hw','🟪',25],['hr','🔴',25],['hr','🔵',25],['hr','🟣',25],['hr','🟢',25],['hd','🌻',30],['hd','🪴',30],['hd','⛱️',45],['hd','🏮',45],['pa','🎀',15],['pa','🧢',25],['pa','🎓',40],['sa','🍓',25],['sa','🫐',25],['sa','🍋',25],['sa','🥝',25],['sp','🍦',40],['sp','🍹',40],['sp','🍕',40],['sp','🧁',40]];
let meta={owner:null,ver:0},lastSer='';
const ser=()=>({n:me.name||$('nm').value,c:sel,k:me.coins,o:[...own],h:me.h,p:me.p,ch:me.ch,hw:me.hw,hr:me.hr,hd:me.hd,pa:me.pa,sa:me.sa,sp:me.sp,cx:stl.cx,ct:Date.now(),mi:me.mi,jd:me.jd,jb:me.jb});
function save(){try{localStorage.setItem('caos',JSON.stringify({...ser(),owner:meta.owner,ver:meta.ver}))}catch(e){}
 const d=ser();delete d.cx;delete d.ct;const j=JSON.stringify(d);if(j!==lastSer){lastSer=j;window.CaosCloud&&CaosCloud.markDirty()}}
const stl={cx:0},srate=()=>.25*(1+.5*((me.sa?1:0)+(me.sp?1:0)));
const s12=v=>typeof v==='string'?v.slice(0,12):'';
function applySave(p){p=p&&typeof p==='object'?p:{};try{if(typeof p.n==='string'&&p.n)$('nm').value=p.n.slice(0,14);sel=cols.includes(p.c)?p.c:sel;me.color=sel;[...$('sw').children].forEach(q=>q.classList.toggle('on',q.dataset.c===sel));
 me.coins=Math.max(0,+p.k||0);own=new Set(Array.isArray(p.o)?p.o.filter(v=>typeof v==='string').slice(0,200).map(s12):[]);me.h=s12(p.h);me.p=s12(p.p);for(const k of['ch','hw','hr','hd','pa','sa','sp'])me[k]=s12(p[k]);
 me.mi=p.mi&&typeof p.mi==='object'?p.mi:null;me.jd=+p.jd||0;me.jb=s12(p.jb);stl.cx=Math.min(60,(+p.cx||0)+Math.max(0,Date.now()-(+p.ct||Date.now()))/1000*srate());meta.owner=typeof p.owner==='string'?p.owner:null;meta.ver=p.ver|0;lastSer=''}catch(e){}}
try{applySave(JSON.parse(localStorage.getItem('caos')||'{}'))}catch(e){}
const TT={h:'Chapéus',p:'Mascotes',ch:'Personagens',hw:'Parede da casa',hr:'Telhado',hd:'Jardim',pa:'Roupa do pet',sa:'Toldo da barraca',sp:'Produto da barraca'},AC={'🍓':'#ff5a5f','🫐':'#4361ee','🍋':'#ffd23f','🥝':'#5cb85c'},HC={'🟨':'#ffe0b3','🟦':'#b3e0ff','🟩':'#d6ffb3','🟪':'#e6b3ff','🔴':'#e4572e','🔵':'#4361ee','🟣':'#9b5de5','🟢':'#2ec4b6'};
function shopUI(){const cs=items.filter(q=>q[0]==='ch'),nc=cs.filter(q=>own.has(q[1])).length;$('sc').textContent='🪙 '+me.coins+' • 🦖 '+nc+'/'+cs.length;let pk='';$('sh').innerHTML=items.map(([k,v,p],i)=>{const o=own.has(v),on=me[k]===v,hd=k!==pk?`<b style="grid-column:1/-1;text-align:left;margin-top:6px">${TT[k]}</b>`:'';pk=k;return hd+`<button data-i="${i}" class="${on?'on':''}"><span>${v}</span><small>${on?'usando':o?'usar':'🪙 '+p}</small></button>`}).join('')+'<button data-i="x"><span>🙂</span><small>tirar tudo</small></button>'}
$('sh').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=b.dataset.i;if(i==='x'){me.h=me.p=me.ch=me.hw=me.hr=me.hd=me.pa=me.sa=me.sp='';sfx.pop()}else{const[k,v,p]=items[i];if(!own.has(v)){if(me.coins<p){sfx.bonk();return}me.coins-=p;own.add(v);sfx.win()}me[k]=me[k]===v?'':v;sfx.pop()}save();shopUI()};
$('sb').onclick=()=>{shopUI();$('shop').style.display='grid'};$('sx').onclick=()=>{$('shop').style.display='none'};
// ===== som =====
let ac,mute=false;
function beep(f,d=.12,ty='square',v=.06,sl=0){if(mute)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=ty;o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(40,f+sl),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(n+d)}catch(e){}}
const sfx={coin:()=>{beep(880,.08);setTimeout(()=>beep(1320,.12),70)},bonk:()=>beep(320,.25,'sawtooth',.1,-240),pop:()=>beep(620,.07,'sine'),go:()=>{beep(440,.1);setTimeout(()=>beep(660,.1),110);setTimeout(()=>beep(880,.2),220)},win:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.15),i*90))};
const mel=[392,440,523,440,392,330,392,0,294,330,392,330,294,262,294,0];let mi=0;
setInterval(()=>{if(!started||mute)return;const n=mel[mi++%16];if(n)beep(n,.28,'triangle',.04);if(mi%4===1)beep(131,.4,'sine',.06)},260);
$('mb').onclick=()=>{mute=!mute;$('mb').textContent=mute?'🔇':'🔊'};
// ===== mundo =====
$('sw').innerHTML=cols.map(c=>`<i style="background:${c}" data-c="${c}" class="${c===sel?'on':''}"></i>`).join('');
$('sw').onclick=e=>{if(e.target.dataset.c){sel=e.target.dataset.c;[...$('sw').children].forEach(i=>i.classList.toggle('on',i===e.target))}};
const ISL=[[C,C,560,'Vila Coral'],[C,C-1050,330,'Ilha do Tesouro'],[C+1050,C+120,340,'Ilha Palmeira'],[C-1050,C+120,340,'Vila das Casas'],[C+80,C+1050,330,'Porto da Pesca']],BR=ISL.slice(1).map(q=>[C,C,q[0],q[1]]);
const segd=(px,py,a,b,c,d)=>{const vx=c-a,vy=d-b,t=Math.max(0,Math.min(1,((px-a)*vx+(py-b)*vy)/(vx*vx+vy*vy)));return Math.hypot(px-a-vx*t,py-b-vy*t)};
const land=(px,py)=>ISL.some(q=>Math.hypot(px-q[0],py-q[1])<q[2]+40)||BR.some(q=>segd(px,py,q[0],q[1],q[2],q[3])<40);
const ring=(n,a,b)=>Array.from({length:n},()=>{for(;;){const i=Math.random()<.4?0:1+(Math.random()*4|0),q=ISL[i],t=rnd(0,6.28),d=Math.sqrt(Math.random())*(q[2]-50),px=q[0]+Math.cos(t)*d,py=q[1]+Math.sin(t)*d;if(i||Math.hypot(px-C,py-C)>190)return{x:px,y:py}}});
const trees=ring(170,420,R-90),decor=ring(110,100,R-40).map(d=>({...d,e:pick(['🌺','🌼','🪨','🐚','🌿'])}));
const newCoin=()=>ring(1,60,R-40)[0];let coins=Array.from({length:50},newCoin);
const cars=[['#ff7a3d',-120,40],['#4361ee',120,40],['#2ec4b6',0,-120],['#ffd23f',0,220],['#f15bb5',-300,200],['#9b5de5',1000,150]].map(([c,dx,dy])=>({x:C+dx,y:C+dy,vx:0,vy:0,a:0,color:c,drv:null}));
const bots=[];
const lines=['bora pra praia!','cuidado com os carros 😅','alguém quer trocar item?','tô sem moeda','kkkk','vem na minha barraca!','corre na 🏁!'];
const ents=()=>[me,...(WS_URL?[]:bots),...others.values()];
const fauna=[];function an(e,a,b,sp,fly){const p=ring(1,a,b)[0];fauna.push({e,x:p.x,y:p.y,tx:p.x,ty:p.y,sp,fly,rmin:a,rmax:b,spin:0,hurt:0,kx:0,ky:0,ph:rnd(0,6),dx:1,fauna:1,bot:1,id:'f'+fauna.length})}
for(let i=0;i<12;i++)an('🦀',R-30,R+60,45);for(let i=0;i<8;i++)an('🐢',R-200,R+40,22);for(let i=0;i<8;i++)an('🦩',500,R-150,18);for(let i=0;i<8;i++)an('🐒',450,R-200,35);for(let i=0;i<10;i++)an('🦜',0,R,120,1);
function faunaUpd(dt){fauna.forEach(a=>{const ox=a.x,oy=a.y;a.spin=Math.max(0,a.spin-dt*1.2);a.hurt=Math.max(0,a.hurt-dt);
 const fl=!a.fly&&started&&Math.hypot(a.x-me.x,a.y-me.y)<120;
 if(fl){a.tx=a.x+(a.x-me.x)*2;a.ty=a.y+(a.y-me.y)*2}
 else if(Math.hypot(a.tx-a.x,a.ty-a.y)<10||Math.random()<.003){if(a.fly){const p=ring(1,0,R)[0];a.tx=p.x;a.ty=p.y}else if(Math.random()<.5){a.tx=a.x+rnd(-170,170);a.ty=a.y+rnd(-170,170)}else{a.tx=a.x;a.ty=a.y}}
 const d=Math.hypot(a.tx-a.x,a.ty-a.y);if(d>6){const v=a.sp*(fl?3:1);a.x+=(a.tx-a.x)/d*v*dt;a.y+=(a.ty-a.y)/d*v*dt;a.dx=a.tx-a.x}
 a.x+=a.kx*dt;a.y+=a.ky*dt;a.kx*=.92;a.ky*=.92;if(!a.fly)clamp(a);a.mv=Math.hypot(a.x-ox,a.y-oy)/Math.max(dt,.001)>8})}
const st=()=>{x.lineWidth=2;x.strokeStyle='#2a1a0a';x.lineCap='round'};
const SP={
'🦀':t=>{st();x.fillStyle='#e8482e';const k=Math.sin(t*1.5)*3;[-1,1].forEach(q=>{x.beginPath();x.moveTo(q*6,3);x.lineTo(q*15,10);x.stroke();x.beginPath();x.arc(q*13,-7-k*q,6,0,7);x.fill();x.stroke()});x.beginPath();x.ellipse(0,2,12,9,0,0,7);x.fill();x.stroke();[-4,4].forEach(q=>{x.fillStyle='#fff';x.beginPath();x.arc(q,-5,3,0,7);x.fill();x.stroke();x.fillStyle='#222';x.beginPath();x.arc(q,-5,1.2,0,7);x.fill()})},
'🐢':t=>{st();x.fillStyle='#7bc47f';x.beginPath();x.arc(15,0,6,0,7);x.fill();x.stroke();[-8,8].forEach(q=>{x.beginPath();x.ellipse(q,8,5,3,0,0,7);x.fill();x.stroke()});x.fillStyle='#3d9a4a';x.beginPath();x.ellipse(0,0,15,11,0,0,7);x.fill();x.stroke();x.fillStyle='#2b7a3a';[-6,0,6].forEach(q=>{x.beginPath();x.arc(q,0,3,0,7);x.fill()});x.fillStyle='#222';x.beginPath();x.arc(17,-2,1.3,0,7);x.fill()},
'🦩':t=>{st();x.beginPath();x.moveTo(-3,6);x.lineTo(-3,20);x.moveTo(5,6);x.lineTo(5,20);x.stroke();x.fillStyle='#ff8fb1';x.beginPath();x.ellipse(0,2,13,9,0,0,7);x.fill();x.stroke();x.strokeStyle='#ff8fb1';x.lineWidth=5;x.beginPath();x.moveTo(8,-2);x.quadraticCurveTo(18,-8,12,-22);x.stroke();st();x.beginPath();x.arc(12,-23,4.5,0,7);x.fill();x.stroke();x.fillStyle='#222';x.beginPath();x.moveTo(15,-24);x.lineTo(21,-21);x.lineTo(15,-20);x.fill()},
'🐒':t=>{st();x.beginPath();x.moveTo(-10,4);x.quadraticCurveTo(-24,0,-20,-12);x.stroke();x.fillStyle='#8a5a2b';x.beginPath();x.ellipse(0,4,11,10,0,0,7);x.fill();x.stroke();[-8,8].forEach(q=>{x.beginPath();x.arc(q,-12,4,0,7);x.fill();x.stroke()});x.beginPath();x.arc(0,-8,10,0,7);x.fill();x.stroke();x.fillStyle='#f1c99b';x.beginPath();x.ellipse(0,-6,7,6,0,0,7);x.fill();x.fillStyle='#222';[-3,3].forEach(q=>{x.beginPath();x.arc(q,-8,1.4,0,7);x.fill()})},
'🦜':t=>{st();const f=Math.sin(t*1.6)*8;x.fillStyle='#e63946';x.beginPath();x.ellipse(0,0,14,7,0,0,7);x.fill();x.stroke();x.fillStyle='#4361ee';x.beginPath();x.ellipse(-2,-4-f,9,4,.3,0,7);x.fill();x.stroke();x.fillStyle='#ffd23f';x.beginPath();x.arc(14,-3,6,0,7);x.fill();x.stroke();x.fillStyle='#222';x.beginPath();x.arc(16,-4,1.4,0,7);x.fill();x.fillStyle='#ff9e4a';x.beginPath();x.moveTo(19,-3);x.lineTo(25,0);x.lineTo(19,1);x.fill()}};
function animal(a){const t=T*10+a.ph;
 if(a.fly){x.fillStyle='#0002';x.beginPath();x.ellipse(a.x,a.y+4,14,5,0,0,7);x.fill();x.save();x.translate(a.x,a.y-70+Math.sin(t*.5)*6);x.scale(a.dx<0?-1:1,1+Math.sin(t*1.6)*.18);SP[a.e](t);x.restore();return}
 const hop=a.mv?Math.abs(Math.sin(t))*7:0;x.fillStyle='#0003';x.beginPath();x.ellipse(a.x,a.y+8,14-hop/2,5,0,0,7);x.fill();
 x.save();x.translate(a.x,a.y-hop);x.rotate(a.spin*12);x.scale(a.dx<0?-1:1,1);SP[a.e](t);x.restore()}
const pc=$('pv').getContext('2d');
function prev(){x=pc;pc.setTransform(dpr,0,0,dpr,0,0);pc.clearRect(0,0,140,170);pc.translate(70,118);pc.scale(2,2);person({id:me.id,x:0,y:0,color:sel,h:me.h,p:me.p,ch:me.ch,pa:me.pa,mv:T%3<1.2,spin:0,hurt:0,sayT:0,emoT:0,name:''});x=X0}
// corrida
const cps=[1,2,4,3,1,0].map(i=>({x:ISL[i][0],y:ISL[i][1]})),FLAG={x:C,y:C-420},race={on:0,i:0,t:0,cd:0};
function raceUpd(dt){race.cd-=dt;if(!race.on){if(race.cd<=0&&Math.hypot(me.x-FLAG.x,me.y-FLAG.y)<70){race.on=1;race.i=0;race.t=75;sfx.go();pop(me.x,me.y,'VAI!');net.send('race',{id:me.id,ev:'start'})}return}
 race.t-=dt;const p=cps[race.i];
 if(Math.hypot(me.x-p.x,me.y-p.y)<90){race.i++;sfx.coin();burst(p.x,p.y,'#ffd23f',14);if(race.i>=6){race.on=0;race.cd=10;me.coins+=40;pop(me.x,me.y,'+40 🪙 GANHOU!');sfx.win();save();net.send('race',{id:me.id,ev:'win'})}}
 else if(race.t<=0){race.on=0;race.cd=10;pop(me.x,me.y,'Acabou o tempo!');sfx.bonk()}}
// casas por dentro e caça ao tesouro
let ins=null;const RX=-3000,RY=-3000,DR=[[C-120,C-145],[ISL[3][0]-90,ISL[3][1]-15],[ISL[3][0]+110,ISL[3][1]+85],[ISL[3][0]-60,ISL[3][1]+175]];
function room(){const wc=HC[me.hw]||'#ffe0b3';x.fillStyle='#143c42';x.fillRect(RX-700,RY-500,1400,1000);x.fillStyle='#4a2f17';x.fillRect(RX-300,RY-210,600,420);
 for(let i=0;i<8;i++){x.fillStyle=i%2?'#bd823f':'#c98f4a';x.fillRect(RX-280+i*70,RY-190,70,380)}
 x.fillStyle=wc;x.fillRect(RX-280,RY-190,560,90);x.strokeStyle='#2a1a0a';x.lineWidth=4;x.strokeRect(RX-280,RY-190,560,380);
 x.fillStyle='#9fe3ff';[-170,100].forEach(d=>{x.fillRect(RX+d,RY-175,70,50);x.strokeRect(RX+d,RY-175,70,50)});
 x.fillStyle='#ff5a5f66';x.beginPath();x.ellipse(RX,RY+10,110,60,0,0,7);x.fill();
 x.textAlign='center';x.font='64px serif';x.fillText('🛏️',RX-200,RY-30);x.fillText('🛋️',RX+190,RY-10);x.fillText('📺',RX+10,RY-100);x.font='44px serif';x.fillText('🪴',RX+235,RY-110);
 if(me.hd){x.font='40px serif';x.fillText(me.hd,RX-110,RY+30)}if(me.p){x.font='34px serif';x.fillText(me.p,RX+90,RY+50)}
 x.fillStyle='#ff5a5f';x.fillRect(RX-40,RY+156,80,30);x.font='bold 14px Trebuchet MS';x.fillStyle='#fff';x.fillText('🚪 sair',RX,RY+177)}
function act(n){if(n.exit){const r=ins.ret;ins=null;me.x=r.x;me.y=r.y;me.px=null;cam.x=me.x;cam.y=me.y;sfx.pop()}else if(n.door){ins={ret:{x:n.door[0],y:n.door[1]+30}};me.x=RX;me.y=RY+60;me.px=null;cam.x=me.x;cam.y=me.y;sfx.pop()}else talk(n)}
const TS={x:C+160,y:C-930},tr={on:0,t:0,cd:0,x:0,y:0,h:''};
function trUpd(dt){tr.cd-=dt;if(!tr.on){if(tr.cd<=0&&Math.hypot(me.x-TS.x,me.y-TS.y)<70){const q=ISL[1],a=rnd(0,6.28),d=rnd(80,q[2]-90);tr.x=q[0]+Math.cos(a)*d;tr.y=q[1]+Math.sin(a)*d;tr.on=1;tr.t=90;pop(me.x,me.y,'Ache o baú!');sfx.go()}return}
 tr.t-=dt;const d=Math.hypot(me.x-tr.x,me.y-tr.y);tr.h=d<120?'🔥 pegando fogo!':d<260?'🌡️ quente':d<480?'😐 morno':'🧊 frio';
 if(d<45){const g=40+(Math.random()*80|0);me.coins+=g;pop(tr.x,tr.y,'🧰 +'+g+' 🪙');sfx.win();burst(tr.x,tr.y,'#ffd23f',20);tr.on=0;tr.cd=20;save()}else if(tr.t<=0){tr.on=0;tr.cd=20;pop(me.x,me.y,'O baú sumiu!');sfx.bonk()}}
// npcs, empregos e missões
const NPC=[['Tia Marta','🌺','#ff8fa3',C-250,C+90,'Entregadora','ent'],['Seu Beto','🎩','#4361ee',C+140,C+1280,'Pescador','fish'],['Capitão Zeca','🏴‍☠️','#9b5de5',C,C-970,'Caçador de tesouro','coin'],['Mari','🕶️','#2ec4b6',C+1050,C+180,'Lutadora de rua','bonk'],['Dona Lu','👑','#ffb400',C-1050,C+130,'Moradora','ent']].map(([n,h,c,x0,y0,j,t])=>({id:n,name:n,h,color:c,x:x0,y:y0,j,t,mv:0,spin:0,hurt:0,sayT:0,emoT:0,p:''}));
const MS={fish:['🎣 Pescar 3 peixes',3,35],coin:['🪙 Coletar 15 moedas do chão',15,40],bonk:['👊 Dar 6 bonks',6,40]};
function newMi(n){const lv=Math.min(5,(me.jd||0)>>1),mu=1+.2*lv;me.jb=n.j;
 if(n.t==='ent'){const d=pick(NPC.filter(q=>q!==n));me.mi={t:'ent',to:d.n,from:n.n,txt:'📦 Levar encomenda a '+d.n,pg:0,go:1,rw:Math.round(30*mu)}}
 else{const q=MS[n.t];me.mi={t:n.t,from:n.n,txt:q[0],pg:0,go:q[1],rw:Math.round(q[2]*mu)}}
 pop(n.x,n.y-70,'Missão nova!');sfx.go();save()}
function prog(t){const m=me.mi;if(m&&m.t===t&&!m.ready){m.pg++;if(m.pg>=m.go){m.ready=1;pop(me.x,me.y,'Missão pronta! Volte pro '+m.from)}}}
function talk(n){const m=me.mi;if(!m)return newMi(n);
 if(m.t==='ent'?m.to===n.n:m.ready&&m.from===n.n){me.coins+=m.rw;me.jd=(me.jd||0)+1;pop(n.x,n.y-70,'+'+m.rw+' 🪙 Obrigado!');sfx.win();me.mi=null;save()}
 else pop(n.x,n.y-70,m.t==='ent'?'Não é pra mim…':'Ainda não terminou!')}
let cn=null;function npcUpd(){cn=me.car?null:ins?(Math.hypot(me.x-RX,me.y-RY-165)<60?{exit:1}:null):NPC.find(n=>Math.hypot(n.x-me.x,n.y-me.y)<90)||((q=>q?{door:q}:null)(DR.find(d=>Math.hypot(d[0]-me.x,d[1]-me.y)<55)));$('tb').style.display=cn?'block':'none';if(cn)$('tb').textContent=cn.exit||cn.door?'🚪':'💬';const m=me.mi,lv=Math.min(5,(me.jd||0)>>1);$('mt').textContent=(me.jb?'💼 '+me.jb+' Nv'+lv:'')+(m?' • 📋 '+m.txt+(m.t==='ent'?'':m.ready?' — volte pro '+m.from:' ('+m.pg+'/'+m.go+')'):'')}
// batalha
const cb={n:0,t:0,cd:0};
function punch(){if(!started||me.car||cb.cd>0)return;cb.cd=.45;cb.fx=.15;const fx=me.fx||0,fy=me.fy||1,px=me.x+fx*45,py=me.y+fy*45;burst(px,py,'#fff',8);sfx.pop();let hit=0;
 [...others.values(),...(WS_URL?[]:bots),...fauna.filter(a=>!a.fly)].forEach(t=>{if(!t.hurt&&Math.hypot(t.x-px,t.y-py)<55){bonk(t,{vx:fx*320,vy:fy*320});if(t.bot&&!t.fauna)t.ang=4;hit++}});
 if(hit){cb.n++;cb.t=2;pop(me.x,me.y-30,'POW!'+(cb.n>1?' x'+cb.n:''));if(cb.n%3===0){me.coins+=3;pop(me.x,me.y-60,'COMBO +3 🪙');sfx.win()}}else cb.n=0}
// pesca
const FISH={x:C+80,y:C+1280},fish={on:0,ph:'',t:0,cd:0,zc:.5,zw:.24,m:0},FT=[['🐟',3,50],['🐠',5,28],['🐡',9,14],['🦈',25,5],['👢',0,10]];
function fishEnd(ok){if(ok){let r=rnd(0,107),f=FT[0];for(const q of FT){if(r<q[2]){f=q;break}r-=q[2]}me.coins+=f[1];if(f[1])prog('fish');pop(me.x,me.y,f[0]+(f[1]?' +'+f[1]:' bota velha'));f[1]?sfx.win():sfx.bonk();burst(me.x,me.y-20,'#6fd3ff',12);save()}else{pop(me.x,me.y,'Escapou! 💨');sfx.bonk()}fish.ph='w';fish.t=rnd(1.5,3.5)}
function fishHit(){if(fish.on&&fish.ph==='b')fishEnd(Math.abs(fish.m-fish.zc)<fish.zw/2)}
function fishUpd(dt){fish.cd-=dt;const near=Math.hypot(me.x-FISH.x,me.y-FISH.y)<80&&!me.car;
 if(!fish.on){if(near&&fish.cd<=0){fish.on=1;fish.ph='w';fish.t=rnd(1.2,3.2);pop(me.x,me.y,'🎣 …')}}
 else if(!near){fish.on=0;fish.cd=1.5}
 else{fish.t-=dt;if(fish.ph==='w'&&fish.t<=0){fish.ph='b';fish.t=2.6;fish.zc=rnd(.2,.8);fish.m=.5;sfx.pop();pop(me.x,me.y,'❗')}
  else if(fish.ph==='b'){fish.m=(Math.sin((2.6-fish.t)*5)+1)/2;if(fish.t<=0)fishEnd(0)}}
 $('fi').style.display=fish.on?'block':'none';
 if(fish.on){const b=fish.ph==='b';$('ft').textContent=b?'Fisgou! Aperte no verde!':'Esperando o peixe…';$('fbar').style.visibility=$('fb').style.visibility=b?'visible':'hidden';
  $('fz').style.left=(fish.zc-fish.zw/2)*100+'%';$('fz').style.width=fish.zw*100+'%';$('fm').style.left=fish.m*100+'%'}}
// rede
const net={ws:null,legacy:false,
 mode(){return window.CaosNet&&CaosNet.enabled()?'sb':WS_URL?'ws':''},
 get on(){return this.mode()==='sb'?CaosNet.on:this.legacy},
 start(){const m=this.mode();if(m==='sb'){CaosNet.start(window.CaosGame);return}if(m!=='ws')return;
  try{this.ws=new WebSocket(WS_URL);this.ws.onopen=()=>{this.legacy=true};this.ws.onmessage=e=>{try{recv(JSON.parse(e.data))}catch(_){}};this.ws.onclose=()=>{this.legacy=false;others.clear();cars.forEach(c=>{if(c.rem){c.drv=null;c.rem=null}});setTimeout(()=>this.start(),2000)}}catch(_){}},
 send(t,d){const m=this.mode();if(m==='sb')CaosNet.send(t,d);else if(m==='ws'&&this.legacy&&this.ws.readyState===1)this.ws.send(JSON.stringify({t,d}))}};
function awardCoin(c){me.coins++;sfx.coin();burst(c.x,c.y,'#ffd23f');pop(c.x,c.y,'+1');prog('coin')}
function pub(){return{id:me.id,x:me.x|0,y:me.y|0,name:me.name,color:me.color,h:me.h,p:me.p,ch:me.ch,pa:me.pa,cr:me.car?me.car.a:null}}
function recv({t,d}){
 if(t==='state'){if(d.id===me.id)return;const o=others.get(d.id)||{kx:0,ky:0,spin:0,hurt:0,say:'',sayT:0,emo:'',emoT:0};const px=o.x,py=o.y;Object.assign(o,d);o.tx=d.x;o.ty=d.y;if(px!=null){o.x=px;o.y=py}others.set(d.id,o)}
 else if(t==='leave'){others.delete(d.id);cars.forEach(c=>{if(c.rem===d.id){c.drv=null;c.rem=null}})}
 else if(t==='cars')d.forEach((q,i)=>{const c=cars[i];if(c&&q&&c.drv!==me){c.x=c.tx=q[0];c.y=c.ty=q[1];c.a=q[2];if(q[3]){c.drv='r';c.rem=q[3]}}});
 else if(t==='car'){const c=cars[d.i];if(c&&c.drv===me&&d.id<me.id){me.car=null;me.x+=55;c.drv='r';c.rem=d.id;c.tx=d.x;c.ty=d.y;c.a=d.a;pop(me.x,me.y,'Perdeu o carro!')}else if(c&&c.drv!==me){c.drv='r';c.rem=d.id;c.tx=d.x;c.ty=d.y;c.a=d.a}}
 else if(t==='cexit'){const c=cars[d.i];if(c&&c.rem===d.id){c.drv=null;c.rem=null}}
 else if(t==='coins')coins=d.map(q=>({x:q[0],y:q[1]}));
 else if(t==='coin'){const o=coins[d.k];coins[d.k]={x:d.x,y:d.y};if(d.by&&d.by===me.id&&o)awardCoin(o)}
 else if(t==='race'){const o=others.get(d.id);if(o)pop(o.x,o.y,(o.name||'?')+(d.ev==='win'?' ganhou a corrida! 🏆':' largou na 🏁'))}
 else if(t==='chat'){const o=others.get(d.id);if(o){o.say=d.txt;o.sayT=4;sfx.pop()}}
 else if(t==='emo'){const o=others.get(d.id);if(o){o.emo=d.e;o.emoT=2.5}}
 else if(t==='bonk'&&d.to===me.id){me.kx=d.kx;me.ky=d.ky;me.spin=1;me.hurt=.8;sh=14;sfx.bonk();pop(me.x,me.y,'BONK!')}}
setInterval(()=>{if(!started)return;net.send('state',pub());if(me.car)net.send('car',{i:cars.indexOf(me.car),x:me.car.x|0,y:me.car.y|0,a:+me.car.a.toFixed(2)})},100);setInterval(()=>started&&save(),5000);
// input
const K={};addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'){if(e.target.id==='ch'&&e.key==='Enter')say();return}const k=e.key.toLowerCase();K[k]=1;if(k==='e')toggleCar();if(k===' ')fishHit();if(k==='f')punch();if(k==='t'&&cn)act(cn);if(k==='enter')$('ch').focus()});
addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0});
const joy={on:0,x:0,y:0};const jv=$('joy');
function jm(e){const r=jv.getBoundingClientRect();let dx=e.clientX-r.left-55,dy=e.clientY-r.top-55;const l=Math.hypot(dx,dy),m=45;if(l>m){dx*=m/l;dy*=m/l}joy.x=dx/m;joy.y=dy/m;$('kn').style.transform=`translate(${dx}px,${dy}px)`}
jv.onpointerdown=e=>{jv.setPointerCapture(e.pointerId);joy.on=1;jm(e)};jv.onpointermove=e=>joy.on&&jm(e);
jv.onpointerup=jv.onpointercancel=()=>{joy.on=0;joy.x=joy.y=0;$('kn').style.transform=''};
const cam={x:C,y:C,z:1};
cv.onpointerdown=e=>{tgt={x:(e.clientX-cw/2)/cam.z+cam.x,y:(e.clientY-ch/2)/cam.z+cam.y}};
$('cb').onclick=toggleCar;$('fb').onclick=fishHit;$('pb').onclick=punch;$('tb').onclick=()=>cn&&act(cn);$('sd').onclick=say;
$('em').innerHTML=['😂','👋','❤️','💥'].map(e=>`<button>${e}</button>`).join('');
$('em').onclick=e=>{if(e.target.tagName==='BUTTON'){me.emo=e.target.textContent;me.emoT=2.5;sfx.pop();net.send('emo',{id:me.id,e:me.emo})}};
function say(){const t=$('ch').value.trim();if(t){me.say=t;me.sayT=4;sfx.pop();net.send('chat',{id:me.id,txt:t})}$('ch').value='';$('ch').blur()}
function toggleCar(){if(me.car){net.send('cexit',{i:cars.indexOf(me.car)});me.car.drv=null;me.car.vx=me.car.vy=0;me.x+=55;me.car=null;return}
 let b=null,bd=80;cars.forEach(c=>{const d=Math.hypot(c.x-me.x,c.y-me.y);if(d<bd&&!c.drv){b=c;bd=d}});if(b){b.drv=me;me.car=b;sfx.pop();net.send('car',{i:cars.indexOf(b),x:b.x|0,y:b.y|0,a:+b.a.toFixed(2)})}}
function dir(){let dx=0,dy=0;
 if(K.a||K.arrowleft)dx--;if(K.d||K.arrowright)dx++;if(K.w||K.arrowup)dy--;if(K.s||K.arrowdown)dy++;
 if(joy.on){dx=joy.x;dy=joy.y}
 if(dx||dy){tgt=null;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}return[dx,dy]}
 if(tgt){const ex=tgt.x-me.x,ey=tgt.y-me.y,l=Math.hypot(ex,ey);if(l<14){tgt=null;return[0,0]}return[ex/l,ey/l]}
 return[0,0]}
function clamp(e){if(ins){e.x=Math.max(RX-260,Math.min(RX+260,e.x));e.y=Math.max(RY-150,Math.min(RY+190,e.y));e.px=null;return}if(e.px==null){e.px=e.x;e.py=e.y}if(!land(e.x,e.y)){if(land(e.x,e.py))e.y=e.py;else if(land(e.px,e.y))e.x=e.px;else{e.x=e.px;e.y=e.py}}e.px=e.x;e.py=e.y}
function pop(px,py,t){pops.push({x:px,y:py,t:1.2,txt:t})}
function burst(px,py,col,n=8){for(let i=0;i<n;i++){const a=rnd(0,6.28),s=rnd(60,200);pt.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.6,c:col})}}
function bonk(t,c){t.kx=c.vx*1.3;t.ky=c.vy*1.3;t.spin=1;t.hurt=.8;pop(t.x,t.y,'BONK!');burst(t.x,t.y,'#ffd23f',10);sh=12;sfx.bonk();me.coins++;prog('bonk');if(!t.bot)net.send('bonk',{to:t.id,kx:t.kx,ky:t.ky})}
// loop
let last=performance.now();
function upd(dt){
 const[dx,dy]=dir();let sp=0;if(dx||dy){const l=Math.hypot(dx,dy);me.fx=dx/l;me.fy=dy/l}
 if(me.car){const c=me.car;c.vx+=dx*900*dt;c.vy+=dy*900*dt;sp=Math.hypot(c.vx,c.vy);if(sp>520){c.vx*=520/sp;c.vy*=520/sp}
  if(!dx&&!dy){c.vx*=.96;c.vy*=.96}if(sp>20)c.a=Math.atan2(c.vy,c.vx);c.x+=c.vx*dt;c.y+=c.vy*dt;clamp(c);me.x=c.x;me.y=c.y;
  if(sp>200&&Math.random()<.5)pt.push({x:c.x,y:c.y,vx:rnd(-30,30),vy:rnd(-30,30),t:.4,c:'#e8bd6a'});
  if(sp>260)[...others.values(),...(WS_URL?[]:bots),...fauna.filter(a=>!a.fly)].forEach(t=>{if(!t.hurt&&Math.hypot(t.x-c.x,t.y-c.y)<44)bonk(t,c)})}
 else{me.x+=(dx*230+me.kx)*dt;me.y+=(dy*230+me.ky)*dt;clamp(me)}
 me.kx*=.92;me.ky*=.92;
 if(!WS_URL)bots.forEach(b=>{b.ang=(b.ang||0)-dt;if(b.ang>0){b.tx=me.x;b.ty=me.y;if(Math.hypot(b.x-me.x,b.y-me.y)<48&&!me.hurt){me.kx=(me.x-b.x)*8;me.ky=(me.y-b.y)*8;me.spin=1;me.hurt=.8;sh=14;sfx.bonk();pop(me.x,me.y,'BONK!')}}if(Math.hypot(b.tx-b.x,b.ty-b.y)<12||Math.random()<.003){const a=rnd(0,6.28),r=rnd(0,R-150);b.tx=C+Math.cos(a)*r;b.ty=C+Math.sin(a)*r}
  const d=Math.hypot(b.tx-b.x,b.ty-b.y)||1;b.x+=((b.tx-b.x)/d*70+b.kx)*dt;b.y+=((b.ty-b.y)/d*70+b.ky)*dt;b.kx*=.92;b.ky*=.92;
  if(Math.random()<.002){b.say=pick(lines);b.sayT=4}if(Math.random()<.002){b.emo=pick(['😂','👋','❤️']);b.emoT=2.5}});
 cars.forEach(c=>{if(c.rem){const k=Math.min(1,dt*12);c.x+=(c.tx-c.x)*k;c.y+=(c.ty-c.y)*k}});
 others.forEach(o=>{if(o.tx!=null){const k=Math.min(1,dt*12);o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k}});
 ents().forEach(e=>{e.sayT-=dt;e.emoT-=dt;e.spin=Math.max(0,e.spin-dt*1.2);e.hurt=Math.max(0,e.hurt-dt);e.mv=Math.hypot(e.x-(e.lx??e.x),e.y-(e.ly??e.y))/Math.max(dt,.001)>25;e.lx=e.x;e.ly=e.y});
 coins.forEach((c,i)=>{if(!c.gone&&Math.hypot(c.x-me.x,c.y-me.y)<30){if(net.mode()&&net.on){c.gone=1;net.send('take',{k:i,x:c.x|0,y:c.y|0});if(net.mode()==='ws')awardCoin(c)}else{awardCoin(c);coins[i]=newCoin()}}});
 window.CaosWorld&&CaosWorld.update(dt,true);raceUpd(dt);fishUpd(dt);faunaUpd(dt);cb.cd-=dt;cb.fx-=dt;cb.t-=dt;npcUpd();if(!ins)trUpd(dt);if(cb.t<=0)cb.n=0;stl.cx=Math.min(60,stl.cx+dt*srate());if(stl.cx>=5&&Math.hypot(me.x-(C+140),me.y-(C-140))<110&&!me.car){const g=stl.cx|0;me.coins+=g;stl.cx-=g;pop(C+140,C-200,'+'+g+' 🪙 da barraca!');sfx.win();save()}
 pops.forEach(p=>{p.t-=dt;p.y-=40*dt});while(pops.length&&pops[0].t<=0)pops.shift();
 pt.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt});for(let i=pt.length-1;i>=0;i--)if(pt[i].t<=0)pt.splice(i,1);
 sh=Math.max(0,sh-dt*30);
 cam.x+=(me.x-cam.x)*Math.min(1,dt*6);cam.y+=(me.y-cam.y)*Math.min(1,dt*6);cam.z+=((me.car?.8:1)-cam.z)*Math.min(1,dt*3);
 $('co').textContent='🪙 '+me.coins;$('rc').textContent=race.on?`🏁 ${race.i}/6 • ${race.t|0}s`:tr.on?'🧰 '+tr.h+' '+(tr.t|0)+'s':'';
 $('st').textContent=net.mode()?(net.on?'🟢 '+(others.size+1)+' online':'🔴 reconectando…'):'🏝️ solo';
 const nc=cars.find(c=>!c.drv&&Math.hypot(c.x-me.x,c.y-me.y)<80);$('cb').style.opacity=(me.car||nc)?1:.45}
const skins=['#ffd9b3','#f1b98a','#c98c5c','#8d5a3b','#ffe4c9'],hairs=['#2b1b12','#6b3a1e','#e0a030','#c0392b','#3b3b8f','#222'];
const hh=e=>{if(e.hz==null){let h=7;for(const c of String(e.id))h=(h*31+c.charCodeAt(0))>>>0;e.hz=h}return e.hz};
function person(e){const z=hh(e),sk=skins[z%5],hc=hairs[(z>>3)%6],hs=(z>>6)%3,ph=T*14,bob=e.mv?Math.abs(Math.sin(ph))*5:0,sw=e.mv?Math.sin(ph)*7:0,ol='#2a1a0a',bl=((T+z%5)%4)<.12;
 x.fillStyle='#0003';x.beginPath();x.ellipse(e.x,e.y+22,19-bob/2,7,0,0,7);x.fill();
 if(e.ch){x.save();x.translate(e.x,e.y-bob-6);x.rotate(e.spin*12);x.font='54px serif';x.textAlign='center';x.fillText(e.ch,0,0);x.restore();label(e,e.y-bob-30);return}
 x.save();x.translate(e.x,e.y-bob);x.rotate(e.spin*12);x.lineWidth=3;x.strokeStyle=ol;x.lineCap='round';
 x.fillStyle='#35507a';[-1,1].forEach(q=>{x.beginPath();x.roundRect(q*7-5,8+(q>0?-sw:sw)*.4,10,15,4);x.fill();x.stroke()});
 x.fillStyle=sk;[-1,1].forEach(q=>{x.beginPath();x.arc(q*17,2+(q>0?sw:-sw)*.7,5,0,7);x.fill();x.stroke()});
 x.fillStyle=e.color;x.beginPath();x.roundRect(-13,-8,26,22,8);x.fill();x.stroke();
 x.fillStyle='#ffffff66';x.beginPath();x.roundRect(-9,-5,10,5,3);x.fill();
 x.fillStyle=sk;x.beginPath();x.arc(0,-20,16,0,7);x.fill();x.stroke();
 x.fillStyle=hc;x.beginPath();x.arc(0,-20,16.5,3.45,5.97);x.closePath();x.fill();x.stroke();
 if(hs===1){x.beginPath();x.moveTo(-6,-34);x.lineTo(0,-47);x.lineTo(6,-34);x.fill();x.stroke()}
 if(hs===2)[-1,1].forEach(q=>{x.beginPath();x.arc(q*13,-33,6,0,7);x.fill();x.stroke()});
 [-6,6].forEach(q=>{x.lineWidth=2;if(bl){x.beginPath();x.moveTo(q-3,-19);x.lineTo(q+3,-19);x.stroke()}else{x.fillStyle='#fff';x.beginPath();x.ellipse(q,-19,4.2,5,0,0,7);x.fill();x.stroke();x.fillStyle=ol;x.beginPath();x.arc(q+1,-18,2.2,0,7);x.fill()}});
 x.fillStyle='#ff8fa3aa';x.beginPath();x.arc(-11,-13,3.2,0,7);x.arc(11,-13,3.2,0,7);x.fill();
 x.lineWidth=2;x.beginPath();if(e.hurt>0)x.arc(0,-10,3,0,7);else x.arc(0,-14,4,.2,2.9);x.stroke();x.restore();
 x.textAlign='center';if(e.h){x.font='26px serif';x.fillText(e.h,e.x,e.y-bob-33)}
 if(e.p){x.font='20px serif';x.fillText(e.p,e.x-32,e.y+16-bob*.6)}
 if(e.p&&e.pa){x.font='13px serif';x.fillText(e.pa,e.x-32,e.y+4-bob*.6)}
 label(e,e.y-bob-30)}
function label(e,y){x.font='bold 13px Trebuchet MS';x.fillStyle='#fff';x.strokeStyle='#0008';x.lineWidth=3;x.strokeText(e.name||'',e.x,y-34);x.fillText(e.name||'',e.x,y-34);
 if(e.sayT>0){const w=x.measureText(e.say).width+16;x.fillStyle='#fff';x.beginPath();x.roundRect(e.x-w/2,y-66,w,22,10);x.fill();x.fillStyle='#222';x.fillText(e.say,e.x,y-50)}
 if(e.emoT>0){x.font='26px serif';x.fillText(e.emo,e.x,y-74)}}
function dec(d){x.save();x.translate(d.x,d.y);x.lineWidth=2;x.strokeStyle='#2a1a0a';const e=d.e;
 if(e==='🌺'||e==='🌼'){x.fillStyle=e==='🌺'?'#ff5a8a':'#ffd23f';for(let i=0;i<5;i++){x.beginPath();x.arc(Math.cos(i*1.256)*5,Math.sin(i*1.256)*5-6,4,0,7);x.fill()}x.fillStyle='#fff3a6';x.beginPath();x.arc(0,-6,3,0,7);x.fill();x.strokeStyle='#2e9e4a';x.beginPath();x.moveTo(0,-3);x.lineTo(0,6);x.stroke()}
 else if(e==='🪨'){x.fillStyle='#9aa3ab';x.beginPath();x.ellipse(0,0,11,7,0,0,7);x.fill();x.stroke();x.fillStyle='#c7ced4';x.beginPath();x.ellipse(-3,-2,4,2,0,0,7);x.fill()}
 else if(e==='🐚'){x.fillStyle='#ffc9d9';x.beginPath();x.moveTo(0,5);x.arc(0,0,8,3.5,5.9);x.closePath();x.fill();x.stroke()}
 else{x.strokeStyle='#2e9e4a';x.lineWidth=3;[-5,0,5].forEach(q=>{x.beginPath();x.moveTo(q,4);x.quadraticCurveTo(q*1.5,-4,q*2,-10);x.stroke()})}
 x.restore()}
function carDraw(c,ang,col){x.save();x.translate(c.x,c.y);x.rotate(ang);x.lineJoin='round';
 x.fillStyle='#0003';x.beginPath();x.ellipse(2,6,36,20,0,0,7);x.fill();
 x.strokeStyle='#2a1a0a';x.lineWidth=3;[[-18,-21],[-18,13],[16,-21],[16,13]].forEach(([a,b])=>{x.fillStyle='#222';x.beginPath();x.roundRect(a-9,b,18,8,3);x.fill();x.stroke();x.fillStyle='#bbb';x.beginPath();x.arc(a,b+4,2.2,0,7);x.fill()});
 x.fillStyle=col;x.beginPath();x.roundRect(-32,-17,64,34,12);x.fill();x.stroke();
 x.fillStyle='#ffffff33';x.beginPath();x.roundRect(-28,-14,56,8,4);x.fill();x.fillStyle='#00000022';x.fillRect(-30,8,58,6);x.fillStyle='#ffffffaa';x.fillRect(-2,-17,5,34);
 x.fillStyle='#9fe3ff';x.lineWidth=2;x.beginPath();x.roundRect(-6,-12,20,24,6);x.fill();x.stroke();x.fillStyle='#ffffff99';x.beginPath();x.moveTo(-3,-9);x.lineTo(4,-9);x.lineTo(-3,0);x.fill();
 x.fillStyle='#ffe66d';[-10,10].forEach(q=>{x.beginPath();x.arc(30,q,3.6,0,7);x.fill();x.stroke()});x.fillStyle='#ff4d4d';[-11,6].forEach(q=>x.fillRect(-32,q,3,6));x.restore()}
const mx=$('mm').getContext('2d');
function mini(){mx.setTransform(dpr,0,0,dpr,0,0);const s=46/1500,P=v=>48+(v-C)*s;mx.clearRect(0,0,96,96);mx.fillStyle='#1fb6c1';mx.beginPath();mx.arc(48,48,48,0,7);mx.fill();mx.strokeStyle='#c28a4a';mx.lineWidth=3;BR.forEach(q=>{mx.beginPath();mx.moveTo(P(q[0]),P(q[1]));mx.lineTo(P(q[2]),P(q[3]));mx.stroke()});mx.fillStyle='#5cb85c';ISL.forEach(q=>{mx.beginPath();mx.arc(P(q[0]),P(q[1]),(q[2]+30)*s,0,7);mx.fill()});
 mx.fillStyle='#fff';ents().forEach(e=>{if(e!==me){mx.beginPath();mx.arc(P(e.x),P(e.y),2,0,7);mx.fill()}});
 mx.fillStyle='#3a86ff';NPC.forEach(n=>{mx.beginPath();mx.arc(P(n.x),P(n.y),2.5,0,7);mx.fill()});
 mx.fillStyle='#ffd23f';const q=race.on?cps[race.i]:FLAG;mx.beginPath();mx.arc(P(q.x),P(q.y),4,0,7);mx.fill();
 mx.fillStyle='#ff3b3b';mx.beginPath();mx.arc(P(me.x),P(me.y),4,0,7);mx.fill()}
const vis=o=>Math.abs(o.x-cam.x)<cw/cam.z/2+90&&Math.abs(o.y-cam.y)<ch/cam.z/2+90;
function tree(t){if(!vis(t))return;x.fillStyle='#0002';x.beginPath();x.ellipse(t.x,t.y+4,26,9,0,0,7);x.fill();
 x.save();x.translate(t.x,t.y);const w=Math.sin(T*1.5+t.x)*.06;x.strokeStyle='#8a5a2b';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(8,-30,4+w*60,-62);x.stroke();x.translate(4+w*60,-62);
 for(let i=0;i<7;i++){x.save();x.rotate(i*.9+w);x.fillStyle=i%2?'#2e9e4a':'#43b85c';x.beginPath();x.ellipse(24,0,26,8,0,0,7);x.fill();x.restore()}
 x.fillStyle='#6b3f1a';x.beginPath();x.arc(-4,4,5,0,7);x.arc(5,6,5,0,7);x.fill();x.restore()}
function house(px,py,wc,rc){x.fillStyle='#0003';x.beginPath();x.ellipse(px,py+50,74,16,0,0,7);x.fill();x.strokeStyle='#2a1a0a';x.lineWidth=3;
 x.fillStyle=wc;x.beginPath();x.roundRect(px-52,py-10,104,60,6);x.fill();x.stroke();
 x.fillStyle=rc;x.beginPath();x.moveTo(px-66,py-8);x.lineTo(px,py-62);x.lineTo(px+66,py-8);x.closePath();x.fill();x.stroke();
 x.fillStyle='#8a5a2b';x.beginPath();x.roundRect(px-12,py+16,24,34,4);x.fill();x.stroke();
 x.fillStyle='#9fe3ff';[-42,20].forEach(d=>{x.fillRect(px+d,py+6,22,18);x.strokeRect(px+d,py+6,22,18)})}
function stall(px,py,ac,pr){ac=ac||'#ff5a5f';x.fillStyle='#0003';x.beginPath();x.ellipse(px,py+48,62,13,0,0,7);x.fill();x.strokeStyle='#2a1a0a';x.lineWidth=3;
 x.fillStyle='#c98f4a';x.beginPath();x.roundRect(px-50,py+8,100,38,5);x.fill();x.stroke();
 for(let i=0;i<6;i++){x.fillStyle=i%2?'#fff':ac;x.fillRect(px-56+i*18.67,py-16,18.67,26)}x.strokeRect(px-56,py-16,112,26);
 x.font='20px serif';if(pr)[-24,0,24].forEach(d=>x.fillText(pr,px+d,py+34));else{x.fillText('🥥',px-24,py+34);x.fillText('🍍',px,py+34);x.fillText('🍉',px+24,py+34)}}
function fountain(){const q=C+20;x.fillStyle='#0003';x.beginPath();x.ellipse(C,q+8,58,20,0,0,7);x.fill();x.strokeStyle='#2a1a0a';x.lineWidth=3;x.fillStyle='#aab6c0';x.beginPath();x.arc(C,q,52,0,7);x.fill();x.stroke();x.fillStyle='#6fd3ff';x.beginPath();x.arc(C,q,42,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(C,q,14+Math.sin(T*3)*6,0,7);x.stroke();x.beginPath();x.arc(C,q,28+Math.sin(T*3+1)*5,0,7);x.stroke()}
function coin(c){const w=Math.max(.25,Math.abs(Math.cos(T*3+c.x)));x.save();x.translate(c.x,c.y+Math.sin(T*4+c.x)*3);x.scale(w,1);x.fillStyle='#ffc933';x.strokeStyle='#a56b00';x.lineWidth=3;x.beginPath();x.arc(0,0,12,0,7);x.fill();x.stroke();x.fillStyle='#ffe27a';x.beginPath();x.arc(0,0,7,0,7);x.fill();x.restore()}
function draw(){
 x.setTransform(dpr,0,0,dpr,0,0);let g=x.createLinearGradient(0,0,0,ch);g.addColorStop(0,'#26c6d0');g.addColorStop(1,'#0e7c86');x.fillStyle=g;x.fillRect(0,0,cw,ch);
 x.translate(cw/2+(Math.random()-.5)*sh,ch/2+(Math.random()-.5)*sh);x.scale(cam.z,cam.z);x.translate(-cam.x,-cam.y);if(ins){room();person(me);mini();return}
 x.fillStyle='#ffffff26';ISL.forEach((q,i)=>{x.beginPath();x.arc(q[0],q[1],q[2]+130+Math.sin(T*1.5+i)*8,0,7);x.fill()});
x.lineCap='butt';[['#7a4f26',92],['#c28a4a',72]].forEach(([c,w])=>{x.strokeStyle=c;x.lineWidth=w;BR.forEach(q=>{x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[2],q[3]);x.stroke()})});
ISL.forEach((q,i)=>{x.fillStyle='#e8bd6a';x.beginPath();x.arc(q[0],q[1],q[2]+56,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=7+Math.sin(T*2+i)*2;x.beginPath();x.arc(q[0],q[1],q[2]+60,0,7);x.stroke();x.fillStyle=i?'#58b858':'#6fd16f';x.beginPath();x.arc(q[0],q[1],q[2]-30,0,7);x.fill();if(!i){x.fillStyle='#8be08b';x.beginPath();x.arc(C,C,300,0,7);x.fill()}x.font='bold 24px Trebuchet MS';x.fillStyle='#fff';x.strokeStyle='#0a4f5a';x.lineWidth=4;x.textAlign='center';x.strokeText(q[3],q[0],q[1]-q[2]-72);x.fillText(q[3],q[0],q[1]-q[2]-72)});
x.textAlign='center';decor.forEach(d=>vis(d)&&dec(d));
 house(C-120,C-190,HC[me.hw]||'#ffe0b3',HC[me.hr]||'#e4572e');[[-90,-60,'#b3e0ff','#4361ee'],[110,40,'#d6ffb3','#9b5de5'],[-60,130,'#ffb3d9','#2ec4b6']].forEach(([dx,dy,w,r])=>house(ISL[3][0]+dx,ISL[3][1]+dy,w,r));NPC.forEach(n=>{if(vis(n)){person(n);const m=me.mi,k=!m?'❗':(m.t==='ent'?m.to===n.n:m.ready&&m.from===n.n)?'✅':'';if(k){x.font='24px serif';x.fillText(k,n.x,n.y-92)}}});if(me.hd){x.font='34px serif';x.fillText(me.hd,C-195,C-130);x.fillText(me.hd,C-45,C-130)}stall(C+140,C-180,AC[me.sa],me.sp);if(stl.cx>=1){x.font='bold 15px Trebuchet MS';x.fillStyle='#ffd23f';x.strokeStyle='#7a3b00';x.lineWidth=3;x.strokeText('🪙 '+(stl.cx|0),C+140,C-206);x.fillText('🪙 '+(stl.cx|0),C+140,C-206)}fountain();x.font='bold 13px Trebuchet MS';x.fillStyle='#fff';x.fillText('sua casa',C-120,C-122);x.fillText('barraca',C+140,C-114);
 x.font='44px serif';x.fillText('🏁',FLAG.x,FLAG.y);x.font='bold 14px Trebuchet MS';x.fillStyle='#fff';x.fillText(race.on?'valendo!':race.cd>0?'descansando…':'CORRIDA: pise aqui',FLAG.x,FLAG.y+22);x.font='40px serif';x.fillText('🎣',FISH.x,FISH.y);x.font='bold 14px Trebuchet MS';x.fillStyle='#fff';x.fillText('PESCA: pise aqui',FISH.x,FISH.y+22);x.font='40px serif';x.fillText('🗺️',TS.x,TS.y);x.font='bold 14px Trebuchet MS';x.fillStyle='#fff';x.fillText(tr.on?'achou o baú?':'TESOURO: pise aqui',TS.x,TS.y+22);
 if(race.on)cps.forEach((p,i)=>{if(i<race.i)return;const n=i===race.i;x.globalAlpha=n?1:.3;x.strokeStyle='#ffd23f';x.lineWidth=8;x.setLineDash([16,10]);x.beginPath();x.arc(p.x,p.y,80+(n?Math.sin(T*6)*8:0),0,7);x.stroke();x.setLineDash([]);x.font='bold 40px Trebuchet MS';x.fillStyle='#fff';x.fillText(i+1,p.x,p.y+14);x.globalAlpha=1});
 coins.forEach(c=>!c.gone&&vis(c)&&coin(c));
 trees.forEach(t=>{if(t.y<me.y)tree(t)});
 cars.forEach(c=>vis(c)&&carDraw(c,c.a,c.color));window.CaosWorld&&CaosWorld.drawCars(carDraw,vis);
 [...(window.CaosWorld?CaosWorld.ents():[]),...(WS_URL||!started?[]:bots),...others.values(),...(started?[me]:[]),...fauna.filter(a=>!a.fly)].sort((a,b)=>a.y-b.y).forEach(e=>{if(e.fauna){vis(e)&&animal(e);return}if(e===me&&me.car){label(e,e.y);return}if(e.cr!=null&&e!==me){label(e,e.y);return}if(vis(e))person(e)});
 trees.forEach(t=>{if(t.y>=me.y)tree(t)});if(cb.fx>0){x.font='32px serif';x.fillText('👊',me.x+(me.fx||0)*45,me.y+(me.fy||1)*45)}fauna.forEach(a=>a.fly&&vis(a)&&animal(a));
 pt.forEach(p=>{x.globalAlpha=Math.max(0,p.t*1.6);x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,4,0,7);x.fill()});x.globalAlpha=1;
 pops.forEach(p=>{x.globalAlpha=Math.min(1,p.t);x.font='bold 26px Trebuchet MS';x.fillStyle='#ffd23f';x.strokeStyle='#7a3b00';x.lineWidth=4;x.strokeText(p.txt,p.x,p.y-20);x.fillText(p.txt,p.x,p.y-20);x.globalAlpha=1});
 window.CaosWorld&&CaosWorld.after(x,cam,cw,ch,dpr);
 if(started)mini()}
function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;T+=dt;if(started)upd(dt);else{cam.x=C+Math.cos(T*.15)*600;cam.y=C+Math.sin(T*.15)*500;cam.z=1;faunaUpd(dt);prev();window.CaosWorld&&CaosWorld.update(dt,false)}draw();requestAnimationFrame(loop)}
$('go').onclick=async()=>{$('go').disabled=true;if(window.CaosCloud&&CaosCloud.client()&&!CaosCloud.session()){try{await CaosCloud.guest($('nm').value.trim())}catch(_){}}me.name=$('nm').value.trim()||'Ilhéu'+(Math.random()*99|0);me.color=sel;save();$('menu').style.display='none';document.body.classList.add('pl');started=true;net.start();sfx.go();$('go').disabled=false};
$('mn').innerHTML=[...'MAQUINARAMA'].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join('');
$('gr').innerHTML='<circle r="34"/>'+Array.from({length:8},(_,i)=>`<rect x="-8" y="-48" width="16" height="22" rx="4" transform="rotate(${i*45})"/>`).join('');
const tips=['Aperte E (ou o botão 🚗) pra entrar num carro.','Pegue moedas pra comprar chapéus e mascotes na loja 🛍️.','Pise na 🏁 e passe pelos 6 checkpoints: 40 moedas!','Os caranguejos fogem de você. Já os carros… bonk!','Pise na 🎣 da praia e aperte no verde pra fisgar peixe!'];
let pr=0;function fin(){$('load').style.opacity=0;setTimeout(()=>$('load').remove(),500)}
setTimeout(()=>{$('intro').style.opacity=0;setTimeout(()=>$('intro').remove(),600);
 const iv=setInterval(()=>{pr=Math.min(100,pr+rnd(2,6));$('lb').style.width=pr+'%';$('lc').style.left=pr+'%';$('lt').textContent='Carregando… '+(pr|0)+'%';$('tp').textContent=tips[(pr/21|0)%5];if(pr>=100){clearInterval(iv);setTimeout(fin,350)}},90)},2900);
requestAnimationFrame(loop);
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
// ===== ponte com os módulos (net.js / cloud.js / social.js) =====
function setName(n){me.name=n;$('nm').value=n;$('nm').readOnly=true;const a=$('ac');if(a)a.textContent='✅ '+n}
function bump(dx,dy){const c=me.car;if(c){c.vx=(c.vx||0)*-.4+dx*160;c.vy=(c.vy||0)*-.4+dy*160}else{me.kx=dx*380;me.ky=dy*380;me.spin=1;me.hurt=.8}sh=12;sfx.bonk();pop(me.x,me.y,'BONK!')}
window.CaosGame={C,ISL,BR,bump,me,others,cars,recv,newCoin,coinsGet:()=>coins,pub,getSave:()=>({data:ser(),owner:meta.owner,ver:meta.ver}),applySave:p=>{applySave(p);save();shopUI&&shopUI()},setMeta:(o,v)=>{meta.owner=o;meta.ver=v;save()},setName};
if(window.CaosSocial)CaosSocial.init(window.CaosGame);
if(window.CaosCloud){const a=$('ac');if(a)a.onclick=()=>window.CaosSocial&&CaosSocial.open('conta');
 if(!CaosCloud.client()){if(a)a.style.display='none'}
 CaosCloud.init(window.CaosGame).then(()=>{if(a&&CaosCloud.profile())a.textContent='✅ '+CaosCloud.profile().username});
 CaosCloud.onEvt('auth',()=>{if(a&&!CaosCloud.session()){a.textContent='👤 Entrar / Criar conta';$('nm').readOnly=false}})}
if(window.CaosWorld)CaosWorld.init(window.CaosGame);
