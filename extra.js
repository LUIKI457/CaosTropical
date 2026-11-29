// Caos Tropical: veículos (moto, barco, helicóptero), mais ilhas, cidade, campanha e arte dos personagens.
(function(){
NPC.forEach(q=>{if(!q.n)q.n=q.name});
// ----- mapa: 4 ilhas novas, pontes, Vila Coral maior
[[C+800,C-800,260,'Ilha Vulcão'],[C+820,C+820,260,'Praia Neon'],[C-800,C-800,260,'Floresta Mística'],[C-820,C+820,260,'Ilha dos Piratas']].forEach(q=>{ISL.push(q);for(let i=0;i<8;i++){const a=rnd(0,6.28),d=rnd(40,q[2]-70);coins.push({x:q[0]+Math.cos(a)*d,y:q[1]+Math.sin(a)*d})}for(let i=0;i<26;i++){const a=rnd(0,6.28),d=Math.sqrt(Math.random())*(q[2]-50);decor.push({x:q[0]+Math.cos(a)*d,y:q[1]+Math.sin(a)*d,e:pick(['🌺','🌼','🪨','🐚','🌿'])})}});
ISL[0][2]=640;
BR.push([C+800,C-800,C,C-1050],[C+800,C-800,C+1050,C+120],[C+820,C+820,C+1050,C+120],[C+820,C+820,C+80,C+1050],[C-820,C+820,C-1050,C+120],[C-820,C+820,C+80,C+1050],[C-800,C-800,C,C-1050],[C-800,C-800,C-1050,C+120]);
// ----- veículos
const mk=(k,x,y,color)=>cars.push({x,y,a:0,vx:0,vy:0,color,drv:null,k});
mk('moto',C-60,C+250,'#e63946');mk('moto',C+60,C-900,'#ffb703');mk('moto',C+1000,C+60,'#4361ee');
mk('boat',C+720,C-100,'#ff7a3d');mk('boat',C+1050,C-280,'#2ec4b6');mk('boat',C-1050,C+560,'#9b5de5');
mk('heli',C+300,C+250,'#4361ee');mk('heli',C-1000,C+60,'#e63946');
const _cl=clamp;
clamp=function(e){if(e.k==='heli'){e.x=Math.max(60,Math.min(3540,e.x));e.y=Math.max(60,Math.min(3540,e.y));e.px=e.x;e.py=e.y;return}
 if(e.k==='boat'){if(e.px==null){e.px=e.x;e.py=e.y}const ok=(a,b)=>!land(a,b)&&a>60&&a<3540&&b>60&&b<3540;if(!ok(e.x,e.y)){if(ok(e.x,e.py))e.y=e.py;else if(ok(e.px,e.y))e.x=e.px;else{e.x=e.px;e.y=e.py;e.vx*=-.3;e.vy*=-.3}}e.px=e.x;e.py=e.y;return}_cl(e)};
const circ=(a,b,r,f)=>{x.beginPath();x.arc(a,b,r,0,7);if(f)x.fill();x.stroke()};
function motoD(c,a){x.fillStyle='#0003';x.beginPath();x.ellipse(2,8,26,9,a,0,7);x.fill();x.rotate(a);x.strokeStyle='#2a1a0a';x.lineWidth=3;
 [-16,16].forEach(w=>{x.fillStyle='#222';circ(w,0,8,1);x.fillStyle='#bbb';circ(w,0,3,1)});x.fillStyle=c.color;x.beginPath();x.roundRect(-15,-6,30,12,6);x.fill();x.stroke();
 x.beginPath();x.moveTo(12,-11);x.lineTo(12,11);x.stroke();x.fillStyle='#ffe66d';circ(19,0,3.5,1);
 if(c.drv){x.fillStyle='#333';circ(-3,0,8,1);x.fillStyle='#ffd9b3';circ(3,0,5.5,1);x.fillStyle='#e63946';x.beginPath();x.arc(3,0,5.5,3.3,6.1);x.fill()}}
function boatD(c,a){const sp=Math.hypot(c.vx,c.vy),b=Math.sin(T*3+c.x)*2;x.rotate(a);x.translate(0,b);
 if(sp>40){x.fillStyle='#ffffff88';x.beginPath();x.moveTo(-28,0);x.lineTo(-28-sp*.2,-14);x.lineTo(-28-sp*.2,14);x.closePath();x.fill()}
 x.fillStyle='#0003';x.beginPath();x.ellipse(0,8,40,16,0,0,7);x.fill();x.strokeStyle='#2a1a0a';x.lineWidth=3;x.fillStyle=c.color;
 x.beginPath();x.moveTo(40,0);x.quadraticCurveTo(24,-18,-28,-16);x.lineTo(-32,0);x.lineTo(-28,16);x.quadraticCurveTo(24,18,40,0);x.fill();x.stroke();
 x.fillStyle='#fff';x.beginPath();x.ellipse(-2,0,24,10,0,0,7);x.fill();x.stroke();x.fillStyle='#9fe3ff';x.beginPath();x.roundRect(-4,-7,14,14,4);x.fill();x.stroke();
 if(c.drv){x.fillStyle='#ffd9b3';circ(-14,0,5,1)}}
function heliD(c,a){const up=c.drv?-22:-4;x.fillStyle='#0003';x.beginPath();x.ellipse(10,26,34,12,0,0,7);x.fill();x.translate(0,up);x.rotate(a);x.strokeStyle='#2a1a0a';x.lineWidth=3;
 x.beginPath();x.moveTo(-16,16);x.lineTo(20,16);x.moveTo(-16,-16);x.lineTo(20,-16);x.stroke();
 x.fillStyle=c.color;x.beginPath();x.roundRect(-54,-3,34,6,3);x.fill();x.stroke();circ(-54,0,7,0);
 x.beginPath();x.ellipse(0,0,28,14,0,0,7);x.fill();x.stroke();x.fillStyle='#9fe3ff';x.beginPath();x.ellipse(12,0,11,8,0,0,7);x.fill();x.stroke();
 x.save();x.rotate(T*(c.drv?40:2));x.strokeStyle='#222c';x.lineWidth=5;x.beginPath();x.moveTo(-52,0);x.lineTo(52,0);x.moveTo(0,-52);x.lineTo(0,52);x.stroke();x.restore();x.fillStyle='#444';circ(0,0,4,1)}
const _cd=carDraw;
carDraw=function(c,a,col){if(!c.k)return _cd(c,a,col);x.save();x.translate(c.x,c.y);x.lineJoin='round';if(c.k==='heli')heliD(c,a);else if(c.k==='boat')boatD(c,a);else motoD(c,a);x.restore()};
// ----- campanha "O Mapa do Capitão"
const SD=[
 {t:'talk',n:'Capitão Zeca',d:'O pirata Barba-Rala roubou meu mapa! Pegue a moto aqui perto e vá até a Ilha Palmeira.',o:'Fale com o Capitão Zeca',x:C,y:C-970},
 {t:'go',v:'moto',x:C+1050,y:C+120,r:150,o:'🏍️ Vá de moto até a Ilha Palmeira'},
 {t:'talk',n:'Mari',d:'Ele fugiu de barco! Pegue o barco na praia e navegue até o Porto da Pesca.',o:'Fale com a Mari',x:C+1050,y:C+180},
 {t:'go',v:'boat',x:C+500,y:C+1050,r:140,o:'⛵ Navegue de barco até o Porto da Pesca'},
 {t:'talk',n:'Seu Beto',d:'Os guardas dele estão na Vila das Casas. Acabe com 8 caranguejos!',o:'Fale com o Seu Beto',x:C+140,y:C+1280},
 {t:'kill',n:8,o:'🦀 Derrote os guardas'},
 {t:'talk',n:'Dona Lu',d:'Ele fugiu de helicóptero pra Ilha do Tesouro! Use o heliponto aqui da vila.',o:'Fale com a Dona Lu',x:C-1050,y:C+130},
 {t:'go',v:'heli',x:C,y:C-1050,r:170,o:'🚁 Voe até a Ilha do Tesouro'},
 {t:'boss',o:'👑 Derrote o Caranguejo Rei Barba-Rala'}];
let st=+(localStorage.getItem('caos_story')||0)||0,kc=0,inited=0,dlg={t:0,n:'',d:''};
const cur=()=>SD[st];
function enter(){const s=cur();if(!s)return;if(s.t==='kill'){const q=ISL[3];for(let i=0;i<s.n;i++){const a=rnd(0,6.28),d=rnd(60,250),e=Chaos.spawn(q[0]+Math.cos(a)*d,q[1]+Math.sin(a)*d,3);e.story=1}}
 if(s.t==='boss'){const q=ISL[1],e=Chaos.spawn(q[0],q[1]+80,28,1.9);e.boss=1;pop(q[0],q[1],'👑 BARBA-RALA!');sh=20}}
function adv(){st++;kc=0;localStorage.setItem('caos_story',st);sfx.win();enter()}
Chaos.onKill=e=>{const s=cur();if(!s)return;if(s.t==='kill'&&e.story){kc++;if(kc>=s.n)adv()}else if(s.t==='boss'&&e.boss){me.coins+=500;save();dlg={n:'FIM DA CAMPANHA',d:'Você derrotou o Barba-Rala! +500 🪙. Lenda do Arquipélago!',t:8};adv()}};
const _talk=talk;talk=function(n){const s=cur();if(s&&s.t==='talk'&&s.n===n.n){dlg={n:n.n,d:s.d,t:7};sfx.go();adv()}else _talk(n)};
const tpos=()=>{const s=cur();if(!s)return null;if(s.t==='kill'||s.t==='boss'){const e=Chaos.E.find(q=>s.t==='boss'?q.boss:q.story);return e?{x:e.x,y:e.y}:null}return{x:s.x,y:s.y}};
// ----- upd: bônus de velocidade, esteira e progresso da campanha
const _u=upd;
upd=function(dt){_u(dt);try{V(dt)}catch(e){console.error(e)}};
function V(dt){if(!started||ins)return;if(!inited){inited=1;enter()}const c=me.car;
 if(c&&c.k){const m=c.k==='moto'?.5:c.k==='heli'?.7:.15;c.x+=c.vx*m*dt;c.y+=c.vy*m*dt;clamp(c);me.x=c.x;me.y=c.y;const sp=Math.hypot(c.vx,c.vy);
  if(c.k==='boat'&&sp>60&&Math.random()<.7)pt.push({x:c.x-Math.cos(c.a)*30,y:c.y-Math.sin(c.a)*30,vx:rnd(-20,20),vy:rnd(-20,20),t:.6,c:'#ffffffcc'});
  if(c.k==='heli'&&Math.random()<.3)pt.push({x:c.x+rnd(-40,40),y:c.y+rnd(-40,40),vx:0,vy:0,t:.3,c:'#ffffff66'})}
 const s=cur();if(s&&s.t==='go'&&c&&c.k===s.v&&Math.hypot(me.x-s.x,me.y-s.y)<s.r)adv();dlg.t-=dt}
// ----- cidade e vulcão (desenhados antes dos personagens)
const BL=[26,40,55,70,102,118,132,146,160].map((d,i)=>{const a=d*Math.PI/180;return{x:C+Math.cos(a)*520,y:C+Math.sin(a)*520,w:96,h:66,col:['#ef476f','#ffd166','#06d6a0','#118ab2','#9b5de5','#ff8c42','#4cc9f0','#f15bb5','#8ac926'][i],s:['🏪','🍔','☕','🏦','👕','💊','🎮','⛽','🏨'][i]}});
function city(){x.lineWidth=3;x.strokeStyle='#2a1a0a';x.textAlign='center';
 if(Math.hypot(cam.x-C,cam.y-C)<1000)BL.forEach(b=>{x.fillStyle='#0003';x.beginPath();x.ellipse(b.x,b.y+b.h/2+8,b.w/2+6,10,0,0,7);x.fill();x.fillStyle=b.col;x.beginPath();x.roundRect(b.x-b.w/2,b.y-b.h/2,b.w,b.h,8);x.fill();x.stroke();x.fillStyle='#ffffff55';x.fillRect(b.x-b.w/2+6,b.y-b.h/2+6,b.w-12,8);x.fillStyle='#fff7c2';for(let i=0;i<4;i++)x.fillRect(b.x-b.w/2+10+i*21,b.y-6,14,16);x.fillStyle='#5b3b1e';x.fillRect(b.x-9,b.y+b.h/2-20,18,20);x.font='28px serif';x.fillText(b.s,b.x,b.y-b.h/2-6)});
 const vx=C+800,vy=C-800;if(Math.hypot(cam.x-vx,cam.y-vy)<700){x.fillStyle='#6b4a3a';x.beginPath();x.moveTo(vx-130,vy+70);x.lineTo(vx-34,vy-70);x.lineTo(vx+34,vy-70);x.lineTo(vx+130,vy+70);x.closePath();x.fill();x.stroke();x.fillStyle='#ff5a1f';x.beginPath();x.ellipse(vx,vy-70,34,11,0,0,7);x.fill();x.stroke();x.fillRect(vx-6,vy-66,12,60);
  for(let i=0;i<4;i++){x.globalAlpha=.4*(1-((T*30+i*25)%100)/100);x.fillStyle='#777';x.beginPath();x.arc(vx+Math.sin(T+i)*12,vy-80-((T*30+i*25)%100),14+i*3,0,7);x.fill()}x.globalAlpha=1}}
const _dec=dec;let lt=-1;dec=function(d){if(lt!==T){lt=T;city()}_dec(d)};
// ----- arte dos personagens: arma na mão, estrelinhas e chamas
const _pr=person;
person=function(e){_pr(e);if(e.ch)return;try{const s=window.Chaos?Chaos.state():{fr:0};
 if(e===me){if(s.fr>0){x.globalCompositeOperation='lighter';for(let i=0;i<7;i++){x.fillStyle='rgba(255,'+(90+i*20)+',30,.55)';x.beginPath();x.arc(e.x+Math.sin(T*9+i*2)*14,e.y+20-((T*60+i*13)%46),5-(i%3),0,7);x.fill()}x.globalCompositeOperation='source-over'}
  if(me.wp){x.save();x.translate(e.x+((me.fx||1)<0?-20:20),e.y+4);x.rotate(cb.fx>0?(me.fx<0?-1:1):0);x.font='22px serif';x.textAlign='center';x.fillText({chinelo:'🩴',coco:'🥥',abacaxi:'🍍',tubarao:'🦈'}[me.wp]||'',0,0);x.restore()}}
 if(e.hurt>.2){x.font='14px serif';x.textAlign='center';for(let i=0;i<3;i++){const a=T*8+i*2.09;x.fillText('⭐',e.x+Math.cos(a)*16,e.y-42+Math.sin(a)*5)}}}catch(_){}};
// ----- HUD da campanha
const _d=draw;
draw=function(){_d();if(!started||ins)return;try{D()}catch(e){console.error(e)}};
function D(){const s=cur(),tp=tpos();x.globalAlpha=1;x.textAlign='center';
 if(tp){x.setTransform(dpr,0,0,dpr,0,0);x.translate(cw/2,ch/2);x.scale(cam.z,cam.z);x.translate(-cam.x,-cam.y);x.strokeStyle='#ffd23f';x.lineWidth=6;x.beginPath();x.arc(tp.x,tp.y,50+Math.sin(T*5)*8,0,7);x.stroke();x.font='34px serif';x.fillText(s.t==='talk'?'❗':'📍',tp.x,tp.y-Math.abs(Math.sin(T*4))*12-60)}
 x.setTransform(dpr,0,0,dpr,0,0);
 if(tp){const dx=(tp.x-cam.x)*cam.z,dy=(tp.y-cam.y)*cam.z;if(Math.abs(dx)>cw/2-30||Math.abs(dy)>ch/2-30){const a=Math.atan2(dy,dx),r=Math.min(cw,ch)*.38;x.save();x.translate(cw/2+Math.cos(a)*r,ch/2+Math.sin(a)*r);x.rotate(a);x.fillStyle='#ffd23f';x.strokeStyle='#2a1a0a';x.lineWidth=3;x.beginPath();x.moveTo(18,0);x.lineTo(-10,-13);x.lineTo(-10,13);x.closePath();x.fill();x.stroke();x.restore();x.font='bold 12px Trebuchet MS';x.fillStyle='#fff';x.strokeStyle='#0008';x.lineWidth=3;const t=((Math.hypot(tp.x-me.x,tp.y-me.y)/10)|0)+' m',px=cw/2+Math.cos(a)*(r-30),py=ch/2+Math.sin(a)*(r-30);x.strokeText(t,px,py);x.fillText(t,px,py)}}
 const tx=s?'📖 '+s.o+(s.t==='kill'?' ('+kc+'/'+s.n+')':''):'📖 Campanha concluída!';x.font='bold 13px Trebuchet MS';const w=Math.min(cw-24,x.measureText(tx).width+24);x.fillStyle='#0a4f5acc';x.beginPath();x.roundRect(cw/2-w/2,150,w,26,13);x.fill();x.fillStyle='#fff';x.fillText(tx,cw/2,168);
 if(dlg.t>0){const bw=Math.min(cw-24,420),by=ch-250;x.fillStyle='#0a1f2ae6';x.strokeStyle='#ffd23f';x.lineWidth=3;x.beginPath();x.roundRect(cw/2-bw/2,by,bw,86,14);x.fill();x.stroke();x.textAlign='left';x.fillStyle='#ffd23f';x.font='bold 14px Trebuchet MS';x.fillText(dlg.n,cw/2-bw/2+14,by+22);x.fillStyle='#fff';x.font='13px Trebuchet MS';const ws=dlg.d.split(' ');let ln='',yy=by+44;ws.forEach(w2=>{if(x.measureText(ln+w2).width>bw-28){x.fillText(ln,cw/2-bw/2+14,yy);ln='';yy+=17}ln+=w2+' '});x.fillText(ln,cw/2-bw/2+14,yy);x.textAlign='center'}}
})();
