// The tracked chassis is seen from its rear right corner. Only the neck,
// binoculars and manipulators move. Coordinates are relative to the hill.
const polarRover=(()=>{
 const scale=.88,shoulder=[88+61*scale,-121*scale];
 // Unlined, three-tone ceramic shell. The two tread silhouettes share one profile.
 const model=`<defs>
  <path id="eye-profile" d="M-27 -18Q-27 -32 -13 -29L10 -24C30 -20 37 2 25 18Q17 30 3 28C-13 26 -26 13 -27 -2Z"/>
  <g id="caterpillar">
   <path fill="#34395c" d="M5 -9Q-3 -12 1 -27L13 -61Q16 -70 27 -69L54 -66L90 -39L78 -15L34 1Z"/>
   <path fill="#4a5276" d="M1 -26L13 -61Q16 -70 27 -69L54 -66L36 -20Z"/>
   <path fill="#232945" d="M29 -19L40 -56Q45 -71 57 -65L90 -40Q105 -25 86 -17L44 0Q24 4 29 -19Z"/>
   <path fill="#586188" d="M37 -19L48 -54Q50 -61 57 -57L86 -35Q94 -28 84 -24L44 -8Q34 -5 37 -19Z"/>
   <g fill="#353958"><circle cx="55" cy="-48" r="7"/><circle cx="48" cy="-20" r="9"/><circle cx="81" cy="-31" r="6"/></g>
   <path d="M9 -48L37 -44M5 -35L33 -31M14 -61L42 -57" stroke="#34395c" stroke-width="3"/>
  </g>
 </defs>
 <g id="bot" transform="translate(88 0) scale(${scale})">
  <use href="#caterpillar" transform="translate(-94 -6) scale(.91 .94)"/>
  <path d="M-61 -104L-78 -75L-89 -54" stroke="#a8bbd4" stroke-width="13" fill="none"/>
  <path fill="#404564" d="M-91 -62L-101 -49L-97 -42L-92 -53L-86 -50L-86 -39L-80 -44L-81 -59Z"/>
  <path d="M-67 -62L19 -44L67 -69V-47L18 -24L-67 -37Z" fill="#333758"/>
  <path d="M-69 -138L20 -126L70 -145V-60L20 -40L-69 -52Z" fill="var(--china)"/>
  <path d="M20 -126L70 -145V-60L20 -40Z" fill="var(--lilac)"/>
  <path d="M-69 -138L-18 -157L70 -145L20 -126Z" fill="var(--snow)"/>
  <path d="M-69 -130L20 -118L70 -137V-115L20 -96L-69 -108Z" fill="#464e73"/>
  <path d="M20 -118L70 -137V-115L20 -96Z" fill="#343958"/>
  <circle cx="-4" cy="-110" r="4" fill="#91f5d5"/>
  <path fill="#afbfd8" d="M-54 -93L-31 -90V-84L-54 -87Z"/>
  <path class="cut" fill="#bfd4e3" d="M-69 -52L20 -96V-40Z"/>
  <path d="M-69 -138L-66 -137V-54L-69 -52Z" fill="#bdfff0"/>
  <use href="#caterpillar" transform="translate(8 1)"/>
  <ellipse cy="-141" rx="21" ry="6" fill="#8e9cc0"/>
  <path id="cable" fill="none" stroke="#404667" stroke-width="4"/>
  <g id="mast">
   <rect x="-11" y="-40" width="23" height="40" rx="4" fill="#586486"/>
   <path d="M-11 -36H2V0H-11Z" fill="var(--china)"/>
  </g>
  <g id="throat">
   <rect x="-9" y="-44" width="18" height="49" rx="6" fill="#62698d"/>
   <circle r="12" fill="#3f4466"/><circle r="6" fill="var(--lilac)"/>
  </g>
  <g id="head">
   <rect id="bridge" x="-18" y="-11" width="36" height="33" rx="8" fill="#464974"/>
   ${[-1,1].map(side=>`<g id="eye-${side}">
    <path class="barrel" fill="var(--lilac)"/>
    <path class="collar-band" fill="#a4adc9"/>
    <g class="end-cap">
     <use href="#eye-profile" fill="var(--snow)"/>
     <g class="front-optic">
      <g class="iris">
       <circle r="19" fill="#282e51"/>
       <circle cx="-5" cy="-7" r="5" fill="#eafffb"/>
      </g>
      <path class="shutter" d="M-18 -2H16" stroke="#343d59" stroke-width="0" stroke-linecap="round"/>
     </g>
     <use class="rear-optic" href="#eye-profile" transform="scale(.75)" fill="#a7b9d4"/>
    </g>
   </g>`).join('')}
  </g>
 </g>`;

 // A rigid binocular pair on a two-hinge neck. Project both ends of each
 // extruded housing and trace the visible outside wall between tangencies.
 function bind(scene){
  const byId=id=>scene.querySelector('#'+id);
  const {cos,sin,PI}=Math,rad=PI/180;
  const profile=byId('eye-profile'),length=profile.getTotalLength();
  const vertices=Array.from({length:56},(_,i)=>profile.getPointAtLength(i*length/56));
  const mast=byId('mast'),throat=byId('throat'),cable=byId('cable');
  const head=byId('head');
  const eyes=[-1,1].map(side=>{
   const group=byId('eye-'+side);
   const part=name=>group.querySelector('.'+name);
   return {side,group,barrel:part('barrel'),band:part('collar-band'),end:part('end-cap'),
    rear:part('rear-optic'),front:part('front-optic'),iris:part('iris'),shutter:part('shutter')};
  });
  const transform=(node,value)=>node.setAttribute('transform',value);
  const hinge=(node,x,y,angle)=>transform(node,`translate(${x} ${y}) rotate(${angle})`);
  const ca=cos(9*rad),sa=sin(9*rad);
  let lastYaw,lastPitch,nearSide=0,frontVisible=null;
  function project(yaw,pitch){
   if(yaw===lastYaw&&pitch===lastPitch)return;
   lastYaw=yaw;lastPitch=pitch;
   const cy=cos(yaw*rad),sy=sin(yaw*rad),cp=cos(pitch*rad),sp=sin(pitch*rad);
   const ax=cy,ay=-sy*sa,bx=sy*sp,by=cp*ca+cy*sp*sa;
   const zx=sy*cp,zy=-sp*ca+cy*cp*sa;
   const facing=ax*by-ay*bx>0;
   if(frontVisible!==facing){
    frontVisible=facing;
    for(const eye of eyes){
     eye.front.style.display=facing?'':'none';
     eye.rear.style.display=facing?'none':'';
    }
   }
   // Both housings sit in front of the hinge. Swap their order at profile.
   const near=sy>0?-1:1;
   if(nearSide!==near){
    nearSide=near;
    head.append(eyes.find(e=>e.side===near).group);
   }
   for(const {side,group,barrel,band,end} of eyes){
    transform(group,`translate(${side*29*ax} ${side*29*ay})`);
    const depth=facing?18:-18;
    transform(end,`matrix(${side*ax} ${side*ay} ${bx} ${by} ${zx*depth} ${zy*depth})`);
    const pts=vertices.map(({x,y})=>[side*ax*x+bx*y,side*ay*x+by*y]);
    // Each silhouette edge belongs to the near or far rim according to
    // its outward normal. Repeating the tangent vertices closes both sides.
    let wall='',ridge='';
    const winding=side*(facing?1:-1);
    for(let i=0;i<pts.length;i++){
     const [x,y]=pts[i],[u,v]=pts[(i+1)%pts.length];
     const sign=winding*((v-y)*zx-(u-x)*zy)>0?1:-1;
     const point=(a,b,z)=>`${(a+z*zx).toFixed(2)} ${(b+z*zy).toFixed(2)} `;
     wall+=point(x,y,sign*18)+point(u,v,sign*18);
     ridge+=point(x,y,5+sign*3)+point(u,v,5+sign*3);
    }
    barrel.setAttribute('d','M'+wall+'Z');
    band.setAttribute('d','M'+ridge+'Z');
   }
  }
  return ({turn,look,hesitate,align,give,blink,breath,aim})=>{
   const tilt=-16-3*turn+32*look-17*hesitate+2*align-23*give;
   const neck=2+2*turn-5*look+9*hesitate-9*give;
   const x=32*sin(neck*rad),y=-146-32*cos(neck*rad);
   const hx=x+39*sin(tilt*rad),hy=y-39*cos(tilt*rad);
   hinge(mast,0,-146,neck);
   hinge(throat,x,y,tilt);
   cable.setAttribute('d',`M-11 -143Q${x-19} ${y+6} ${hx-5} ${hy+6}`);
   hinge(head,hx,hy,3+3*turn-12*look+14*hesitate+3*align-5*give+breath);
   project(-48+17*turn+53*look-12*hesitate+5*align-58*give+aim*2,6-10*turn+40*look-18*hesitate+4*align-44*give);
   for(const eye of eyes){
    transform(eye.iris,`translate(${-1+eye.side*(3*look-3*turn-4*(1-turn)+2*align-5*give)} ${-2-2*look+4*give}) scale(1 ${1-.96*blink})`);
    eye.shutter.setAttribute('stroke-width',blink*10);
   }
  };
 }
 return {model,bind,shoulder};
})();
