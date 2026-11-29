// Caos Tropical: combate caótico + atmosfera. Módulo extra, carregado depois do game.js.
(function(){
const E=[],P=[],RG=[],CR=[],M=[],W={chinelo:['🩴',8],coco:['🥥',6],abacaxi:['🍍',4],tubarao:['🦈',3]};
let meter=0,fr=0,flash=0,hs=0,ev={cd:rnd(40,70),on:null},ban={t:0,txt:''};
const H=i=>{const s=Math.sin(i*127.1)*43758.5453;return s-Math.floor(s)},say=(t,s=2.5)=>{ban.txt=t;ban.t=s},gain=n=>{meter=Math.min(100,meter+n)};
const tg=()=>[...E,...others.values(),...bots,...fauna.filter(a=>!a.fly)];
function knock(t,fx,fy,f){t.kx=(t.kx||0)+fx*f;t.ky=(t.ky||0)+fy*f;t.spin=1;t.hurt=.5;if(t.hp!=null)t.vz=380}
function hurtE(e,d){if(e.hp==null||e.dead)return;e.hp-=d;e.hurt=.4;if(e.hp<=0){e.dead=1;if(window.Chaos&&Chaos.onKill)Chaos.onKill(e);me.coins+=3;pop(e.x,e.y,'+3 🪙');burst(e.x,e.y,'#ff5a5f',18);sfx.win();gain(10)}}
function boom(bx,by,r,f,sm=1){if(window.Chaos&&Chaos.onBoom)Chaos.onBoom(bx,by,r);RG.push({x:bx,y:by,r,t:0,m:.45});burst(bx,by,'#ffb703',24);burst(bx,by,'#ff5a5f',16);burst(bx,by,'#fff',10);sh=Math.max(sh,Math.min(38,r/5));flash=Math.max(flash,.18);hs=.04;sfx.bonk();let h=0;
 tg().forEach(t=>{const d=Math.hypot(t.x-bx,t.y-by);if(d<r){const a=Math.atan2(t.y-by,t.x-bx);knock(t,Math.cos(a),Math.sin(a),(1-d/r)*f+200);hurtE(t,f>1500?3:1);h++}});
 const d=Math.hypot(me.x-bx,me.y-by);if(sm&&d<r*.8&&!me.hurt){const a=Math.atan2(me.y-by,me.x-bx);me.kx+=Math.cos(a)*(1-d/(r*.8))*f*.7*sm;me.ky+=Math.sin(a)*(1-d/(r*.8))*f*.7*sm;me.spin=1;me.hurt=.6}
 if(h)gain(5*h)}
function useW(){const w=me.wp,fx=me.fx||0,fy=me.fy||1;me.ammo--;cb.cd=.38;cb.fx=.12;sfx.pop();
 if(w==='chinelo'){const px=me.x+fx*60,py=me.y+fy*60;let h=0;tg().forEach(t=>{if(Math.hypot(t.x-px,t.y-py)<95){knock(t,fx,fy,1300);hurtE(t,2);h++}});burst(px,py,'#c98f4a',16);sh=10;pop(me.x,me.y-30,'TAPA!');RG.push({x:px,y:py,r:90,t:0,m:.25});if(h){gain(8*h);hs=.06}}
 else if(w==='tubarao'){pop(me.x,me.y-30,'TUBARÃO!!');const bx=me.x,by=me.y;for(let i=1;i<=6;i++)setTimeout(()=>boom(bx+fx*i*95,by+fy*i*95,95,1300),i*90)}
 else{const c=w==='coco';P.push({x:me.x,y:me.y,vx:fx*(c?560:400),vy:fy*(c?560:400),t:.9,a:0,k:w,r:c?75:160,f:c?800:1700})}
 if(me.ammo<=0){me.wp=null;pop(me.x,me.y-50,'sem munição!')}}
const _punch=punch;
punch=function(){if(!started||me.car||ins||cb.cd>0)return;if(me.wp&&me.ammo>0)return useW();const n0=cb.n;_punch();
 const fx=me.fx||0,fy=me.fy||1,px=me.x+fx*45,py=me.y+fy*45;let h=0;E.forEach(e=>{if(Math.hypot(e.x-px,e.y-py)<60){knock(e,fx,fy,700);hurtE(e,1);h++}});
 if(h){cb.n++;cb.t=2;pop(me.x,me.y-30,'POW! x'+cb.n)}if(h||cb.n>n0)gain(14);if(cb.n>=6&&fr<=0){fr=5;say('🔥 FRENESI!',1.5)}};
$('pb').onclick=punch;
function sup(){if(meter<100||ins||!started)return;meter=0;say('💥 TERREMOTO!!',2);const bx=me.x,by=me.y;sh=40;flash=.5;boom(bx,by,320,2800,0);for(let i=0;i<8;i++){const a=i*.785;setTimeout(()=>boom(bx+Math.cos(a)*230,by+Math.sin(a)*230,170,1900,0),120+i*60)}}
const sb=document.createElement('button');sb.textContent='⚡';sb.style.cssText='position:fixed;right:106px;bottom:calc(172px + env(safe-area-inset-bottom));width:60px;height:60px;border-radius:50%;border:3px solid #fff;background:#ffb703;font-size:26px;padding:0;z-index:5;display:none';document.body.appendChild(sb);sb.onclick=sup;
function wave(){const n=5+ev.w*3;for(let i=0;i<n&&E.length<22;i++){let q;for(let k=0;k<30;k++){q=ring(1)[0];const d=Math.hypot(q.x-me.x,q.y-me.y);if(d>350&&d<1000)break}E.push({x:q.x,y:q.y,kx:0,ky:0,z:0,vz:0,hp:3+ev.w,hurt:0,ph:rnd(0,6)})}}
function startEv(){ev.on=Math.random()<.55?'inv':'rain';if(ev.on==='inv'){ev.w=1;wave();say('⚠️ INVASÃO DE CARANGUEJOS GIGANTES!',3)}else{ev.t=16;ev.k=0;say('☄️ CHUVA DE COCOS!',3)}}
function endEv(rw){me.coins+=rw;say('🏆 SOBREVIVEU! +'+rw+' 🪙',3);sfx.win();ev.on=null;ev.cd=rnd(60,110);save()}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(k==='g')sup();if(k==='v'&&started&&!ev.on&&!ins)startEv()});
const _upd=upd;
upd=function(dt){if(hs>0){hs-=dt;return}_upd(dt);try{U(dt)}catch(e){console.error(e)}};
function U(dt){if(!started||ins){sb.style.display='none';return}
 if(fr>0&&!me.car){fr-=dt;const[dx,dy]=dir();me.x+=dx*110*dt;me.y+=dy*110*dt;clamp(me)}
 flash=Math.max(0,flash-dt);ban.t-=dt;sb.style.display=meter>=100?'block':'none';
 while(CR.length<4){const q=ring(1)[0];CR.push({x:q.x,y:q.y})}
 for(let i=CR.length-1;i>=0;i--)if(Math.hypot(CR[i].x-me.x,CR[i].y-me.y)<38){me.wp=pick(Object.keys(W));me.ammo=W[me.wp][1];pop(me.x,me.y-40,W[me.wp][0]+' ARMA MALUCA!');sfx.win();burst(CR[i].x,CR[i].y,'#ffd23f',14);CR.splice(i,1)}
 for(let i=E.length-1;i>=0;i--){const e=E[i];if(e.dead){E.splice(i,1);continue}
  const a=Math.atan2(me.y-e.y,me.x-e.x),air=e.z>0||e.vz>0;e.x+=((air?0:Math.cos(a)*(e.sp||(95+ev.w*8||95)))+e.kx)*dt;e.y+=((air?0:Math.sin(a)*(e.sp||95))+e.ky)*dt;e.kx*=.93;e.ky*=.93;e.hurt=Math.max(0,e.hurt-dt);e.spin=Math.max(0,(e.spin||0)-dt);
  if(air){e.vz-=900*dt;e.z+=e.vz*dt;if(e.z<=0){e.z=0;e.vz=0;burst(e.x,e.y,'#e8bd6a',8)}}
  if(!land(e.x,e.y)&&e.z<5){pop(e.x,e.y,'SPLASH 💦');burst(e.x,e.y,'#9fe3ff',14);e.hp=0;hurtE(e,99);continue}
  const d=Math.hypot(e.x-me.x,e.y-me.y);
  if(me.car&&d<55&&Math.hypot(me.car.vx,me.car.vy)>260){knock(e,me.car.vx/400,me.car.vy/400,900);hurtE(e,2)}
  else if(!me.hurt&&e.z<10&&d<44){knock(me,Math.cos(a+3.14),Math.sin(a+3.14),-700);me.kx=Math.cos(a)*700;me.ky=Math.sin(a)*700;me.spin=1;me.hurt=.9;sh=10;sfx.bonk();pop(me.x,me.y,'AI!');if(e.cop&&Chaos.onCop)Chaos.onCop(e)}}
 for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;p.a+=dt*14;let hit=p.t<=0;if(!hit)for(const t of tg()){if(Math.hypot(t.x-p.x,t.y-p.y)<32){hit=true;break}}if(hit){boom(p.x,p.y,p.r,p.f);P.splice(i,1)}}
 for(let i=M.length-1;i>=0;i--){M[i].t-=dt;if(M[i].t<=0){Chaos.auto=1;boom(M[i].x,M[i].y,110,1100);Chaos.auto=0;M.splice(i,1)}}
 for(let i=RG.length-1;i>=0;i--){RG[i].t+=dt;if(RG[i].t>RG[i].m)RG.splice(i,1)}
 if(!ev.on){if((ev.cd-=dt)<=0)startEv()}
 else if(ev.on==='inv'){if(!E.length){if(ev.w<3){ev.w++;wave();say('ONDA '+ev.w+'!',2)}else endEv(60)}}
 else{ev.t-=dt;ev.k-=dt;if(ev.k<=0){ev.k=.3;const a=rnd(0,6.28),d=rnd(0,450);M.push({x:me.x+Math.cos(a)*d,y:me.y+Math.sin(a)*d,t:.9})}if(ev.t<=0&&!M.length)endEv(25)}}
