const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=$('#nav'),menu=$('#menu');
function setMenu(open){
 nav.classList.toggle('open',open); menu.setAttribute('aria-expanded',open);
 menu.lastElementChild.textContent=open?'−':'+';
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
const links=$$('nav a');
function locationMarker(){
 const anchor=Math.min(innerHeight*.29,182);
 const cover=$('.cover'),bottom=$('#shell').getBoundingClientRect().top;
 const phase=Math.max(0,Math.min(1,scrollY/Math.max(1,$('#shell').offsetTop)));
 const ease=(a,b)=>{const x=Math.min(1,Math.max(0,(phase-a)/(b-a)));return x*x*(3-2*x)};
 document.body.classList.toggle('at-cover',reduced?bottom>80:phase<.76);
 if(!reduced&&(phase<1||cover.style.visibility!=='hidden'||$('#shell').style.opacity!=='1')){
  const p=ease(.1,.664),out=ease(.68,.99),fade=ease(.015,.41);
  cover.style.setProperty('--fade',1-fade);
  cover.style.setProperty('--lift',(-40*fade)+'px');
  cover.style.visibility=phase>=.99?'hidden':'visible';
  cover.style.pointerEvents=phase>.5?'none':'auto';
  const rect=$('#hero .picture').getBoundingClientRect();
  const h=cover.offsetHeight,w=cover.offsetWidth;
  const insets=[rect.top,w-rect.right,h-rect.bottom,rect.left].map(n=>Math.max(0,n*p));
  cover.style.clipPath='inset('+insets.join('px ')+'px round '+p*9+'px)';
  const film=cover.querySelector('video');
  film.style.top=insets[0]+'px';
  film.style.left=insets[3]+'px';
  film.style.width=(w-insets[1]-insets[3])+'px';
  const height=Math.max(1,h-insets[0]-insets[2]);
  film.style.height=height+'px';
  // Dissolve upward along a narrow band so the two video layers do not overlap across the whole frame.
  const edge=insets[0]+(1-out*1.17)*height;
  cover.style.maskImage=out?'linear-gradient(black '+edge+'px,transparent '+(edge+height*.17)+'px)':'none';
  cover.style.setProperty('--shade',1-ease(.12,.8));
  $('#shell').style.opacity=ease(.565,.775);
 }
 const bounds=links.map(a=>$(a.hash).getBoundingClientRect().top);
 const end=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
 const current=end?links.length-1:Math.max(0,bounds.findLastIndex(t=>t<=anchor));
 nav.classList.toggle('robots',current>=1&&current<=3);
 nav.classList.toggle('method',current>=4&&current<=6);
 document.body.classList.toggle('reading',bottom<-128);
 links.forEach((a,i)=>{
  if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  a.classList.toggle('past',i<current);
 });
 const next=links.findIndex((a,i)=>i>current&&a.offsetHeight);
 const middle=a=>a.offsetTop+a.offsetHeight/2;
 let y=middle(links[current]);
 if(next>0){
  const ratio=Math.max(0,Math.min(1,(anchor-bounds[current])/Math.max(1,bounds[next]-bounds[current])));
  y+=(middle(links[next])-y)*ratio;
 }
 nav.style.setProperty('--read',Math.max(0,y-middle(links[0]))+'px');
}
addEventListener('scroll',locationMarker,{passive:true});addEventListener('resize',locationMarker);
addEventListener('load',locationMarker);locationMarker();

function options(parent,items,choose){
 const buttons=items.map((item,i)=>{
  const b=document.createElement('button');
  b.innerHTML=item;
  parent.append(b);
  b.onclick=()=>{buttons.forEach((x,n)=>x.setAttribute('aria-pressed',i===n));choose(i)};
  return b;
 });
 buttons[0].click();return buttons;
}
const play='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3L21 12L6 21Z"/></svg>';
const pause='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5 4H10V20H5ZM14 4H19V20H14Z"/></svg>';
function icon(btn,on,label){
 btn.innerHTML=on?pause:play; btn.setAttribute('aria-label',(on?'Pause ':'Play ')+label);
}
const viewer=$('#viewer'),hero=$('#hero'), movie=$('#hero video');
const managed=new Map();
function update(player){
 if(player.on&&!player.stopped&&!viewer.open&&!document.hidden)player.v.play().catch(()=>{});
 else player.v.pause();
}
const onscreen=new IntersectionObserver(entries=>entries.forEach(e=>{
 const p=managed.get(e.target);if(!p)return;
 p.on=e.intersectionRatio>=.18; update(p);
}),{threshold:[0,.18]});
function control(box,v,btn,label){
 const p={v,stopped:reduced,on:false};
 managed.set(box,p);onscreen.observe(box);
 v.muted=true;
 if(reduced&&(box.closest('#examples')||box.matches('.sense')))v.preload='auto';
 btn.onclick=v.onclick=()=>{if(v.controls)return;p.stopped=!v.paused;p.on=true;update(p)};
 v.onplay=v.onpause=()=>icon(btn,!v.paused,label);
 icon(btn,false,label);
}
function mini(el,id,label){
 if(managed.has(el)){
  managed.get(el).v.pause();onscreen.unobserve(el);
 }
 el.innerHTML='<video loop muted playsinline preload="none" poster="media/'+id+'.jpg" src="media/'+id+'.mp4"></video><button class="toggle"></button>';
 const v=el.firstChild; v.setAttribute('aria-label',label);
 control(el,v,el.lastChild,label);
}
control($('.cover'),$('.cover video'),$('.cover .toggle'),'cover');
// In portrait, follow the cup across the table as the arms exchange it.
const backdrop=$('.cover video'),portrait=matchMedia('(orientation: portrait)');
function followCup(){
 if(!portrait.matches){backdrop.style.removeProperty('object-position');return}
 const t=backdrop.currentTime;
 const ramp=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
 backdrop.style.objectPosition=(23+26*ramp(3,10)+23*ramp(15,20))+'% 50%';
}
portrait.addEventListener('change',followCup);
backdrop.addEventListener('timeupdate',followCup);
followCup();
control(hero,movie,$('#hero .toggle'),'handoff');
$$('[data-clip]').forEach(el=>mini(el,el.dataset.clip,el.dataset.label));
const time=t=>'0:'+String(Math.floor(t||0)).padStart(2,'0'), seek=$('#hero .seek');
function track(el,value){el.value=value;el.style.setProperty('--pct',100*value/el.max+'%')}
// The burned-in panel is small on phones. Repeat the key decision as readable text.
const decisions=[
 [0,'The left arm picks up the yogurt.'],
 [4.9,'The box is out of the left arm’s reach.'],
 [7.4,'The arms cannot pass the cup directly.'],
 [11.8,'The left arm sets the cup on the table.'],
 [15.5,'The left arm blocks the right arm’s path.'],
 [17.8,'The left arm pulls back to make room.'],
 [21.8,'The right arm picks up the cup.'],
 [25.1,'The right arm moves the cup over the box.'],
 [28.6,'The yogurt is in the box.']
];
const decisionText=$('.mobile-caption');
const jumps=$$('.jumps button');
jumps.forEach(b=>b.onclick=()=>{ movie.currentTime=Number(b.dataset.at); });
movie.ontimeupdate=movie.onloadedmetadata=()=>{
 const caption=decisions.findLast(([at])=>at<=movie.currentTime)?.[1]||decisions[0][1];
 if(decisionText.textContent!==caption)decisionText.textContent=caption;
 const chapter=jumps.findLastIndex(b=>movie.currentTime>=Number(b.dataset.at));
 jumps.forEach((b,i)=>b.setAttribute('aria-pressed',i===chapter));
 seek.setAttribute('aria-valuetext',time(movie.currentTime)+' / '+time(movie.duration));
 track(seek,1000*movie.currentTime/movie.duration||0);
 $('.time').textContent=time(movie.currentTime)+' / '+time(movie.duration);
};
seek.oninput=()=>{if(movie.duration)movie.currentTime=movie.duration*seek.value/1000};
$('.expand').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 if(hero.requestFullscreen){try{await hero.requestFullscreen();return}catch{}}
 if(movie.webkitEnterFullscreen)return movie.webkitEnterFullscreen();
 hero.classList.toggle('wide');
};
addEventListener('keydown',e=>{if(e.key==='Escape'){hero.classList.remove('wide');setMenu(false)}});
$('#watch').onclick=()=>{
 const el=document.createElement('video');
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 hero.classList.remove('wide');
 el.poster='media/film.jpg';el.controls=true;el.playsInline=true;el.autoplay=true;el.muted=true;
 el.src='media/film.mp4';el.setAttribute('aria-label','From simulation to real robots');
 viewer.append(el);viewer.showModal();managed.forEach(update);
 viewer.onclose=()=>{el.pause();el.remove();managed.forEach(update)};
};
$('#close').onclick=()=>viewer.close();viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
const tasks=[
 ['plant','Find the underground plant','Pick the potato from a mix of produce and place it in the white basket.'],
 ['pen','Put away the marker','Adjust the grasp to fit a long, thin pen through the opening of a holder.'],
 ['stack','Stack two containers','Balance the chicken powder jar on the chocolate container.'],
 ['cube','Reverse the stack','Move the yellow cube aside before stacking the green one on top of it.'],
 ['waypoint','Clear the table','Collect four different objects and put them all in the white basket.']
];
const calls=$('#calls');
let dropSingle=()=>{};
options($('.tasks'),['Potato','Marker','Containers','Cubes','Basket'],i=>{
 dropSingle();
 const [id,title,desc]=tasks[i],list=turns[id],box=$('#examples .mini');
 $('#task-detail').textContent=desc;
 mini(box,id+'-turns',title);
 const v=box.querySelector('video'),player=managed.get(box);
 v.preload='auto';
 const progress=$('#single-progress'),speed=$('#single-speed'),first=$('#first-motion');
 const number=document.createElement('span');
 number.className='single-time';box.append(number);
 const count=$('#call-number');
 let active=-1,callback=0,disposed=false;
 calls.replaceChildren();
 const buttons=list.map((row,j)=>{
  const button=document.createElement('button'),code=document.createElement('code');
  const label=document.createElement('span');label.textContent='Turn '+row.turn;
  button.dataset.start=row.frame;
  const name=document.createElement('b');name.textContent=row.tool;
  code.append(name,'('+row.args+')');
  button.append(label,code);
  const note=document.createElement('em');
  if(row.added){
   const tag=document.createElement('small');tag.textContent='Note';note.append(tag,' ')
  }
  note.append(row.why);
  if(row.result){
   const result=document.createElement('strong');result.textContent=row.result;note.append(' · ',result)
  }
  button.append(note);
  button.onclick=()=>seekFrame(row.frame,false);
  calls.append(button);return button
 });
 function center(j,smooth){
  const b=buttons[j];
  const y=b.offsetTop-Math.max(0,(calls.clientHeight-b.offsetHeight)/2);
  calls.scrollTo({top:y,behavior:smooth&&!reduced?'smooth':'instant'});
 }
 function show(seconds){
  if(disposed||!Number.isFinite(seconds))return;
  // The stream is CFR. Round the displayed frame's PTS to its integer index.
  const f=Math.max(0,Math.round(seconds*turnFps));
  const j=list.findLastIndex(row=>row.frame<=f);
  track(progress,f);
  if(j===active)return;
  const old=active;active=j;
  if(old>=0)buttons[old].setAttribute('aria-pressed','false');
  buttons[j].setAttribute('aria-pressed','true');
  number.textContent='Turn '+list[j].turn;
  count.textContent=list[j].turn+' / '+list.length;
  progress.setAttribute('aria-valuetext',number.textContent+' of '+list.length);
  center(j,!v.paused&&j===old+1&&old>=0)
 }
 function seekFrame(frame,autoplay){
  if(disposed)return;
  player.stopped=!autoplay;
  v.pause();
  // Seek inside the first sample, avoiding a round-down to the previous frame.
  v.currentTime=(frame+.22)/turnFps;
  if(autoplay){player.on=true;update(player)}
 }
 v.onloadedmetadata=()=>{
  progress.max=Math.round(v.duration*turnFps)-1;
  v.defaultPlaybackRate=v.playbackRate=Number(speed.value);
  if(!v.seeking)show(v.currentTime)
 };
 v.onseeked=()=>{
  if(v.paused||!v.requestVideoFrameCallback)show(Math.floor(v.currentTime*turnFps+.00001)/turnFps);
  if(v.paused&&active>=0)center(active,false)
 };
 function presented(now,metadata){
  if(disposed)return;
  if(!v.seeking)show(metadata.mediaTime);
  callback=v.requestVideoFrameCallback(presented)
 }
 function fallback(){
  if(disposed)return;
  if(!v.seeking)show(Math.floor(v.currentTime*turnFps+.00001)/turnFps);
  callback=requestAnimationFrame(fallback)
 }
 if(v.requestVideoFrameCallback)callback=v.requestVideoFrameCallback(presented);
 else callback=requestAnimationFrame(fallback);
 progress.oninput=()=>seekFrame(Number(progress.value),false);
 speed.onchange=()=>{v.defaultPlaybackRate=v.playbackRate=Number(speed.value)};
 first.onclick=()=>seekFrame(list.find(r=>r.trace).frame,true);
 const resize=new ResizeObserver(()=>{if(active>=0)center(active,false)});
 resize.observe(calls);
 dropSingle=()=>{
  disposed=true;resize.disconnect();
  v.onloadedmetadata=v.onseeked=null;
  if(v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(callback);else cancelAnimationFrame(callback)
 };
 show(0)
});
document.addEventListener('visibilitychange',()=>managed.forEach(update));
viewer.addEventListener('close',()=>managed.forEach(update));
function tutorial(selector,label){
 const box=$(selector),v=box.querySelector('video'),r=box.querySelector('input'),clock=box.querySelector('.clock');
 control(box,v,box.querySelector('.toggle'),label);
 const expand=box.querySelector('.enlarge');
 expand.innerHTML=$('.expand').innerHTML;
 expand.onclick=()=>{if(v.requestFullscreen)v.requestFullscreen().catch(()=>v.webkitEnterFullscreen?.());else v.webkitEnterFullscreen?.()};
 v.addEventListener('fullscreenchange',()=>{v.controls=document.fullscreenElement===v});
 const speed=box.querySelector('.speed');
 speed.onclick=()=>{v.playbackRate=({1:.75,.75:.5,.5:1.5,1.5:1})[v.playbackRate]||1;speed.textContent=v.playbackRate+'×'};
 function sync(){
  track(r,r.max*(v.currentTime/v.duration||0));
  clock.textContent=time(v.currentTime)+' / '+time(v.duration);

 }
 v.ontimeupdate=v.onloadedmetadata=sync;
 r.oninput=()=>{if(v.duration){v.currentTime=v.duration*r.value/r.max;sync()}};
 return v
}
const perceptions=[
 ['point','One pixel','At the cap, the wrist camera has no depth reading. A second query on the bottle wall returns a 3D point.'],
 ['area','Region','The region contains 12,758 valid depth readings. Height separates the two stacked cubes. Only a subset of the points is drawn.'],
 ['masks','SAM 3','The top three of five masks appear in score order. The agent chooses mask 0. Contact-GraspNet proposes a grasp, shown projected into the camera view.']
];
const sense=$('.sense'),sensor=tutorial('.sense','perception');
const sensorTabs=options($('#sensor-buttons'),perceptions.map(x=>x[1]),i=>{
 const [id,lab,desc]=perceptions[i],rate=sensor.playbackRate;
 sensor.poster='media/'+id+'.jpg';sensor.src='media/'+id+'.mp4';
 sensor.setAttribute('aria-label',lab);sensor.defaultPlaybackRate=sensor.playbackRate=rate;
 $('.sense-note').textContent=desc;
 const player=managed.get(sense);player.stopped=reduced;
 if(player.on)update(player);
 sensor.onended=()=>{if(!reduced)sensorTabs[(i+1)%3].click()};
});
const modules=[
 ['Execution','Position and wrist angle can change independently or together. A different combination can put the target within reach.',[
  ['move','move_to','A direct move fails. A waypoint brings the block closer to the basket.'],
  ['pose','move_pose','A new position and a wrist pitch request bring the block over the basket.'],
  ['wrist','rotate_wrist','In a separate trial, turn the gripper across the short axis of a potato before descending.']
 ]],
 ['Handling uncertainty','The robot checks what changed before it tries again. These are selected observations and paraphrases of the agent log.',[
  ['depth','Missing depth','Probe a nearby point on the bottle wall when the cap has no valid depth.'],
  ['inspect','Wrist view','Switch cameras to check the green block’s position before closing the fingers.'],
  ['adjust','describe_pose','Inspect the gripper pose when a second attempt to reach the basket fails.']
 ]]
];
modules.forEach(([title,caption,cards],i)=>{
 const row=document.createElement('div');row.className='module reveal';
 row.innerHTML='<h4>'+title+'</h4><p>'+caption+'</p><div class="trio"></div>';
 cards.forEach(([id,name,detail])=>{
  const fig=document.createElement('figure');
  fig.innerHTML='<div class="mini"></div><figcaption><code>'+name+'</code>'+detail+'</figcaption>';
  row.lastChild.append(fig);mini(fig.firstChild,id,name);
 });
 $('#rows').append(row);
});
const cli=document.createElement('div');cli.className='terminal';
cli.innerHTML='<div><b>Tool feedback</b><span></span></div><div><b>Agent · paraphrased</b><output aria-live="off"></output></div>';
$('#rows').append(cli);
const exchanges=[
 ['back_project · no depth at (610, 340)','I’ll sample the white bottle wall just below the cap.'],
 ['view_image · wrist camera','The block is still in view. I’ll check its center from the wrist.'],
 ['move_to · target unreachable','I’ll check the pose and straighten the wrist before moving closer.']
];
let timer,turn=0;
function type(t=0){
 const [a,b]=exchanges[turn];cli.querySelector('span').textContent=a;
 cli.querySelector('output').textContent=b.slice(0,t);
 if(t<b.length)timer=setTimeout(()=>type(t+1),32);
 else{turn=(turn+1)%3;timer=setTimeout(()=>type(),3600)}
}
new IntersectionObserver(([entry])=>{
 clearTimeout(timer);
 if(entry.isIntersecting){if(!reduced)type();else{cli.querySelector('span').textContent=exchanges[0][0];cli.querySelector('output').textContent=exchanges[0][1]}}
}).observe(cli);
const benchmarks=[
 ['LIBERO-PRO',[['AuroRUA',80.9],['SenseNova-RoboRSI',61.5],['PEAR',57.5]],'Overall success across four suites. All three models have 27B parameters and use no prior experience from the evaluation tasks.'],
 ['ManiSkill3',[['AuroRUA',53.8],['SenseNova-RoboRSI',47.7],['PEAR',38.7],['AgenticRoboRL',16.9]],'Transfer to a different simulator across 13 tasks with three variants each. No method was fine-tuned on ManiSkill3.'],
 ['Single arm',[['AuroRUA',68],['PEAR',24],['Qwen3.8-27B',0]],'Five tasks on a real Piper arm, five trials per task. AuroRUA completed 17 of 25 trials.'],
 ['Bimanual',[['Yogurt handoff',70],['Basket lift',70]],'AuroRUA completed 7 of 10 trials on each task. Both bars show the same agent.']
];
options($('#bench'),benchmarks.map(x=>x[0]),i=>{
 const [,data,note]=benchmarks[i];
 $('#bars').innerHTML=data.map(([name,v])=>'<div class="bar"><span>'+name+'</span><div><i style="width:'+v+'%"></i></div><span>'+v.toFixed(1)+'%</span></div>').join('');
 $('#note').textContent=note;
});
const reveals=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');reveals.unobserve(e.target)}}),{rootMargin:'0px 0px -5% 0px'});
$$('.reveal,.chart').forEach(el=>reveals.observe(el));

// Status captions are tied to the camera sample index in the edited clip.
const cues={
 query:[[0,'Approach'],[2,'Depth missing','miss'],[3,'Retry on wall'],[5,'Missed grasp','miss']],
 region:[[0,'Two heights'],[2,'Approach'],[4,'Pick top cube']],
 segment:[[0,'Locate bottle'],[.75,'Select mask'],[2.25,'Plan grasp'],[4.5,'Bottle lifted','ok']],
 move:[[0,'Grip block'],[2,'Lift'],[3,'Unreachable','miss'],[4,'Waypoint','ok'],[5,'Still blocked','miss']],
 pose:[[0,'At waypoint'],[1,'Check pose'],[2,'Over basket','ok'],[3,'Lower'],[4,'Released','ok']],
 wrist:[[0,'Locate potato'],[2,'Align fingers'],[3,'Wrist turned','ok'],[4,'Descend']],
 depth:[[0,'Cap · no depth','miss'],[1.8,'Wall · valid','ok'],[3.6,'Try grasp']],
 inspect:[[0,'Front view'],[2,'Wrist view'],[4,'Close fingers']],
 adjust:[[0,'Lift'],[1,'Blocked','miss'],[2,'Waypoint'],[3,'Check tilt'],[5,'Reachable','ok']]
};
for(const v of $$('.module .mini video')){
 const frames=cues[v.getAttribute('src').split('/')[1].split('.')[0]];
 const label=document.createElement('span');label.className='cue';label.setAttribute('aria-hidden','true');v.parentNode.append(label);
 const show=()=>{
  const [,text,status]=frames.filter(([t])=>t<=v.currentTime).at(-1);
  if(label.textContent!==text){label.textContent=text;label.dataset.status=status||''}
 };
 v.addEventListener('timeupdate',show);show();
}
