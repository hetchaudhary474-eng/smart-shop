const $=id=>document.getElementById(id), cv=$("map"), g=cv.getContext("2d");
const SIZE=2400, ROADS=[150,650,1150,1650,2150], RW=170, VH=430, UP=-Math.PI/2;
// 16 block: H building, S Smart Shop, G parking ground
const PLAN=["HHHH","HSGH","HGHH","HHHG"], solid=[], trees=[], lots=[];
// z = building ki unchai
const tower=(x,y,w,h,k)=>solid.push({x,y,w,h,c:["#e07a5f","#6f9fc4","#e8b866","#a583c9","#6aa583","#cf6f86"][k%6],z:[.11,.19,.15][(k*5+(k>>2))%3]});
PLAN.forEach((row,j)=>[...row].forEach((t,i)=>{
  const x=ROADS[i]+RW/2, y=ROADS[j]+RW/2;
  if(t==="G"){lots.push({x,y});solid.push({x,y,w:330,h:8,wall:1},{x,y:y+322,w:330,h:8,wall:1});return}
  for(let k=0;k<9;k++){if(k===4)trees.push([x+165,y+165]);else if(t!=="S"||k>2)tower(x+12+(k%3)*105,y+12+(k/3|0)*105,96,96,i*7+j*3+k)}
  if(t==="S")solid.push({x:x+12,y:y+12,w:306,h:96,c:"#a3241f",z:.09,shop:1});
}));
// shehar ke kinare wali building
for(let i=0;i<4;i++)for(let k=0;k<3;k++){const a=ROADS[i]+RW/2+12+k*105,c=i*5+k;tower(a,6,96,47,c);tower(a,2247,96,96,c+2);tower(6,a,47,96,c+3);tower(2247,a,96,96,c+4)}
const [A,B,C]=lots;

// bay: line 0 upar, 1 neeche; k 0 se 4
const bay=(o,line,k)=>({x:o.x+45+k*60,y:o.y+(line?277:53)});
function ground(name,o,line,k,full,start,extra={}){
  return {name,start,spot:{...bay(o,line,k),w:56,h:88},parked:full.map(([l,n])=>({...bay(o,l,n),a:l?-UP:UP})),walls:[],cones:[],...extra}
}
function side(name,x,r,len,start){
  const y=r+55, d=len/2+34;
  return {name,start,spot:{x,y,w:len,h:54},parked:[{x:x-d,y,a:0},{x:x+d,y,a:0}],walls:[{x:x-d-56,y:r+86,w:2*d+112,h:8,wall:1}],cones:[]}
}
const cone=(o,a,b)=>({x:o.x+a-9,y:o.y+b-9,w:18,h:18});
const LEVELS=[
  {name:"Hari jagah me gaadi roko",start:[480,690,0],spot:{x:900,y:705,w:120,h:64},parked:[],walls:[],cones:[]},
  ground("Parking ground me jao",A,0,1,[],[1192,520,-UP]),
  ground("Do gaadi ke beech park karo",A,0,2,[[0,1],[0,3]],[800,690,0]),
  ground("Neeche wali line me park karo",B,1,3,[[1,0],[1,1],[1,2],[1,4],[0,1],[0,2]],[480,1190,0]),
  side("Sadak kinare park karo",1400,1150,140,[1000,1180,0]),
  ground("Bhare ground me khali jagah",A,1,1,[[1,0],[1,2],[1,3],[1,4],[0,0],[0,2],[0,4]],[1900,610,Math.PI]),
  side("Tang jagah: reverse se ghuso",900,1650,114,[400,1680,0]),
  ground("Cone se bachkar park karo",C,0,3,[[0,2],[0,4],[1,1],[1,3]],[1300,1610,0],{cones:[cone(C,75,130),cone(C,165,205)]}),
  ground("Reverse parking: naak bahar rakho",A,0,2,[[0,1],[0,3],[1,0],[1,4]],[1192,520,-UP],{face:-UP}),
  ground("Master: cone + reverse parking",C,1,2,[[1,0],[1,1],[1,3],[1,4],[0,0],[0,1],[0,3],[0,4]],[400,108,0],{face:UP,cones:[cone(C,60,120),cone(C,275,125)]})
];

