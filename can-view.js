(function(){
function startCan(){
'use strict';
const T=window.THREE,visual=document.querySelector('.visual'),canvas=document.getElementById('can');
const compact=window.matchMedia('(max-width: 800px)').matches;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:!compact,powerPreference:'high-performance'})}catch(e){visual.classList.remove('show-3d');visual.classList.add('no-3d');document.getElementById('pause').hidden=true;return}
visual.classList.add('show-3d');
renderer.setPixelRatio(Math.min(devicePixelRatio||1,compact?1.4:2));renderer.outputEncoding=T.sRGBEncoding;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,60);
camera.position.set(0,1.45,5.75);camera.lookAt(0,0,0);
const room=new T.Scene();room.background=new T.Color(0x55515d);
function panel(color,size,position,target){
 let m=new T.Mesh(new T.PlaneGeometry(size[0],size[1]),new T.MeshBasicMaterial({color,side:T.DoubleSide}));
 m.position.set(...position);m.lookAt(...target);room.add(m);
}
panel(0xffffff,[3,8],[-3,2,3],[0,0,0]);
panel(0xaacfff,[2,7],[4,1,2],[0,0,0]);
panel(0xffffff,[6,3],[0,5,0],[0,0,0]);
panel(0x9c88cc,[1,5],[-3,0,-3],[0,0,0]);
panel(0xffffff,[1,5],[2,1,-4],[0,0,0]);
const pmrem=new T.PMREMGenerator(renderer);pmrem.compileCubemapShader();scene.environment=pmrem.fromScene(room,.04).texture;pmrem.dispose();
scene.add(new T.HemisphereLight(0xfff5ff,0x332344,1.2));
function light(color,power,x,y,z){let l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)}
light(0xffffff,2.0,-3,4,4);light(0x9ccfff,1.45,3,1,-2);light(0xe1f4ff,.75,2,2,3);
const model=makeLowrenseCan(T),turn=new T.Group();turn.add(model);scene.add(turn);
const bounds=new T.Box3().setFromObject(model).getBoundingSphere(new T.Sphere());
const fitRadius=bounds.radius+bounds.center.length();
const cameraDirection=camera.position.clone().normalize();
const baseDistance=camera.position.length();
// Soft contact shadow, kept separate from the exported product.
let sc=document.createElement('canvas');sc.width=sc.height=256;let ctx=sc.getContext('2d'),grad=ctx.createRadialGradient(128,128,2,128,128,124);
grad.addColorStop(0,'rgba(14,5,30,.6)');grad.addColorStop(.34,'rgba(14,5,30,.32)');grad.addColorStop(1,'rgba(14,5,30,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
let shadow=new T.Mesh(new T.PlaneGeometry(2.4,2.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}));
shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.43;scene.add(shadow);
let yaw=0,pitch=0,vy=0,vp=0,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,drag=false,last=0,x=0,y=0,stamp=0,pid=null;
const pause=document.getElementById('pause'),mode=document.getElementById('viewMode');
function updatePause(){let text=auto?'Пауза анимации':'Включить анимацию';pause.textContent=text;mode.textContent=auto?'Пауза':'Пуск';mode.setAttribute('aria-pressed',String(auto))}
function toggle(){auto=!auto;updatePause()}
pause.onclick=toggle;mode.onclick=toggle;updatePause();
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;drag=true;pid=e.pointerId;x=e.clientX;y=e.clientY;stamp=e.timeStamp;vy=vp=0;canvas.setPointerCapture(pid);canvas.classList.add('grabbing')});
canvas.addEventListener('pointermove',e=>{if(!drag||pid!==e.pointerId)return;let dx=e.clientX-x,dy=e.clientY-y,dt=Math.max(8,e.timeStamp-stamp);yaw+=dx*.0045;pitch+=dy*.0045;vy=Math.max(-.0015,Math.min(.0015,dx*.0045/dt));vp=Math.max(-.0015,Math.min(.0015,dy*.0045/dt));x=e.clientX;y=e.clientY;stamp=e.timeStamp});
function end(e){if(pid!==e.pointerId)return;drag=false;pid=null;canvas.classList.remove('grabbing');if(e.timeStamp-stamp>80)vy=vp=0}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,end);
canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')yaw-=.2;if(e.key==='ArrowRight')yaw+=.2;if(e.key==='ArrowUp')pitch-=.2;if(e.key==='ArrowDown')pitch+=.2});
document.getElementById('leftSpin').onclick=()=>{yaw-=Math.PI/2;vy=0};
document.getElementById('rightSpin').onclick=()=>{yaw+=Math.PI/2;vy=0};

