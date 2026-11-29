// Servidor Caos Tropical v2: salas de até 20, carros e moedas compartilhados, avisos de corrida.
const http=require('http'),{WebSocketServer}=require('ws');
const MAX=20,PORT=process.env.PORT||8080,C=1800,R=1500,rooms=new Map();
const EMO=['😂','👋','❤️','💥'],ID=/^[a-z0-9]{3,12}$/i,GAP={state:40,chat:600,emo:400,bonk:150,car:40,cexit:100,take:60,race:1000};
const num=(v,a,b)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):0,str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const nc=()=>{const t=Math.random()*6.283,r=60+Math.random()*(R-100);return[Math.round(C+Math.cos(t)*r),Math.round(C+Math.sin(t)*r)]};
const mk=()=>({set:new Set(),cars:Array(6).fill(null),coins:Array.from({length:50},nc)});
const srv=http.createServer((q,s)=>{s.writeHead(200,{'content-type':'text/plain'});s.end('Caos Tropical OK')});
const wss=new WebSocketServer({server:srv,maxPayload:2048});
function pick(code){ // ?room=codigo => sala privada; senão primeira sala pública com vaga
  if(code){const n='p:'+code.slice(0,20),r=rooms.get(n)||mk();if(r.set.size>=MAX)return null;rooms.set(n,r);return[n,r]}
  for(let i=1;;i++){const n='pub'+i,r=rooms.get(n)||mk();if(r.set.size<MAX){rooms.set(n,r);return[n,r]}}}
const send=(o,m)=>{if(o.readyState===1)o.send(JSON.stringify(m))};
const bc=(set,from,m)=>{for(const o of set)if(o!==from)send(o,m)};
wss.on('connection',(ws,req)=>{
  const p=pick(new URL(req.url,'http://x').searchParams.get('room'));
  if(!p){ws.close(1013,'sala cheia');return}
  const[name,rm]=p,set=rm.set;set.add(ws);ws.id=null;ws.alive=true;ws.last={};
  send(ws,{t:'coins',d:rm.coins});send(ws,{t:'cars',d:rm.cars.map(c=>c&&[c.x,c.y,c.a,c.o])});
  ws.on('pong',()=>ws.alive=true);
  ws.on('message',raw=>{
    let m;try{m=JSON.parse(raw)}catch{return}
    const t=m&&m.t,d=m&&m.d;if(!d||typeof d!=='object'||!GAP[t])return;
    if(!ws.id){ // o id é fixado no 1º "state" e não muda mais
      if(t!=='state'||typeof d.id!=='string'||!ID.test(d.id))return;
      for(const o of set)if(o.id===d.id)return ws.close(1008,'id em uso');
      ws.id=d.id}
    const n=Date.now();if(n-(ws.last[t]||0)<GAP[t])return;ws.last[t]=n;
    let out;
    if(t==='state')out={id:ws.id,x:num(d.x,0,3600),y:num(d.y,0,3600),name:str(d.name,14),color:str(d.color,9),h:str(d.h,8),p:str(d.p,8),cr:d.cr==null?null:num(d.cr,-7,7)};
    else if(t==='chat')out={id:ws.id,txt:str(d.txt,80)};
    else if(t==='emo'&&EMO.includes(d.e))out={id:ws.id,e:d.e};
    else if(t==='bonk'&&typeof d.to==='string')out={to:d.to,kx:num(d.kx,-800,800),ky:num(d.ky,-800,800)};
    else if(t==='car'){const i=d.i;if(!Number.isInteger(i)||i<0||i>5)return;const c=rm.cars[i];if(c&&c.o&&c.o!==ws.id)return;
      const q=rm.cars[i]={x:num(d.x,0,3600),y:num(d.y,0,3600),a:num(d.a,-7,7),o:ws.id};out={id:ws.id,i,x:q.x,y:q.y,a:q.a}}
    else if(t==='cexit'){const i=d.i;if(!Number.isInteger(i)||i<0||i>5||!rm.cars[i]||rm.cars[i].o!==ws.id)return;rm.cars[i].o=null;out={id:ws.id,i}}
    else if(t==='take'){const k=d.k;if(!Number.isInteger(k)||k<0||k>=50)return;const[x,y]=nc();rm.coins[k]=[x,y];const mm={t:'coin',d:{k,x,y}};for(const o of set)send(o,mm);return}
    else if(t==='race'&&(d.ev==='start'||d.ev==='win'))out={id:ws.id,ev:d.ev};
    else return;
    bc(set,ws,{t,d:out})});
  ws.on('close',()=>{set.delete(ws);if(ws.id){rm.cars.forEach(c=>{if(c&&c.o===ws.id)c.o=null});bc(set,ws,{t:'leave',d:{id:ws.id}})}if(!set.size)rooms.delete(name)});
  ws.on('error',()=>{})});
setInterval(()=>wss.clients.forEach(w=>{if(!w.alive)return w.terminate();w.alive=false;w.ping()}),30000);
srv.listen(PORT,()=>console.log('Caos Tropical na porta',PORT));
