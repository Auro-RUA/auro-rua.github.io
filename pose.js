// Orthographic projection in the robot base frame. Zero tilt is negative Z.
(()=>{
const panels=[$('#orientation'),$('#crop-demo'),$('#camera-demo')];
options($('#aux-buttons'),['describe_pose','crop_zoom','view_camera_meta'],i=>{
 panels.forEach((el,j)=>el.hidden=i!==j);
});
const root=$('#orientation'),can=$('.space canvas'),c=can.getContext('2d'),btn=$('.space button'),angle=$('#angle');
const unit=[.5,-.002,-.866],r=Math.PI/180;
let auto=!reduced,visible=false,deg=29.97,phase=0,last=0;
const project=([x,y,z])=>[473+(x*.835-y*.55)*1.24,380+(x*.55+y*.835)*.47-z*1.14];
const poly=(pts,color,line,w=1)=>{
 c.beginPath();pts.map(project).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 if(color){c.closePath();c.fillStyle=color;c.fill()}
 if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
};
const label=(p,s,col,x=0,y=0)=>{
 const [a,b]=project(p);c.font='500 52px Georgia,serif';c.fillStyle=col;c.fillText(s,a+x,b+y);
};
function arrow(p,q,col,w=5){
 const [x,y]=project(p),[u,v]=project(q);
 poly([p,q],null,col,w);
 c.save();c.translate(u,v);c.rotate(Math.atan2(v-y,u-x));c.fillStyle=col;c.beginPath();c.moveTo(8,0);c.lineTo(-18,10);c.lineTo(-18,-10);c.fill();c.restore()
}
function render(){
 const a=deg*r,k=Math.sin(a),z=Math.cos(a);
 const local=([x,y,h])=>[x*z+h*k,y,x*k-h*z];
 c.clearRect(0,0,1000,760);c.lineJoin='round';
 for(let j=-5;j<=5;j++){
  poly([[-275,j*55,-120],[275,j*55,-120]],null,'#dfdbe7',1.6);
  poly([[j*55,-275,-120],[j*55,275,-120]],null,'#dfdbe7',1.6);
 }
 const o=[0,0,0];
 for(const [p,col,key,dx,dy] of [[[352,0,0],'#bc4d58','X',13,9],[[0,345,0],'#167960','Y',-30,26],[[0,0,265],'#496bba','Z',-8,-15]]){
  arrow(o,p,col,4);label(p,key,col,dx,dy)
 }
 c.setLineDash([10,10]);poly([o,[0,0,-251]],null,'#857e90',3);c.setLineDash([]);
 label([0,0,-255],'Down', '#676075',-155,15);
 const faces=[];
 function box(cx,cy,ch,w,d,h,colors){
  const pts=Array.from({length:8},(_,n)=>local([cx+(n&1?1:-1)*w/2,cy+(n&2?1:-1)*d/2,ch+(n&4?1:-1)*h/2]));
  [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]].forEach((f,i)=>{
   const p=f.map(k=>pts[k]);const depth=p.reduce((sum,[x,y,z])=>sum+.51*x+.77*y+.38*z,0);
   faces.push({p,col:colors[[0,2,1,1,2,0][i]],depth});
  })
 }
 const metal=['#adb4c4','#798397','#424d68'],dark=['#555b75','#35394e','#232b42'];
 box(0,0,-203,66,68,90,metal);
 box(0,0,-135,106,102,74,dark);
 box(0,0,-76,83,156,45,metal);
 for(const s of [-1,1]){box(0,s*60,-14,41,22,82,dark);box(0,s*47,33,32,21,31,metal)}
 faces.sort((a,b)=>a.depth-b.depth).forEach(f=>poly(f.p,f.col,'#262c44',1.5));
 const axis=local([0,0,222]);
 arrow(o,axis,'#844ab6',7);
 const [u,v]=project(o);c.fillStyle='#844ab6';c.beginPath();c.arc(u,v,9,0,7);c.fill();
 label(axis,'Approach','#7437a3',Math.min(12,766-project(axis)[0]),54);
 const arc=Array.from({length:50},(_,i)=>[133*Math.sin(a*i/49),0,-133*Math.cos(a*i/49)]);
 poly(arc,null,'#9256c0',4);
 angle.value=deg;
 const exact=Math.abs(deg-29.97)<.005;
 const vec=exact?unit:[k,0,-z];
 root.querySelector('.readout').textContent=(exact?'Recorded':'Illustration')+' · '+deg.toFixed(2)+'° from vertical\napproach_axis\n['+vec.map(n=>n.toFixed(3)).join(', ')+']';
 $('.pose-caption').textContent=exact?'The approach axis tilts toward positive X. The arm stays still during this reading.':deg<.05?'The approach axis points straight down along negative Z.':'Compare the approach axis with straight down. Only the inset rotates.';
}
function manual(v){auto=false;deg=v;icon(btn,false,'rotation');render()}
angle.oninput=()=>manual(+angle.value);
$('#down').onclick=()=>manual(0);$('#measured').onclick=()=>manual(29.97);
btn.onclick=()=>{auto=!auto;icon(btn,auto,'rotation');if(auto)phase=0};
function tick(t){
 if(auto&&visible&&!document.hidden){
  phase=(phase+Math.min(.06,(t-last)/1000))%9;
  const f=Math.min(1,Math.max(0,phase<5?(phase-1.7)/2.4:(8.4-phase)/2.4));
  const next=29.97*(1+Math.cos(Math.PI*f))/2;if(deg!==next){deg=next;render()}
 }
 last=t;requestAnimationFrame(tick)
}
icon(btn,auto,'rotation');render();
new IntersectionObserver(([e])=>{visible=e.isIntersecting},{threshold:.18}).observe(can);
requestAnimationFrame(tick);
})();

