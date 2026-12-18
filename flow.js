// Figure 2 is the authored Draw.io document. Only the new ink fades in.
// All layers stay in their original 3000 × 828 coordinate space.
(()=>{
 const box=$('.sequence'),canvas=$('#flow'),viewport=box.querySelector('.figure-window');
 const ctx=canvas.getContext('2d',{alpha:false});
 const rail=$('#scrub'),toggle=box.querySelector('.toggle'),clock=box.querySelector('.clock');
 const expand=box.querySelector('.enlarge'),zoom=box.querySelector('.zoom');
 const prev=box.querySelector('.prev'),next=box.querySelector('.next'),speed=box.querySelector('.speed');
 const end=Number(rail.max)/100,caption=$('#flow-caption');
 // Each cue starts on a Draw.io layer and lasts until the next cue.
 const cues=[
  [0,'The robot fails to move the juice carton from the drawer to the tray.'],
  [2,'The simulator records the gripper’s position and opening width.'],
  [4,'Tool calls and video frames show how the robot handled the carton.'],
  [6,'The audit agent compares all three records.'],
  [8,'At turn 8, the gripper opened too soon.'],
  [10,'The carton fell back into the drawer.'],
  [11,'The agent suggests releasing only over the tray.'],
  [12,'The simulator restores the state just before turn 8.'],
  [14,'The robot uses the hint to try a new action in simulation.'],
  [18,'Three attempts start from the same saved state.'],
  [21,'Two attempts succeed. The failed attempt is discarded.'],
  [24,'We remove the hint and fine-tune the agent on both successful replays.']
 ].map(([start,copy])=>{
  const line=document.createElement('span');
  line.textContent=copy;caption.append(line);
  return {start,line}
 });
 let currentLine;
 function updateCaption(index){
  const {line}=cues.findLast(c=>c.start<=index);
  if(line===currentLine)return;
  currentLine?.classList.remove('current');
  line.classList.add('current');currentLine=line
 }
 const slides=fig2Slides.map(([at,x,y],i)=>{
  const img=new Image();img.src='media/slides/'+i+'.png';
  return {at,x,y,img}
 });
 let t=reduced?end:0,rate=1,running=!reduced,visible=false,ready=false,frame=0,last=0;
 updateCaption(reduced?slides.length-1:0);
 let active=-1,opacity=-1;
 const indexAt=v=>slides.findLastIndex(s=>s.at<=v+.0001);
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
    ctx.drawImage(img,x,y)
   }
   ctx.globalAlpha=1;active=index;opacity=alpha;
   prev.disabled=index===0;next.disabled=index===slides.length-1;
   updateCaption(index);
  }
  track(rail,Math.round(t*100));
  const label=time(t)+' / '+time(end);
  if(clock.textContent!==label)clock.textContent=label;
  rail.setAttribute('aria-valuetext','Step '+(index+1)+' of '+slides.length+', '+label);
 }
 function tick(now){
  if(!running||!visible||document.hidden||viewer.open||!ready)return;
  if(last)t=Math.min(end,t+Math.min(.08,(now-last)/1000)*rate);
  last=now;paint();
  if(t===end){running=false;sync();return}
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame);last=0;
  icon(toggle,running,'Figure 2');
  if(t===end)toggle.setAttribute('aria-label','Replay Figure 2');
  if(running&&visible&&!document.hidden&&!viewer.open&&ready)frame=requestAnimationFrame(tick)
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
 speed.onclick=()=>{rate=({1:.75,.75:.5,.5:1.5,1.5:1})[rate];speed.textContent=rate+'×'};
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
   const center=active===0?215:layer.x+layer.img.width/2;
   viewport.scrollLeft=center/3000*canvas.clientWidth-viewport.clientWidth/2
  }else viewport.scrollLeft=0;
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
 viewer.addEventListener('close',sync);
 new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.25;sync()},{threshold:[0,.25]}).observe(viewport);
 sync();
 Promise.all(slides.map(s=>s.img.decode())).then(()=>{
  ready=true;paint();sync()
 }).catch(()=>{
  const original=new Image();original.src='media/fig2_reft.png';original.alt=canvas.getAttribute('aria-label');
  canvas.replaceWith(original);box.querySelector('.rail').hidden=true;updateCaption(slides.length-1)
 });
})();
