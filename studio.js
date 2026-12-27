const tracks=[{"id": "P01", "title": "Glass Hours", "genre": "Dub house", "seconds": 47.46}, {"id": "P02", "title": "Brushed Steel", "genre": "Minimal house", "seconds": 45.0}, {"id": "P03", "title": "Paper Walls", "genre": "Piano house", "seconds": 65.0}, {"id": "P04", "title": "Violet Index", "genre": "Minimal house", "seconds": 48.0}, {"id": "P05", "title": "Soft Focus", "genre": "Deep house", "seconds": 57.0}];
(()=>{
 const pages=['home','projects','campus','trymydays','preflight','engine','rush','about','writing','game'];
 const works=pages.slice(2,7);
 const labels=['Home','Projects',...works.map(id=>byId(id).querySelector('h3').textContent),'About','Writing','Game'];
 function navigate(){
  let id=location.hash.slice(1)||'home';
  if(id==='work')id='projects';
  if(!pages.includes(id))id='home';
  const n=pages.indexOf(id);
  document.querySelector('dialog[open]')?.close();
  document.documentElement.dataset.page=id;
  for(const name of pages)byId(name).hidden=id!==name;
  byId('work').hidden=!works.includes(id);
  byId('bar').hidden=!n||id==='projects';
  byId('indexlink').hidden=n===1;
  byId('location').textContent=labels[n];
  byId('earlier').href='#'+pages[n-1];byId('later').href='#'+(pages[n+1]||'projects');
  byId('earlier').textContent=n===1?'Home':'Prev';
  byId('later').textContent=n===1?'First project':n===pages.length-1?'Index':'Next';
  const dock=n?byId('main'):byId('deckslot');
  if(byId('deckbar').parentNode!==dock)dock.append(byId('deckbar'));
  document.title=n?labels[n]+' — Aiden Park':'Aiden Park — Vancouver';
  document.querySelector('#bar .pair').hidden=id==='about'||id==='game';
  byId('main').focus({preventScroll:true});scrollTo(0,0);
 }
 window.addEventListener('hashchange',navigate);navigate();
 // A direct hash URL can scroll to the article after the first layout.
 window.addEventListener('load',()=>requestAnimationFrame(()=>scrollTo(0,0)),{once:true});
 const shots=['SFU Burnaby','Extra ice','NA Miata','COYS','Me and the boys in 30 years.'];
 let pic=0,down;
 const photo=byId('still'),sheet=photo.parentElement;
 function step(n){
  pic=(pic+n+shots.length)%shots.length;
  photo.src='images/roll'+pic+'.png';photo.alt=shots[pic];
  const format=n=>String(n).padStart(2,'0');
  byId('where').textContent=shots[pic];
  byId('photoCount').textContent=format(pic+1)+' / '+format(shots.length);
  sheet.setAttribute('aria-label','Photo '+(pic+1)+' of '+shots.length+'. Next photograph');
 }
 byId('beforePic').onclick=()=>step(-1);
 byId('afterPic').onclick=()=>step(1);
 sheet.onclick=()=>step(1);
 sheet.ontouchstart=e=>down=e.touches.length===1?e.touches[0]:null;
 sheet.ontouchcancel=()=>down=null;
 sheet.ontouchend=e=>{
  if(!down)return;
  const t=e.changedTouches[0],dx=t.clientX-down.clientX;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(t.clientY-down.clientY)){if(e.cancelable)e.preventDefault();step(dx<0?1:-1)}
  down=null;
 };
 window.addEventListener('keydown',e=>{
  if(location.hash==='#projects'&&!document.querySelector('dialog[open]')&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();step(e.key==='ArrowLeft'?-1:1)
  }
 });
 step(0);
 const audio=byId('audio'),play=byId('listen'),song=byId('song');
 let track=0;
 function select(index,autoplay){
  track=index%tracks.length;
  const t=tracks[track];song.textContent=t.title+'.mp3';song.title='Open playlist';
  audio.src='mixes/'+t.id+'.mp3';
  byId('timer').textContent='00:00';
  [...byId('tracks').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===track));
  if(autoplay)startAudio();
 }
 function startAudio(){audio.play().catch(e=>{if(e.name!=='AbortError')play.textContent='Retry'})}
 tracks.forEach((t,i)=>{
  const button=document.createElement('button');
  button.innerHTML='<img src="mixes/'+t.id+'.webp" alt=""><span>'+t.title+'<small>'+t.genre+'</small></span>';
  button.onclick=()=>{select(i,true);byId('playlist').close()};
  byId('tracks').append(button);
 });
 audio.onplay=()=>play.textContent='Ⅱ Pause';audio.onpause=()=>play.textContent='▶ Play';
 play.onclick=()=>audio.paused?startAudio():audio.pause();
 audio.ontimeupdate=()=>byId('timer').textContent=new Date(Math.round(audio.currentTime)*1000).toISOString().slice(14,19);
 byId('volume').oninput=e=>audio.volume=e.target.value/100;audio.volume=.6;
 byId('advance').onclick=audio.onended=()=>select(track+1,true);
 select(0,false);
 const phone=document.querySelector('.phone');
 const frames=[...phone.children],names=['Explore','Seawall sunset run','Sync / Sunset run','Chill / Café reset','Profile'];
 let index=0,touch;
 const controls=frames.map((frame,i)=>{
  const pick=document.createElement('button');pick.textContent='['+(i+1)+']';
  pick.setAttribute('aria-label','Screen '+(i+1)+', '+names[i]);
  pick.onclick=()=>show(i);byId('pages').append(pick);
  return pick;
 });
 function show(n){
  index=(n+frames.length)%frames.length;
  frames.forEach((frame,i)=>{
   frame.hidden=index!==i;
   controls[i].setAttribute('aria-current',String(i===index));
  });
  byId('caption').textContent=names[index];
 }
 phone.ontouchstart=e=>{touch=e.touches[0]};
 phone.ontouchend=e=>{
  if(!touch)return;
  const end=e.changedTouches[0],dx=end.clientX-touch.clientX;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(end.clientY-touch.clientY)){if(e.cancelable)e.preventDefault();show(index+(dx<0?1:-1))}
  touch=null;
 };
 phone.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}
 };
 document.querySelector('.prev').onclick=()=>show(index-1);
 document.querySelector('.next').onclick=()=>show(index+1);
 show(0);
})();