// Replay auxiliary queries using the two cameras at observation 7.
// The calibration and pixels refer to the native 720 px images.
(()=>{
 const camera=$('#camera-demo'),crop=$('#crop-demo');
 function compare(panel,label,paint){
  const btn=panel.querySelector('.toggle'),choices=[...panel.querySelectorAll('.pose-btns button')];
  let running=!reduced,visible=false,t=0,frame=0,last=0,previous=-1;
  function draw(x){
   if(previous===x)return;previous=x;paint(x);
   choices.forEach((b,i)=>b.setAttribute('aria-pressed',i===Math.round(x)));
  }
  function tick(now){
   if(last)t=(t+Math.min(100,now-last))%8500;
   last=now;
   const f=Math.max(0,Math.min(1,Math.min(t-2000,7500-t)/1300));
   draw(f*f*(3-2*f));frame=requestAnimationFrame(tick);
  }
  function update(){
   cancelAnimationFrame(frame);last=0;
   icon(btn,running,label);
   if(running&&visible)frame=requestAnimationFrame(tick);
  }
  btn.onclick=()=>{running=!running;update()};
  choices.forEach((b,i)=>b.onclick=()=>{running=false;t=i*4000;draw(i);update()});
  draw(0);update();
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(panel);
 }
 const img=crop.querySelector('img'),box=crop.querySelector('.crop-box'),cue=crop.querySelector('.cue');
 compare(crop,'crop demonstration',x=>{
  img.style.transform='scale('+(1+2*x)+')';
  box.style.opacity=Math.max(0,1-6*x);
  cue.textContent=x===0?'Source window':x===1?'3× crop':'Zooming in';
 });
 const wrist=camera.querySelector('img+img'),marker=camera.querySelector('.crosshair');
 let current=-1;
 compare(camera,'camera comparison',x=>{
  wrist.style.opacity=x;
  const i=Math.round(x);
  marker.style.opacity=Math.abs(2*x-1);
  if(current===i)return;
  current=i;
  const [name,fx,fy,cx,cy]=i?['wrist',911.69,911.69,86.79,356.42]:['agentview',645.93,645.18,635.75,361.87];
  marker.style.left=cx/7.2+'%';marker.style.top=cy/7.2+'%';
  camera.querySelector('code').textContent='view_camera_meta(camera="'+name+'", step=7)';
  camera.querySelector('.cue').textContent=i?'Wrist camera':'Front camera';
  camera.querySelector('.readout').textContent='focal length (px)\n['+fx+', '+fy+']\nprincipal point (px)\n['+cx+', '+cy+']';
 });
})();