const load=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}}, save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let stars=load("park_stars","").split("").map(Number).filter(n=>n>0&&n<4);
let mute=load("park_mute","0")==="1", ac=null;
let VW=900, state="menu", n=Math.min(stars.length,LEVELS.length-1), L, car, blocks, crashes=0, hold=0, bump=0, last=0;
let wheel=0, grab=null, gas=0, brake=0, gear=1;

const poly=(x,y,a,l=64,w=38)=>{const c=Math.cos(a),s=Math.sin(a);return [[l,w],[l,-w],[-l,-w],[-l,w]].map(([p,q])=>[x+(p*c-q*s)/2,y+(p*s+q*c)/2])};
const rect=r=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]];
// do chaukor takraye ya nahi
function hit(a,b){for(const p of [a,b])for(let i=0;i<4;i++){const [x1,y1]=p[i],[x2,y2]=p[(i+1)%4],nx=y2-y1,ny=x1-x2,f=q=>q.map(v=>v[0]*nx+v[1]*ny),m=f(a),o=f(b);if(Math.max(...m)<=Math.min(...o)||Math.max(...o)<=Math.min(...m))return false}return true}
function blocked(x,y,a){const p=poly(x,y,a);return p.some(([u,v])=>u<0||v<0||u>SIZE||v>SIZE)||blocks.some(b=>Math.abs(b.cx-x)<b.far&&Math.abs(b.cy-y)<b.far&&hit(p,b.p))}
function inside(x,y,a){const s=L.spot;return poly(x,y,a).every(([u,v])=>Math.abs(u-s.x)<=s.w/2&&Math.abs(v-s.y)<=s.h/2)}
const facing=a=>L.face===undefined||Math.cos(a-L.face)>.8;

function setup(i){
  n=i;L=LEVELS[i];const [x,y,a]=L.start;car={x,y,a,v:0};crashes=hold=bump=wheel=0;setGear(1);release();
  blocks=[...solid,...L.walls,...L.cones].map(r=>({p:rect(r),cx:r.x+r.w/2,cy:r.y+r.h/2,far:(r.w+r.h)/2+50}))
    .concat(L.parked.map(c=>({p:poly(c.x,c.y,c.a),cx:c.x,cy:c.y,far:100})))
}
function fit(){
  const wr=$("wrap"),app=$("app"),w=wr.clientWidth,h=wr.clientHeight,tall=h>w,d=Math.min(devicePixelRatio||1,2);if(!w||!h)return;
  app.style.width=(tall?h:w)+"px";app.style.height=(tall?w:h)+"px";app.style.transform=tall?"translateX("+w+"px) rotate(90deg)":"none";
  VW=VH*cv.clientWidth/cv.clientHeight;cv.width=cv.clientWidth*d;cv.height=cv.clientHeight*d
}
function beep(f,t,type="triangle",to=f,vol=.15){if(mute||!ac)return;const o=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(to,s+t);v.gain.setValueAtTime(vol,s);v.gain.exponentialRampToValueAtTime(.001,s+t);o.connect(v).connect(ac.destination);o.start(s);o.stop(s+t)}
// level ka naam 3 second baad chhup jata hai, taki parking dikhe
let hide;
function say(t){const e=$("task");if(e.textContent===t)return;e.textContent=t;e.hidden=false;clearTimeout(hide);if(t===L.name)hide=setTimeout(()=>e.hidden=true,3000)}
function hud(){$("lv").textContent="Level "+(n+1)+"/"+LEVELS.length;$("lives").textContent="❤️".repeat(3-crashes)+"🖤".repeat(crashes);$("sound").textContent=mute?"🔇":"🔊"}
function setGear(d){gear=d;$("gear").textContent=d>0?"Gear: D (aage)":"Gear: R (peeche)";$("gear").classList.toggle("r",d<0)}
function release(){gas=brake=0;grab=null;$("gas").classList.remove("on");$("brake").classList.remove("on")}

