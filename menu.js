// Caos Tropical v19: tela de título, menu principal, pausa, configurações e créditos. Carregado depois do city.js.
(function(){
'use strict';
const g=id=>document.getElementById(id);
const rd=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const cfg=Object.assign({side:'r',q:'a'},rd('caos_cfg',{}));
let paused=false;
const skip=(()=>{try{const s=sessionStorage.getItem('caos_skipintro')==='1';sessionStorage.removeItem('caos_skipintro');return s}catch(e){return false}})();

// ---------- CSS ----------
const st=document.createElement('style');
st.textContent=(skip?'#intro,#load{display:none!important}':'')+`
#menu:not(.on){display:none!important}
#tm,#pn{position:fixed;inset:0;display:grid;place-items:center;font-family:"Trebuchet MS",system-ui,sans-serif;color:#fff;text-align:center}
#tm{z-index:10;background:radial-gradient(circle at 50% 45%,#0000 20%,#06323ad0)}
#pn{z-index:30;display:none;background:#04262ccc;overflow:auto}
.tc,.pc{width:min(340px,90vw);margin:auto;padding:14px 0}
.tc small{font-weight:700;letter-spacing:.08em;text-shadow:0 2px 0 #0006}
.tt{font:900 56px/.95 "Chalkboard SE","Comic Sans MS","Trebuchet MS",sans-serif;margin:8px 0 18px;background:linear-gradient(#fff3a6,#ff9e4a);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 4px 0 #0b5560);animation:tfl 3s ease-in-out infinite}
@keyframes tfl{50%{transform:translateY(-6px) rotate(-1.5deg)}}
.mb2{display:block;width:100%;margin:8px 0;padding:13px;font:700 18px "Trebuchet MS",system-ui,sans-serif;color:#fff;background:#06323a99;border:2px solid #ffffff66;border-radius:14px;touch-action:manipulation;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.mb2.pri{background:#ffd23f;color:#3a2b00;border-color:#fff;box-shadow:0 5px 0 #b8941f;font-size:21px}
.mb2.bad{background:#e63946;border-color:#fff}
.vr{font-size:12px;opacity:.8;margin-top:14px}
.pc h2{font:900 30px "Trebuchet MS",sans-serif;margin:0 0 10px;text-shadow:0 3px 0 #0b5560}
.pb{text-align:left;font-size:15px;line-height:1.35;margin-bottom:8px}.pb p{margin:6px 0}.pb .nt,.nt{font-size:12px;opacity:.8}
.sg{margin:12px 0;text-align:left}.sg>span{font-weight:700;font-size:14px}.sg>div{display:flex;gap:6px;margin-top:6px}
.sg button{flex:1;padding:10px 4px;font:700 15px "Trebuchet MS",sans-serif;border-radius:12px;border:2px solid #ffffff77;background:#ffffff1f;color:#fff;touch-action:manipulation}
.sg button.on{background:#ffd23f;color:#3a2b00;border-color:#fff}
.cp{background:#ffffff1a;border:2px solid #ffffff55;border-radius:14px;padding:10px 12px;margin:8px 0}.cp b{display:block;font-size:16px}.cp.lk{opacity:.6}
.cpb{height:10px;border-radius:6px;background:#0a4f5a;margin-top:6px;overflow:hidden}.cpb i{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#ff7a3d)}
#bkp{margin-top:10px;background:none;border:0;color:#fff;opacity:.85;font:700 14px "Trebuchet MS",sans-serif;text-decoration:underline;touch-action:manipulation}
#ps{top:calc(150px + env(safe-area-inset-top))}
#ts{position:fixed;left:50%;bottom:calc(120px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:31;background:#06323aee;color:#fff;font:700 14px "Trebuchet MS",sans-serif;padding:10px 16px;border-radius:14px;border:2px solid #fff8;display:none;max-width:88vw;text-align:center}`;
document.head.appendChild(st);
st.textContent+=`
#tm{background:radial-gradient(ellipse at 50% 42%,#ff98631c 0,transparent 43%),linear-gradient(145deg,#071f29b8,#071f29df);padding:18px}
.tc{width:min(390px,92vw);padding:26px 24px 20px;border:1px solid #ffffff35;border-radius:26px;background:linear-gradient(155deg,#183c45f2,#0d2732f5);box-shadow:0 24px 70px #00141dcc;backdrop-filter:blur(16px)}
.tc small{color:#72e0bd;font-size:10px;letter-spacing:.16em}
.tt{font:1000 clamp(52px,14vw,68px)/.88 Inter,"Trebuchet MS",system-ui,sans-serif;letter-spacing:-.06em;margin:14px 0 20px;background:linear-gradient(160deg,#fff3c4 4%,#ffd166 48%,#ff715b 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 5px 0 #071f29)}
.mb2{border:1px solid #ffffff3d;border-radius:14px;background:#ffffff0e;box-shadow:0 6px 18px #00131b55;transition:transform .16s ease,background .16s ease,border-color .16s ease}
.mb2:active{transform:translateY(2px) scale(.99)}.mb2.pri{background:linear-gradient(135deg,#ffdf77,#ffb84d);color:#332714;border-color:#fff8;box-shadow:0 5px 0 #b86e38}
.vr{color:#c3d3d8}.pc{width:min(390px,92vw);padding:22px 20px;border:1px solid #ffffff35;border-radius:22px;background:linear-gradient(155deg,#183c45f5,#0d2732f7);box-shadow:0 24px 70px #00141dcc;backdrop-filter:blur(14px)}
#pn{background:#071f29aa;padding:16px}.sg button{background:#ffffff0d;border-color:#ffffff35}.sg button.on{background:#ffd166;color:#332714;border-color:#fff}
`;

// ---------- helpers ----------
const hasSave=()=>{const p=rd('caos',null);return !!(p&&p.n)};
function toast(t){const e=g('ts');e.textContent=t;e.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>{e.style.display='none'},2400)}
function panel(title,body,btns){const p=g('pn');p.innerHTML='';const c=document.createElement('div');c.className='pc';const h=document.createElement('h2');h.textContent=title;c.appendChild(h);
 if(typeof body==='string'){const d=document.createElement('div');d.className='pb';d.innerHTML=body;c.appendChild(d)}else c.appendChild(body);
 (btns||[]).forEach(([t,f,k])=>{const b=document.createElement('button');b.className='mb2 '+(k||'');b.textContent=t;b.onclick=f;c.appendChild(b)});p.appendChild(c);p.style.display='grid'}
const closeP=()=>{g('pn').style.display='none'};
function seg(label,opts,cur,pick){const w=document.createElement('div');w.className='sg';const s=document.createElement('span');s.textContent=label;const r=document.createElement('div');
 opts.forEach(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.className=v===cur?'on':'';b.onclick=()=>{[...r.children].forEach(x=>x.classList.toggle('on',x===b));pick(v)};r.appendChild(b)});w.appendChild(s);w.appendChild(r);return w}

