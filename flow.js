// Figure 2 is the authored Draw.io document. Only the new ink fades in.
// All layers stay in their original 3000 × 828 coordinate space.
(()=>{
 const box=$('.sequence'),canvas=$('#flow'),viewport=box.querySelector('.figure-window');
 const ctx=canvas.getContext('2d',{alpha:false});
 const rail=$('#scrub'),toggle=box.querySelector('.toggle'),clock=box.querySelector('.clock');
 const expand=box.querySelector('.enlarge'),zoom=box.querySelector('.zoom');
 const prev=box.querySelector('.prev'),next=box.querySelector('.next'),speed=box.querySelector('.speed');
 const end=Number(rail.max)/100,caption=$('#flow-caption');
 // Timestamps for two extra action / observation pairs are interleaved
 // with the authored layers so moving backwards also undoes each step.
 const strip=box.querySelector('.context-strip'),focus=box.querySelector('.flow-focus');
 const tokens=Array.from({length:6},(_,i)=>{
  const g=document.createElementNS(strip.namespaceURI,'g');
  const state=i%2===1;
  g.setAttribute('transform','translate(0 '+(i*49)+')');
  g.innerHTML='<rect width="138" height="43" rx="6" fill="'+(state?'#fee9ed':'#c3f4e5')+'"/>'+
   '<text x="69" y="30" text-anchor="middle" font-family="Georgia,serif" font-size="26" fill="'+(state?'#434a61':'#065b59')+'">'+(state?'New state':'Action')+'</text>';
  strip.append(g);return g;
 });
 // The script and the focus regions advance independently. A single
 // sentence can stay in place as the three records or replays appear.
 const teal='#096b60',rose='#9c2849',blue='#285c99',ochre='#965216';
 const emphasis='var(--accent)';
 const cues=[
  [0,'We run the agent in simulation and collect ',['failed episodes',rose],'.'],
  [2,'The audit agent compares ',['simulator states',blue],', ',['tool calls',ochre],' and ',['sampled video frames',teal],'.'],
  [8,'The ',['audit agent',emphasis],' traces the failure to the ',['turn that caused it',emphasis],' and writes a ',['reflection',emphasis],'.'],
  [12,['Where to explore?',emphasis],' Restoring the ',['simulator state',emphasis],' before the failure turn preserves earlier progress.'],
  [14,['How to explore?',emphasis],' The ',['reflection',emphasis],' helps the agent try a different approach and avoid the same mistake.'],
  [18,'After each ',['action',teal],', the simulator returns a ',['new state',rose],' to guide the next decision.'],
  [22,'The agent tries several replays from the ',['same simulator state',blue],'.'],
  [26,'We keep ',['successful replays',teal],', remove the ',['reflection',blue],' and ',['fine-tune',teal],' the agent.']
 ].map(([start,...parts])=>{
  const line=document.createElement('span');
  for(const part of parts){
   if(typeof part==='string'){line.append(part);continue}
   const em=document.createElement('strong');
   em.textContent=part[0];em.style.color=part[1];line.append(em);
  }
  caption.append(line);
  return {start,line};
 });
 const agent=[1974,84,417,83],simulator=[1974,611,417,189];
 const regions=[
  [0,rose,[4,5,451,816]],
  [2,blue,[494,80,756,224]],
  [4,ochre,[494,317,756,273]],
  [5,teal,[494,603,756,196]],
  [6,teal,[1297,82,106,715]],
  [8,rose,[1450,70,446,236]],
  [10,rose,[1450,316,446,232]],
  [11,blue,[1450,552,446,244]],
  [12,rose,[1450,70,446,236]],
  [13,blue,[2141,238,46,289]],
  [14,blue,[2195,238,46,289]],
  [22,blue,[2404,139,61,600]],
  [23,teal,[2480,123,339,204]],
  [24,teal,[2480,334,339,204]],
  [25,rose,[2480,605,339,197]],
  [27,teal,[2478,82,343,462]],
  [28,teal,[2881,204,99,495]]
 ];
 // The simulation panel enters between the first action and its reply.
 // Its entrance is not a new exchange.
 const exchanges=[15,17,18,19,20,21];
 const source=box.querySelector('.flow-source');
 function outline(el,[x,y,w,h],color){
  el.style.cssText='left:'+x/30+'%;top:'+y/8.28+'%;width:'+w/30+'%;height:'+h/8.28+'%;color:'+color;
 }
 let currentLine,pulseStart,pulseEnd;
 function updateCaption(index){
  const {line}=cues[cueIndex(cues,c=>c.start<=index)];
  if(line!==currentLine){
   currentLine?.classList.remove('current');
   line.classList.add('current');currentLine=line;
  }
  const token=cueIndex(exchanges,start=>index>=start);
  strip.toggleAttribute('hidden',token<0);
  tokens.forEach((g,i)=>g.toggleAttribute('hidden',i>token));
  const exchanging=token>=0&&index<22;
  source.hidden=!exchanging;
  let [,color,rect]=regions[cueIndex(regions,([start])=>start<=index)];
  if(exchanging){
   pulseStart=slides[exchanges[token]].at;
   pulseEnd=slides[exchanges[token+1]??22].at;
   const state=token%2===1;
   color=state?rose:teal;
   rect=[2249,239+token*49,138,43];
   source.dataset.sender=state?'simulator':'agent';
   outline(source,state?simulator:agent,color);
  }
  outline(focus,rect,color);
  focus.hidden=index===28;
  caption.style.setProperty('--cue',color);
  caption.style.setProperty('--focus',(rect[0]+rect[2]/2)/30+'%');
 }
 // One gentle pulse per exchange, tied to the playhead, including when
 // paused, stepped backwards or scrubbed. No independent animation timer.
 function pulse(){
  if(source.hidden)return;
  const progress=(t-pulseStart)/(pulseEnd-pulseStart);
  const strength=reduced?1:Math.sin(Math.PI*progress)**2;
  for(const el of [source,focus]){
   el.style.opacity=.64+.36*strength;
   el.style.setProperty('--pulse',strength);
  }
 }
 const slides=fig2Slides.map(([at,x,y],i)=>{
  const img=new Image();img.src='media/slides/'+i+'.png';
  return {at:i>17?at+3.2:at,x,y,img}
 });
 slides.splice(18,0,...[22.75,23.55,24.35,25.15].map(at=>({at,x:2248,y:239})));
 let t=reduced?end:0,rate=.7,running=!reduced,visible=false,ready=false,frame=0,last=0;
 updateCaption(reduced?slides.length-1:0);
 let active=-1,opacity=-1;
 const indexAt=v=>cueIndex(slides,s=>s.at<=v+.0001);
 function paint(){
  if(!ready)return;
  const index=indexAt(t),s=slides[index];
  const q=index===0||reduced?1:Math.max(0,Math.min(1,(t-s.at)/.34));
  const alpha=q*q*(3-2*q);
  if(index!==active||opacity!==alpha){
   // Rebuild from the beginning on a seek so backward steps remove later objects.
   ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
   for(let i=0;i<=index;i++){
    const {x,y,img}=slides[i];ctx.globalAlpha=i===index?alpha:1;
    if(img)ctx.drawImage(img,x,y)
   }
   ctx.globalAlpha=1;active=index;opacity=alpha;
   prev.disabled=index===0;next.disabled=index===slides.length-1;
   updateCaption(index);
  }
  pulse();
  track(rail,Math.round(t*100));
  const label=time(t)+' / '+time(end);
  if(clock.textContent!==label)clock.textContent=label;
  rail.setAttribute('aria-valuetext','Step '+(index+1)+' of '+slides.length+', '+label);
 }
 function tick(now){
  if(!running||!visible||document.hidden||!ready)return;
  if(last)t=Math.min(end,t+Math.min(.08,(now-last)/1000)*rate);
  last=now;paint();
  if(t===end){running=false;sync();return}
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame);last=0;
  // Zoom and scrolling may cross the observer threshold several times
  // in one frame. Schedule playback from the final visible position.
  const {top,bottom,height}=viewport.getBoundingClientRect();
  visible=height>0&&Math.min(innerHeight,bottom)-Math.max(0,top)>=height*.25;
  icon(toggle,running,'Figure 2');
  if(t===end)toggle.setAttribute('aria-label','Replay Figure 2');
  if(running&&visible&&!document.hidden&&ready)frame=requestAnimationFrame(tick)
 }
 function jump(v,play=false){
  t=Math.max(0,Math.min(end,v));running=play&&t<end;paint();sync()
 }
 function advance(delta){
  const i=Math.max(0,Math.min(slides.length-1,active+delta));
  jump(slides[i].at+.36)
 }
 prev.onclick=()=>advance(-1);next.onclick=()=>advance(1);
 toggle.onclick=()=>{if(t===end)jump(0,true);else{running=!running;sync()}};
 canvas.onclick=()=>{if(!box.classList.contains('magnified'))toggle.click()};
 rail.oninput=()=>jump(rail.value/100,running);
 box.addEventListener('keydown',e=>{
  if(e.target===rail)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
 });
 speed.onclick=()=>{rate=({.7:1,1:1.5,1.5:.5,.5:.7})[rate];speed.textContent=rate+'×';sync()};
 expand.innerHTML=$('.expand').innerHTML;
 expand.onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen();
  if(box.requestFullscreen){try{await box.requestFullscreen();return}catch{}}
  box.classList.toggle('expanded')
 };
 zoom.onclick=()=>{
  const on=box.classList.toggle('magnified');
  zoom.setAttribute('aria-pressed',on);
  zoom.setAttribute('aria-label',on?'Fit Figure 2':'Magnify Figure 2');
  if(on){
   const layer=slides[Math.max(0,active)];
   const center=active===0?215:layer.x+(layer.img?.width||138)/2;
   viewport.scrollLeft=center/3000*canvas.clientWidth-viewport.clientWidth/2
  }else viewport.scrollLeft=0;
  sync();
 };
 let drag;
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||!box.classList.contains('magnified'))return;
  drag=[e.clientX+viewport.scrollLeft,e.clientY+viewport.scrollTop];canvas.setPointerCapture(e.pointerId)
 });
 canvas.addEventListener('pointermove',e=>{if(drag)viewport.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)});
 canvas.addEventListener('lostpointercapture',()=>drag=null);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')box.classList.remove('expanded')});
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(sync,{threshold:[0,.25]}).observe(viewport);
 sync();
 Promise.all(slides.map(s=>s.img?.decode())).then(()=>{
  ready=true;paint();sync()
 }).catch(()=>{
  const original=new Image();original.src='media/fig2_reft.png';original.alt=canvas.getAttribute('aria-label');
  canvas.replaceWith(original);box.querySelector('.rail').hidden=true;updateCaption(slides.length-1);strip.setAttribute('hidden','')
 });
})();
