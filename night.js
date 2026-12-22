// The hill is the local origin. All moving parts share the same SVG coordinates.
(() => {
 const cover=document.querySelector('.cover');
 const byId=id=>document.getElementById(id);
 const scene=byId('story'), wish=byId('wish'), speech=byId('speech');
 const tools=byId('tools'), lines=byId('tool-lines');
 const compact=matchMedia('(prefers-reduced-motion: reduce)');
 const zh=navigator.language.startsWith('zh');
 const halo=(id,color)=>'<radialGradient id="'+id+'"><stop stop-color="'+color+'"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></radialGradient>';
 scene.innerHTML=`<svg viewBox="-500 -820 1000 1000" xmlns="http://www.w3.org/2000/svg">
 <defs>
  ${halo('amber','#ffc477')}${halo('sun','#fff5c1')}
  <g id="joint">
   <circle r="14" fill="#434968"/><circle r="10" fill="var(--china)"/><circle r="5" fill="#8393b1"/>
  </g>
 </defs>
 <g fill="#131834" opacity=".56">
  <ellipse cx="-76" cy="1" rx="52" ry="7"/>
  <ellipse cx="88" cy="1" rx="88" ry="10"/>
 </g>
 <g id="child" transform="translate(-77 0)">
  <path fill="#343a61" d="M-24 -74H-6L-10 -10H-24ZM6 -74H23L24 -10H10Z"/>
  ${[-1,1].map(side=>`<g transform="scale(${side} 1)">
   <path fill="#54597d" d="M6 -26H26V-10Q36 -9 36 -1H7Z"/>
   <path fill="#b1cee0" d="M6 -26H26V-21H6Z"/>
  </g>`).join('')}
  <path d="M-22 -136Q-46 -128 -48 -81L-33 -78L-16 -119Z" fill="var(--china)"/>
  <path d="M-48 -84Q-52 -64 -41 -66L-35 -81Z" fill="#454e75"/>
  <g id="child-arm">
   <path d="M-12 0Q-7 -17 10 -9Q18 -3 18 52L-1 55Z" fill="var(--lilac)"/>
   <path d="M1 53Q-2 71 9 72Q18 72 16 51Z" fill="#4d577b"/>
   <path id="point" d="M13 64V80" stroke="#525a7c" stroke-width="7" stroke-linecap="round"/>
  </g>
  <path d="M-30 -137Q0 -149 29 -137L42 -61Q6 -50 -42 -61Z" fill="var(--china)"/>
  <path d="M10 -135L29 -137L42 -61Q23 -55 6 -56Z" fill="var(--lilac)"/>
  <path class="cut" d="M-30 -137L5 -56Q-22 -56 -42 -61Z" fill="var(--snow)"/>
  <path d="M-31 -134L-14 -113L-36 -64Z" fill="var(--snow)"/>
  <path d="M-30 -137Q-6 -68 30 -132Z" fill="#9daeca"/>
  <path d="M-32 -138Q-8 -82 30 -132L27 -144Z" fill="var(--snow)"/>
  <g id="tail">
   <path d="M-26 -146C-68 -142 -58 -118 -101 -125L-93 -116L-101 -109Q-75 -103 -54 -124Q-40 -138 -24 -134Z" fill="#589baf"/>
   <path d="M-25 -150C-76 -119 -93 -176 -139 -143L-119 -143L-125 -132C-96 -151 -68 -102 -22 -137Z" fill="var(--scarf)"/>
   <path d="M-25 -150Q-48 -137 -71 -145L-52 -128Q-38 -126 -22 -137Z" fill="#4ca8b2"/>
  </g>
  <g id="child-head">
   <path d="M-39 -191Q-38 -148 -2 -148Q29 -146 39 -169L44 -173L38 -181V-200Z" fill="#ffceac"/>
   <path d="M-43 -192Q-42 -139 20 -151L26 -178L31 -175L34 -204Z" fill="#353451"/>
   <circle cx="26" cy="-171" r="5" fill="#ffceac"/>
   <circle cx="36" cy="-184" r="2" fill="#222945"/>
   <g transform="rotate(-9 0 -203)">
    <path fill="var(--china)" d="M-43 -201C-41 -263 33 -254 43 -201Z"/>
    <path fill="var(--snow)" d="M-43 -201Q-41 -244 -8 -244Q-27 -229 -24 -201Z"/>
    <path fill="var(--lilac)" d="M14 -241Q39 -233 43 -201H24Q24 -232 14 -241Z"/>
    <circle cx="-21" cy="-244" r="13" fill="var(--snow)"/>
    <path fill="var(--snow)" d="M-48 -206Q0 -215 46 -206V-187Q2 -194 -48 -186Z"/>
    <path fill="var(--china)" d="M23 -209L46 -206V-187L23 -190Z"/>
   </g>
  </g>
  <path d="M-35 -161Q-5 -148 33 -162Q40 -152 34 -140Q-1 -129 -38 -144Z" fill="var(--scarf)"/>
  <path d="M-38 -144L-35 -151Q-8 -138 34 -147V-140Q-1 -128 -38 -144Z" fill="#58afbb"/>
 </g>
 ${polarRover.model}
 <g id="arm">
  ${['upper','lower'].map(id=>`<g id="${id}">
   ${[4,3,2,1,0].map(i=>`<g data-tube="${i}">
    <rect class="tube" y="${-12+i*1.45}" height="${24-i*2.9}" width="78" rx="2" fill="${['var(--china)','#97a4c2','#788aaa','#8e9aba','#7d89aa'][i]}"/>
    <g class="collar"><rect x="-5" y="${-12+i*1.45}" width="5" height="${24-i*2.9}" fill="#68759b"/></g>
   </g>`).join('')}
  </g>`).join('')}
  <use id="shoulder" href="#joint" transform="translate(${polarRover.shoulder.join(" ")}) scale(1.09)"/><use id="elbow" href="#joint"/>
  <g id="claw">
   <g id="wrist-stop">
    <circle r="43" fill="url(#amber)"/>
    <path d="M-18 17A25 25 0 0 1 5 -24" stroke="#ffcf8c" fill="none" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M4 -20 6 -29" stroke="#ffdfab" stroke-width="3"/>
   </g>
   <use href="#joint" transform="scale(.84)"/>
   <circle id="wrist-light" r="5"/>
   <rect x="5" y="-15" width="15" height="30" rx="3" fill="#606c92"/>
   ${[1,-1].map(i=>'<g id="jaw'+i+'"><path d="M9 9L15 4L28 14H46L53 9L55 15L48 23H23Z" fill="var(--china)"/><path d="M28 14H46V18H28Z" fill="#69c9bd"/></g>').join('')}
  </g>
 </g>
 <circle id="gift-light" r="130" fill="url(#amber)" opacity="0" style="mix-blend-mode:screen"/>
 <g id="stardust"></g>
 <g id="star">
  <circle id="bloom" r="74" fill="url(#amber)" opacity=".6"/>
  <circle r="33" fill="url(#sun)"/>
  <g id="rays" fill="#ffdfa1">
   <path d="M0 -42L2 -3L34 0L2 3L0 42L-2 3L-34 0L-2 -3Z"/>
   <path d="M0 -26L1 -1L26 0L1 1L0 26L-1 1L-26 0L-1 -1Z" transform="rotate(45)"/>
  </g>
  <path d="M0 -16L4 -5L15 -5L7 2L10 13L0 7L-10 13L-7 2L-15 -5L-4 -5Z" fill="#fff9ce" stroke="#ffd575" stroke-width="1.4"/>
 </g>
 </svg>`;
 // Sparse light motes above the grass, pinpoints above the aurora.
 let seed=127;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<124;i++){
  const fly=i<29,el=document.createElement('i');
  const duration=1.6+random()*4;
  el.className=fly?'mote':'';
  el.style.cssText='left:'+100*random()+'%;top:'+(fly?74+random()*19:random()*54)+'%;color:'+
   (fly?'#ffd378':i%3?'#b3dffa':'#e7cbff')+';--d:'+(fly?2+random()*1.6:.5+1.4*random())+
   'px;--beat:'+duration+'s;animation-delay:-'+random()*8+'s';
  byId('fireflies').append(el);
 }
 const dust=Array.from({length:19},(_,i)=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg','circle');
  el.setAttribute('r',random()*2+1);el.setAttribute('fill','#fff7ae');byId('stardust').append(el);
  return {el,a:i*2.4,r:30+random()*62};
 });
 const {cos,sin,atan2,hypot,acos,PI}=Math,deg=180/PI;
 const mix=(a,b,q)=>a+(b-a)*q;
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
 function smooth(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
 function pose(id,x,y,angle=0,sx=1,sy=sx){
  byId(id).setAttribute('transform','translate('+x+' '+y+') rotate('+angle+') scale('+sx+' '+sy+')');
 }
 // Each link is a stack of nested sleeves. Move the collars apart
 // as it extends, leaving the bearing, claw and markings at 1:1 scale.
 const links=['upper','lower'].map(id=>({
  id,tubes:[...byId(id).querySelectorAll('[data-tube]')].map(el=>({
   el,index:Number(el.dataset.tube),shaft:el.querySelector('.tube'),ring:el.querySelector('.collar')
  }))
 }));
 function telescope(link,x,y,angle,length){
  pose(link.id,x,y,angle*deg);
  const sleeve=Math.min(length,Math.max(61,Math.ceil((length+36)/5)));
  const travel=(length-sleeve)/4;
  for(const tube of link.tubes){
   const i=tube.index;
   tube.el.setAttribute('transform','translate('+i*travel+' 0)');
   tube.shaft.setAttribute('width',sleeve);
   tube.ring.setAttribute('transform','translate('+sleeve+' 0)');
  }
 }
 const [sx,sy]=polarRover.shoulder,offered=[5,-181];
 let target;
 function placeStar(){
  const width=cover.clientWidth,height=cover.clientHeight;
  const unit=scene.getBoundingClientRect().width/1000;
  // Use the actual SVG origin so the same IK works at every aspect ratio.
  const sky=scene.getBoundingClientRect(),box=cover.querySelector('.night').getBoundingClientRect();
  const narrow=width<=height;
  const x=width*(narrow ? .62 : .515);
  const y=height*(narrow ? .487 : .403);
  target=[(x-(sky.left-box.left+sky.width/2))/unit,(y-(sky.top-box.top+sky.height*.82))/unit];
 }
 // A fixed shoulder, two variable-length links and a rotating wrist.
 // move_to holds the gripper pitch. When the wrist saturates the forearm
 // stops rotating, even though the links can extend to the requested length.
 const wristLimit=.68;
 function solveArm(tipX,tipY,pitch,pinch,limit,fold,approach){
  const dx=tipX-sx-40*cos(pitch),dy=tipY-sy-40*sin(pitch);
  const distance=hypot(dx,dy);
  const extension=Math.min(limit,Math.max(72,distance/2+7*(1-smooth(110,2*limit,distance))));
  // Fold under the chassis on delivery and swing back below the lenses.
  const direction=atan2(dy,dx),bend=fold*acos(clamp(distance/(2*extension)));
  const length=Math.min(extension,distance/(2*cos(bend)));
  const a=direction+bend;
  const requested=direction-bend;
  const b=mix(requested,Math.max(requested,pitch-wristLimit),approach);
  const blocked=b>requested+.001;
  const indicator=byId('wrist-light');
  indicator.setAttribute('fill',blocked?'#ffc078':'#abfff1');
  byId('wrist-stop').setAttribute('opacity',blocked?'.95':'0');
  const ex=sx+length*cos(a),ey=sy+length*sin(a);
  const wx=ex+length*cos(b),wy=ey+length*sin(b);
  telescope(links[0],sx,sy,a,length);telescope(links[1],ex,ey,b,length);
  pose('elbow',ex,ey);
  pose('claw',wx,wy,pitch*deg);
  for(const sign of [-1,1]){
   const angle=sign*mix(8,-5,pinch);
   byId('jaw'+sign).setAttribute('transform','rotate('+angle+' 12 0) scale(1 '+sign+')');
  }
  return [wx+40*cos(pitch),wy+40*sin(pitch)];
 }
 function cubic(a,b,c,d,t){
  const v=1-t;
  return a*v*v*v+3*b*v*v*t+3*c*v*t*t+d*t*t*t;
 }
 // Each observation precedes its call on the same clock as the arm.
 const turns=[
  {at:.5,run:1.32,reason:zh?'先保持手腕角度，移向星星。':'I’ll keep my wrist steady.',fn:'move_to',args:'star'},
  {at:3.75,run:4.67,reason:zh?'手腕转到极限了。换个工具，调整抓取角度。':'My wrist hit its limit. I’ll switch tools and tilt the gripper.',fn:'move_pose',args:'star, θ'},
  {at:6.92,run:7.32,reason:zh?'对准了，轻轻夹住。':'Aligned. I’ll grip it gently.',fn:'set_gripper',args:'1'}
 ];
 const held=[0,.5,.85,1.32,2.1,3.56,3.9,4.7,5.4,5.9,6.95,7.32,7.9,9.1,9.5,10,11.1];
 const end=11.1,normalRate=1.32;
 const replay=byId('replay-story'),inlineReplay=byId('replay-inline');
 const enter=cover.querySelector('.enter');
 // A fresh page starts once. Returning to the cover resumes the same timeline.
 // Reduced-motion visitors can still opt in to the stepped replay.
 let playing=!compact.matches,time=playing?0:end,fast=false;
 byId('request').textContent=zh?'“我想要那颗星星！”':'“I want that star!”';
 speech.lang=tools.lang=zh?'zh':'en';
 replay.textContent=zh?'重播':'Replay';
 function controls(){
  const done=!playing;
  cover.dataset.step=done?'1':'0';
  cover.classList.toggle('finished',done);
  cover.classList.toggle('playing',playing);
  if(done&&document.activeElement===wish)enter.focus({preventScroll:true});
  const explore=zh?'查看项目':'Explore';
  const speedUp=zh?'加速播放动画':'Play intro at double speed';
  wish.setAttribute('aria-label',done?explore:speedUp);
  wish.setAttribute('aria-disabled',String(playing&&fast));
  replay.hidden=!done;inlineReplay.hidden=!done;
  enter.textContent=done?explore:(zh?'跳过动画':'Skip intro');
 }
 function finish(){
  time=end;playing=false;fast=false;
  controls();
 }
 function restart(){
  if(playing)return;
  scrollTo({top:0,behavior:'instant'});
  time=0;playing=true;fast=false;
  controls();draw(0);resume();
  wish.focus({preventScroll:true});
 }
 // Scroll the log past the previous thought, keeping its call for context.
 function followLog(smooth=false){
  const current=lines.lastElementChild;
  if(!current)return;
  const code=current.previousElementSibling?.querySelector('code');
  // Fit whole lines even when a translation wraps onto two or three lines.
  const single=(cover.clientWidth<=cover.clientHeight||cover.clientHeight<520);
  const offset=single?current.offsetTop:(code?.offsetTop||0);
  lines.style.height=(current.offsetTop+current.offsetHeight-offset)+'px';
  lines.scrollTo({top:offset,behavior:smooth&&!single&&!compact.matches?'smooth':'instant'});
 }
 let logWidth=0;
 new ResizeObserver(([entry])=>{
  if(entry.contentRect.width===logWidth)return;
  logWidth=entry.contentRect.width;
  followLog();
 }).observe(tools);
 document.fonts.ready.then(()=>followLog());
 let stage=-1;
 function caption(t){
  const index=turns.findLastIndex(turn=>t>=turn.at);
  const run=index>=0&&t>=turns[index].run;
  const cue=t>=9.42?8:2*(index+1)+Number(run);
  if(stage===cue)return;
  stage=cue;
  speech.classList.toggle('shown',t<9.42);
  tools.classList.toggle('shown',index>=0&&t<9.42);
  if(index<0){lines.replaceChildren();lines.style.height="";return}
  if(t>=9.42)return;
  while(lines.children.length<=index){
   const turn=turns[lines.children.length];
   const row=byId('robot-turn').content.firstElementChild.cloneNode(true);
   row.querySelector('.reason').textContent=turn.reason;
   row.querySelector('code b').textContent=turn.fn;
   row.querySelector('code span').textContent=turn.args;
   lines.append(row);
  }
  const code=lines.lastElementChild.querySelector('code');
  code.hidden=!run;
  followLog(true);
 }
 let pointerX=.22,pointerY=-.32,aimX=pointerX,aimY=pointerY;
 let clock=0,visible=false,frame=0,previous=null;
 const animateRover=polarRover.bind(scene);
 function draw(t){
  const ease=(a,b)=>smooth(a,b,t);
  const ask=ease(0,.67),turn=ease(.05,1.14),reach=ease(1.85,3.56);
  const retract=ease(4.68,5.42),align=ease(5.68,6.87),catching=ease(7.32,7.7);
  const give=ease(7.99,9.84),open=ease(9.91,10.25),rest=ease(10.25,11.05);
  const breath=compact.matches?0:sin(clock*2.2);
  animateRover({turn,look:ease(1.35,2.1),align,give,breath,aim:aimX*(1-turn),
   hesitate:ease(3.56,4.03)-ease(4.8,5.48),
   blink:ease(1.19,1.29)-ease(1.29,1.46)+ease(4.18,4.32)-ease(4.32,4.52)});
  byId('tail').setAttribute('transform','rotate('+(breath*3.8)+' -24 -150)');
  byId('child-head').setAttribute('transform','rotate('+(-9*ask+9*give+breath)+' 0 -155)');
  pose('child-arm',28,-137,-12-131*ask+19*give);
  byId('point').setAttribute('opacity',ask-give);

  const idleX=sx+94+23*aimX,idleY=sy+16+60*aimY;
  const idlePitch=atan2(idleY-sy,idleX-sx)+.42;
  const [tx,ty]=target;
  const pitchAtStar=atan2(ty-sy,tx-sx);
  const span=hypot(tx-sx,ty-sy)-40;
  const limit=span/2+22;
  // Retract before the change of pose so that the new pitch is visible.
  const intent=reach-.31*retract+.31*align;
  const gripAngle=pitchAtStar-.24;
  const roll=ease(5.12,5.96);
  let pitch=mix(mix(idlePitch,pitchAtStar+.78,ask),gripAngle,roll);
  let px=mix(idleX,tx,intent),py=mix(idleY,ty,intent);
  // Retract on the right before curving beneath the lenses to deliver.
  const lower=ease(7.99,9.05),pass=ease(9.03,9.84);
  if(lower>0){
   px=mix(tx,256,lower);py=mix(ty,-105,lower);
   pitch=mix(gripAngle,-1.2,lower);
  }
  if(pass>0){
   px=cubic(256,212,57,offered[0],pass);
   py=cubic(-105,-32,-64,offered[1],pass);
   pitch=mix(-1.2,-1.9,pass);
  }
  if(rest>0){
   px=cubic(offered[0],46,206,idleX,rest);
   py=cubic(offered[1],-54,-32,idleY,rest);
   pitch=mix(-1.9,idlePitch,rest);
  }
  const fold=1-2*smooth(.25,.62,pass)+2*smooth(.38,.75,rest);
  const [hx,hy]=solveArm(px,py,pitch,catching-open,limit,fold,ease(2.5,3.25)-lower);
  const holding=t>=7.7&&t<9.91;
  const [starX,starY]=holding?[hx,hy]:t>=9.91?offered:target;
  pose('gift-light',starX,starY);
  byId('gift-light').setAttribute('opacity',.30*ease(9.1,9.92));
  pose('star',starX,starY,0,1+.1*breath+.18*sin(PI*catching));
  pose('rays',0,0,clock*4,1-.48*catching+.32*open);
  byId('bloom').setAttribute('opacity',.6+.25*catching+.13*breath);
  const burst=t<9.75?ease(7.46,8.31):ease(9.77,10.8);
  byId('stardust').setAttribute('opacity',sin(burst*PI));
  if(burst>0&&burst<1)for(const {el,a,r} of dust){
   el.setAttribute('cx',starX+cos(a)*r*burst);el.setAttribute('cy',starY+sin(a)*r*burst+28*burst*burst);
  }
  caption(t);
 }
 function tick(now){
  const dt=previous===null?0:Math.min(.1,(now-previous)/1000);
  previous=now;frame=0;
  if(!compact.matches)clock+=dt;
  aimX=mix(aimX,pointerX,1-Math.exp(-9*dt));
  aimY=mix(aimY,pointerY,1-Math.exp(-9*dt));
  if(playing){
   time+=normalRate*dt*(fast?2:1);
   if(time>=end)finish();
  }
  // Reduced motion keeps the captions and uses still poses for each action.
  draw(compact.matches&&playing?held.findLast(t=>t<=time):time);
  if(!compact.matches||playing)frame=requestAnimationFrame(tick);
 }
 function resume(){
  cancelAnimationFrame(frame);previous=null;
  const running=visible&&!document.hidden&&!cover.hasAttribute('data-out');
  cover.classList.toggle('offscreen',!running);
  if(running)frame=requestAnimationFrame(tick);
 }
 cover.addEventListener('pointermove',e=>{
  if(playing||compact.matches||e.pointerType==='touch')return;

  const rect=cover.getBoundingClientRect();
  pointerX=clamp((e.clientX-rect.left)/rect.width*2-1,-1,1);
  pointerY=clamp((e.clientY-rect.top)/rect.height*2-1,-1,1);
 });
 cover.addEventListener('pointerleave',()=>{pointerX=.22;pointerY=-.32});
 replay.onclick=inlineReplay.onclick=restart;
 wish.onclick=()=>{
  if(!playing){enter.click();return}
  if(!fast){fast=true;controls()}
 };
 enter.addEventListener('click',()=>{
  if(playing){finish();draw(time)}
 });
 controls();
 document.addEventListener('visibilitychange',resume);
 compact.addEventListener('change',resume);
 new MutationObserver(resume).observe(cover,{attributes:true,attributeFilter:["data-out"]});
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;

  resume();
 }).observe(cover);
 placeStar();new ResizeObserver(()=>{placeStar();followLog();resume()}).observe(cover);
 draw(time);
})();