// ---------- qualidade gráfica (reaproveita o dpr do game.js) ----------
const QCAP={b:1,m:1.5,a:2};
function applyQ(){try{const cap=QCAP[cfg.q]||1.5;dpr=Math.max(1,Math.min(window.devicePixelRatio||1,cap));cw=innerWidth;ch=innerHeight;
 cv.width=cw*dpr;cv.height=ch*dpr;cv.style.width=cw+'px';cv.style.height=ch+'px';const mm=g('mm');mm.width=mm.height=96*dpr;
 const v=g('pv');v.width=140*dpr;v.height=170*dpr;v.style.width='140px';v.style.height='170px'}catch(e){console.error(e)}}
addEventListener('resize',()=>setTimeout(applyQ,0));

// ---------- lado dos botões ----------
function mirror(){try{const L=cfg.side==='l';document.querySelectorAll('body>button,body>div').forEach(el=>{
 if(el._g===undefined){const cs=getComputedStyle(el);el._g=null;if(cs.position==='fixed'){const d=el.style.display,hid=cs.display==='none';if(hid)el.style.display='block';const r=el.getBoundingClientRect();if(hid)el.style.display=d;
  if(r.width>0&&r.width<=130&&r.height<=130&&r.top>innerHeight/2){const right=r.left+r.width/2>innerWidth/2;el._g=right?'r':'l';el._d=right?innerWidth-r.right:r.left;el._o=[el.style.left,el.style.right]}}}
 if(!el._g)return;
 if(L){if(el._g==='r'){el.style.left=el._d+'px';el.style.right='auto'}else{el.style.right=el._d+'px';el.style.left='auto'}}else{el.style.left=el._o[0];el.style.right=el._o[1]}})}catch(e){console.error(e)}}
let mt=0;new MutationObserver(()=>{clearTimeout(mt);mt=setTimeout(mirror,120)}).observe(document.body,{childList:true});

// ---------- pausa ----------
function setPause(v){paused=!!v;if(paused)pauseUI();else closeP()}
function pauseUI(){panel('Pausado ⏸','',[
 ['▶ Continuar',()=>setPause(false),'pri'],
 ['💾 Salvar',()=>{try{save();pop(me.x,me.y-50,'💾 Salvo!');toast('Jogo salvo ✔')}catch(e){toast('Não consegui salvar')}}],
 ['⚙️ Configurações',()=>settings(pauseUI)],
 ['🏠 Voltar ao menu',()=>{try{save()}catch(e){}try{sessionStorage.setItem('caos_skipintro','1')}catch(e){}location.reload()}]])}
if(typeof upd==='function'){const _u=upd;upd=function(dt){if(paused||window.__tutHold)return;if(cfg.q==='b'&&pt.length>40)pt.length=40;return _u.apply(this,arguments)}}
const ps=document.createElement('button');ps.className='rb';ps.id='ps';ps.textContent='⏸';ps.onclick=()=>setPause(true);document.body.appendChild(ps);
addEventListener('keydown',e=>{if(e.key==='Escape'&&started&&e.target.tagName!=='INPUT')setPause(!paused)});