let inView=true,running=false,dirty=true,lastRender=0,shownYaw=NaN,shownPitch=NaN;
function wake(){
 if(running||!inView||document.hidden)return;
 running=true;last=0;requestAnimationFrame(frame);
}
function resize(){
 let r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
 renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;
 const halfV=T.MathUtils.degToRad(camera.fov/2);
 const halfH=Math.atan(Math.tan(halfV)*camera.aspect);
 const fitDistance=fitRadius*1.12/Math.sin(Math.min(halfV,halfH));
 camera.position.copy(cameraDirection).multiplyScalar(Math.max(baseDistance,fitDistance));
 camera.lookAt(0,0,0);camera.updateProjectionMatrix();
 dirty=true;wake();
}
function frame(ms){
 if(!inView||document.hidden){running=false;last=0;return}
 let dt=last?Math.min(40,ms-last):0;last=ms;
 if(!drag){if(auto)yaw+=dt*.00055;yaw+=vy*dt;pitch+=vp*dt;vy*=Math.pow(.87,dt/16);vp*=Math.pow(.87,dt/16)}
 let changed=dirty||yaw!==shownYaw||pitch!==shownPitch;
 if(changed&&(!compact||drag||dirty||ms-lastRender>=30)){
  turn.rotation.order='YXZ';turn.rotation.y=yaw;turn.rotation.x=pitch;turn.rotation.z=-.08;
  shadow.material.opacity=Math.max(.15,1-Math.abs(Math.sin(pitch))*.65);
  renderer.render(scene,camera);shownYaw=yaw;shownPitch=pitch;dirty=false;lastRender=ms;
 }
 if(auto||drag||Math.abs(vy)+Math.abs(vp)>.00001||dirty||yaw!==shownYaw||pitch!==shownPitch)requestAnimationFrame(frame);
 else{running=false;last=0}
}
if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
else window.addEventListener('resize',resize);
if('IntersectionObserver' in window){
 new IntersectionObserver(entries=>{
  inView=entries[0].isIntersecting;
  if(inView){dirty=true;wake()}
 },{rootMargin:'120px'}).observe(canvas);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){dirty=true;wake()}});
for(let event of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','keydown'])
 canvas.addEventListener(event,wake);
for(let el of [pause,mode,document.getElementById('leftSpin'),document.getElementById('rightSpin')])
 el.addEventListener('click',wake);
resize();
// Export a portable GLB with the same geometry and printed label.
const exportButton=document.getElementById('exportCan');
exportButton.onclick=()=>{
 if(!T.GLTFExporter){exportButton.textContent='Экспорт недоступен';return}
 exportButton.disabled=true;exportButton.textContent='Экспорт…';
 let copy=model.clone(true);
 let inst=[];copy.traverse(o=>{if(o.isInstancedMesh)inst.push(o)});
 for(let o of inst){let g=new T.Group();g.name=o.name;let m=new T.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);let bead=new T.Mesh(o.geometry,o.material);bead.applyMatrix4(m);g.add(bead)}o.parent.add(g);o.parent.remove(o)}
 new T.GLTFExporter().parse(copy,buffer=>{
  let url=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'})),a=document.createElement('a');a.href=url;a.download='Lowrense-Energy.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  exportButton.disabled=false;exportButton.textContent='Скачать GLB';
 },{binary:true});
};

}
if(window.matchMedia('(max-width: 800px)').matches)
 requestAnimationFrame(()=>setTimeout(startCan,60));
else startCan();
})();
