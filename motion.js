// The origin of the local gripper is the midpoint between its fingertips.
// Normalized progress per video frame (24 fps). Estimated from the tracked
// crosshair or frame differences. End poses come from the operator logs.
(()=>{
 const demos=[
  ['move_to','move','Move the gripper to a new position without changing its orientation.'],
  ['move_pose','pose','Set position and orientation together. The gripper turns 45° as it moves above the marker.'],
  ['rotate_wrist','wrist','Turn the gripper about the vertical axis. Here it rotates 90° in place.']
 ];
 const {cos,sin,PI}=Math;
 const mint='#157d69',iris='#7846a7';
 function draw(c,mode,t){
  const wrist=mode==='rotate_wrist',pose=mode==='move_pose';
  // The open gripper travels toward the camera and to the right.
  // The recorded move reaches its lateral target before its forward target.
  const across=Math.min(1,t/.42);
  const x=wrist?0:pose?74*across-37:142*t-71, y=pose?56-112*t:0;
  const yaw=wrist?t*PI/2:pose?-.785*t:.14;
  const project=([a,b,h])=>[160+a,(pose?126:wrist?130:140)-b*.41-h*(pose ? .70 : .84)];
  const world=([a,b,h])=>[x+a*cos(yaw)-b*sin(yaw),y+a*sin(yaw)+b*cos(yaw),22+h];
  c.setTransform(3,0,0,3,0,0);c.clearRect(0,0,320,180);
  c.lineJoin=c.lineCap='round';
  function line(pts,col,width=1,fill=false){
   c.beginPath();
   pts.map(project).forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));
   if(fill){c.closePath();c.fillStyle=col;c.fill()}
   c.strokeStyle=col;c.lineWidth=width;c.stroke();
  }
  for(let j=-6;j<=6;j++){
   line([[j*29,-30,0],[j*29,66,0]],'#7867a315',.8);
  }
  for(let j=-1;j<=3;j++)line([[-172,j*22,0],[172,j*22,0]],'#7867a315',.8);
  function dot(pt,r,color){
   c.beginPath();c.arc(...project(pt),r,0,PI*2);c.fillStyle=color;c.fill();
  }
  function arc(at,color){
   const pts=Array.from({length:33},(_,i)=>at(i/32));
   line(pts,color,3);
   const [a,b]=project(pts.at(-1)),[u,v]=project(pts.at(-2));
   c.save();c.translate(a,b);c.rotate(Math.atan2(b-v,a-u));
   c.beginPath();c.moveTo(7,0);c.lineTo(-6,7);c.lineTo(-6,-7);c.closePath();
   c.fillStyle=color;c.fill();c.restore();
  }
  c.fillStyle='#42416b19';c.beginPath();c.ellipse(...project([x,y,0]),37,7,0,0,2*PI);c.fill();
  if(wrist){
   arc(f=>[86*cos(PI/2*f),86*sin(PI/2*f),0],iris);
   arc(f=>[-86*cos(PI/2*f),-86*sin(PI/2*f),0],iris);
   line([[-64*cos(yaw),-64*sin(yaw),0],[64*cos(yaw),64*sin(yaw),0]],iris,1.5);
  }else{
   const start=pose?[-37,56,0]:[-71,0,0], end=pose?[37,-56,0]:[71,0,0];
   const via=pose?[[37,56-112*.42,0]]:[];
   c.setLineDash([6,5]);line([start,...via,end],'#468879',2.5);c.setLineDash([]);
   line([start,...(t>.42?via:[]),[x,y,0]],mint,3);
   for(const point of [start,end]){dot(point,5,mint);dot(point,2.5,'white')}
  }
  line([[x,y,0],[x,y,22]],'#685b8177',1.2);dot([x,y,0],4,wrist?iris:mint);
  const parts=[];
  const shell=['#fcfdff','#d8deeb','#abb3cd'],metal=['#7a859e','#525b7a','#353852'];
  const dark=['#555b76','#333854','#25273d'],light=['#acffdf','#62d9b6','#39b298'];
  function box(a,b,h,w,d,z,colors){
   const points=Array.from({length:8},(_,i)=>world([a+(i&1?w:-w)/2,b+(i&2?d:-d)/2,h+(i&4?z:-z)/2]));
   const dep=([,v,k])=>k*.45-v*.893;
   const depth=dep(world([a,b,h]));
   const faces=[];
   for(const [i,idx] of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]].entries()){
    const pts=idx.map(n=>points[n]);
    if(pts.reduce((s,p)=>s+dep(p),0)>4*depth)faces.push([pts,colors[[2,0,1,1,2,2][i]]]);
   }
   parts.push({depth,faces});
  }
  box(0,0,99,29,27,18,metal);
  box(0,0,87,39,34,7,dark);
  box(0,0,80,38,32,7,light);
  box(0,0,65,52,40,25,shell);
  box(0,0,49,69,37,12,dark);
  const gap=pose?7:0;
  for(const side of [-1,1]){
   box(side*(25+gap),0,40,16,28,10,metal);
   box(side*(26+gap),0,23,9,17,29,dark);
   box(side*(22+gap),0,7,16,17,13,metal);
   box(side*(14+gap),0,7,4,17,13,light);
  }
  parts.sort((a,b)=>a.depth-b.depth).forEach(part=>part.faces.forEach(([p,col])=>line(p,col,.6,true)));
  if(pose)arc(f=>[x+79*cos(-.785*f),y+79*sin(-.785*f),32],iris);
 }
 const progress={
  move:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,49,49,49,86,86,86,114,114,114,173,173,173,238,238,238,238,265,265,265,303,303,303,351,351,351,411,411,411,476,476,476,476,524,524,524,568,568,568,605,605,605,654,654,654,714,714,714,714,778,778,778,827,827,827,886,886,886,946,946,946,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000],
  pose:[0,0,0,0,0,0,0,0,0,3,18,18,35,49,49,66,66,89,111,111,130,145,145,170,195,195,216,247,247,267,291,291,324,353,353,379,379,415,439,439,470,503,503,521,553,553,584,602,602,634,667,667,686,716,716,746,746,764,791,791,821,838,838,860,891,891,909,932,932,964,987,987,990,999,999,999,999,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000],
  wrist:[0,0,0,0,0,0,0,0,0,0,1,1,31,31,53,87,87,107,107,133,133,160,188,188,212,212,236,263,263,294,294,317,317,340,355,355,382,382,410,428,428,458,458,476,476,504,512,512,542,542,566,601,601,618,618,643,643,670,691,691,721,721,736,762,762,786,786,810,810,838,852,852,874,874,896,915,915,939,939,951,951,968,976,976,998,998,1000,1000,1000,1000,1000,1000,1000,1000,1000,1000],
 };
 demos.forEach(([name,id,detail])=>{
  const fig=document.createElement('figure');
  fig.innerHTML='<div class="mini"></div><figcaption><code>'+name+'</code>'+detail+'</figcaption>';
  $('#execution .trio').append(fig);
  const box=fig.firstChild;
  mini(box,id,name);
  const video=box.firstChild,canvas=document.createElement('canvas');
  canvas.width=960;canvas.height=540;canvas.setAttribute('aria-hidden','true');
  video.after(canvas);
  const c=canvas.getContext('2d'),track=progress[id];
  const render=time=>{
   const frame=Math.min(track.length-1,Math.round(time*24));
   draw(c,name,track[frame]/1000);
  };
  render(0);
  if(video.requestVideoFrameCallback){
   const follow=(_,frame)=>{
    render(frame.mediaTime);
    video.requestVideoFrameCallback(follow);
   };
   video.requestVideoFrameCallback(follow);
  }else{
   video.addEventListener('timeupdate',()=>render(video.currentTime));
  }
  video.addEventListener('seeked',()=>render(video.currentTime));
 });
})();
