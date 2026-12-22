// Counts cover all trials for each task, including those not shown.
function createComparisons(root,showChart){
 const sets=[
  [
   ['lib-drawer','Open the top drawer and put the cream cheese inside.',9,0],
   ['lib-stove','Put the plate on the stove.',10,1],
   ['lib-cup','Place the cup in the back compartment of the caddy.',10,3],
   ['lib-bowl','Move the black bowl from the cabinet onto the plate.',9,2],
   ['lib-plate','Place the plate on top of the drawer unit.',10,3]
  ],
  [
   ['sphere','Pick up the blue ball and place it in the shallow bin.',30,15],
   ['stack','Stack the red cube on the green cube.',30,9],
   ['pyramid','Place the red cube beside the green one, then balance the blue cube on both.',17,7],
   ['push','Push the cube onto the red and white target.',30,23],
   ['pick','Lift the object to the target position.',16,8]
  ],
  [
   ['jars','Stack the chicken powder jar upright on the chocolate box.',5,0],
   ['marker','Insert the marker into the pen holder.',3,0],
   ['reverse','Reverse the stack so the green cube sits on the yellow cube.',2,0]
  ],
  ['handoff-04','lift-06','handoff-05','lift-01','handoff-11','lift-02'].map(id=>
   [id,taskPrompts[id.split('-')[0]],7]
  )
 ];
 const notes=[
  '',
  'ManiSkill3 · Same seed and variant, 30 trials per task. PEAR shows saved observations.',
  'Single arm · Five trials per task, with different object positions. Clips are sped up independently.',
  'Bimanual · Three selected trials per task. Clips are sped up independently.'
 ];
 const row=root.querySelector('.film-row'), viewport=row.parentElement;
 const nav=root.querySelector('.film-nav'), [prev,motion,next]=nav.children;
 let clips=[],group=-1,offset=0,stride=0,first=-1,raf=0,last=0;
 let visible=false,hover=false,drag=null,manual=reduced,keyboard=false;
 const stamp=x=>'0:'+String(Math.floor(x||0)).padStart(2,'0');
 function pair([id,prompt,a,b]){
  const el=document.querySelector('#trial').content.firstElementChild.cloneNode(true);
  el.dataset.scene=id;
  el.querySelector('.prompt span').textContent='“'+prompt+'”';
  if(group===3)el.querySelector('figcaption div+div').remove();
  el.querySelectorAll('.record').forEach((node,n)=>{
   const v=n?b:a;
   node.textContent=v+' of '+[10,30,5,10][group]+' trials successful';
  });
  const video=el.querySelector('video'),button=el.querySelector('button'),seek=el.querySelector('input');
  const path='media/pairs/'+id,clock=el.querySelector('.clock');
  const request=new AbortController();
  let url,started=false,stopped=reduced,pending=null;
  video.poster=path+'.jpg';video.muted=true;
  video.setAttribute('aria-label',prompt);
  seek.setAttribute('aria-label','Seek through '+prompt);
  function progress(){
   const t=pending??video.currentTime;
   const fraction=t/(video.duration||1);
   seek.value=Math.round(fraction*1000);
   seek.style.setProperty('--pct',100*fraction+'%');
   clock.textContent=stamp(t)+' / '+stamp(video.duration);
   seek.setAttribute('aria-valuetext',clock.textContent);
  }
  function sync(){
   if(!visible||document.hidden||stopped)video.pause();
   else if(video.hasAttribute('src'))video.play().catch(()=>{});
  }
  // Small local URLs keep seeking independent of the host's range support.
  async function load(){
   if(started)return;
   started=true;
   if(location.protocol!=='file:'){
    try{
     const res=await fetch(path+'.mp4',{signal:request.signal});
     if(!res.ok)throw Error(res.status);
     const blob=await res.blob();
     if(request.signal.aborted)return;
     url=URL.createObjectURL(blob.slice(0,blob.size,'video/mp4'));
    }catch{if(request.signal.aborted)return}
   }
   video.onerror=()=>{
    if(video.src===url){video.src=path+'.mp4';sync()}
    else el.querySelector('.problem').hidden=false;
   };
   video.preload='auto';video.src=url||path+'.mp4';sync();
  }
  video.onloadedmetadata=()=>{seek.disabled=false;progress()};
  seek.disabled=true;
  video.onplay=video.onpause=()=>icon(button,!video.paused,prompt);
  icon(button,false,prompt);
  video.ontimeupdate=progress;
  video.onseeked=()=>{pending=null;progress()};
  button.onclick=()=>{stopped=!video.paused;sync()};
  video.onclick=e=>{
   if(e.pointerType==='touch'&&!manual){
    manual=true;reveal(el);scrollState();
   }else button.click();
  };
  video.onpointerenter=e=>{
   if(e.pointerType==='mouse'&&!e.buttons)reveal(el);
  };
  seek.onpointerdown=e=>{
   if(e.pointerType==='touch'){manual=true;scrollState()}
  };
  seek.onchange=()=>{reveal(el)};
  seek.oninput=()=>{
   stopped=true;video.pause();
   pending=video.duration*seek.value/1000;
   video.currentTime=pending;progress();
  };
  function dispose(){
   request.abort();video.onerror=null;video.pause();video.removeAttribute('src');video.load();
   if(url)URL.revokeObjectURL(url);
  }
  return {el,video,sync,load,dispose};
 }
 // Rotate CSS order at tile boundaries. Moving a playing video in the DOM
 // would reload its source on some browsers.
 function paint(){
  const n=clips.length;
  offset=offset-n*Math.floor(offset/n);
  const index=Math.floor(offset);
  if(index!==first){
   clips.forEach(({el},i)=>el.style.order=(i-index+n)%n);
   first=index;
  }
  row.style.transform='translate3d('+(-(offset-index)*stride)+'px,0,0)';
 }
 // Bring a partially visible video fully into view without changing its playback time.
 function reveal(el){
  const box=el.getBoundingClientRect(),frame=viewport.getBoundingClientRect();
  const shift=box.left<frame.left?box.left-frame.left:Math.max(0,box.right-frame.right);
  if(stride&&Math.abs(shift)>.5){
   offset+=shift/stride;
   if(Math.abs(offset-Math.round(offset))<.001)offset=Math.round(offset);
   paint();
  }
 }
 function measure(){
  if(!clips.length)return;
  stride=clips[0].el.getBoundingClientRect().width+parseFloat(getComputedStyle(row).gap);
  paint();
 }
 function tick(now){
  offset+=Math.min(70,now-last)*.055/stride;last=now;paint();
  raf=requestAnimationFrame(tick);
 }
 function scrollState(){
  cancelAnimationFrame(raf);
  icon(motion,!manual,'automatic scrolling');
  if(manual||hover||drag||keyboard||!visible||document.hidden||!stride)return;
  last=performance.now();raf=requestAnimationFrame(tick);
 }
 function refresh(){
  clips.forEach(c=>{if(visible)c.load();c.sync()});scrollState();
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(viewport);
 new ResizeObserver(measure).observe(viewport);
 document.addEventListener('visibilitychange',refresh);
 viewport.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;scrollState()}};
 viewport.onpointerleave=()=>{hover=false;scrollState()};
 viewport.onfocusin=e=>{
  if(!e.target.matches(':focus-visible'))return;
  keyboard=true;offset=clips.findIndex(c=>c.el.contains(e.target));paint();scrollState();
 };
 viewport.onfocusout=()=>{keyboard=false;scrollState()};
 viewport.onpointerdown=e=>{
  if(e.pointerType==='mouse'||e.target.closest('button,input'))return;
  drag={x:e.clientX,from:offset};scrollState();
 };
 viewport.onpointermove=e=>{
  if(!drag)return;
  if(Math.abs(drag.x-e.clientX)>7){
   viewport.setPointerCapture(e.pointerId);
   offset=drag.from+(drag.x-e.clientX)/stride;paint();drag.moved=true;
  }
 };
 viewport.onpointerup=viewport.onpointercancel=()=>{
  if(drag?.moved){offset=Math.round(offset);paint();manual=true}
  drag=null;scrollState();
 };
 motion.onclick=()=>{manual=!manual;if(manual){offset=Math.round(offset);paint()}scrollState()};
 prev.onclick=()=>{offset=Math.ceil(offset)-1;paint()};
 next.onclick=()=>{offset=Math.floor(offset)+1;paint()};
 return i=>{
  if(i===group)return;
  clips.forEach(c=>c.dispose());
  group=i;first=-1;offset=0;keyboard=false;drag=null;
  root.dataset.group=i;
  row.style.transform='';
  clips=sets[i].map(pair);
  row.replaceChildren(...clips.map(c=>c.el));
  const source=root.querySelector('.source');
  source.textContent=notes[i];
  source.hidden=!notes[i];
  showChart(i);measure();refresh();
 };
}
