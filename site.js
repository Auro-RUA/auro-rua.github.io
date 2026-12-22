const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=$('#nav'),menu=$('#menu');
function setMenu(open){
 nav.classList.toggle('open',open); menu.setAttribute('aria-expanded',open);
 menu.lastElementChild.textContent=open?'−':'+';
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
// Supply the public URLs here once each resource is released.
const resourceURLs={paper:'https://arxiv.org/abs/2612.31345',code:'',model:'',data:''};
const resources=$('#resources').content.firstElementChild;
for(const a of resources.querySelectorAll('a')){
 a.querySelector('svg').setAttribute('aria-hidden','true');
 const href=resourceURLs[a.dataset.resource];
 if(href){
  a.href=href;a.target='_blank';a.rel='noopener noreferrer';
 }else{
  a.setAttribute('role','link');a.setAttribute('aria-disabled','true');
  a.setAttribute('aria-label',a.textContent+' (coming soon)');a.tabIndex=0;
 }
}
$('#intro-brand').append(resources.cloneNode(true));
$('.statement').after(resources.cloneNode(true));
const links=$$('#nav a');
function locationMarker(){
 const anchor=Math.min(innerHeight*.29,182);
 const cover=$('.cover'),bottom=$('#shell').getBoundingClientRect().top;
 const phase=Math.max(0,Math.min(1,scrollY/Math.max(1,$('#shell').offsetTop)));
 const ease=(a,b)=>{const x=Math.min(1,Math.max(0,(phase-a)/(b-a)));return x*x*(3-2*x)};
 document.body.classList.toggle('at-cover',reduced?bottom>80:phase<.76);
 if(!reduced&&(phase<1||cover.style.visibility!=='hidden')){
  // Fade into the overview without cropping the illustrated scene into the film.
  const fade=ease(.02,.38);
  cover.style.setProperty('--fade',1-fade);
  cover.style.setProperty('--lift',(-40*fade)+'px');
  cover.style.visibility=phase>=.999?'hidden':'visible';
  cover.toggleAttribute('data-out',phase>=.999);
  cover.style.pointerEvents=phase>.26?'none':'auto';
  cover.inert=phase>.35;
  // Dissolve the lower edge before the film enters. Keep it clear of the controls.
  const edge=(1-phase)*100, width=33*ease(0,.33);
  cover.style.maskImage=phase?'linear-gradient(black '+(edge-width)+'%, transparent '+(edge+3)+'%)':'none';
  cover.style.setProperty('--rise',(-phase*64)+'%');
  $('#shell').inert=phase<.32;
 }
 const bounds=links.map(a=>$(a.hash).getBoundingClientRect().top);
 const end=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
 const current=end?links.length-1:Math.max(0,bounds.findLastIndex(t=>t<=anchor));
 nav.classList.toggle('robots',current>=1&&current<=3);
 nav.classList.toggle('results',links[current].matches('[href="#performance"],.results'));
 nav.classList.toggle('method',links[current].matches('[href="#method"],.methodology'));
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
// Media and fonts above Performance can shift an initial fragment during load.
// Preserve the browser's scroll restoration for history entries and reloads.
const initialSection=location.hash;
if(['#performance','#benchmarks','#recovery'].includes(initialSection)&&
   performance.getEntriesByType('navigation')[0]?.type==='navigate'){
 const controller=new AbortController();
 const cancel=()=>controller.abort();
 for(const event of ['wheel','touchstart','pointerdown','keydown']){
  addEventListener(event,cancel,{once:true,passive:true,signal:controller.signal});
 }
 addEventListener('load',async()=>{
  await document.fonts.ready;
  requestAnimationFrame(()=>{
   if(!controller.signal.aborted&&location.hash===initialSection){
    $(initialSection).scrollIntoView({block:'start',behavior:'instant'});
    locationMarker();
   }
   cancel();
  });
 },{once:true});
}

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
const hero=$('#hero'), movie=$('#hero video');
const managed=new Map();
function update(player){
 if(player.v.hasAttribute('src')&&player.on&&!player.stopped&&!document.hidden)player.v.play().catch(()=>{});
 else player.v.pause();
}
const onscreen=new IntersectionObserver(entries=>entries.forEach(e=>{
 const p=managed.get(e.target);if(!p)return;
 p.on=e.intersectionRatio>=(e.target===hero ? .48 : .18); update(p);
}),{threshold:[0,.18,.48]});
function control(box,v,btn,label){
 const p={v,stopped:reduced,on:false};
 managed.set(box,p);onscreen.observe(box);
 v.muted=true;
 if(reduced&&(box.closest('.examples')||box.matches('.sense')))v.preload='auto';
 btn.onclick=v.onclick=()=>{if(v.controls)return;p.stopped=!v.paused;p.on=true;update(p)};
 v.onplay=v.onpause=()=>icon(btn,!v.paused,label);
 icon(btn,false,label);
}
function mini(el,id,label,deferSource=false){
 const version=id==='retry-ik'?'?v=44':'';
 if(managed.has(el)){
  managed.get(el).v.pause();onscreen.unobserve(el);
 }
 el.innerHTML='<video loop muted playsinline preload="none" poster="media/'+id+'.jpg'+version+'"></video><button class="toggle"></button>';
 const v=el.firstChild; v.setAttribute('aria-label',label);
 if(!deferSource)v.src='media/'+id+'.mp4'+version;
 control(el,v,el.lastChild,label);
}
control(hero,movie,$('#hero .toggle'),'overview');
$$('[data-clip]').forEach(el=>mini(el,el.dataset.clip,el.dataset.label));
function time(t){
 const seconds=Number.isFinite(t)?Math.floor(t):0;
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
const seek=$('#hero .seek');
function track(el,value){el.value=value;el.style.setProperty('--pct',100*value/el.max+'%')}
const reftSteps = [
 [0,"Rollout collection","We run the agent in simulation and collect failed episodes."],
 [3,"Evidence for the audit","The audit agent compares simulator states, tool calls and sampled video frames."],
 [7,"Root cause","The audit agent traces the failure to the turn that caused it and writes a reflection."],
 [11,"Where to explore?","Restoring the simulator state before the failure turn preserves earlier progress."],
 [15,"How to explore?","The reflection helps the agent try a different approach and avoid the same mistake."],
 [19,"Fine-tuning","We keep successful replays, remove the reflection and fine-tune the agent."]
];
// The two failures in the handoff happen in the same trial, at turns 19 and 27.
// Times below are seconds in the actual clips. Rejected commands do not move the robot.
const recoveries = [
 ["depth","Missing depth",8,[
  [0,"Error","back_project(610, 290)","The wrist camera returns no depth at the bottle cap."],
  [1.55,"Rationale","","The cap surface has a depth hole. I’ll sample the visible white bottle body instead."],
  [3.9,"Retry","back_project(650, 450)","Query the bottle body."],
  [5.08,"Result","205 mm","The wrist camera returns a valid depth."]
 ]],
 ["ik","Unreachable pose (IK)",8,[
  [0,"Error","move_to","The arm cannot reach x = 59.5 cm with the current wrist orientation."],
  [1.48,"Rationale","","The block is already above the near edge. I’ll aim 4.5 cm closer to the arm and keep the wrist level."],
  [3.25,"Retry","move_pose","Move to x = 55 cm at the same height, then lower the block."],
  [6.4,"Result","release","The block lands inside the basket."]
 ]],
 ["handoff","Workspace and arm clearance",12,[
  [0,"Error","outside_workspace","The box is outside the left arm’s workspace."],
  [1,"Rationale","","The left arm cannot reach the box. I’ll hand the can to the right arm, which has access to that side of the table."],
  [2.4,"Retry","move_to · left","Set the cup down where the right arm can reach it."],
  [5,"Error","near_other_arm","The left arm blocks the right arm’s approach."],
  [6,"Rationale","","The right arm’s approach is blocked by the left arm. I’ll withdraw the left arm toward the front of the table to create clearance."],
  [7.5,"Retry","move_to · left","Retract the left arm by 26 cm."],
  [9.25,"Retry","move_to · right","Retry the right arm’s approach to the cup."]
 ]]
];
// On phones, repeat the active shot's main point below the film.
const decisions=[
 [0,$('.statement').textContent],
 [1,'Trained on simulated LIBERO assets with a Franka arm'],
 [8,'AuroRUA controls one or two real AgileX Piper arms.'],
 [11,$('#bimanual .intro').textContent],
 [13.44,'The box is out of the left arm’s reach.'],
 [14.75,'The left arm sets the cup on the table.'],
 [17,'The left arm blocks the right arm’s path.'],
 [18.78,'The left arm pulls back to make room.'],
 [20.05,'The right arm picks up the cup.'],
 [23.19,'The right arm moves the cup over the box.'],
 [24.74,'The yogurt is in the box.'],
 [26,$('#single .intro').textContent],
 ...reftSteps.map(([at,title,body])=>[38+at*20/23,title+' — '+body]),
 [58,$('#tool-purpose').textContent],
 [68,'Missing depth at the cap. AuroRUA queries the bottle body instead.'],
 [73,'AuroRUA moves the target 4.5 cm closer and places the block in the basket.'],
 [78,'The left arm sets down the cup, then retracts so the right arm can approach.'],
 [85,'The main results use ReF²T after the first iteration.'],
 [90,'auro-rua.github.io']
];
const decisionText=$('.mobile-caption');
movie.ontimeupdate=movie.onloadedmetadata=()=>{
 const caption=decisions.findLast(([at])=>at<=movie.currentTime)?.[1]||decisions[0][1];
 if(decisionText.textContent!==caption)decisionText.textContent=caption;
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
// Preserve the literal call text. Tokens are text nodes, never markup from a log.
function formatCall({tool,args}){
 const code=document.createElement('code');
 function token(kind,value){
  const span=document.createElement('span');
  span.className=kind;span.textContent=value;code.append(span);
 }
 token('fn',tool);
 code.append('(');
 for(const part of args.split(/("[^"]*"|[a-z_]+(?==)|-?\d+(?:\.\d+)?)/g)){
  if(!part)continue;
  if(part.startsWith('"'))token('literal',part);
  else if(/^[a-z]/.test(part))token('param',part);
  else if(/^-?\d/.test(part))token('num',part);
  else code.append(part);
 }
 code.append(')');
 return code;
}
// Each slower turn highlights one exact phrase from the recorded explanation.
const keyTurnSeconds=3;
const keyTurns={
 plant:{29:'deeper side grasp',32:'test lift',37:'lower it gently'},
 pen:{27:'short test lift',41:'regrasp',51:'shift the held marker'},
 stack:{12:'just below the cap',17:'above the box',18:'below the grasp'},
 cube:{15:'clear area',25:'wrist camera',39:'just above the yellow top'},
 waypoint:{17:'intermediate waypoint',21:'straighter wrist pose',85:'regrasp the bottle'},
 handoff:{22:'lower the can',28:'withdraw the left arm',29:'retry the right arm’s approach'},
 lift:{15:'shift slightly inward',32:'left arm holds the basket',36:'raise the basket together'}
};
// Both views use the same frame clock. Each switch retires the previous
// video callbacks without affecting the other player's position or speed.
const taskSkills = {
 "plant":["Semantic reasoning"],
 "pen":["Motion control","Precise placement"],
 "stack":["Precise placement"],
 "cube":["Semantic reasoning","Motion planning"],
 "waypoint":["Long-horizon planning","Motion planning"]
};
function taskPlayer(section,items){
 const root=$(section);
 root.append($('#task-player').content.cloneNode(true));
 const find=s=>root.querySelector(s);
 const box=find('.mini'),calls=find('.calls'),count=find('.call-number');
 const progress=find('.seek'),tabs=find('.tasks');
 const title=find('h3').textContent;
 tabs.setAttribute('aria-label',title);
 if(section==='#single'){
  find('.examples').id='examples';calls.id='calls';progress.id='single-progress';
  find('.task-detail').id='task-detail';
 }
 let drop=()=>{};
 options(tabs,items.map(x=>x[1]),i=>{
 drop();
 const [id,label,prompt]=items[i],list=turns[id];
 const fps=section==='#bimanual'?24:turnFps;
 const baseRate=1.25;
 const phrases=keyTurns[id];
 const rates=list.map((row,i)=>{
  if(!phrases?.[row.turn]||i+1===list.length)return baseRate;
  const seconds=(list[i+1].frame-row.frame)/fps;
  return Math.min(baseRate,seconds/keyTurnSeconds);
 });
 root.dataset.fps=fps;
 const task=document.createElement('b');task.textContent='Task:';
 find('.task-detail').replaceChildren(task,' “'+(prompt||taskPrompts[id])+'”');
 if(taskSkills[id]){
  const tags=document.createElement('span');
  tags.className='task-tags';
  for(const skill of taskSkills[id]){
   const tag=document.createElement('span');
   tag.textContent=skill;tags.append(tag);
  }
  find('.task-detail').append(tags);
 }
 const clip=section==='#single'?id+'-turns':id;
 mini(box,clip,label,true);
 const v=box.querySelector('video'),player=managed.get(box);
 v.preload='auto';
 v.defaultPlaybackRate=v.playbackRate=baseRate;
 progress.max=list.at(-1).frame+1;
 const number=document.createElement('span');
 number.className='single-time';box.append(number);
 let active=-1,callback=0,disposed=false,pending=null,objectUrl=null;
 const request=new AbortController();
 const src='media/'+clip+'.mp4';
 // Some static hosts ignore byte ranges and seek every MP4 back to time
 // zero. Give each short task clip a local, seekable URL in the browser.
 async function loadClip(){
  box.setAttribute('aria-busy','true');
  if(location.protocol!=='file:'){
   try{
    const response=await fetch(src,{signal:request.signal});
    if(!response.ok)throw Error(response.status);
    const blob=await response.blob();
    if(disposed)return;
    objectUrl=URL.createObjectURL(blob.type==='video/mp4'?blob:blob.slice(0,blob.size,'video/mp4'));
   }catch{
    if(disposed)return;
   }
  }
  if(objectUrl)v.onerror=()=>{
   v.onerror=null;
   if(disposed)return;
   v.src=src;update(player);
  };
  v.src=objectUrl||src;
  update(player);
 }
 calls.replaceChildren();
 const buttons=list.map(row=>{
  const button=document.createElement('button');
  const label=document.createElement('span');label.textContent='Turn '+row.turn;
  button.dataset.start=row.frame;
  const note=document.createElement('em');
  const phrase=phrases?.[row.turn];
  const start=phrase?row.why.indexOf(phrase):-1;
  if(start<0)note.textContent=row.why;
  else{
   const keyword=document.createElement('b');
   keyword.textContent=phrase;
   note.append(row.why.slice(0,start),keyword,row.why.slice(start+phrase.length));
  }
  button.append(label,note,formatCall(row));
  if(row.result){
   const feedback=document.createElement('strong');
   feedback.textContent=row.result;
   button.append(feedback);
  }
  button.onclick=()=>seekFrame(row.frame);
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
  const f=Math.max(0,Math.round(seconds*fps));
  const j=list.findLastIndex(row=>row.frame<=f);
  track(progress,f);
  if(j===active)return;
  const old=active;active=j;
  if(v.playbackRate!==rates[j])v.playbackRate=rates[j];
  if(old>=0)buttons[old].setAttribute('aria-pressed','false');
  buttons[j].setAttribute('aria-pressed','true');
  number.textContent='Turn '+list[j].turn;
  count.textContent=(j+1)+' / '+list.length;
  progress.setAttribute('aria-valuetext',number.textContent+', key action '+(j+1)+' of '+list.length);
  center(j,!v.paused&&j===old+1&&old>=0)
 }
 function seekFrame(frame){
  if(disposed)return;
  player.stopped=true;
  v.pause();
  pending=frame;
  show(frame/fps);
  center(active,false);
  // Keep only the latest selection while the file is still loading.
  if(v.readyState>=1)v.currentTime=(frame+.22)/fps;
 }
 v.onloadedmetadata=()=>{
  progress.max=Math.round(v.duration*fps)-1;
  v.playbackRate=rates[active]??baseRate;
  if(pending!==null)v.currentTime=(pending+.22)/fps;
  else show(v.currentTime);
 };
 v.onloadeddata=()=>box.removeAttribute('aria-busy');
 v.onseeked=()=>{
  if(v.seeking||disposed)return;
  pending=null;
  if(v.paused||!v.requestVideoFrameCallback)show(Math.floor(v.currentTime*fps+.00001)/fps);
  if(v.paused&&active>=0)center(active,false);
 };
 function presented(now,metadata){
  if(disposed)return;
  if(!v.seeking&&pending===null&&!v.paused)show(metadata.mediaTime);
  callback=v.requestVideoFrameCallback(presented)
 }
 function fallback(){
  if(disposed)return;
  if(!v.seeking&&pending===null)show(Math.floor(v.currentTime*fps+.00001)/fps);
  callback=requestAnimationFrame(fallback)
 }
 if(v.requestVideoFrameCallback)callback=v.requestVideoFrameCallback(presented);
 else callback=requestAnimationFrame(fallback);
 progress.oninput=()=>seekFrame(Number(progress.value));
 const resize=new ResizeObserver(()=>{if(active>=0)center(active,false)});
 resize.observe(calls);
 drop=()=>{
  disposed=true;resize.disconnect();
  request.abort();
  v.onloadedmetadata=v.onloadeddata=v.onseeked=v.onerror=null;
  // Retire the reader before releasing its URL on rapid tab changes.
  v.onerror=null;v.pause();v.removeAttribute('src');v.load();
  if(objectUrl)setTimeout(()=>URL.revokeObjectURL(objectUrl),500);
  if(v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(callback);else cancelAnimationFrame(callback)
 };
 show(0);loadClip();
 });
}
taskPlayer('#bimanual',[
 ['handoff','Yogurt handoff'],
 ['lift','Basket lift']
]);
taskPlayer('#single',[
 ['plant','Potato'],['pen','Marker'],['stack','Containers','Stack the chicken powder jar upright on the cylindrical chocolate box.'],
 ['cube','Cubes'],['waypoint','Basket']
]);
document.addEventListener('visibilitychange',()=>managed.forEach(update));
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
// Each column uses one six-second loop for its three simultaneous demos.
const toolGroups=[
 ['Perception',[
  ['back_project','Map a pixel and its depth to a 3D point.'],
  ['region_stats','Group depth samples by height.'],
  ['sam3_detect','Rank matching masks by confidence.']
 ]],
 ['Execution',[
  ['move_to','Move without changing orientation.'],
  ['move_pose','Set position and orientation together.'],
  ['rotate_wrist','Rotate the gripper in place.']
 ]],
 ['Auxiliary',[
  ['describe_pose','Read the direction of the gripper.'],
  ['crop_zoom','Magnify a selected region.'],
  ['view_camera_meta','Read the camera calibration.']
 ]]
];
const toolDetails=$('#tool-details');
for(const [group,items] of toolGroups){
 const id=group.toLowerCase(),src='media/tools-'+id;
 const column=document.createElement('section');
 column.className='tool-group';
 column.innerHTML='<h4>'+group+'</h4><button class="toggle"></button>'+
  '<video playsinline loop muted preload="none" width="240" height="720" poster="'+src+'.jpg" src="'+src+'.mp4" aria-label="'+group+' tools"></video>';
 $('.tool-matrix').append(column);
 control(column,column.querySelector('video'),column.querySelector('.toggle'),group+' tools');
 items.forEach(([name,description],i)=>{
  const btn=document.createElement('button');
  btn.className='tool-preview';
  btn.setAttribute('aria-controls',id);
  btn.innerHTML='<code>'+name+'</code>'+description;
  btn.onclick=()=>{
   toolDetails.open=true;
   const panel=$('#'+id),tab=panel.querySelectorAll('#sensor-buttons button,#aux-buttons button')[i];
   if(tab)tab.click();
   const target=tab||panel.querySelectorAll('.mini .toggle')[i];
   target.focus({preventScroll:true});
   (tab?panel:target.closest('figure')).scrollIntoView({block:'center'});
  };
  column.append(btn);
 });
}
function showLinkedTool(){
 if(['#perception','#execution','#auxiliary'].includes(location.hash)){
  toolDetails.open=true;
  $(location.hash).scrollIntoView({block:'start'});
 }
}
addEventListener('hashchange',showLinkedTool);
showLinkedTool();
const perceptions=[
 ['point','back_project','Project a single pixel with valid depth into 3D coordinates in the robot’s frame.'],
 ['area','region_stats','Group depth samples in a rectangular region by height to distinguish the two stacked cubes.'],
 ['masks','sam3_detect','Find regions matching “white bottle with blue cap” and rank the candidate masks by confidence.']
];
const sense=$('.sense'),sensor=tutorial('.sense','perception');
options($('#sensor-buttons'),perceptions.map(x=>x[1]),i=>{
 const [id,lab,desc]=perceptions[i],rate=sensor.playbackRate;
 sensor.poster='media/'+id+'.jpg';sensor.src='media/'+id+'.mp4';
 sensor.setAttribute('aria-label',lab);sensor.defaultPlaybackRate=sensor.playbackRate=rate;
 $('.sense-note').textContent=desc;
 const player=managed.get(sense);player.stopped=reduced;
 if(player.on)update(player);
 sensor.loop=true;
});
const benchmarks=[
 ['LIBERO-PRO',[['AuroRUA',80.9],['SenseNova-RoboRSI',61.5],['PEAR',57.5]],'Overall success across four suites. All three models have 27B parameters and use no prior experience from the evaluation tasks.'],
 ['ManiSkill3',[['AuroRUA',53.8],['SenseNova-RoboRSI',47.7],['PEAR',38.7]],'Transfer to a different simulator across 13 tasks with three variants each. No method was fine-tuned on ManiSkill3.'],
 ['Single arm',[['AuroRUA',68],['PEAR',24],['Qwen3.8-27B',0]],'Five tasks on a real Piper arm, five trials per task. AuroRUA completed 17 of 25 trials.'],
 ['Bimanual',[['Yogurt handoff',70],['Basket lift',70]],'Both bars show AuroRUA on the dual-arm Piper, with 10 trials per task.']
];
const jumpToBenchmark=createComparisons($('#comparisons'),i=>{
 $$('#bench button').forEach((tab,n)=>tab.setAttribute('aria-pressed',n===i));
 const [,data,note]=benchmarks[i];
 $('#bars').innerHTML=data.map(([name,v])=>'<div class="bar'+(name==='AuroRUA'||benchmarks[i][0]==='Bimanual'?' ours':'')+'"><span>'+name+'</span><div><i style="width:'+v+'%"></i></div><span>'+v.toFixed(1)+'%</span></div>').join('');
 $('#note').textContent=note;
});
const benchButtons=options($('#bench'),benchmarks.map(x=>x[0]),jumpToBenchmark);
if(new URLSearchParams(location.search).get('bench')==='bimanual')benchButtons[3].click();
const reveals=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');reveals.unobserve(e.target)}}),{rootMargin:'0px 0px -5% 0px'});
$$('.reveal,.chart').forEach(el=>reveals.observe(el));

// Use the video clock for both the action and the active explanation.
for(const [id,title,duration,steps] of recoveries){
 const row=document.createElement('section');
 row.className='recovery-row';
 row.innerHTML='<h4>'+title+'</h4><div class="recovery-player"><div class="mini"></div>'+
  '<input type="range" min="0" max="'+duration+'" step="0.01" value="0" aria-label="Seek '+title+'"></div>'+
  '<div class="recovery-steps"></div>';
 $('.recoveries').append(row);
 const box=row.querySelector('.mini'),rail=row.querySelector('input'),log=row.querySelector('.recovery-steps');
 mini(box,'retry-'+id,title);
 const video=box.querySelector('video'),player=managed.get(box);
 video.preload='metadata';
 function jump(t){
  player.stopped=true;video.pause();video.currentTime=t;
  show(t);
 }
 // Stack both handoff phases in one grid cell to reserve the taller height.
 const phases=(id==='handoff'?[0,5]:[0]).map(()=>{
  const div=document.createElement('div');log.append(div);return div;
 });
 const entries=steps.map(([t,role,call,line])=>{
  const button=document.createElement('button');
  button.dataset.role=role;
  const label=document.createElement('b');label.textContent=role;
  button.append(label);
  if(call){
   const code=document.createElement('code');code.textContent=call;button.append(code);
  }
  const text=document.createElement('span');text.textContent=line;button.append(text);
  button.onclick=()=>jump(t+.025);
  phases[id==='handoff'&&t>=5?1:0].append(button);return button;
 });
 let active=-1;
 function show(t){
  rail.value=t;
  const i=steps.findLastIndex(step=>step[0]<=t);
  if(active===i||i<0)return;
  active=i;
  const current=id==='handoff'&&t>=5?1:0;
  phases.forEach((phase,j)=>{phase.style.visibility=j===current?'visible':'hidden'});
  entries.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 }
 rail.oninput=()=>jump(+rail.value);
 if(video.requestVideoFrameCallback){
  function sync(_,meta){
   if(!video.paused&&!video.seeking)show(meta.mediaTime);
   video.requestVideoFrameCallback(sync);
  }
  video.requestVideoFrameCallback(sync);
 }else video.ontimeupdate=()=>show(video.currentTime);
 video.onseeked=()=>show(video.currentTime);
 show(0);
}
