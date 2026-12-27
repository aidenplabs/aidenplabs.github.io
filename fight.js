(()=>{
'use strict';
const $=s=>document.querySelector('#game '+s),cv=$('canvas'),c=cv.getContext('2d');
const start=$('#fightStart'),pause=$('#fightPause'),msg=$('.splash'),out=$('#points');
const ink='#141522',red='#ed361d',paper='#fff8dd',W=720,H=380,Y=305,unit=32,leg=60*unit;
const names=['VANCOUVER / CA','TOKYO / JP','CAIRO / EG','PARIS / FR','RIO / BR','SYDNEY / AU'];
const tau=Math.PI*2,clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x));
const hash=n=>Math.abs(Math.sin(n*78.243+93.23)*43758)%1;
let mode='idle',hp,best=0,t,last,frame,hero,cam,far,targets,next,number,dust,fallen,buffer,flash,hits;
const record='sidewalk.best.metres';
try{best=Math.max(0,parseInt(localStorage.getItem(record),10)||0)}catch{}
c.scale(2,2);
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function path(points,color,width=1,solid=false){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
 if(solid){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
}
const poly=(p,color)=>path(p,color,1,true);
function disc(x,y,r,color,ry=r){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fill()}
function label(str,x,y,size,color=ink,align='left'){
 c.textAlign=align;c.font='bold '+size+'px "Courier New",monospace';c.fillStyle=color;c.fillText(str,x,y)
}
function mix(a,b,f){
 return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join(',')+')'
}
function fade(y,end,a,b){
 const grad=c.createLinearGradient(0,y,0,end);grad.addColorStop(0,a);grad.addColorStop(1,b);return grad
}
const skyStops=[
 [0,[17,17,54],[73,64,130]],[5,[36,42,92],[216,112,119]],
 [7,[132,156,224],[255,209,146]],[11,[77,176,221],[213,240,235]],
 [16,[76,160,222],[255,231,179]],[18.4,[98,84,167],[255,149,83]],
 [20,[42,35,96],[187,82,122]],[22,[19,17,58],[78,65,143]],[24,[17,17,54],[73,64,130]]
];
function sky(hour,night){
 const k=skyStops.findIndex(v=>v[0]>hour),a=skyStops[k-1],b=skyStops[k];
 const f=(hour-a[0])/(b[0]-a[0]);
 box(0,0,W,Y,fade(0,245,mix(a[1],b[1],f),mix(a[2],b[2],f)));
 c.save();
 for(let i=0;i<66;i++){c.globalAlpha=night*(.64+.28*Math.sin(2*t+i));disc(hash(i)*W,hash(i+60)*197,i%5===0?1.5:.8,paper)}
 c.globalAlpha=1;
 for(const shift of [0,12]){
  const h=((hour+shift+18)%24)/12;
  if(h>1)continue;
  let x=50+620*h,y=239-166*Math.sin(h*Math.PI);
  const r=shift?22:37;
  for(let j=4;j>0;j--)disc(x,y,r+j*8,'#ffefd116');
  disc(x,y,r,shift?'#fff9e3':'#fff4b4')
 }
 c.globalAlpha=.48-night*.32;
 for(let i=0;i<8;i++){
  const x=((hash(i)*1000-t*(4+i*.62)-cam*.05)%1000+1000)%1000-130,y=46+hash(47+i)*125;
  disc(x,y,64,4,paper);disc(x+17,y-6,35,8,paper);disc(x-12,y-12,19,11,paper)
 }
 c.restore()
}
function skyline(city,night){
 const dark=mix([58,91,113],[31,29,67],night),mid=mix([104,145,159],[52,45,99],night);
 const rock=mix([103,137,150],[55,48,99],night);
 const light=mix([227,233,214],[255,192,88],night);
 const tile=city%names.length;
 const dx=cam*.19,farX=cam*.095;
 const offset=dx-city*leg*.19;
 c.save();
 if(tile===0||tile===4){
  for(let n=-2;n<7;n++){
   const x=n*174-farX%174,h=(tile===4?112:130)+38*Math.sin(n+Math.floor(farX/174));
   poly([[x-146,225],[x,h],[x+186,225]],rock);
   if(tile!==4)poly([[x-51,h+(225-h)*.35],[x,h],[x+61,h+(225-h)*.33],[x+14,h+13],[x+6,h+23],[x-14,h+15]],light)
  }
 }
 if(tile===1){
  const x=120-offset*.38;
  poly([[x-246,224],[x,76],[x+31,76],[x+271,224]],rock);
  poly([[x-57,110],[x,76],[x+31,76],[x+92,114],[x+47,100],[x+41,116],[x+11,98],[x-29,112],[x-21,101]],light)
 }
 if(tile===2){
  for(let i=0;i<3;i++){
   const x=296-offset*.5+i*195,y=105+i*28;
   poly([[x-139,244],[x,y],[x+139,244]],mix([232,166,85],[135,87,96],night));
   poly([[x-29,244],[x,y],[x+139,244]],mix([177,99,61],[75,56,86],night))
  }
 }
 if(tile===4){
  const x=418-offset*.47;
  disc(x,212,76,133,rock);disc(x+115,222,59,85,mid);
  path([[x-140,152],[x+330,64]],dark,1);
  const u=x+70+140*Math.sin(t*.3);box(u,152-(u-x+140)*88/470,3,11,ink);box(u-10,161-(u-x+140)*88/470,23,14,red)
 }
 for(let n=-1;n<23;n++){
  const i=n+Math.floor(dx/36),x=n*36-dx%36,y=236-hash(i)*([70,92,19,38,28,60][tile]);
  box(x,y,34,246-y,mid);box(x+24,y,11,246-y,dark);
  if(tile===3)poly([[x-2,y],[x+6,y-13],[x+29,y-13],[x+36,y]],dark);
  for(let j=0;j<7&&y+6+j*10<239;j++)for(let l=0;l<3;l++)
   if(hash(i*7+j*13+l)>.47)box(x+4+l*7,y+5+j*10,4,5,light)
 }
 if(tile===0){
  const x=485-offset*.8;
  box(x-6,86,12,156,dark);box(x-1,52,2,42,dark);
  disc(x,95,29,11,dark);box(x-25,92,50,4,light);
  disc(x-145,218,46,light);
  for(let j=-2;j<=2;j++){path([[x-145+j*17,231],[x-145+j*13,188],[x-145,172]],dark,2)}
  for(let j=0;j<3;j++)box(x-185,197+13*j,80,2,dark)
 }
 if(tile===1){
  const x=245-offset*.52;
  box(x-1,77,2,140,dark);
  for(let j=0;j<5;j++){
   const y=114+j*25,w=25+j*7;
   box(x-w*.56,y,w*1.12,23,'#9c352c');
   for(let b=-2;b<=2;b++)box(x+b*w*.2-2,y+5,5,11,light);
   poly([[x-w,y-5],[x-w*.68,y-2],[x,y-18],[x+w*.68,y-2],[x+w,y-5],[x+w*.8,y+3],[x-w*.8,y+3]],dark)
  }
 }
 if(tile===1||tile===3){
  const x=513-offset*.75,tower=tile===1?'#c83826':dark;
  for(const d of [-1,1]){
   path([[x,65],[x+d*13,159],[x+d*34,217],[x+d*61,249]],tower,8);
   path([[x,80],[x+d*6,150],[x+d*18,203],[x+d*44,246]],tower,3);
   for(let j=0;j<8;j++)path([[x+d*(7+j*2.6),126+j*12],[x-d*(7+j*2.6),138+j*12]],tower,2)
  }
  for(const [y,w] of [[112,30],[160,44],[208,84]]){
   box(x-w/2,y,w,8,tower);box(x-w/2,y,w,3,light);
   if(tile===1)box(x-w/2,y+3,w,7,paper)
  }
  box(x-1,43,2,28,tower);disc(x,45,3,red)
 }
 if(tile===5){
  const bx=136-offset*.75;
  for(let i=0;i<19;i++){
   const dx=i*16-144;box(bx+dx,118+dx*dx/217,2,105-dx*dx/217,dark);
  }
  c.strokeStyle=dark;c.lineWidth=8;c.beginPath();c.moveTo(bx-151,223);
  c.quadraticCurveTo(bx,14,bx+151,223);c.stroke();box(bx-168,219,350,10,dark)
  const x=430-offset*.62;
  for(let n=0;n<4;n++){
   const sx=x+n*42,h=[90,129,95,61][n];
   c.fillStyle=light;c.beginPath();c.moveTo(sx,244);c.lineTo(sx-37,244-h);
   c.quadraticCurveTo(sx+41,244-h*.8,sx+55,244);c.fill();
   poly([[sx-37,244-h],[sx+16,244],[sx-4,244]],mid)
  }
  box(x-30,235,221,9,dark)
 }
 box(0,242,W,45,tile===2?'#cf8857':dark);
 for(let n=0;n<38;n++)box(((hash(n)*800+t*8)%800)-54,244+hash(n+45)*33,14+hash(n)*31,1.6,light);
 c.restore()
}
function background(){
 const hour=(8+t/4)%24,night=clamp((.24-Math.sin((hour-6)*tau/24))*1.45);
 sky(hour,night);
 const pos=cam/leg,city=Math.floor(pos),f=clamp(((pos-city)-.75)*4);
 skyline(city,night);
 if(f>0){c.globalAlpha=f*f*(3-2*f);skyline(city+1,night);c.globalAlpha=1}
 const cold=mix([44,63,74],[18,16,40],night);
 box(0,262,W,5,cold);
 for(let j=0;j<=15;j++)box(j*52-(cam*.69)%52,266,4,21,cold);
 for(let j=-1;j<=2;j++){
  const post=j+Math.floor(cam*.69/406),x=130+j*406-cam*.69%406;
  const theme=Math.floor(((post*406+130-360)/.69+leg*.14)/leg+names.length)%names.length;
  if(theme===2||theme===4){
   path([[x,286],[x+11,225],[x+4,152]],cold,10);
   for(let n=0;n<8;n++){
    const a=n*.79+.08*Math.sin(t*2);
    const end=x+4+Math.cos(a)*58,top=148+Math.sin(a)*28;
    const leaf=mix(theme===2?[64,100,72]:[20,98,84],[32,52,64],night);
    c.fillStyle=leaf;c.beginPath();c.moveTo(x+4,152);
    c.quadraticCurveTo(end,top-30,end,top+10);
    c.quadraticCurveTo(end,top-8,x+4,152);c.fill()
   }
   continue
  }
  if(theme===1){
   box(x,96,6,187,cold);box(x-46,105,99,4,cold);
   for(const q of [-32,0,32]){
    const u=x+q+Math.sin(t*1.5+q)*2;
    path([[x+q,105],[u,135]],cold,2);
    disc(u,139,12,'#dc382b',17);disc(u,139,6,'#ff8d38',16);
    box(u-7,121,14,4,cold);box(u-7,153,14,4,cold);box(u-1,156,2,10,red)
   }
   continue
  }
  if(theme===3){
   box(x,135,5,150,cold);
   for(const q of [-24,0,24]){
    const y=q?132:117;
    path([[x+2,178],[x+q,y+16]],cold,4);
    poly([[x+q-10,y-6],[x+q+10,y-6],[x+q+6,y+15],[x+q-6,y+15]],paper);
    poly([[x+q-13,y-6],[x+q,y-16],[x+q+13,y-6]],cold)
   }
   continue
  }
  box(x,146,5,138,cold);path([[x+2,154],[x+21,129],[x+51,129]],cold,4);
  box(x+31,129,26,5,cold);box(x+33,134,22,3,paper);
  if(night){c.save();c.globalAlpha=night;poly([[x+32,137],[x+56,137],[x+92,302],[x-7,302]],fade(137,302,'#ffed9b85','#ffed9b05'));c.restore()}
 }
 box(0,282,W,9,cold);box(0,291,W,54,mix([249,237,210],[154,144,171],night));
 for(let j=0;j<=8;j++){
  const x=j*99-cam%99;
  path([[x,291],[x-20,345]],'#322a3940',1.2);
  box(x-7,330,51,4,paper)
 }
 box(0,345,W,35,ink);
 label(names[(city+(f>.5?1:0))%names.length],15,369,17,paper);
 const pad=x=>String(Math.floor(x)).padStart(2,'0');
 label(pad(hour)+':'+pad(hour%1*60),360,369,18,paper,'center');
 label('BEST '+Math.max(best,meters())+' m',705,369,17,paper,'right');
}
function limb(ax,ay,bx,by,len,bend,col,w){
 const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,k=bend*Math.sqrt(Math.max(0,len*len-L*L/4))/L;
 path([[ax,ay],[(ax+bx)/2-dy*k,(ay+by)/2+dx*k],[bx,by]],col,w);
}
function actor(x,d,phase,motion,power,kick,isHero,flinch=0,y=Y,spin=0){
 c.save();c.translate(x,y);c.scale(d,1);c.rotate(spin);
 const run=motion*(1-power),stride=Math.sin(phase)*run;
 const hip=power*12,wy=-43-run*4*Math.abs(stride)-Math.sin(t*4)*1.4,lean=5+run*4;
 const sx=lean+(kick?-11:22)*power-flinch*15,sy=wy-31+power*5,col=isHero?'#080911':'#3a2436';
 const legUp=kick?power:0,punch=kick?0:power;
 c.lineCap='round';c.lineJoin='round';
 for(const edge of [true,false]){
  const color=edge?'#fff8e9':col,w=edge?12:8;
  limb(hip,wy,-17*(1-run)-stride*29,-run*Math.max(0,Math.cos(phase)*20),26,-1,color,w);
  limb(hip,wy,18*(1-run)+stride*29+58*legUp,-run*Math.max(0,-Math.cos(phase)*20)-legUp*63,26,-1,color,w);
  path([[hip,wy],[sx,sy]],color,w+3);
  limb(sx,sy,sx+5-22*stride-19*legUp,sy+9+8*run,16,1,color,w-1);
  limb(sx,sy,sx+21+stride*9+35*punch,sy-6+14*run,17,1,color,w-1);
  disc(sx+2,sy-17,edge?16:14,color);
 }
 if(isHero){
  path([[sx+13,sy-21],[sx-14,sy-21],[sx-30,sy-16+4*Math.sin(t*9)],[sx-39,sy-19]],red,5);
  path([[sx-11,sy-20],[sx-28,sy-9]],red,3);
  box(sx+7,sy-18,6,3,paper);
  if(power>.45){
   c.beginPath();c.arc(0,-57,82,kick?-.13:-.62,kick ? .43 : -.18);c.strokeStyle=paper;c.lineWidth=4;c.stroke()
  }
 }else box(sx+5,sy-17,10,4,'#ffe762');
 c.restore()
}
const meters=()=>Math.floor(far/unit);
const screen=x=>x-cam+288;
function paint(){
 background();
 for(const f of targets){
  const x=screen(f.x);
  disc(x,Y+3,22,'#16112e44',4);
  actor(x,f.d,f.phase,f.ready>0?0:1,clamp((f.ready-.20)/.12),false,false);
  if(f.ready===0&&Math.abs(f.x-hero.x)<136){
   poly([[x-9,169],[x+9,169],[x,180]],'#ffec3a')
  }else if(f.ready>0){
   disc(x,175,13,'#a52012');label('!',x,182,21,paper,'center')
  }
 }
 for(const f of fallen)actor(screen(f.x),f.d,1,0,0,false,false,1,f.y,f.time*9);
 const x=screen(hero.x),elapsed=hero.attack;
 const power=elapsed<0?0:clamp(Math.min(elapsed/.1,(.31-elapsed)/.16));
 disc(x,Y+3,26,'#16112e55',5);
 if(hero.inv<.7||Math.sin(t*40)>0)actor(x,hero.d,hero.phase,hero.walk,power,hero.kick,true,clamp((hero.inv-.66)*5));
 const tip=x+hero.d*33;
 poly([[tip,313],[tip-hero.d*12,307],[tip-hero.d*12,319]],red);
 for(const s of dust)path([[screen(s.x),s.y],[screen(s.x+s.vx*.035),s.y+s.vy*.035]],s.color,3);
 box(12,12,142,35,ink);label(meters()+' m',24,37,23,paper);
 box(564,12,144,35,ink);
 for(let j=0;j<3;j++)box(576+42*j,22,35,15,j<hp?'#ff553d':'#4b4558');
 if(flash>0)box(0,0,W,5,red)
}
const keys=new Map();
function direction(){let dir=0;for(const d of keys.values())dir=d;return dir}
function arrows(){
 for(const b of document.querySelectorAll('[data-side]'))b.classList.toggle('held',+b.dataset.side===direction())
}
function attack(){
 if(mode!=='live')return;
 if(hero.attack>=0){if(hero.attack>.17)buffer=.17;return}
 hero.d=direction()||hero.d;hero.turn=0;hero.kick=Math.random()<.5;hero.attack=0
}
function control(key,d){
 if(mode!=='live')return;
 keys.set(key,d);
 if(hero.attack<0)hero.d=d;
 else hero.turn=d;
 arrows()
}
function release(key){if(keys.delete(key))arrows()}
function burst(x){
 for(let i=0;i<13;i++)dust.push({x,y:Y-69,vx:Math.random()*470-235,vy:Math.random()*370-275,time:0,color:i%2?red:paper});
}
function update(){
 const s=meters()+' m / '+hits+' KO';
 if(out.textContent!==s)out.textContent=s;
 pause.disabled=mode!=='live'&&mode!=='pause';pause.textContent=mode==='pause'?'Resume':'Pause'
}
function save(){if(meters()<=best)return;best=meters();try{localStorage.setItem(record,String(best))}catch{}}
function reset(){
 t=cam=far=hits=flash=buffer=number=0;hp=3;next=.55;
 hero={x:0,d:1,walk:0,phase:0,attack:-1,kick:false,inv:0};
 targets=[];fallen=[];dust=[];
}
function stop(done){
 if(mode!=='live')return;
 cancelAnimationFrame(frame);mode=done?'end':'pause';
 keys.clear();arrows();buffer=0;save();
 $('.splash h2').textContent=done?'Game over':'Paused';
 $('.splash p').textContent=meters()+' m / '+hits+' KO / Best '+best+' m';
 start.textContent=done?'Play again':'Resume';msg.hidden=false;update()
}
function tick(dt){
 t+=dt;hero.inv-=dt;flash-=dt;buffer-=dt;
 const dir=direction(),level=clamp(meters()/320);
 if(hero.attack<0){
  hero.d=dir||hero.turn||hero.d;hero.turn=0;
  if(buffer>0){buffer=0;attack()}
 }
 const move=dir*(hero.attack<0 ? 1 : dir===hero.d ? .43 : 0);
 hero.walk+=clamp(Math.abs(move)-hero.walk,-dt*12,dt*12);
 hero.phase+=Math.abs(move)*dt*15;
 const was=hero.x;
 hero.x=clamp(hero.x+move*dt*184,Math.max(0,far-270),Infinity);
 if(t>=next&&targets.length<5){
  const d=number===0?1:number===1?-1:(number%4===3?-1:Math.random()<.68?1:-1);
  const x=cam+(d===1?456:-315);
  if(!targets.some(f=>Math.abs(f.x-x)<109)){
   targets.push({x,d:-d,phase:0,ready:0});
   number++;next=t+1.74-level*.92+Math.random()*.46
  }
 }
 if(hero.attack>=0){
  hero.attack+=dt;
  if(hero.attack>=.06&&hero.attack<.218){
   for(let i=targets.length-1;i>=0;i--){
    const f=targets[i],dist=(f.x-hero.x)*hero.d;
    if(dist<0||dist>96)continue;
    targets.splice(i,1);hits++;
    burst(f.x);fallen.push({x:f.x,y:Y,d:hero.d,time:0})
   }
  }
  if(hero.attack>=.34)hero.attack=-1
 }
 for(const f of targets){
  const sign=f.x>=was?1:-1;
  f.d=-sign;
  let gap=(f.x-hero.x)*sign;
  if(gap<46){hero.x=f.x-sign*46;gap=46}
  if(gap>76)f.ready=0;
  if(gap>54&&f.ready===0){
   const speed=(sign<0?252:91)+level*48;
   const step=Math.min(gap-54,speed*dt);
   const space=targets.reduce((available,other)=>{
    const lead=sign*(f.x-other.x);
    return lead>0&&lead<gap?Math.min(available,Math.max(0,lead-66)):available
   },step);
   f.x-=sign*space;f.phase+=space/16;
  }else{
   f.ready+=dt;
   if(f.ready>=.34){
    if(hero.inv<=0){hp--;hero.inv=.9;flash=.21;burst(hero.x)}
    f.x+=sign*72;f.ready=0;
    for(const other of targets){
     if(other!==f&&(other.x-hero.x)*sign>0&&Math.abs(other.x-f.x)<66)other.x=f.x+66*sign
    }
   }
  }
 }
 hero.x=Math.max(0,hero.x);
 far=Math.max(far,hero.x);
 cam+=(hero.x-cam)*(1-Math.exp(-6*dt));
 for(const s of dust){s.time+=dt;s.x+=s.vx*dt;s.vy+=dt*460;s.y+=s.vy*dt}
 dust=dust.filter(s=>s.time<.23);
 for(const f of fallen){f.time+=dt;f.x+=dt*f.d*430;f.y+=dt*(1550*f.time-590)}
 fallen=fallen.filter(f=>f.time<1)
}
function run(now){
 if(mode!=='live')return;
 let dt=Math.min((now-last)/1000,.08);last=now;
 while(dt>0&&hp>0){const step=Math.min(dt,1/100);tick(step);dt-=step}
 paint();if(hp<=0){stop(true);return}
 if(out.dataset.h!==hits+'-'+meters()){update();out.dataset.h=hits+'-'+meters()}
 frame=requestAnimationFrame(run)
}
start.onclick=()=>{
 if(mode==='live')return;
 if(mode!=='pause')reset();
 mode='live';msg.hidden=true;update();last=performance.now();frame=requestAnimationFrame(run);
};
pause.onclick=()=>mode==='live'?stop(false):start.click();
for(const b of document.querySelectorAll('#game .fightPad button')){
 b.onpointerdown=e=>{
  if(e.button!==0)return;
  e.preventDefault();b.setPointerCapture(e.pointerId);
  if(b.dataset.side)control(e.pointerId,+b.dataset.side);else attack();
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId);
 b.oncontextmenu=e=>e.preventDefault();
 b.onclick=e=>{if(!e.detail&&mode==='live'){if(b.dataset.side)hero.d=+b.dataset.side;else attack()}}
}
window.addEventListener('keydown',e=>{
 if(location.hash!=='#game'||mode!=='live'||document.querySelector('dialog[open]'))return;
 if(e.key==='Escape')stop(false);
 if(['ArrowLeft','ArrowRight',' '].includes(e.key)){
  e.preventDefault();if(e.repeat)return;
  if(e.key===' ')attack();else control(e.key,e.key==='ArrowLeft'?-1:1)
 }
});
window.addEventListener('keyup',e=>release(e.key));
for(const event of ['blur','hashchange','pagehide'])window.addEventListener(event,()=>stop(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(false)});
document.querySelector('#song').addEventListener('click',()=>stop(false));
reset();update();paint();
})();