(()=>{
 const map=document.querySelector('#campus .map'),lineup=map.querySelector('.players');
 const walkers=Array.from({length:5},(_,n)=>{
  const cut=document.createElement('div'),sprite=document.createElement('div'),art=lineup.cloneNode();
  sprite.setAttribute('aria-hidden','true');
  sprite.className='walker'+(n===2?' chosen':'');
  cut.className='cutout';
  art.className='';
  art.style.transform='translateX(-'+(n*20)+'%)';
  cut.append(art);sprite.append(cut);
  sprite.style.left=(24+n*10.4)+'%';
  map.append(sprite);return sprite;
 });
 lineup.remove();
 const me=walkers[2],art=me.querySelector('.cutout');
 const hit=map.querySelector('#season');
 hit.tabIndex=0;
 hit.setAttribute('aria-describedby','mapTip');
 const place=(x,y)=>{
  const w=map.clientWidth,h=map.clientHeight,pw=me.offsetWidth,ph=me.offsetHeight;
  const cur=me.getBoundingClientRect(),bounds=map.getBoundingClientRect();
  const targetX=Math.max(pw*.5,Math.min(x,w-pw*.5)),targetY=Math.max(ph+5,Math.min(y,h-4));
  const dx=cur.left-bounds.left-(targetX-pw*.5),dy=cur.bottom-bounds.top-targetY;
  me.getAnimations().forEach(a=>a.cancel());art.getAnimations().forEach(a=>a.cancel());
  me.style.left=(targetX-pw*.5)*100/w+'%';me.style.bottom=(h-targetY)*100/h+'%';
  if(reduced.matches||paused)return;
  const duration=Math.min(1500,Math.hypot(dx,dy)*2.75);
  me.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration,easing:'ease-out'});
  art.animate([{transform:'translateY(0)'},{transform:'translateY(-3px)'},{transform:'translateY(0)'}],{duration:160,iterations:Math.max(1,Math.round(duration/160))})
 };
 hit.addEventListener('click',e=>{const rect=map.getBoundingClientRect();place(e.clientX-rect.left,e.clientY-rect.top)});
 hit.addEventListener('keydown',e=>{
  const move={ArrowUp:[0,-30],ArrowDown:[0,30],ArrowLeft:[-30,0],ArrowRight:[30,0]}[e.key];
  if(move){e.preventDefault();place(me.offsetLeft+me.offsetWidth/2+move[0],me.offsetTop+me.offsetHeight+move[1])}
 });
 document.getElementById('mapTip').textContent=matchMedia('(pointer: coarse)').matches?'Tap the map to move your player.':'Click the map or use the arrow keys to move.';
})();