const _draw=draw;
draw=function(){_draw();if(!started||ins)return;try{D()}catch(e){console.error(e)}};
function D(){x.globalAlpha=1;x.setTransform(dpr,0,0,dpr,0,0);x.translate(cw/2,ch/2);x.scale(cam.z,cam.z);x.translate(-cam.x,-cam.y);const vw=cw/cam.z/2+40,vh=ch/cam.z/2+40;
 x.lineCap='round';x.strokeStyle='#fff';x.lineWidth=2;
 for(let j=0;j<900;j++){const wx=H(j)*4200-300,wy=H(j+777)*4200-300;if(Math.abs(wx-cam.x)>vw||Math.abs(wy-cam.y)>vh||land(wx,wy))continue;x.globalAlpha=(Math.sin(T*2.5+j)+1)/2*.6;x.beginPath();x.moveTo(wx,wy);x.lineTo(wx+16,wy+2);x.stroke()}
 x.globalAlpha=1;x.fillStyle='rgba(0,30,50,.1)';for(let i=0;i<5;i++){x.beginPath();x.ellipse((H(i)*4200+T*18)%4500-300,H(i+9)*4200-300,200,95,0,0,7);x.fill()}
 CR.forEach(c=>{if(!vis(c))return;const b=Math.sin(T*4+c.x)*4;x.fillStyle='#0003';x.beginPath();x.ellipse(c.x,c.y+14,16,6,0,0,7);x.fill();x.save();x.translate(c.x,c.y-6+b);x.rotate(Math.sin(T*3)*.1);x.fillStyle='#ffd23f';x.strokeStyle='#2a1a0a';x.lineWidth=3;x.beginPath();x.roundRect(-14,-14,28,28,6);x.fill();x.stroke();x.fillStyle='#e63946';x.fillRect(-3,-14,6,28);x.fillRect(-14,-3,28,6);x.fillStyle='#fff';x.font='bold 16px Trebuchet MS';x.textAlign='center';x.fillText('?',0,6);x.restore()});
 M.forEach(m=>{const k=1-m.t/.9;x.strokeStyle='#ff5a5f';x.lineWidth=4;x.setLineDash([8,6]);x.beginPath();x.arc(m.x,m.y,110*(.4+k*.6),0,7);x.stroke();x.setLineDash([]);x.fillStyle='#ff5a5f33';x.beginPath();x.arc(m.x,m.y,110*k,0,7);x.fill();const yy=m.y-m.t*900;x.font='36px serif';x.textAlign='center';x.fillText('🥥',m.x,yy)});
 E.slice().sort((a,b)=>a.y-b.y).forEach(e=>{if(!vis(e))return;x.fillStyle='#0004';x.beginPath();x.ellipse(e.x,e.y+16,30-e.z/12,10,0,0,7);x.fill();x.save();x.translate(e.x,e.y-e.z);x.scale((e.big||1)*2.1+e.hurt*.5,(e.big||1)*2.1-e.hurt*.3);x.rotate((e.spin||0)*Math.sin(T*30)*.5);if(e.cop){x.restore();const q=e.pd||(e.pd={id:'cop'+(e.ph*100|0),color:'#2457d6',h:'👮',mv:1,spin:0,hurt:0,sayT:0,emoT:0,name:'Polícia',lx:null});q.lx=q.lxp==null?e.x:q.lxp;q.lxp=e.x;q.x=e.x;q.y=e.y-e.z;q.hurt=e.hurt;q.spin=e.spin||0;person(q);x.save()}else{SP['🦀'](T*10+e.ph);x.strokeStyle='#2a1a0a';x.lineWidth=2.4;x.beginPath();x.moveTo(-8,-10);x.lineTo(-1,-7);x.moveTo(8,-10);x.lineTo(1,-7);x.stroke()}x.restore();
  x.fillStyle='#0008';x.fillRect(e.x-18,e.y-e.z-46,36,5);x.fillStyle='#ff5a5f';x.fillRect(e.x-18,e.y-e.z-46,36*Math.max(0,e.hp)/(e.mx||3+ev.w),5)});
 P.forEach(p=>{x.fillStyle='#0004';x.beginPath();x.ellipse(p.x,p.y+14,10,4,0,0,7);x.fill();x.save();x.translate(p.x,p.y-14);x.rotate(p.a);x.font='28px serif';x.textAlign='center';x.fillText(p.k==='coco'?'🥥':'🍍',0,8);x.restore()});
 RG.forEach(g=>{const k=g.t/g.m;x.globalCompositeOperation='lighter';const rg=x.createRadialGradient(g.x,g.y,0,g.x,g.y,g.r*(.4+k));rg.addColorStop(0,'rgba(255,230,120,'+(1-k)+')');rg.addColorStop(.6,'rgba(255,100,40,'+(.6*(1-k))+')');rg.addColorStop(1,'rgba(255,60,20,0)');x.fillStyle=rg;x.beginPath();x.arc(g.x,g.y,g.r*(.4+k),0,7);x.fill();x.globalCompositeOperation='source-over';x.strokeStyle='rgba(255,255,255,'+(1-k)+')';x.lineWidth=8*(1-k)+1;x.beginPath();x.arc(g.x,g.y,g.r*(.3+k*1.1),0,7);x.stroke()});
 x.setTransform(dpr,0,0,dpr,0,0);
 const a=(1-Math.cos(T/240*6.2832))/2,s=Math.sin(a*3.1416);x.globalCompositeOperation='multiply';x.fillStyle='rgb('+(255-a*185-s*10|0)+','+(255-a*165-s*70|0)+','+(255-a*85-s*130|0)+')';x.fillRect(0,0,cw,ch);x.globalCompositeOperation='source-over';
 if(a>.4){x.globalCompositeOperation='lighter';for(let i=0;i<26;i++){const fx=(H(i)*cw+Math.sin(T*.7+i)*30+cw)%cw,fy=(H(i+40)*ch+Math.cos(T*.6+i*2)*24+ch)%ch;x.globalAlpha=(a-.4)*(Math.sin(T*3+i)+1)*.45;x.fillStyle='#d6ff7a';x.beginPath();x.arc(fx,fy,3,0,7);x.fill();x.globalAlpha=x.globalAlpha*.3;x.beginPath();x.arc(fx,fy,9,0,7);x.fill()}x.globalAlpha=1;x.globalCompositeOperation='source-over'}
 const vg=x.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.35,cw/2,ch/2,Math.max(cw,ch)*.75);vg.addColorStop(0,'rgba(0,20,40,0)');vg.addColorStop(1,'rgba(0,20,40,.4)');x.fillStyle=vg;x.fillRect(0,0,cw,ch);
 if(flash>0){x.fillStyle='rgba(255,255,255,'+Math.min(.6,flash*1.6)+')';x.fillRect(0,0,cw,ch)}
 if(fr>0){x.strokeStyle='rgba(255,180,60,'+Math.min(.5,fr*.2)+')';x.lineWidth=14;x.strokeRect(0,0,cw,ch)}
 x.textAlign='center';const bx=cw/2-70,by=96;x.fillStyle='#0008';x.beginPath();x.roundRect(bx,by,140,14,7);x.fill();x.fillStyle=meter>=100&&Math.sin(T*12)>0?'#fff':'#ffb703';x.beginPath();x.roundRect(bx,by,Math.max(0,1.4*meter),14,7);x.fill();
 x.font='bold 12px Trebuchet MS';x.fillStyle='#fff';x.strokeStyle='#0008';x.lineWidth=3;const tx=meter>=100?'⚡ SUPER! (G)':'⚡ '+(meter|0)+'%';x.strokeText(tx,cw/2,by+11);x.fillText(tx,cw/2,by+11);
 if(me.wp){x.font='bold 20px Trebuchet MS';x.strokeText(W[me.wp][0]+' x'+me.ammo,cw/2,by+38);x.fillText(W[me.wp][0]+' x'+me.ammo,cw/2,by+38)}
 if(ban.t>0){x.globalAlpha=Math.min(1,ban.t);x.font='bold '+Math.min(30,cw/14|0)+'px Trebuchet MS';x.fillStyle='#fff';x.strokeStyle='#b00020';x.lineWidth=6;const yy=ch*.3+Math.sin(T*20)*3;x.strokeText(ban.txt,cw/2,yy);x.fillText(ban.txt,cw/2,yy);x.globalAlpha=1}}
window.Chaos={boom,startEv,E,spawn(x,y,hp,big){const e={x,y,kx:0,ky:0,z:0,vz:0,hp,mx:hp,big:big||1,hurt:0,ph:rnd(0,6)};E.push(e);return e},state:()=>({fr,meter}),onKill:null};
})();
