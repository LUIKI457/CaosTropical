// Caos Tropical v19: tutorial da primeira vez (telas de dicas + balões guiados). Pulável; guarda 'caos_tut' no localStorage.
(function(){
'use strict';
const KEY='caos_tut',g=id=>document.getElementById(id);
const isDone=()=>{try{return localStorage.getItem(KEY)==='1'}catch(e){return false}};
const mark=()=>{try{localStorage.setItem(KEY,'1')}catch(e){}};
let running=false,si=-1,moved=0,lx=null,ly=null,talked=false,slide=0;

const st=document.createElement('style');
st.textContent=`
#tsl{position:fixed;inset:0;z-index:32;display:none;place-items:center;background:#04262cdd;color:#fff;font-family:"Trebuchet MS",system-ui,sans-serif;text-align:center}
#tsl .tcd{width:min(330px,88vw);background:#0a4f5a;border:3px solid #fff;border-radius:24px;padding:22px 18px 16px;box-shadow:0 8px 0 #0006}
#tsl .em{font-size:72px;line-height:1}#tsl h3{font-size:26px;margin:10px 0 6px}#tsl p{font-size:16px;line-height:1.35;margin:0 0 14px}
#tsl .dt{display:flex;justify-content:center;gap:6px;margin-bottom:12px}#tsl .dt i{width:10px;height:10px;border-radius:50%;background:#ffffff55}#tsl .dt i.on{background:#ffd23f}
#tsl button,#tbl button{font:700 16px "Trebuchet MS",sans-serif;border-radius:12px;border:0;padding:11px 14px;touch-action:manipulation}
#tsl .nx{width:100%;background:#ffd23f;color:#3a2b00;box-shadow:0 4px 0 #b8941f;font-size:19px}#tsl .sk{background:none;color:#fff;opacity:.85;margin-top:8px;text-decoration:underline}
#tbl{position:fixed;left:12px;top:calc(150px + env(safe-area-inset-top));z-index:6;width:min(330px,calc(100vw - 84px));display:none;background:#fff;color:#1b2b30;border:3px solid #2a1a0a;border-radius:18px;padding:10px 12px;font-family:"Trebuchet MS",system-ui,sans-serif;box-shadow:0 5px 0 #0005}
#tbl b{display:block;font-size:17px}#tbl span{display:block;font-size:14px;margin-top:3px;line-height:1.3}#tbl .pg{font-size:11px;opacity:.6;margin-top:4px}
#tbl .r{display:flex;gap:6px;margin-top:8px}#tbl .r button{flex:1;font-size:13px;padding:8px 6px;background:#e8f3f5;color:#1b2b30}#tbl .r .ok{background:#ffd23f}
#tar{position:fixed;left:0;top:0;z-index:5;font-size:34px;pointer-events:none;display:none;filter:drop-shadow(0 3px 0 #0008)}
.tuthl{animation:tuh 1s ease-in-out infinite;outline:4px solid #ffd23f;outline-offset:3px}@keyframes tuh{50%{outline-color:#fff;transform:scale(1.08)}}`;
document.head.appendChild(st);

const sl=document.createElement('div');sl.id='tsl';document.body.appendChild(sl);
const bl=document.createElement('div');bl.id='tbl';bl.innerHTML='<b id="tbt"></b><span id="tbd"></span><div class="pg" id="tbp"></div><div class="r"><button id="tbo" class="ok" style="display:none">Entendi</button><button id="tbs">Pular passo</button><button id="tbx">Sair</button></div>';document.body.appendChild(bl);
const ar=document.createElement('div');ar.id='tar';document.body.appendChild(ar);

// ---------- alvos das setas ----------
const near=l=>{let b=null,bd=1e9;for(const o of l){if(!o||!isFinite(o.x))continue;const d=Math.hypot(o.x-me.x,o.y-me.y);if(d<bd){bd=d;b=o}}return b};
// lojas da cidade: mesma geometria do city.js (ângulos no anel de raio 520 da Vila Coral)
const SHOPS=[26,40,55,70,102,118,132,146,160].map(d=>{const a=d*Math.PI/180;return{x:C+Math.cos(a)*520,y:C+Math.sin(a)*520+33}});
const stars=()=>({sx:innerWidth-56,sy:118});

const SLIDES=[
 ['🕹️','Mexa-se','Use o joystick, as teclas WASD ou toque no chão pra andar pela ilha.'],
 ['👊','Ações','👊 soca ou usa a arma, 🚗 entra em veículos e 💬 fala com gente ou abre portas.'],
 ['⭐','Cuidado com o caos','Bagunça demais enche as estrelas de procurado e a polícia vem atrás de você.']];
const STEPS=[
 {t:'🕹️ Ande um pouco',d:'Mexa o joystick, use WASD ou toque no chão.',hl:'joy',ok:()=>moved>200},
 {t:'👊 Dê um soco',d:'Toque no botão vermelho 👊 (ou a tecla F). Lojas vendem armas malucas.',hl:'pb',ok:()=>cb.cd>.3},
 {t:'🚗 Entre num veículo',d:'Vá até um veículo (siga a seta) e toque 🚗.',hl:'cb',tg:()=>near(cars.filter(c=>!c.drv)),ok:()=>!!me.car},
 {t:'🚪 Saia do veículo',d:'Toque 🚗 de novo pra descer.',hl:'cb',ok:()=>!me.car},
 {t:'💬 Fale com alguém',d:'Chegue perto de um morador (seta) e toque 💬. Eles dão missões.',hl:'tb',tg:()=>near(NPC),ok:()=>talked},
 {t:'🏪 Entre numa loja ou casa',d:'Chegue numa porta (seta) e toque 🚪. As lojas ficam na cidade, no meio da Vila Coral.',hl:'tb',tg:()=>near(SHOPS.concat(DR.map(q=>({x:q[0],y:q[1]})))),ok:()=>!!ins},
 {t:'⬅️ Saia pela porta',d:'Vá até a 🚪 vermelha, embaixo, e toque 🚪.',hl:'tb',tg:()=>({x:RX,y:RY+165}),ok:()=>!ins},
 {t:'⭐ Procurado',d:'As estrelas no canto mostram o quanto a polícia quer você. Explosões e bagunça na cidade enchem; com o tempo elas somem.',tg:stars,btn:1}];

// ---------- telas de dicas ----------
function showSlide(){const s=SLIDES[slide],last=slide===SLIDES.length-1;
 sl.innerHTML=`<div class="tcd"><div class="em">${s[0]}</div><h3>${s[1]}</h3><p>${s[2]}</p><div class="dt">${SLIDES.map((_,i)=>`<i class="${i===slide?'on':''}"></i>`).join('')}</div><button class="nx" id="tnx">${last?'Vamos lá! ▶':'Próxima ›'}</button><br><button class="sk" id="tsk">Pular tutorial</button></div>`;
 g('tnx').onclick=()=>{if(last){sl.style.display='none';window.__tutHold=false;nextStep()}else{slide++;showSlide()}};g('tsk').onclick=finish;sl.style.display='grid'}

// ---------- balão guiado ----------
let hlEl=null;const unhl=()=>{if(hlEl)hlEl.classList.remove('tuthl');hlEl=null};
function nextStep(){unhl();si++;if(si>=STEPS.length){reward();return}const s=STEPS[si];
 g('tbt').textContent=s.t;g('tbd').textContent=s.d;g('tbp').textContent='Passo '+(si+1)+' de '+STEPS.length;g('tbo').style.display=s.btn?'block':'none';g('tbs').style.display=s.btn?'none':'block';
 if(s.hl){hlEl=g(s.hl);if(hlEl)hlEl.classList.add('tuthl')}bl.style.display='block'}
function stepDone(){try{pop(me.x,me.y-50,'✔ Boa!');burst(me.x,me.y,'#ffd23f',10)}catch(e){}nextStep()}
function reward(){bl.style.display='none';ar.style.display='none';unhl();running=false;mark();try{me.coins+=25;save();pop(me.x,me.y-60,'🎉 Tutorial completo! +25 🪙')}catch(e){}}
function finish(){sl.style.display='none';bl.style.display='none';ar.style.display='none';unhl();window.__tutHold=false;running=false;mark()}
g('tbs').onclick=nextStep;g('tbo').onclick=nextStep;g('tbx').onclick=finish;

// ---------- loop do tutorial ----------
setInterval(()=>{try{
 if(started&&!running&&!isDone()&&!window.__tutBoot){window.__tutBoot=1;setTimeout(()=>start(false),700)}
 if(!running||si<0||si>=STEPS.length)return;
 if(lx!==null){const d=Math.hypot(me.x-lx,me.y-ly);if(d<200)moved+=d}lx=me.x;ly=me.y;
 if(STEPS[si].ok&&STEPS[si].ok())stepDone()}catch(e){}},100);
(function frame(){try{const s=STEPS[si];if(running&&s&&s.tg&&bl.style.display==='block'){const t=s.tg();
 if(t){let sx,sy;if(t.sx!=null){sx=t.sx;sy=t.sy}else{sx=(t.x-cam.x)*cam.z+innerWidth/2;sy=(t.y-cam.y)*cam.z+innerHeight/2}
  const bob=Math.sin(performance.now()/180)*6,M=50,top=190,bot=innerHeight-170;
  if(t.sx!=null){ar.textContent='☝️';ar.style.transform=`translate(${sx-17}px,${sy+bob}px)`}
  else if(sx>M&&sx<innerWidth-M&&sy>top&&sy<bot){ar.textContent='👇';ar.style.transform=`translate(${sx-17}px,${sy-70+bob}px)`}
  else{const cx=innerWidth/2,cy=innerHeight/2,an=Math.atan2(sy-cy,sx-cx),px=Math.max(M,Math.min(innerWidth-M,cx+Math.cos(an)*1e4)),py=Math.max(top,Math.min(bot,cy+Math.sin(an)*1e4));ar.textContent='➤';ar.style.transform=`translate(${px-17}px,${py-17}px) rotate(${an}rad)`}
  ar.style.display='block'}else ar.style.display='none'}else ar.style.display='none'}catch(e){}requestAnimationFrame(frame)})();

// ---------- ligação com o jogo ----------
if(typeof talk==='function'){const _t=talk;talk=function(n){talked=true;return _t.apply(this,arguments)}}
function start(force){if(running&&!force)return;running=true;si=-1;moved=0;lx=null;talked=false;slide=0;window.__tutHold=true;showSlide()}
window.CaosTutorial={start,get active(){return running}};
})();
