// Caos Tropical: lojas da cidade por dentro + polícia e nível de procurado. Carregado depois do extra.js.
(function(){
const BL=[26,40,55,70,102,118,132,146,160].map((d,i)=>{const a=d*Math.PI/180;return{i,x:C+Math.cos(a)*520,y:C+Math.sin(a)*520,w:96,h:66,col:['#ef476f','#ffd166','#06d6a0','#118ab2','#9b5de5','#ff8c42','#4cc9f0','#f15bb5','#8ac926'][i],s:['🏪','🍔','☕','🏦','👕','💊','🎮','⛽','🏨'][i]}});
let wanted=0,heat=0,crimeCd=0,spawnT=0,buff=0,turbo=0,bank=JSON.parse(localStorage.getItem('caos_bank')||'{"b":0,"t":0}');
const crime=(n,why)=>{wanted=Math.min(5,wanted+n);heat=25;pop(me.x,me.y-50,'★ '+why+'!');sfx.bonk()};
const clean=()=>{wanted=0;heat=0;Chaos.E.forEach(e=>{if(e.cop)e.dead=1})};
const SH=[
 {n:'Mercadinho',it:'🍍 Arma maluca',p:20,pr:['🥤','🍎','🥖','🍍'],f:()=>{me.wp=pick(['chinelo','coco','abacaxi','tubarao']);me.ammo=6;pop(me.x,me.y-40,'Arma nova!')}},
 {n:'Lanchonete',it:'🍔 Super lanche (rápido 45s)',p:12,pr:['🍔','🍟','🌭','🥤'],f:()=>{buff=45;pop(me.x,me.y-40,'⚡ Velocidade!')}},
 {n:'Café',it:'☕ Café turbo (rápido 90s)',p:25,pr:['☕','🍰','🥐','🍩'],f:()=>{buff=90;pop(me.x,me.y-40,'⚡ Velocidade!')}},
 {n:'Banco',it:'🏦 Depositar 50 / Sacar tudo (+10%)',p:0,pr:['💰','💵','🪙','💎'],f:()=>{if(bank.b>0){const g=Math.round(bank.b*(Date.now()-bank.t>6e4?1.1:1));me.coins+=g;pop(me.x,me.y-40,'Sacou '+g+' 🪙');bank.b=0}else if(me.coins>=50){me.coins-=50;bank={b:50,t:Date.now()};pop(me.x,me.y-40,'Depositou 50')}else pop(me.x,me.y-40,'Precisa de 50 🪙');localStorage.setItem('caos_bank',JSON.stringify(bank))}},
 {n:'Loja de Roupas',it:'👕 Ver roupas e personagens',p:0,pr:['👕','👗','🎩','👑'],f:()=>{$('shop').style.display='grid';shopUI()}},
 {n:'Farmácia',it:'💊 Kit anti-procurado',p:40,pr:['💊','🩹','🧴','🌡️'],f:()=>{clean();pop(me.x,me.y-40,'Procurado: limpo!')}},
 {n:'Fliperama',it:'🎮 Jogar (50%: ganha 25)',p:10,pr:['🕹️','🎮','👾','🏆'],f:()=>{if(Math.random()<.5){me.coins+=25;pop(me.x,me.y-40,'GANHOU! +25');sfx.win()}else pop(me.x,me.y-40,'Perdeu!')}},
 {n:'Posto',it:'⛽ Turbo no veículo (45s)',p:15,pr:['⛽','🛢️','🔧','🧰'],f:()=>{turbo=45;pop(me.x,me.y-40,'🔥 Turbo!')}},
 {n:'Hotel',it:'🏨 Esconderijo (some o procurado)',p:25,pr:['🛏️','🛎️','🧳','🪴'],f:()=>{clean();pop(me.x,me.y-40,'Ninguém te achou…')}}];
function buy(b){const sh=SH[b.i];if(me.coins<sh.p){pop(me.x,me.y-40,'Sem moedas!');sfx.bonk();return}me.coins-=sh.p;sh.f();sfx.coin();save()}
function enter(b){ins={ret:{x:b.x,y:b.y+b.h/2+110},shop:b};me.x=RX;me.y=RY+60;me.px=null;cam.x=me.x;cam.y=me.y;sfx.pop()}
const _act=act;act=function(n){if(n.shop)return enter(n.shop);if(n.buy)return buy(n.buy);_act(n)};
const _nu=npcUpd;npcUpd=function(){_nu();if(!started||me.car)return;
 if(ins){if(ins.shop&&!cn&&Math.hypot(me.x-RX,me.y-(RY-30))<90){cn={buy:ins.shop};$('tb').style.display='block';$('tb').textContent='🛒'}return}
 if(!cn){const b=BL.find(b=>Math.hypot(me.x-b.x,me.y-(b.y+50))<46);if(b){cn={shop:b};$('tb').style.display='block';$('tb').textContent='🏪'}}};
const _room=room;
room=function(){if(!(ins&&ins.shop))return _room();const b=ins.shop,sh=SH[b.i];
 x.fillStyle='#143c42';x.fillRect(RX-700,RY-500,1400,1000);x.fillStyle='#4a2f17';x.fillRect(RX-300,RY-210,600,420);
 for(let i=0;i<8;i++){x.fillStyle=i%2?'#d9d2c3':'#eee7d8';x.fillRect(RX-280+i*70,RY-190,70,380)}
 x.fillStyle=b.col;x.fillRect(RX-280,RY-190,560,90);x.strokeStyle='#2a1a0a';x.lineWidth=4;x.strokeRect(RX-280,RY-190,560,380);
 x.textAlign='center';x.font='52px serif';x.fillText(b.s,RX,RY-128);x.font='bold 18px Trebuchet MS';x.fillStyle='#fff';x.strokeStyle='#0008';x.lineWidth=3;x.strokeText(sh.n,RX,RY-104);x.fillText(sh.n,RX,RY-104);
 x.fillStyle='#8a5a2b';x.strokeStyle='#2a1a0a';[-1,1].forEach(q=>[-52,12].forEach(yy=>{x.fillRect(RX+q*200-50,RY+yy,100,12)}));
 x.font='30px serif';for(let i=0;i<8;i++)x.fillText(sh.pr[i%4],RX+(i<4?-1:1)*(170+(i%2)*45),RY-58+(((i%4)>>1)*64));
 x.fillStyle='#b8793a';x.beginPath();x.roundRect(RX-90,RY-40,180,40,10);x.fill();x.stroke();
 const k=b.kp||(b.kp={id:'k'+b.i,x:RX,y:RY-78,color:b.col,h:'🧢',mv:0,spin:0,hurt:0,sayT:0,emoT:0,name:'Atendente'});person(k);
 x.font='bold 14px Trebuchet MS';x.fillStyle='#fff';x.strokeStyle='#0008';x.lineWidth=3;const t=sh.it+(sh.p?'  •  🪙 '+sh.p:'');x.strokeText(t,RX,RY+30);x.fillText(t,RX,RY+30);
 x.fillStyle='#ff5a5f';x.fillRect(RX-40,RY+156,80,30);x.fillStyle='#fff';x.fillText('🚪 sair',RX,RY+177)};
// ----- polícia
const _tc=toggleCar;toggleCar=function(){const had=me.car;_tc();if(!had&&me.car&&!ins&&Math.hypot(me.x-C,me.y-C)<700)crime(1,'ROUBO DE VEÍCULO')};$('cb').onclick=toggleCar;
let _ok=Chaos.onKill;Chaos.onKill=e=>{if(_ok)_ok(e);if(e.cop)crime(1,'POLICIAL NOCAUTEADO')};
Chaos.onBoom=(bx,by,r)=>{if(Chaos.auto||ins)return;if(crimeCd<=0&&Math.hypot(bx-C,by-C)<720){crime(1,'EXPLOSÃO NA CIDADE');crimeCd=4}};
Chaos.onCop=()=>{const f=Math.min(me.coins,4*wanted);me.coins-=f;if(f)pop(me.x,me.y-40,'MULTA -'+f+' 🪙')};
const _u=upd;
upd=function(dt){_u(dt);try{V(dt)}catch(e){console.error(e)}};
function V(dt){if(!started)return;crimeCd-=dt;
 if(wanted>0){heat-=dt;if(heat<=0){wanted--;heat=wanted?18:0;if(!wanted){clean();pop(me.x,me.y-50,'Procurado: acabou!')}}
  if(!ins&&(spawnT-=dt)<=0){spawnT=2.5;const n=Chaos.E.filter(e=>e.cop&&!e.dead).length;if(n<Math.min(8,wanted*2)){let q;for(let k=0;k<25;k++){q=ring(1)[0];const d=Math.hypot(q.x-me.x,q.y-me.y);if(d>400&&d<850)break}const e=Chaos.spawn(q.x,q.y,wanted>3?3:2,1);e.cop=1;e.sp=100+wanted*12}}}
 if(ins)return;
 if(buff>0&&!me.car){buff-=dt;const[dx,dy]=dir();me.x+=dx*100*dt;me.y+=dy*100*dt;clamp(me)}
 if(turbo>0&&me.car){turbo-=dt;const c=me.car;c.x+=c.vx*.5*dt;c.y+=c.vy*.5*dt;clamp(c);me.x=c.x;me.y=c.y;if(Math.random()<.5)pt.push({x:c.x,y:c.y,vx:rnd(-40,40),vy:rnd(-40,40),t:.35,c:'#ff9e4a'})}}
const _d=draw;
draw=function(){_d();if(!started)return;try{D()}catch(e){console.error(e)}};
function D(){x.setTransform(dpr,0,0,dpr,0,0);x.globalAlpha=1;x.textAlign='right';
 if(wanted>0){const s=Math.sin(T*9)>0;[0,1].forEach(q=>{const g=x.createLinearGradient(q?cw:0,0,q?cw-50:50,0);g.addColorStop(0,(q===(s?1:0)?'rgba(255,40,60,.4)':'rgba(40,90,255,.4)'));g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(q?cw-50:0,0,50,ch)})}
 x.font='bold 20px Trebuchet MS';x.strokeStyle='#0008';x.lineWidth=4;let st='';for(let i=0;i<5;i++)st+=i<wanted?'★':'☆';x.strokeText(st,cw-12,100);x.fillStyle=wanted?'#ffd23f':'#ffffff88';x.fillText(st,cw-12,100);
 if(buff>0||turbo>0){x.font='bold 12px Trebuchet MS';x.fillStyle='#fff';x.strokeText('⚡ '+Math.ceil(Math.max(buff,turbo))+'s',cw-12,120);x.fillText('⚡ '+Math.ceil(Math.max(buff,turbo))+'s',cw-12,120)}x.textAlign='center'}
})();
