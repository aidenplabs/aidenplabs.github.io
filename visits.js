// Only allowlisted page and action names leave the browser. No cross-site cookies.
(()=>{
 if(location.origin!=='https://aidenplabs.github.io'||window.top!==window||
    navigator.globalPrivacyControl||navigator.doNotTrack==='1'||!crypto.randomUUID)return;
 const endpoint='https://stilloncampus.com/api/portfolio';
 const pages=['home','projects','campus','trymydays','preflight','engine','rush','about','writing','game'];
 const current=()=>pages.includes(document.documentElement.dataset.page)?document.documentElement.dataset.page:'home';
 function source(){
  let h='';
  try{h=new URL(document.referrer).hostname}catch{return 'direct'}
  for(const site of ['linkedin','github','instagram','reddit','facebook','bing'])
   if(h===site+'.com'||h.endsWith('.'+site+'.com'))return site;
  if(/^(www\.)?google\.[a-z.]+$/.test(h))return 'google';
  return h==='lnkd.in'?'linkedin':'other'
 }
 function browser(){
  const key='ap.browser.v1',now=Date.now();
  let entry;
  try{entry=JSON.parse(localStorage.getItem(key))}catch{}
  if(entry?.expires>now&&/^[a-f0-9-]{36}$/.test(entry.id))return entry.id;
  const id=crypto.randomUUID();
  try{localStorage.setItem(key,JSON.stringify({id,expires:now+30*86400000}))}catch{}
  return id
 }
 let visit,page,stamp,seq,hiddenAt=0,timer,sessionStart;
 function start(){
  sessionStart=Date.now();seq=0;
  visit={id:crypto.randomUUID(),browser:browser(),source:source(),
   device:navigator.userAgentData?.mobile||matchMedia('(pointer:coarse)').matches?'mobile':'desktop',
   pages:{},actions:{}};
  page=current();visit.pages[page]=0;stamp=performance.now();
 }
 function account(){
  const now=performance.now();
  visit.pages[page]+=Math.max(0,Math.round(now-stamp));
  stamp=now
 }
 function send(){
  if(!visit)return;
  try{
   fetch(endpoint,{method:'POST',body:JSON.stringify({...visit,seq:++seq}),
    keepalive:true,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'}).catch(()=>{})
  }catch{}
 }
 function show(){
  if(document.hidden||timer)return;
  if(!visit||Date.now()-hiddenAt>1800000||Date.now()-sessionStart>=86400000)start();
  stamp=performance.now();page=current();visit.pages[page]??=0;
  send();
  timer=setInterval(()=>{
   account();send();
   if(Date.now()-sessionStart>=86400000){start();send()}
  },30000)
 }
 function hide(){
  if(!timer)return;
  clearInterval(timer);timer=null;account();hiddenAt=Date.now();send()
 }
 addEventListener('hashchange',()=>{
  if(!timer||page===current())return;
  account();page=current();visit.pages[page]??=0;send()
 });
 function follow(event){
  if(!timer||!event.isTrusted||event.button>1)return;
  const a=event.target.closest?.('a[href]');
  if(!a)return;
  const u=new URL(a.href);
  const action=u.protocol==='mailto:'?'email':u.origin===location.origin&&u.pathname==='/Aiden-Park-Resume.pdf'?'resume':
   u.hostname==='github.com'?'github':u.hostname==='www.linkedin.com'||u.hostname==='linkedin.com'?'linkedin':'';
  if(!action)return;
  account();visit.actions[action]=Math.min(999,(visit.actions[action]||0)+1);send()
 }
 document.addEventListener('click',follow,true);
 document.addEventListener('auxclick',follow,true);
 document.addEventListener('visibilitychange',()=>document.hidden?hide():show());
 addEventListener('pagehide',hide);addEventListener('pageshow',show);show()
})();