// screen: "levels", "pause", "win", "fail"
function menu(kind){
  const got=stars[n]||0, T={levels:["CAR PARKING CITY","Phone ko aada pakdo. Gaadi ko hari jagah me park karke roko.",""],pause:["RUKA HUA",L.name,"Chalu karo"],win:[n===LEVELS.length-1?"AAP CHAMPION! 🏆":"PARKING HO GAYI!","⭐".repeat(3-crashes)+"  Takkar: "+crashes,n===LEVELS.length-1?"Phir se khelo":"Agla level ▶"],fail:["3 TAKKAR!","Dheere chalao aur phir koshish karo.","Phir se koshish"]}[kind];
  state=kind;release();$("title").textContent=T[0];$("info").textContent=T[1];$("go").textContent=T[2];
  $("go").hidden=kind==="levels";$("list").hidden=kind==="levels";$("grid").hidden=kind!=="levels";
  $("grid").replaceChildren(...LEVELS.map((l,i)=>{const b=document.createElement("button"),open=i<=stars.length;b.disabled=!open;b.textContent=open?i+1:"🔒";b.setAttribute("aria-label","Level "+(i+1));if(stars[i]){const s=document.createElement("small");s.textContent="★".repeat(stars[i]);b.append(s)}b.onclick=()=>{setup(i);play()};return b}));
  $("menu").hidden=false;$("menu").scrollTop=0
}
function play(){
  try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}
  state="play";$("menu").hidden=true;hud();$("task").textContent="";say(L.name);beep(330,.2,"triangle",660)
}
function update(dt){
  if(!grab)wheel-=Math.sign(wheel)*Math.min(Math.abs(wheel),320*dt);
  if(brake)car.v-=Math.sign(car.v)*Math.min(Math.abs(car.v),420*dt);
  else if(gas)car.v+=gear*(car.v*gear<0?350:110)*dt;
  else car.v-=Math.sign(car.v)*Math.min(Math.abs(car.v),90*dt);
  car.v=Math.max(-90,Math.min(165,car.v));bump=Math.max(0,bump-dt);
  if(car.v){
    // peeche ke pahiye se mudna, asli gaadi jaisa
    const rx=car.x-Math.cos(car.a)*22+Math.cos(car.a)*car.v*dt, ry=car.y-Math.sin(car.a)*22+Math.sin(car.a)*car.v*dt;
    const a=car.a+car.v/44*Math.tan(wheel/135*.62)*dt, x=rx+Math.cos(a)*22, y=ry+Math.sin(a)*22;
    if(!blocked(x,y,a)){car.x=x;car.y=y;car.a=a}
    else{if(Math.abs(car.v)>14&&!bump){crashes++;bump=1;hud();beep(150,.3,"sawtooth",50,.2);navigator.vibrate&&navigator.vibrate(90)}car.v*=-.25;if(Math.abs(car.v)<4)car.v=0;
      if(crashes>=3){crashes=3;menu("fail");return}}
  }
  const ok=inside(car.x,car.y,car.a);
  if(ok&&facing(car.a)&&Math.abs(car.v)<5){hold+=dt;say("Ruke raho... ✅")}
  else{hold=0;say(ok?(facing(car.a)?"Sahi jagah! Ab BRAKE dabao":"Ulti side: gaadi ki naak bahar rakho"):bump>0?"Takkar! Dheere chalao":L.name)}
  if(hold>1){const s=3-crashes;if(s>(stars[n]||0)){stars[n]=s;save("park_stars",stars.join(""))}beep(660,.5,"square",1320,.12);menu("win")}
                              }
