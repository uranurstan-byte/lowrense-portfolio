(() => {
  const hero = document.querySelector('.hero');
  const sky = document.createElement('canvas');
  const fx = document.createElement('canvas');
  sky.className = 'scene-sky';
  fx.className = 'scene-fx';
  sky.setAttribute('aria-hidden','true');
  fx.setAttribute('aria-hidden','true');
  hero.prepend(sky,fx);
  const sc = sky.getContext('2d');
  const ctx = fx.getContext('2d');
  if (!sc || !ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, frame = 0, last = 0, visible = true;
  let mx = 0, my = 0, tx = 0, ty = 0;
  const fract = x => x - Math.floor(x);
  function hash(x,y) {
    return fract(Math.sin(x*127.1+y*311.7+74.7)*43758.5453);
  }
  function noise(x,y) {
    const ix=Math.floor(x), iy=Math.floor(y);
    let u=x-ix, v=y-iy;
    u=u*u*(3-2*u); v=v*v*(3-2*v);
    return (hash(ix,iy)*(1-u)+hash(ix+1,iy)*u)*(1-v)
      +(hash(ix,iy+1)*(1-u)+hash(ix+1,iy+1)*u)*v;
  }
  function clouds(x,y) {
    let sum=0, amplitude=.52;
    for(let i=0;i<5;i++){
      sum+=amplitude*noise(x,y);
      const nx=x*1.72-y*1.04+17.3;
      y=x*1.04+y*1.72+9.2; x=nx;
      amplitude*=.5;
    }
    return sum;
  }
  function paintSky() {
    const w=Math.min(800,Math.max(320,Math.round(width*(width<800?.45:.6))));
    const h=Math.max(200,Math.round(w*height/width));
    sky.width=w; sky.height=h;
    const data=sc.createImageData(w,h);
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      const u=x/w, v=y/h, side=u>=.5;
      const n=clouds(u*5.2+3,v*4.3+6);
      const detail=clouds(u*11+21,v*9+4);
      const relief=n-clouds(u*5.2+2.94,v*4.3+5.91);
      const glow=Math.exp(-((u-.76)**2*7+(v-.15)**2*5));
      const edge=Math.max(0,(v-.45)/.55);
      let lum=side
        ? 181+45*glow+60*(n-.45)+23*(detail-.45)+relief*90
        : 17+22*n+18*Math.exp(-((u-.2)**2*8+(v-.2)**2*7))+relief*33;
      lum=lum*(1-edge*.83)+9*edge*.83;
      const grain=(hash(x+37,y+19)-.5)*8;
      const i=(y*w+x)*4;
      data.data[i]=Math.max(0,Math.min(255,lum+grain+(side?3:3)));
      data.data[i+1]=Math.max(0,Math.min(255,lum+grain+(side?2:1)));
      data.data[i+2]=Math.max(0,Math.min(255,lum+grain-(side?2:3)));
      data.data[i+3]=255;
    }
    sc.putImageData(data,0,0);
  }
  const stones=[
    [.13,.34,.15,.055,-.35], [.84,.22,.19,.068,-.32],
    [.28,.72,.065,.023,-.55], [.70,.70,.09,.034,.45],
    [.37,.16,.045,.018,.22], [.09,.60,.035,.013,.7]
  ];
  const dust=Array.from({length:85},(_,i)=>[
    hash(i,3),hash(i,7),hash(i,11),hash(i,17)
  ]);
  const vertices=[
    [-1,-.32,-.32],[.72,-.44,-.32],[1,-.15,-.32],[.79,.37,-.32],[-.91,.38,-.32],
    [-1,-.32,.32],[.72,-.44,.32],[1,-.15,.32],[.79,.37,.32],[-.91,.38,.32]
  ];
  const faces=[[0,1,2,3,4],[5,9,8,7,6],[0,5,6,1],[1,6,7,2],[2,7,8,3],[3,8,9,4],[4,9,5,0]];
  function stone(spec,t,index){
    const [u,v,sw,sh,angle]=spec;
    const size=width*sw/2;
    const ax=.2*Math.sin(t*.32+index), ay=.32*Math.sin(t*.23+index*2);
    const az=angle+.05*Math.sin(t*.42+index);
    const ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay);
    const cz=Math.cos(az),sz=Math.sin(az);
    const p=vertices.map(([x,y,z])=>{
      const yy=y*ca-z*sa, zz=y*sa+z*ca;
      const xx=x*cb+zz*sb, z2=-x*sb+zz*cb;
      return [xx*cz-yy*sz,xx*sz+yy*cz,z2];
    });
    const cx=u*width+Math.sin(t*.38+index)*width*.009+mx*(index%2?15:8);
    const cy=v*height+Math.cos(t*.45+index)*height*.012+my*10;
    const projected=p.map(([x,y,z])=>[cx+x*size,cy+y*size*sh/(sw*.38)]);
    const sorted=faces.map(f=>({f,z:f.reduce((a,i)=>a+p[i][2],0)/f.length})).sort((a,b)=>a.z-b.z);
    for(const {f,z} of sorted){
      const a=p[f[0]], b=p[f[1]], c=p[f[2]];
      const nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
      const ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
      const nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      const light=Math.abs((-.4*nx-.65*ny+.65*nz)/(Math.hypot(nx,ny,nz)||1));
      const l=Math.round(28+light*85+z*12);
      ctx.beginPath();
      f.forEach((id,j)=>{const q=projected[id]; j?ctx.lineTo(...q):ctx.moveTo(...q)});
      ctx.closePath();
      const grad=ctx.createLinearGradient(cx-size,cy-size*.3,cx+size,cy+size*.3);
      grad.addColorStop(0,'rgb('+(l+22)+','+(l+21)+','+(l+18)+')');
      grad.addColorStop(1,'rgb('+l+','+l+','+l+')');
      ctx.fillStyle=grad; ctx.fill();
      ctx.strokeStyle='rgba(225,220,210,.12)'; ctx.lineWidth=.7; ctx.stroke();
    }
  }
  function draw(ms){
    frame=0;
    const t=reduce.matches?0:ms/1000;
    mx+=(tx-mx)*.06; my+=(ty-my)*.06;
    ctx.clearRect(0,0,width,height);
    for(const d of dust){
      const [u,v,r,phase]=d;
      const x=u*width+Math.sin(t*.2+phase*20)*9+mx*r*12;
      const y=v*height+Math.cos(t*.22+phase*12)*8+my*r*8;
      ctx.beginPath(); ctx.arc(x,y,.45+r*1.15,0,Math.PI*2);
      ctx.fillStyle='rgba(215,211,201,'+(.08+r*.24)+')'; ctx.fill();
    }
    stones.forEach((s,i)=>stone(s,t,i));
    last=ms;
    if(!reduce.matches && visible) frame=requestAnimationFrame(draw);
  }
  function start(){
    if(!frame) frame=requestAnimationFrame(draw);
  }
  function resize(){
    width=hero.clientWidth; height=hero.clientHeight;
    if(!width || !height) return;
    const dpr=Math.min(devicePixelRatio||1,matchMedia('(max-width: 800px)').matches?1.4:2);
    fx.width=Math.round(width*dpr); fx.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    paintSky(); start();
  }
  hero.addEventListener('pointermove',e=>{
    if(reduce.matches || !matchMedia('(pointer: fine)').matches) return;
    const b=hero.getBoundingClientRect();
    tx=(e.clientX-b.left)/width-.5; ty=(e.clientY-b.top)/height-.5;
  });
  hero.addEventListener('pointerleave',()=>{tx=0;ty=0});
  if('ResizeObserver' in window){
    let timer;
    new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(resize,120)}).observe(hero);
  } else addEventListener('resize',resize);
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;
      if(!visible && frame){cancelAnimationFrame(frame);frame=0}
      if(visible) start();
    }).observe(hero);
  }
  reduce.addEventListener('change',start);
  resize();
})();
