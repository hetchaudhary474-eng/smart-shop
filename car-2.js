function box(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill()}
function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function text(s,x,y,size,c){g.fillStyle=c;g.font="800 "+size+"px system-ui";g.textAlign="center";g.textBaseline="middle";g.fillText(s,x,y)}
function drawCar(x,y,a,c,turn=0){
  g.save();g.translate(x,y);g.rotate(a);
  box(-29,-15,64,38,10,"rgba(0,0,0,.3)");
  for(const wy of [-19,19]){box(-24,wy-4,14,8,3,"#05060a");g.save();g.translate(19,wy);g.rotate(turn);box(-7,-4,14,8,3,"#05060a");g.restore()}
  box(-32,-18,64,36,10,c);box(4,-14,13,28,4,"#17202e");box(-23,-14,8,28,3,"#17202e");
  for(const s of [-15,7]){box(27,s,5,8,2,"#fff4b8");box(-32,s,5,8,2,gear<0&&turn!==0?"#fff":"#d3222a")}
  g.restore()
}
// khadi building: chhat gaadi se door khisakti hai, to deewar dikhti hai
function building(r){
  const px=v=>v+(v-car.x)*r.z, py=v=>v+(v-car.y)*r.z, x2=r.x+r.w, y2=r.y+r.h;
  const wall=(ax,ay,bx,by,shade)=>{
    g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.lineTo(px(bx),py(by));g.lineTo(px(ax),py(ay));g.closePath();
    g.fillStyle=r.c;g.fill();g.fillStyle="rgba(0,0,0,"+shade+")";g.fill();
    const tall=Math.hypot(px(ax)-ax,py(ay)-ay);if(tall<8)return;
    g.strokeStyle="#dff1ff";g.lineWidth=Math.min(7,tall*.16);g.setLineDash([12,11]);
    for(const t of [.3,.7]){g.beginPath();g.moveTo(ax+(px(ax)-ax)*t,ay+(py(ay)-ay)*t);g.lineTo(bx+(px(bx)-bx)*t,by+(py(by)-by)*t);g.stroke()}
    g.setLineDash([])
  };
  if(car.y<r.y)wall(r.x,r.y,x2,r.y,.3);
  if(car.y>y2)wall(r.x,y2,x2,y2,.45);
  if(car.x<r.x)wall(r.x,r.y,r.x,y2,.38);
  if(car.x>x2)wall(x2,r.y,x2,y2,.22);
  const x=px(r.x),y=py(r.y),w=r.w*(1+r.z),h=r.h*(1+r.z);
  box(x,y,w,h,3,r.c);
  if(r.shop){box(x+8,y+8,w-16,h-16,8,"#fff6dc");text("SMART SHOP 🪁",x+w/2,y+h/2,32,"#a3241f");return}
  box(x+9,y+9,w-18,h-18,3,"rgba(255,255,255,.25)");
  if(h>60){dot(x+w*.7,y+h*.3,13,"#232936");dot(x+w*.7,y+h*.3,6,"#4a505c");box(x+w*.18,y+h*.58,24,18,3,"rgba(0,0,0,.25)")}
}
function draw(){
  const k=cv.width/VW, cx=Math.max(0,Math.min(SIZE-VW,car.x-VW/2)), cy=Math.max(0,Math.min(SIZE-VH,car.y-VH/2)), s=L.spot;
  g.setTransform(k,0,0,k,-cx*k,-cy*k);
  g.fillStyle="#b3ad9f";g.fillRect(0,0,SIZE,SIZE);
  g.fillStyle="#4a505c";for(const r of ROADS){g.fillRect(r-RW/2,0,RW,SIZE);g.fillRect(0,r-RW/2,SIZE,RW)}
  g.strokeStyle="#ffc928";g.lineWidth=4;g.setLineDash([30,26]);
  for(const r of ROADS){g.beginPath();g.moveTo(r,0);g.lineTo(r,SIZE);g.moveTo(0,r);g.lineTo(SIZE,r);g.stroke()}
  g.setLineDash([]);g.fillStyle="#4a505c";for(const a of ROADS)for(const b of ROADS)g.fillRect(a-RW/2,b-RW/2,RW,RW);
  for(const o of lots){g.fillStyle="#5b6270";g.fillRect(o.x,o.y,330,330);g.fillStyle="#e8e6df";for(let i=0;i<6;i++)for(const y of [8,234])g.fillRect(o.x+13.5+i*60,o.y+y,3,88);text("P",o.x+165,o.y+165,60,"rgba(255,255,255,.18)")}
  for(const [x,y] of trees){box(x-48,y-48,96,96,8,"#6fb26b");dot(x+6,y+8,30,"rgba(0,0,0,.2)");dot(x,y,30,"#2f7d46");dot(x-8,y-8,14,"#45a15d")}
  for(const r of [...solid,...L.walls])if(r.wall)box(r.x,r.y,r.w,r.h,3,"#c9ced8");
  const green=inside(car.x,car.y,car.a)&&facing(car.a);
  g.fillStyle=green?"rgba(60,230,120,.75)":"rgba(60,230,120,.3)";g.fillRect(s.x-s.w/2,s.y-s.h/2,s.w,s.h);
  g.strokeStyle="#7dffae";g.lineWidth=3;g.setLineDash([10,6]);g.strokeRect(s.x-s.w/2,s.y-s.h/2,s.w,s.h);g.setLineDash([]);
  if(L.face===undefined)text("P",s.x,s.y,34,"#fff");
  else{g.save();g.translate(s.x,s.y);g.rotate(L.face);text("➜",0,0,40,"#fff");g.restore()}
  L.parked.forEach((c,i)=>drawCar(c.x,c.y,c.a,["#e8e6df","#9b6bff","#ff8a3d","#35c3d6","#8d96a8"][(i+n)%5]));
  for(const r of L.cones){dot(r.x+9,r.y+9,12,"#ff7a1a");dot(r.x+9,r.y+9,7,"#fff");dot(r.x+9,r.y+9,3,"#ff7a1a")}
  drawCar(car.x,car.y,car.a,"#ff3d33",wheel/135*.62||1e-6);
  const far=r=>Math.hypot(r.x+r.w/2-car.x,r.y+r.h/2-car.y);
  solid.filter(r=>r.z&&r.x<cx+VW+100&&r.x+r.w>cx-100&&r.y<cy+VH+100&&r.y+r.h>cy-100).sort((a,b)=>far(b)-far(a)).forEach(building);
  if(Math.hypot(s.x-car.x,s.y-car.y)>170){g.save();g.translate(car.x,car.y);g.rotate(Math.atan2(s.y-car.y,s.x-car.x));g.fillStyle="#ffc928";g.strokeStyle="#10131a";g.lineWidth=4;g.beginPath();g.moveTo(94,0);g.lineTo(62,-20);g.lineTo(62,20);g.closePath();g.stroke();g.fill();g.restore()}
  // chhota map, parking ke paas chhup jata hai
  if(Math.hypot(s.x-car.x,s.y-car.y)<260)return;
  const m=84/SIZE,d=cv.width/cv.clientWidth;g.setTransform(d,0,0,d,cv.width-97*d,13*d);
  box(-5,-5,94,94,10,"rgba(10,12,18,.8)");g.fillStyle="#7d8594";for(const r of ROADS){g.fillRect(r*m-1.5,0,3,84);g.fillRect(0,r*m-1.5,84,3)}
  dot(s.x*m,s.y*m,5,"#3ce678");dot(car.x*m,car.y*m,3.5,"#fff")
}
function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;if(state==="play")update(dt);$("wheel").firstElementChild.style.transform="rotate("+wheel+"deg)";$("wheel").setAttribute("aria-valuenow",Math.round(wheel));draw();requestAnimationFrame(loop)}

