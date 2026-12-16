'use strict';
const T=THREE,V=(...a)=>new T.Vector3(...a),scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.1,460);
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
document.body.append(gl.domElement);
gl.shadowMap.enabled=true;gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;gl.shadowMap.type=T.PCFSoftShadowMap;
const pi=Math.PI,sin=Math.sin,cos=Math.cos;
let seed=427;
function rand(){return (seed=seed*16807%2147483647)/2147483647}
const pick=a=>a[Math.floor(rand()*a.length)];
const solid=new T.MeshStandardMaterial({flatShading:true,roughness:.95});
const lit=new T.MeshBasicMaterial({color:0xffe39a});
const box=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1),stone=new T.IcosahedronGeometry(1),pine=new T.ConeGeometry(1,1,7),pole=new T.CylinderGeometry(1,1,1,12);
const groups=new Map(),obj=new T.Object3D();
// 静态物体按几何体合批，颜色和变换由实例属性提供
function put(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix();
 if(!groups.has(geo))groups.set(geo,[]);
 groups.get(geo).push([obj.matrix.clone(),new T.Color(c)]);
}
function mesh(geo,mat,x,y,z,parent=scene){
 const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);m.receiveShadow=m.castShadow=mat===solid;return m
}
const greens=[0x618d31,0x9daa36,0x92ac40,0x719537],rocks=[0x625769,0x574f60,0x645d61,0x776662,0x4a495b];
function tree(x,y,z,h){
 put(pole,0x502f24,x,y+h*.28,z,h*.034,h*.56,h*.034);
 for(let i=0;i<3;i++)put(pine,[0x123932,0x17604c,0x398050][i],x,y+h*(.43+i*.19),z,h*(.225-.04*i),h*.47,h*(.225-.04*i),0,rand()*4);
}
// 海蚀拱门由若干圈岩柱和顶部岩梁组成
function crag(x,z,y,r,b=-1){
 const a=rand()*6;
 put(rock,pick(rocks),x,(y+b)/2,z,r,(y-b)*.62,r,.04,a,.07);
 put(rock,pick(greens),x,y,z,r*.86,.48,r*.86,.05,a);
}
for(let i=0;i<150;i++){
 let a=rand()*pi*2,r=Math.sqrt(rand()),x=12+cos(a)*6*r,z=-2+sin(a)*6*r;
 let h=8.5-r*r*1.4+rand()*.7;
 crag(x,z,h,1.2+rand()*1.6);
 if(i%4===0&&r>.53&&z<1)tree(x,h+.3,z,1+rand()*2.8)
}
for(let i=0;i<74;i++){
 let x=15+rand()*12,z=rand()*3-1.5,v=(x-20.8)/4.6;
 let h=7.7-.22*(x-15)+rand()*.5;
 crag(x,z,h,1.25,Math.abs(v)<1?5.6*Math.sqrt(1-v*v):-1);
 if(i%10===0)tree(x,h+.25,z,1.4+rand()*2)
}
for(let i=0;i<70;i++){
 const x=rand()*24-4,z=-9-rand()*10,h=1+x*.19+rand()*2;
 crag(x,z,h,2);tree(x,h,z,1+rand()*3)
}
// 多频正弦高度场形成远山，保留西侧海平线
for(let k=0;k<3;k++){
 const g=new T.PlaneGeometry(340,300,120,80);g.rotateX(-pi/2);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),z=p.getZ(i),u=x+k*21;
  let ridge=13+6*sin(u*.11)+4*sin(u*.31)+2*sin(u*.63+z*.22)+rand()*2;
  let y=(ridge+k*6-Math.abs(z+50+k*33+7*cos(u*.12))*.84)*Math.min(1,Math.max(0,(x+43+k*7)/47));
  p.setY(i,y-2)
 }
 g.computeVertexNormals();mesh(g,new T.MeshStandardMaterial({color:[0x32465b,0x615678,0x926f89][k],flatShading:true}),0,0,0)
}
for(let i=0;i<52;i++){
 const x=rand()*33-7,z=rand()*8+4,r=rand()**3*1.27+.15;
 put(stone,pick(rocks),x,-.18,z,r,r*.86,r*.8,rand(),rand())
}
// 灯塔、护栏、灯室和守塔人的小屋
const X=13,Y=9,Z=0;
for(let i=0;i<5;i++){
 let r=1.2-i*.095;
 put(new T.CylinderGeometry(r-.095,r,1.26,16),i%2?0xd63724:0xfff3d6,X,Y+i*1.25+.625,Z,1,1,1);
 put(box,0x273241,X,Y+i*1.25+.65,Z+r-.04,.22,.46,.09)
}
put(pole,0x312537,X,15.3,0,1.33,.25,1.33);
for(let j=0;j<12;j++){
 let a=j*pi/6;put(pole,0x302235,X+1.23*cos(a),15.68,1.23*sin(a),.028,.66,.028)
}
put(new T.TorusGeometry(1.23,.04,5,24),0x231b2b,X,16,0,1,1,1,pi/2);
mesh(new T.CylinderGeometry(.71,.71,1.35,12),lit,X,16.1,0);
for(let j=0;j<8;j++)put(pole,0x412230,X+.72*cos(j*pi/4),16.1,.72*sin(j*pi/4),.05,1.4,.05);
put(pine,0x952928,X,17.2,0,1.12,1,1.12);put(pole,0x402035,X,17.9,0,.045,1,.045);
put(box,0xffd79c,16,9,1,3,2.1,2.3);
for(let j of [-1,1]){
 put(box,0x9f3021,16,10.42,1+j*.72,3.5,.18,1.85,j*.6);
 mesh(box,lit,16+j*.78,9.26,2.17).scale.set(.55,.7,.06)
}
put(box,0x69392b,16,8.96,2.2,.58,1.55,.15);
put(box,0x623442,16.8,10.94,1,.4,1.5,.42);
// 近景坡地与花丛
function hill(x,z){return 6.31+.28*(z-29)-.31*(x+9)+.32*sin(x+z*.5)}
let grass=new T.PlaneGeometry(26,17,42,34);grass.rotateX(-pi/2);grass.translate(-13,0,33);
let pos=grass.attributes.position;
for(let i=0;i<pos.count;i++)pos.setY(i,hill(pos.getX(i),pos.getZ(i)));
grass.computeVertexNormals();mesh(grass,new T.MeshStandardMaterial({color:0x688d26,flatShading:true}),0,0,0);
for(let i=0;i<2400;i++){
 let x=-rand()*14,z=24.5+rand()*9,y=hill(x,z),h=.1+rand()*.38;
 put(pine,pick(greens),x,y+h*.37,z,.055,h,.055,0,0,rand()-.5);
 if(i%9===0){
 let c=pick([0xff5451,0xffb331,0xfdefff,0xc05be4]);
 for(let j=0;j<5;j++)put(stone,c,x+.08*cos(j*1.257),y+h,z+.08*sin(j*1.257),.08,.065,.08);
 put(stone,0xffbc28,x,y+h+.04,z,.065,.06,.065)
 }
}
for(let i=0;i<33;i++){
 let x=-rand()*15;put(rock,pick(rocks),x,1.4,25,1.5,hill(x,25)-1,1.6)
}

for(let i=0;i<20;i++){
 let x=6+rand()*10,z=3.3+rand()*.7;
 if(Math.abs(x-9)>1.4)put(rock,pick(rocks),x,2,z,.88,rand()*2+1,1.48,0,rand(),.31);
}
for(const [g,items] of groups){
 const m=new T.InstancedMesh(g,solid,items.length);
 items.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)});
 m.castShadow=m.receiveShadow=true;scene.add(m)
}
const boat=new T.Group();scene.add(boat);
mesh(new T.CylinderGeometry(1.1,.68,.48,8),new T.MeshStandardMaterial({color:0x883b21}),0,.24,0,boat).scale.z=.45;
mesh(pole,new T.MeshBasicMaterial({color:0x49232a}),0,1.53,0,boat).scale.set(.024,3,.024);
for(let s of [-1,1]){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([s*.06,.7,0,s*.95,.7,0,s*.06,s<0?3:2.5,0],3));
 g.computeVertexNormals();mesh(g,new T.MeshBasicMaterial({color:s<0?0xfff1cb:0xffa04a,side:T.DoubleSide}),0,0,0,boat)
}