// ---------- configurações ----------
function settings(back){const w=document.createElement('div');
 w.appendChild(seg('Lado dos botões',[['r','Direita'],['l','Esquerda']],cfg.side,v=>{cfg.side=v;wr('caos_cfg',cfg);mirror()}));
 w.appendChild(seg('Qualidade gráfica',[['b','Baixa'],['m','Média'],['a','Alta']],cfg.q,v=>{cfg.q=v;wr('caos_cfg',cfg);applyQ()}));
 const n=document.createElement('p');n.className='nt';n.textContent='Direita: joystick na esquerda e ações na direita; Esquerda inverte. Baixa ajuda celular fraco.';w.appendChild(n);
 const b=[['📖 Rever tutorial',()=>{try{localStorage.removeItem('caos_tut')}catch(e){}if(started&&window.CaosTutorial){paused=false;closeP();CaosTutorial.start(true)}else toast('O tutorial aparece quando você entrar no jogo.')}]];
 if(!started)b.push(['👤 Perfil e conta',()=>{closeP();showProfile()}]);
 b.push(['‹ Voltar',()=>{back?back():closeP()},'pri']);panel('Configurações ⚙️',w,b)}

// ---------- campanhas e créditos ----------
function campaigns(){const s=Math.min(9,+(localStorage.getItem('caos_story')||0)||0);
 panel('Campanhas 📖',`<div class="cp"><b>1 • O Mapa do Barba-Rala</b>Capitão Zeca, moto, barco, helicóptero e o Caranguejo Rei.<div class="cpb"><i style="width:${s/9*100}%"></i></div><small>${s>=9?'Concluída ✔':'Etapa '+s+' de 9'}</small></div>
 <div class="cp lk"><b>2 • 🔒 Em breve</b>Vulcão, Praia Neon, Floresta Mística e Ilha dos Piratas.</div><p class="nt">A campanha 1 continua de onde você parou: toque em Continuar e fale com os NPCs.</p>`,[['‹ Voltar',closeP,'pri']])}
function credits(){panel('Créditos 🌴',`<p><b>Caos Tropical</b><br>Maquinarama Studios</p><p>Feito em família, com vibe code e muito caos cartunesco. 💛</p><p>Obrigado por jogar!</p>`,[['‹ Voltar',closeP,'pri']])}

// ---------- novo jogo ----------
function newGame(){panel('Novo jogo?',`<p>Isso apaga moedas, itens, campanha e progresso <b>deste aparelho</b>.</p><p class="nt">Se você usa conta online, o progresso salvo na nuvem pode voltar quando entrar de novo.</p>`,[
 ['🗑️ Sim, apagar tudo',()=>{['caos','caos_story','caos_bank','caos_tut'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});try{sessionStorage.setItem('caos_skipintro','1')}catch(e){}location.reload()},'bad'],
 ['Cancelar',closeP,'pri']])}

// ---------- título ----------
const tm=document.createElement('div');tm.id='tm';tm.innerHTML='<div class="tc"><small>MAQUINARAMA STUDIOS • AÇÃO EM MUNDO ABERTO</small><h1 class="tt">Caos<br>Tropical</h1><div id="tbn"></div><p class="vr">Explore, dirija, aceite trabalhos e cause confusão. Solo funciona; o mundo online é compartilhado quando disponível.</p><p class="vr">feito em família 💛</p></div>';
document.body.appendChild(tm);document.body.appendChild(Object.assign(document.createElement('div'),{id:'pn'}));document.body.appendChild(Object.assign(document.createElement('div'),{id:'ts'}));
function showProfile(){tm.style.display='none';const m=g('menu');m.classList.add('on');m.style.display='grid'}
function showTitle(){const m=g('menu');m.classList.remove('on');tm.style.display='grid'}
function buildTitle(){const box=g('tbn');box.innerHTML='';const sv=hasSave();
 [[sv?'▶ Continuar':'▶ Começar',()=>{if(hasSave()){tm.style.display='none';g('go').click()}else showProfile()},'pri'],
  ['🆕 Novo jogo',newGame],['📖 Campanhas',campaigns],['⚙️ Configurações',()=>settings(null)],['🌴 Créditos',credits]].forEach(([t,f,k])=>{const b=document.createElement('button');b.className='mb2 '+(k||'');b.textContent=t;b.onclick=f;box.appendChild(b)})}
buildTitle();
const bk=document.createElement('button');bk.id='bkp';bk.textContent='‹ Voltar ao menu';bk.onclick=()=>{buildTitle();showTitle()};g('menu').querySelector('.card').appendChild(bk);

setTimeout(()=>{applyQ();mirror()},0);setTimeout(mirror,3500);
window.CaosMenu={pause:setPause,settings,get paused(){return paused}};
})();