// steering: ungli se gol ghumao
const wh=$("wheel"), ang=e=>{const r=wh.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
wh.addEventListener("pointerdown",e=>{e.preventDefault();wh.setPointerCapture(e.pointerId);grab={id:e.pointerId,a:ang(e)}});
wh.addEventListener("pointermove",e=>{if(!grab||e.pointerId!==grab.id)return;const a=ang(e),d=((a-grab.a+540)%360)-180;grab.a=a;wheel=Math.max(-135,Math.min(135,wheel+d))});
for(const t of ["pointerup","pointercancel"])wh.addEventListener(t,e=>{if(grab&&e.pointerId===grab.id)grab=null});
for(const id of ["gas","brake"]){const b=$(id),set=v=>{if(id==="gas")gas=v;else brake=v;b.classList.toggle("on",!!v)};
  b.addEventListener("pointerdown",e=>{e.preventDefault();set(1)});
  for(const t of ["pointerup","pointercancel","pointerleave"])b.addEventListener(t,()=>set(0))}
$("gear").addEventListener("pointerdown",e=>{e.preventDefault();setGear(-gear);beep(300,.08)});
$("gear").addEventListener("click",e=>{if(!e.detail)setGear(-gear)});
addEventListener("contextmenu",e=>e.preventDefault());
for(const [t,v] of [["keydown",1],["keyup",0]])addEventListener(t,e=>{const k=e.key;if(k==="ArrowUp")gas=v;else if(k==="ArrowDown")brake=v;else if(k==="ArrowLeft"||k==="ArrowRight"){grab=v?{id:-1}:null;if(v)wheel=Math.max(-135,Math.min(135,wheel+(k==="ArrowLeft"?-15:15)))}else if(k==="r"&&v)setGear(-gear);else return;e.preventDefault()});
$("go").onclick=()=>{if(state!=="pause")setup(state==="win"?(n+1)%LEVELS.length:n);play()};
$("list").onclick=()=>menu("levels");
$("pause").onclick=()=>{if(state==="play")menu("pause")};
$("sound").onclick=()=>{mute=!mute;save("park_mute",mute?"1":"0");hud()};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&state==="play")menu("pause")});
new ResizeObserver(fit).observe($("wrap"));
setup(n);fit();hud();say("Level chuno");menu("levels");requestAnimationFrame(loop);
    
