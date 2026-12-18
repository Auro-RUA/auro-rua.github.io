// Orthographic projection in the robot base frame. Zero tilt is negative Z.
(()=>{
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
 const [a,b]=project(p);c.font='500 31px "Google Sans Flex",sans-serif';c.fillStyle=col;c.fillText(s,a+x,b+y);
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
 label([0,0,-255],'Down', '#676075',-97,15);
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
 label(axis,'Approach','#7437a3',16,20);
 const arc=Array.from({length:50},(_,i)=>[133*Math.sin(a*i/49),0,-133*Math.cos(a*i/49)]);
 poly(arc,null,'#9256c0',4);
 angle.value=deg;
 const exact=Math.abs(deg-29.97)<.005;
 const vec=exact?unit:[k,0,-z];
 $('.readout').textContent='approach_axis\n['+vec.map(n=>n.toFixed(3)).join(', ')+']\n\ntilt_from_vertical_deg  '+deg.toFixed(2)+'°';
 $('.pose-caption').textContent=exact?'Recorded at turn 19. The approach axis tilts toward positive X.':deg<.05?'The approach axis points straight down along negative Z.':'Illustration · The angle between the approach axis and straight down is the tilt.';
}
function manual(v){auto=false;deg=v;icon(btn,false,'rotation');render()}
angle.oninput=()=>manual(+angle.value);
$('#down').onclick=()=>manual(0);$('#measured').onclick=()=>manual(29.97);
btn.onclick=()=>{auto=!auto;icon(btn,auto,'rotation');if(auto)phase=0};
function tick(t){
 if(auto&&visible&&!document.hidden&&!viewer.open){
  phase=(phase+Math.min(.06,(t-last)/1000))%9;
  const f=Math.min(1,Math.max(0,phase<5?(phase-1.7)/2.4:(8.4-phase)/2.4));
  deg=29.97*(1-(1-Math.cos(Math.PI*f))/2);render()
 }
 last=t;requestAnimationFrame(tick)
}
icon(btn,auto,'rotation');render();
new IntersectionObserver(([e])=>{visible=e.isIntersecting},{threshold:.18}).observe(can);
requestAnimationFrame(tick);
})();
