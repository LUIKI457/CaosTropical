// Caos Tropical: personagens redesenhados (estilo cartum). Carregado antes do extra.js.
(function(){
const PANTS=['#35507a','#5b4a3a','#2f6f4f','#6b3a5b','#3a3a48'],SHOE=['#fff','#222','#e63946','#ffd23f'];
const shade=(c,k)=>{const n=parseInt(String(c).slice(1,7),16);if(isNaN(n))return c;return 'rgb('+(((n>>16)*(1-k))|0)+','+((((n>>8)&255)*(1-k))|0)+','+(((n&255)*(1-k))|0)+')'};
person=function(e){
 const z=hh(e),sk=skins[z%5],hc=hairs[(z>>3)%6],hs=(z>>6)%6,ou=(z>>9)%4,pc=PANTS[(z>>11)%5],sc=SHOE[(z>>14)%4],ph=T*14+z%7,mv=e.mv?1:0,bob=mv?Math.abs(Math.sin(ph))*5:0,sw=mv?Math.sin(ph)*8:0,ol='#2a1a0a',bl=((T+z%5)%4)<.12,col=typeof e.color==='string'&&e.color[0]==='#'?e.color:'#ff8fa3';
 if(e.lx!=null&&Math.abs(e.x-e.lx)>.4)e.fd=e.x>e.lx?1:-1;if(e===me&&me.fx)e.fd=me.fx>0?1:-1;const fd=e.fd||1;
 x.fillStyle='#0003';x.beginPath();x.ellipse(e.x,e.y+24,21-bob/2,7,0,0,7);x.fill();
 if(e.ch){x.save();x.translate(e.x,e.y-bob-6);x.rotate(e.spin*12);x.font='54px serif';x.textAlign='center';x.fillText(e.ch,0,0);x.restore();label(e,e.y-bob-30);return}
 const sq=e.hurt>0?.88:1;
 x.save();x.translate(e.x,e.y-bob);x.rotate((e.spin||0)*12+(mv?fd*.06:0));x.scale(fd*(1+(1-sq)*.5),(1+Math.sin(T*3+z)*.02)*sq);x.lineWidth=3;x.strokeStyle=ol;x.lineCap='round';x.lineJoin='round';
 // pernas e sapatos
 [-1,1].forEach(q=>{const o=(q>0?-sw:sw)*.4;x.fillStyle=pc;x.beginPath();x.roundRect(q*6.5-5,9+o,10,13,4);x.fill();x.stroke();x.fillStyle=sc;x.beginPath();x.roundRect(q*6.5-6+(q>0?1:0),19+o,12,6,3);x.fill();x.stroke()});
 // braços
 [-1,1].forEach(q=>{const o=(q>0?sw:-sw);x.fillStyle=ou===0?sk:col;x.beginPath();x.roundRect(q*15-3.5,-6+o*.2,7,13,3.5);x.fill();x.stroke();x.fillStyle=sk;x.beginPath();x.arc(q*15,8+o*.7,4.2,0,7);x.fill();x.stroke()});
 // tronco
 x.fillStyle=col;x.beginPath();x.roundRect(-13,-9,26,23,8);x.fill();x.stroke();
 x.fillStyle='#00000018';x.beginPath();x.roundRect(-13,5,26,9,[0,0,8,8]);x.fill();x.fillStyle='#ffffff55';x.beginPath();x.roundRect(-9,-6,9,5,3);x.fill();
 if(ou===1){x.fillStyle=shade(col,.25);x.fillRect(-12,-1,24,5)}
 else if(ou===2){x.fillStyle=shade(col,.15);x.beginPath();x.ellipse(0,-9,11,5,0,0,7);x.fill();x.stroke();x.beginPath();x.roundRect(-7,5,14,6,3);x.stroke()}
 else if(ou===3){x.fillStyle=pc;x.beginPath();x.roundRect(-9,0,18,14,[0,0,6,6]);x.fill();x.stroke();x.beginPath();x.moveTo(-6,0);x.lineTo(-6,-8);x.moveTo(6,0);x.lineTo(6,-8);x.stroke();x.fillStyle='#ffd23f';[-6,6].forEach(q=>{x.beginPath();x.arc(q,1,1.6,0,7);x.fill()})}
 // cabelo de trás, orelhas e cabeça
 x.fillStyle=hc;if(hs===3){x.beginPath();x.roundRect(-20,-40,40,36,14);x.fill();x.stroke()}
 if(hs===5)[[-15,-32],[0,-40],[15,-32],[-10,-38],[10,-38]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,10,0,7);x.fill();x.stroke()});
 x.fillStyle=sk;[-1,1].forEach(q=>{x.beginPath();x.arc(q*17.5,-22,3.8,0,7);x.fill();x.stroke()});
 x.beginPath();x.arc(0,-23,18,0,7);x.fill();x.stroke();
 x.fillStyle=hc;x.beginPath();x.arc(0,-23,18.6,3.4,6.02);x.closePath();x.fill();x.stroke();
 if(hs===1)[-9,0,9].forEach(a=>{x.beginPath();x.moveTo(a-5,-39);x.lineTo(a,-52+Math.abs(a)*.3);x.lineTo(a+5,-39);x.fill();x.stroke()});
 if(hs===2)[-1,1].forEach(q=>{x.beginPath();x.arc(q*14,-40,7,0,7);x.fill();x.stroke()});
 if(hs===3)[-1,1].forEach(q=>{x.beginPath();x.roundRect(q*17-3.5,-30,7,18,3.5);x.fill();x.stroke()});
 if(hs===4){x.beginPath();x.roundRect(-4,-54,8,18,4);x.fill();x.stroke()}
 // rosto
 [-1,1].forEach(q=>{const ex=q*6.8;x.lineWidth=2;if(bl){x.beginPath();x.moveTo(ex-3.5,-22);x.lineTo(ex+3.5,-22);x.stroke()}else{x.fillStyle='#fff';x.beginPath();x.ellipse(ex,-22,4.8,5.8,0,0,7);x.fill();x.stroke();x.fillStyle=ol;x.beginPath();x.arc(ex+1.2,-21,2.8,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(ex+2.2,-22.4,1.1,0,7);x.fill()}
  x.beginPath();x.moveTo(ex-3.8,-29.5+(e.hurt>0?q*1.6:0));x.lineTo(ex+3.8,-29.5-(e.hurt>0?q*1.6:0));x.stroke()});
 x.fillStyle=shade(sk,.15);x.beginPath();x.arc(1.5,-17.5,1.3,0,7);x.fill();
 x.fillStyle='#ff8fa3aa';x.beginPath();x.arc(-12,-15,3.6,0,7);x.arc(12,-15,3.6,0,7);x.fill();
 x.lineWidth=2;x.strokeStyle=ol;x.beginPath();
 if(e.hurt>0){x.fillStyle='#7a1f2b';x.arc(0,-10.5,3.2,0,7);x.fill();x.stroke()}
 else if(e.sayT>0){x.fillStyle='#7a1f2b';x.ellipse(0,-11,4.2,2.6+Math.abs(Math.sin(T*14))*2.4,0,0,7);x.fill();x.stroke()}
 else{x.arc(0,-14.5,mv?5.2:4,.2,2.94);x.stroke()}
 x.restore();
 x.textAlign='center';if(e.h){x.font='26px serif';x.fillText(e.h,e.x,e.y-bob-38)}
 if(e.p){x.font='20px serif';x.fillText(e.p,e.x-34,e.y+16-bob*.6)}
 if(e.p&&e.pa){x.font='13px serif';x.fillText(e.pa,e.x-34,e.y+4-bob*.6)}
 label(e,e.y-bob-36)};
})();
