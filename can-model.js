(function(){
'use strict';
window.makeLowrenseCan=function(THREE){
 const compact=window.matchMedia('(max-width: 800px)').matches;
 const T=THREE, group=new T.Group();group.name='Lowrense Energy / Frost Violet';
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 let bg=c.createLinearGradient(0,0,W,0);
 for(let [p,col] of [[0,'#14121e'],[.18,'#252333'],[.38,'#12111b'],[.62,'#292439'],[.82,'#1c1928'],[1,'#14121e']])bg.addColorStop(p,col);
 c.fillStyle=bg;c.fillRect(0,0,W,H);
 let seed=82;function rand(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
 for(let i=0;i<45000;i++){c.fillStyle=rand()<.5?'#c9e8ff16':'#05040c24';c.fillRect(rand()*W,rand()*H,1+rand()*3,1)}

 // Fine foil rules and a restrained continuous lower band.
 for(let y of [25,33,967,978]){
  c.beginPath();for(let x=0;x<=W;x+=4){let yy=y+18*Math.sin(x/W*Math.PI*4+.3);if(!x)c.moveTo(x,yy);else c.lineTo(x,yy)}
  c.strokeStyle=y===967?'#b67af4':'#6f488f';c.lineWidth=y===967?8:2;c.stroke();
 }
 for(let x of [W/4,3*W/4]){
  c.save();c.translate(x,-75);c.scale(1,1.22);
  let f=c.createLinearGradient(-180,140,170,900);
  for(let [v,col] of [[0,'#39224c'],[.23,'#8046b6'],[.34,'#d7b6ff'],[.43,'#7042a3'],[.62,'#36204d'],[.8,'#a46be4'],[1,'#59307d']])f.addColorStop(v,col);
  let shape=new Path2D('M 130 120 L -165 470 L -51 456 L -140 870 L 168 400 L 51 421 L 143 240 L -8 384 Z');
  c.fillStyle=f;c.fill(shape);c.strokeStyle='#c49af1';c.lineWidth=1.5;c.stroke(shape);
  c.strokeStyle='#eddaff9c';c.lineWidth=2;c.stroke(new Path2D('M 120 145 L -147 454 L -35 438 L -119 827'));
  c.strokeStyle='#9572b46b';c.lineWidth=1;
  for(let i=0;i<13;i++){let y=180+i*16;c.beginPath();c.moveTo(152,y);c.lineTo(195,y-59);c.stroke()}
  c.restore();
 }
 for(let x of [0,W/2,W]){
  c.save();c.translate(x,0);c.textAlign='center';
  // Registration marks and hairline rules frame the print without covering it.
  c.strokeStyle='#8764ac';c.lineWidth=2;
  for(let side of [-1,1]){
   c.beginPath();c.moveTo(side*172,105);c.lineTo(side*196,105);c.lineTo(side*196,149);c.stroke();
   c.beginPath();c.moveTo(side*172,928);c.lineTo(side*196,928);c.lineTo(side*196,896);c.stroke();
  }
  c.fillStyle='#c0b5d0';c.font='bold 19px Arial';c.fillText('ORIGINAL ENERGY DRINK',0,140);
  c.save();c.translate(-185,182);c.scale(.65,.65);
  let ink=c.createLinearGradient(0,0,0,380);
  for(let [v,col] of [[0,'#e7ceff'],[.22,'#ab6cf0'],[.48,'#6631a9'],[.55,'#c189ff'],[1,'#844ac9']])ink.addColorStop(v,col);
  for(let path of ['M176 42L42 249 226 291 202 276 62 242Z','M337 82L254 283 476 144 267 375 575 88 294 343 493 128 273 259Z']){
   let p=new Path2D(path);c.fillStyle='#34174f';c.save();c.translate(0,5);c.fill(p);c.restore();c.fillStyle=ink;c.fill(p);
   c.strokeStyle='#e6ccff99';c.lineWidth=1.5;c.stroke(p);
  }
  c.restore();
  c.fillStyle='#f4f0fb';c.font='italic 900 85px Arial';c.fillText('Lowrense',0,520);
  c.fillStyle='#bc91ff';c.font='bold 29px Arial';c.fillText('E N E R G Y',0,585);
  c.strokeStyle='#68468c';c.lineWidth=1.5;c.beginPath();c.moveTo(-109,620);c.lineTo(109,620);c.stroke();
  c.fillStyle='#c4b5d4';c.font='bold 20px Arial';c.fillText('FROST VIOLET',0,700);
  c.fillStyle='#abd9ff';c.font='bold 19px Arial';c.fillText('ICE COLD',0,795);
  c.fillStyle='#b7adc9';c.font='bold 18px Arial';c.fillText('450 ML',0,885);
  c.restore();
 }
 const tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;tex.wrapS=T.RepeatWrapping;tex.offset.x=.5;tex.anisotropy=compact?4:8;
 const pearl=new T.MeshPhysicalMaterial({map:tex,color:0xffffff,metalness:.48,roughness:.25,clearcoat:1,clearcoatRoughness:.15});
 const alu=new T.MeshPhysicalMaterial({color:0xd3d6de,metalness:.92,roughness:.24,clearcoat:.25,side:T.DoubleSide});
 const brushed=new T.MeshStandardMaterial({color:0xbfc2cb,metalness:.88,roughness:.34,side:T.DoubleSide});
 const recess=new T.MeshStandardMaterial({color:0x6d6878,metalness:.72,roughness:.34,side:T.DoubleSide});
 const drink=new T.MeshPhysicalMaterial({color:0x7336a1,metalness:.12,roughness:.14,clearcoat:1,clearcoatRoughness:.08,side:T.DoubleSide});
 function add(geo,mat,name){let m=new T.Mesh(geo,mat);m.name=name;m.castShadow=true;m.receiveShadow=true;group.add(m);return m}
 function lathe(points,mat,name){
  const geo=new T.LatheGeometry(points.map(p=>new T.Vector2(p[0],p[1])),compact?96:160);
  if(mat===pearl){
   const pos=geo.attributes.position,uv=geo.attributes.uv;
   // Map print height in physical coordinates, independent of profile sampling.
   for(let i=0;i<pos.count;i++)uv.setY(i,Math.max(0,Math.min(1,(pos.getY(i)+1.40)/2.71)));
   uv.needsUpdate=true;
  }
  return add(geo,mat,name);
 }
 function ring(r,t,y,mat,name){let m=add(new T.TorusGeometry(r,t,16,160),mat,name);m.rotation.x=Math.PI/2;m.position.y=y;return m}
 // Continuous spun aluminium body, with a gentle shoulder and a rolled foot.
 let profile=[[.54,-1.39],[.57,-1.408],[.602,-1.413],[.626,-1.404],[.641,-1.381],[.651,-1.34],[.668,-1.29],[.697,-1.23],[.725,-1.17],[.739,-1.11],[.742,-1.03],[.742,.91],[.740,.99],[.732,1.05],[.716,1.10],[.687,1.15],[.65,1.20],[.618,1.245],[.604,1.28],[.602,1.31]];
 let curve=new T.CatmullRomCurve3(profile.map(p=>new T.Vector3(p[0],p[1],0)),false,'centripetal');
 let pts=curve.getPoints(compact?100:170).map(p=>[p.x,p.y]);
 const body=lathe(pts,pearl,'Lacquered aluminium shell');
 lathe([[.002,-1.32],[.22,-1.325],[.40,-1.35],[.50,-1.39],[.55,-1.409],[.60,-1.414],[.625,-1.40]],brushed,'Domed base');
 ring(.602,.014,-1.411,alu,'Rolled base seam');
 lathe([[.601,1.285],[.61,1.30],[.62,1.32],[.622,1.36],[.616,1.378],[.603,1.383],[.59,1.377],[.583,1.36],[.578,1.34]],alu,'Double-seamed lid rim');
 ring(.61,.012,1.372,alu,'Polished upper seam');
 // Pressed lid with a real through-opening.
 let lid=new T.Shape();lid.absarc(0,0,.582,0,Math.PI*2,false);
 let hole=new T.Path();hole.absellipse(0,.28,.165,.205,0,Math.PI*2,true,0);lid.holes.push(hole);
 let lidMesh=add(new T.ExtrudeGeometry(lid,{depth:.012,bevelEnabled:true,bevelThickness:.006,bevelSize:.007,bevelSegments:3,curveSegments:96}),brushed,'Scored lid with drinking opening');
 lidMesh.rotation.x=-Math.PI/2;lidMesh.position.y=1.331;
 ring(.54,.009,1.350,alu,'Pressed lid channel');
 ring(.515,.004,1.349,recess,'Lid groove');
 let rimPath=new T.EllipseCurve(0,-.28,.174,.214,0,Math.PI*2,false,0);
 let rimPts=rimPath.getPoints(100).map(p=>new T.Vector3(p.x,1.354,p.y));
 add(new T.TubeGeometry(new T.CatmullRomCurve3(rimPts,true),120,.007,10,true),alu,'Drinking aperture rolled edge');
 // Stamped pull tab with two cutouts, bevels and a domed rivet.
 let tab=new T.Shape();
 tab.moveTo(-.12,-.28);tab.bezierCurveTo(-.21,-.25,-.19,.11,-.14,.20);
 tab.bezierCurveTo(-.09,.27,.09,.27,.14,.20);tab.bezierCurveTo(.19,.11,.21,-.25,.12,-.28);
 tab.quadraticCurveTo(0,-.31,-.12,-.28);
 let finger=new T.Path();finger.absellipse(0,-.14,.106,.113,0,Math.PI*2,true);tab.holes.push(finger);
 let rivHole=new T.Path();rivHole.absellipse(0,.105,.044,.049,0,Math.PI*2,true);tab.holes.push(rivHole);
 let tabMesh=add(new T.ExtrudeGeometry(tab,{depth:.018,bevelEnabled:true,bevelThickness:.009,bevelSize:.012,bevelSegments:4,curveSegments:48}),alu,'Stay tab / finger hole');
 tabMesh.rotation.x=-Math.PI/2;tabMesh.position.y=1.377;
 let rivet=lathe([[.001,1.38],[.04,1.38],[.048,1.40],[.048,1.416],[.041,1.429],[.025,1.434],[.001,1.429]],alu,'Pressed rivet');
 rivet.position.z=-.105;
 let inner=add(new T.CylinderGeometry(.595,.69,2.53,128,1,true),brushed,'Inner aluminium wall');inner.position.y=-.01;
 let liquid=add(new T.CircleGeometry(.665,128),drink,'Violet drink surface');liquid.rotation.x=-Math.PI/2;liquid.position.y=1.105;

 // Condensation has a fine normal field plus sparse, curved beads of water.
 const bumpCanvas=document.createElement('canvas');bumpCanvas.width=1024;bumpCanvas.height=512;
 const bc=bumpCanvas.getContext('2d');bc.fillStyle='#808080';bc.fillRect(0,0,1024,512);
 for(let i=0;i<3200;i++){
  let x=rand()*1024,y=rand()*512,r=.45+Math.pow(rand(),3)*2.4;
  let g=bc.createRadialGradient(x-r*.22,y-r*.25,0,x,y,r);
  g.addColorStop(0,'#dbdbdb');g.addColorStop(.65,'#adadad');g.addColorStop(1,'#808080');
  bc.fillStyle=g;bc.beginPath();bc.ellipse(x,y,r*.82,r,0,0,Math.PI*2);bc.fill();
 }
 let bump=new T.CanvasTexture(bumpCanvas);bump.wrapS=T.RepeatWrapping;
 pearl.bumpMap=bump;pearl.bumpScale=.008;
 // Raised foil print follows the same cylindrical UVs as the shell.
 const maskCanvas=document.createElement('canvas');maskCanvas.width=W;maskCanvas.height=H;
 const mc=maskCanvas.getContext('2d'),src=c.getImageData(0,0,W,H),mask=mc.createImageData(W,H);
 const foilCanvas=document.createElement('canvas');foilCanvas.width=W;foilCanvas.height=H;
 const fc=foilCanvas.getContext('2d'),foil=fc.createImageData(W,H);
 for(let y=105;y<930;y++)for(let x=0;x<W;x++){
  let d=Math.min(x,Math.abs(x-W/2),W-x);if(d>205)continue;
  let i=(y*W+x)*4,r=src.data[i],g=src.data[i+1],b=src.data[i+2];
  let a=Math.max(0,Math.min(1,(Math.max(r,g,b)-84)/45));if(!a)continue;
  mask.data[i]=mask.data[i+1]=mask.data[i+2]=255;mask.data[i+3]=Math.round(a*255);
  foil.data[i]=r;foil.data[i+1]=g;foil.data[i+2]=b;foil.data[i+3]=Math.round(a*255);
 }
 mc.putImageData(mask,0,0);fc.putImageData(foil,0,0);
 bc.save();bc.globalAlpha=.62;bc.filter='blur(2px)';bc.drawImage(maskCanvas,0,0,1024,512);bc.filter='none';bc.globalAlpha=.32;bc.drawImage(maskCanvas,0,0,1024,512);bc.restore();bump.needsUpdate=true;
 const foilTex=new T.CanvasTexture(foilCanvas);foilTex.encoding=T.sRGBEncoding;foilTex.wrapS=T.RepeatWrapping;foilTex.offset.x=.5;foilTex.anisotropy=compact?4:8;
 const foilMat=new T.MeshPhysicalMaterial({map:foilTex,metalness:.60,roughness:.24,clearcoat:1,clearcoatRoughness:.12,alphaTest:.45,bumpMap:bump,bumpScale:.022});
 foilMat.name='Raised foil print';
 const foilMesh=add(body.geometry.clone(),foilMat,'Embossed lettering and foil');foilMesh.scale.set(1.003,1,1.003);

 const water=new T.MeshPhysicalMaterial({color:0xb7c9dd,metalness:.06,roughness:.055,transparent:true,opacity:.38,depthWrite:false,clearcoat:1,clearcoatRoughness:.025});
 const dropCount=compact?240:560;
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,compact?8:14,compact?6:10),water,dropCount);
 drops.name='Condensation';let dummy=new T.Object3D(),normal=new T.Vector3(),axis=new T.Vector3(0,0,1);
 let clusters=Array.from({length:35},()=>[rand()*Math.PI*2,-1.0+rand()*1.9]);
 for(let i=0;i<dropCount;i++){
  let a,y;
  if(i%3===0){let cluster=clusters[Math.floor(rand()*clusters.length)];a=cluster[0]+(rand()-.5)*.28;y=cluster[1]+(rand()-.5)*.16}
  else{a=rand()*Math.PI*2;y=-1.02+rand()*1.96}
  y=Math.max(-1.04,Math.min(.95,y));
  let sz=.0028+Math.pow(rand(),3.7)*.019,r=.743;
  normal.set(Math.sin(a),0,Math.cos(a));dummy.position.set(normal.x*r,y,normal.z*r);
  dummy.quaternion.setFromUnitVectors(axis,normal);dummy.scale.set(sz,sz*(1+rand()*.65),sz*.45);
  dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix);
 }
 group.add(drops);
 // Slim 450 ml profile. Scale the complete assembly consistently.
 group.scale.set(.76,1,.76);
 return group;
};
})();


