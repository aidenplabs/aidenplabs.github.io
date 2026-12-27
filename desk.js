(()=>{
const $=s=>document.querySelector(s);
const drawings={
 email:'<path fill="#fffadc" d="M1 3h16v11H1z"/><path d="m1 4 8 6 8-6M1 14l6-6m10 6-6-6"/>',
 pdf:'<path fill="#fff" d="M3 1h8l4 4v11H3z"/><path d="M11 1v4h4"/><path stroke="#d00" stroke-width="2" d="M1 9h12M1 12h8"/>',
 game:'<path fill="#ddd" d="M3 4h12l2 3v7h-3l-3-3H7l-3 3H1V7z"/><path stroke-width="2" d="M3 8h5M5.5 5.5v5"/><circle fill="red" cx="14" cy="7" r="1.3"/><circle fill="#36f" cx="11" cy="9" r="1"/>',
 notes:'<path fill="#fff8ad" d="M2 2h14v10l-4 4H2z"/><path d="M4 6h9M4 9h7m1 7v-4h4"/><path stroke-width="2" stroke="#000099" d="M6 0v4m6-4v4"/>',
 code:'<path fill="#fff" d="M1 2h16v13H1z"/><path fill="#222" d="M2 5h14v9H2z"/><path stroke="#8aff76" d="m4 7 3 2-3 2m4 1h4"/>',
 web:'<circle fill="#77d4ff" cx="9" cy="8" r="7.2"/><ellipse cx="9" cy="8" rx="3" ry="7.2"/><path d="M2 8h14M3 4h12M3 12h12"/>'
};
for(const a of document.querySelectorAll('#home nav a,.actions a,.actions button,#projects td a')){
 if(a.querySelector('svg'))continue;
 const t=a.textContent.toLowerCase(),k=t.includes('mail')?'email':/pdf|résumé/.test(t)?'pdf':t==='game'?'game':t.includes('note')?'notes':t.includes('github')?'code':'web';
 a.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" class="glyph" viewBox="0 0 18 17" stroke="#181818" stroke-linejoin="round" fill="none">'+drawings[k]+'</svg>');
}
const phone=$('.phone'),large=document.createElement('dialog');
large.id='fullshot';large.setAttribute('aria-label','Enlarged screenshot');
large.innerHTML='<img alt=""><button class="key">Close ×</button>';
document.body.append(large);
large.onclick=()=>large.close();
phone.title='Enlarge screenshot';
const zoom=document.createElement('button');zoom.textContent='[enlarge]';zoom.className='enlarge';zoom.onclick=()=>phone.click();$('.flow figcaption').append(zoom);
phone.setAttribute('aria-label','Enlarge screenshot. Use arrow keys to browse.');
phone.setAttribute('role','button');
phone.onclick=()=>{
 const img=$('.slide:not([hidden]) img');
 large.firstChild.src=img.src;large.firstChild.alt=img.alt;large.showModal();
};
phone.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();phone.click()}});
function report(panel,heading,message,state=''){
 panel.dataset.state=state;
 const b=document.createElement('b');b.textContent=heading;
 panel.replaceChildren(b,message);
}
const flags=[...document.querySelectorAll('.scanner input')],result=$('.scanner .readout');
function ready(){report(result,'Ready to scan','Change either setting, then run the check.')}
flags.forEach(f=>f.onchange=ready);
$('#preflight .reset').onclick=()=>{flags.forEach(f=>f.checked=true);ready()};
$('.scanner .run').onclick=()=>{
 if(flags[0].checked)report(result,'Release blocked','Remove the key from the browser bundle.'+(flags[1].checked?' 1 review pending.':''),'bad');
 else if(flags[1].checked)report(result,'Review needed','Check who can access this route.');
 else report(result,'Checks passed','No issues in this sample.','good');
};
ready();

const rules=$('.rules .readout'),holders=$('.steppers');
holders.innerHTML='<label>Min <input type="number" min="1" max="99" value="8"></label><label>Max <input type="number" min="1" max="99" value="2"></label>';
const [min,max]=holders.querySelectorAll('input');
function setup(){
 $('.rooms').hidden=true;$('.setup').hidden=false;
 report(rules,'Load a rules file','Try loading these player limits.');
}
function fix(){
 min.value=2;max.value=6;setup();$('.rules .run').focus();
}
$('.rules .run').onclick=()=>{
 if(![min,max].every(i=>i.value&&i.validity.valid)){report(rules,'Invalid limit','Choose whole numbers from 1 to 99.','bad');return}
 if(+min.value>+max.value){
  report(rules,'Game rejected','Minimum exceeds maximum. ','bad');
  const btn=document.createElement('button');btn.className='key';btn.textContent='Fix limits';btn.onclick=fix;rules.append(btn);return;
 }
 report(rules,'Rules loaded',min.value+'–'+max.value+' players. Two rooms share these rules.','good');
 $('.rooms').hidden=false;$('.setup').hidden=true;
 $('.scoreRow').replaceChildren();
 for(const letter of ['A','B']){
  const b=document.createElement('button');b.className='key';b.innerHTML='Room '+letter+'<strong>0</strong> +1 point';
  let points=0;
  b.onclick=()=>{b.querySelector('strong').textContent=++points;report(rules,'Room '+letter+' scored','Only this match changed. Both use the same rules.','good')};
  $('.scoreRow').append(b);
 }
};
$('.edit').onclick=setup;
$('#engine .reset').onclick=()=>{min.value=8;max.value=2;setup()};
setup();

const lamp=$('.lamp'),log=$('.raceLog'),drop=$('.drop');
let phase,timer,green,away;
function light(p,t,info){
 clearTimeout(timer);phase=p;
 if(p==='ready')delete lamp.dataset.light;else lamp.dataset.light=p;
 lamp.querySelector('strong').textContent=t;lamp.setAttribute('aria-label',t);
 log.textContent=info;
}
function reset(){
 away=false;drop.disabled=false;drop.nextElementSibling.textContent='3 players / demo';
 light('ready','Start round','Wait for green, then tap the panel.');
}
drop.onclick=()=>{
 away=true;drop.disabled=true;drop.nextElementSibling.textContent='2 players / demo';
 log.textContent=phase==='ready'?'Sam left. You and Lee can still play.':'Sam left. The round continues.';
};
lamp.onclick=()=>{
 if(phase==='ready'){
  light('hold','Wait…','Tap as soon as the panel turns green.');
  timer=setTimeout(()=>{green=performance.now();light('go','Tap!',away?'You vs Lee':'You vs Lee and Sam')},1000+Math.random()*1850);
 }else if(phase==='hold')light('ready','Retry','Too early! Wait for green.');
 else{
  const ms=Math.round(performance.now()-green);
  light('ready','Again', 'You '+ms+' ms · Lee 326 ms'+(away?' · Sam left':' · Sam 412 ms')+(ms<326?' · You win!':''));
 }
};
$('#rush .reset').onclick=reset;
window.addEventListener('hashchange',()=>{if(location.hash!=='#rush')reset()});
reset();
})();
