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
const greens=[0x618d31,0x9daa36,0x92ac40,0x719537],rocks=[0x514965,0x433e59,0x586080,0x806475,0x363952];
function tree(x,y,z,h){
 put(pole,0x502f24,x,y+h*.28,z,h*.034,h*.56,h*.034);
 for(let i=0;i<3;i++)put(pine,[0x123932,0x17604c,0x398050][i],x,y+h*(.43+i*.19),z,h*(.225-.04*i),h*.47,h*(.225-.04*i),0,rand()*4);
}

// 不同截面的岩柱，在相邻高度层之间连接三角面
function basalt(){
 const pts=[],rings=[];
 let count=7;
 for(let j=0;j<5;j++){
  let ring=[];
  for(let i=0;i<count;i++){
   let a=i*pi*2/count+.11*rand(),r=[1.14,.94,1,.86,.65][j]*(.8+.3*rand());
   ring.push([cos(a)*r+[0,.04,.12,.23,.34][j],[-.52,-.29,.13,.41,.5][j]+rand()*.065,sin(a)*r])
  }
  rings.push(ring)
 }
 for(let j=0;j<4;j++)for(let i=0;i<count;i++){
  let n=(i+1)%count,a=rings[j],b=rings[j+1];
  pts.push(...a[i],...b[i],...a[n],...a[n],...b[i],...b[n]);
  if(j===3)pts.push(...b[n],...b[i],0,.52,0);
  if(!j)pts.push(...a[i],...a[n],0,-.52,0)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();return g
}
const columns=Array.from({length:6},basalt);
function crag(x,z,y,r,b=-1){
 let a=rand()*.95;
 put(pick(columns),pick(rocks),x,(y+b)/2,z,r,y-b,r,0,a,-.05);
 const tint=pick(greens);
 if(z<4||a>.51)put(rock,tint,x+.21*r,y-.08,z,r*.72,.23,r*.62,.12,a,.11);
 else put(stone,pick(rocks),x+.19*r,y-.09,z,r*.68,.42,r*.7,.2,a,.2);
}
// 河谷中心线、宽度与高程由地形和水流共同使用
const lip=5.48;
function stream(z){
 const u=Math.max(0,lip-z);
 return {x:9+.51*(1-cos(u*.77)),y:8.06+.088*u,w:.77+.09*sin(u*1.8)+.65*Math.exp(-((u-8)**2)/2)}
}
function shelf(x,z){
 const s=stream(z),edge=Math.abs(x-s.x)-s.w;
 const turf=s.y+.32+.16*sin(2*x+z)+.09*cos(3*z-x);
 const apron=T.MathUtils.smoothstep(x,11,14);
 const raised=.74*T.MathUtils.smoothstep(-z,3.2,4.85);
 return T.MathUtils.lerp(turf,8.81+.06*sin(x*2+z),apron)+raised-.84*(1-T.MathUtils.smoothstep(edge,-.26,.46))
}
const topG=new T.PlaneGeometry(12.7,11.18,100,90);
topG.rotateX(-pi/2);topG.translate(11.85,0,-.11);
const verts=topG.attributes.position,tones=[];
for(let i=0;i<verts.count;i++){
 let x=verts.getX(i),z=verts.getZ(i);
 const side=T.MathUtils.smoothstep(Math.abs(x-9),1.45,3.6);
 z-=side*T.MathUtils.smoothstep(z,3.8,5.48)*(.65+.46*sin(2*x)+.19*cos(5*x));
 x+=T.MathUtils.smoothstep(7.7-x,0,2.2)*(.45+.38*sin(z*1.8));
 verts.setX(i,x);verts.setZ(i,z);
 const s=stream(z);
 verts.setY(i,shelf(x,z));
 const c=new T.Color(Math.abs(x-s.x)<s.w+.24?0x59635b:0x629235);
 c.multiplyScalar(.95+.16*sin(x*4+z)*cos(z*3));tones.push(c.r,c.g,c.b)
}
topG.setAttribute('color',new T.Float32BufferAttribute(tones,3));topG.computeVertexNormals();
const turf=mesh(topG,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}),0,0,0);
turf.castShadow=turf.receiveShadow=true;
// 岩壁沿草坡边缘封口
const walls=[];
function skirt(a,b){
 const low=v=>[v[0],-1,v[2]];
 walls.push(...a,...b,...low(a),...b,...low(b),...low(a))
}
for(let i=0;i<verts.count;i++){
 const pt=n=>V().fromBufferAttribute(verts,n).toArray();
 if(i%101!==100&&(i<101||i>=9090))skirt(pt(i),pt(i+1));
 if(i<9090&&(i%101===0||i%101===100))skirt(pt(i),pt(i+101))
}
const wall=new T.BufferGeometry();wall.setAttribute('position',new T.Float32BufferAttribute(walls,3));wall.computeVertexNormals();
const bank=mesh(wall,new T.MeshStandardMaterial({color:0x47435d,side:T.DoubleSide,flatShading:true}),0,0,0);
bank.castShadow=bank.receiveShadow=true;
for(let i=0;i<120;i++){
 let x=5.7+rand()*12.2,z=rand()*10.72-5.5;
 if(Math.abs(x-stream(z).x)<stream(z).w+.7||x>12&&z>-.9)continue;
 let y=shelf(x,z);
 if(z<-.25&&i%2)tree(x,y-.19,z,1.1+rand()*2.3);
 else put(rock,0x768842,x,y-.08,z,.24,.19,.28)
}
for(let i=0;i<110;i++){
 const z=-4.7+rand()*10.04,s=stream(z),x=s.x+(i%2?-1:1)*(s.w+.08+rand()*.34),r=.09+rand()*.25;
 put(rock,pick(rocks),x,shelf(x,z)-.02,z,r,r*.92,r*1.32,rand(),rand())
}
for(let i=0;i<45;i++){
 let x=5.52+rand()*10.9,z=5.46-.58*T.MathUtils.smoothstep(Math.abs(x-9),1.4,3.5)+.21*sin(5*x);
 if(Math.abs(x-9)<1.22)continue;
 const y=shelf(x,z)-.35;
 put(pick(columns),pick(rocks),x-.24,y/2-.34,z,.75,y+.37,.76,0,rand(),-.04)
}
for(let i=0;i<36;i++){
 let z=rand()*11-5.6;
 put(pick(columns),pick(rocks),5.83+rand()*.45,3.89,z,1.24,9.26,1.1,0,rand(),-.1)
}
for(let j=0;j<16;j++){
 const x=11.14+j*.426,y=shelf(x,3.52);
 put(pole,0x703819,x,y+.24,3.52,.044,.91,.044);
 if(j<15){
  const dy=shelf(x+.426,3.52)-y;
  for(let h of [.28,.59])put(box,0xa8542a,x+.213,y+h+dy/2,3.52,.45,.056,.068,0,0,Math.atan2(dy,.426))
 }
}

// 连续拱腹、双侧拱肩和上方草甸
// 按椭圆轮廓缝合拱腹、正背面和草坡
const archVerts=[];
function face(a,b,c,d){archVerts.push(...a,...b,...c,...a,...c,...d)}
let prev;
for(let i=0;i<=40;i++){
 let a=i*pi/40,x=20.9-5.04*cos(a),y=5.62*sin(a)-.12+.12*sin(i*2),h=8.48-.09*(x-15);
 let z=2.4+.18*sin(i*3.7);
 let ring=[[x,y,-2],[x,y,z],[x,y+.44,z+.42],[x,h-.5,z+.21],[x,h,z-.21],[x,h,-2]];
 if(prev)for(let j=0;j<ring.length;j++){
  let k=(j+1)%ring.length;face(prev[j],ring[j],ring[k],prev[k])
 }
 prev=ring
}
let archG=new T.BufferGeometry();archG.setAttribute('position',new T.Float32BufferAttribute(archVerts,3));archG.computeVertexNormals();
let arch=mesh(archG,new T.MeshStandardMaterial({color:0x675a67,flatShading:true,side:T.DoubleSide}),0,0,0);
arch.castShadow=arch.receiveShadow=true;
for(let j=-1;j<=1;j++)for(let i=0;i<26;i++){
 let x=15+i*.51,z=j*1.09,v=(x-21)/5.15;
 let h=8.45-.1*(x-15)+rand()*.36;
 if(Math.abs(v)<1)put(rock,pick(greens),x,h,z,.91,.33,1.36);else crag(x,z,h,1.04);
 if(j===-1&&i%4===0&&x>18)tree(x,h-.12,z,1.8+rand()*1.6)
}
for(let i=0;i<115;i++){
 const x=rand()*24-7,z=-10-rand()*10,h=2+x*.19+rand()*1.6;
 crag(x,z,h,1.88);tree(x,h,z,1+rand()*2.2)
}
for(let i=0;i<82;i++){
 let x=1+rand()*15,z=rand()*2.4+5.05;
 if(Math.abs(x-9)<1.8)continue;
 let y=(.4+rand()*6.3)*Math.min(1,x/5)*Math.min(1,(8-z)*.56);
 crag(x,z,y,.58+rand()*.83)
}
// 远山沿方位角闭合，落日方向的水道在地平线处留白。
const smooth=T.MathUtils.smoothstep;
function terrain(nx,nz,point,paint){
 const g=new T.PlaneGeometry(1,1,nx,nz),a=g.attributes.position,colors=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const p=point(i/nx,j/nz);a.setXYZ(j*(nx+1)+i,...p);
  colors.push(...paint(...p).toArray())
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const m=mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}),0,0,0);
 m.receiveShadow=true;return m
}
for(let k=0;k<2;k++){
 terrain(440,24,(u,v)=>{
  const a=2*pi*u,offset=12*sin(7*a+k)+7*sin(13*a+1.5*k);
  const r=116+k*48+offset+76*(v-.5);
  const peak=11+7*cos(7*a+1.3*k)+3.4*cos(19*a+k)+5*sin(3*a)+2.4*cos(67*a+v*5)+k*9;
  const cut=smooth(Math.abs(Math.atan2(sin(a+.54),cos(a+.54))),.12,.41);
  const y=(peak-86*Math.abs(v-.5)+1.5*sin(a*139+v*35))*cut-3-9*smooth(Math.abs(v-.5),.29,.48);
  return [sin(a)*r,y,32-cos(a)*r]
 },(x,y,z)=>new T.Color(k?0x9b7796:0x555889).lerp(new T.Color(0xffdfdd),smooth(y,27,36)*.74))
}
// 草坡延伸到水线以下，岛缘没有垂直裁切面
function hill(x,z){
 const r=Math.hypot((x+8)/13,(z-32)/11)+.044*sin(.82*x+.4*z)+.038*cos(.77*z);
 const h=3.44+1.02*sin(x*.29+z*.24)+.46*cos(z*.84-x*.55)+.2*cos(1.7*x+.92*z);
 const bluff=6.55+.28*(z-29)-.31*(x+9)+.32*sin(x+z*.5);
 const blend=(1-smooth(z,28.5,33))*smooth(x,-11,-7)*(1-smooth(x,0,3));
 return T.MathUtils.lerp(T.MathUtils.lerp(h,bluff,blend),-10.3,smooth(r,.81,1.25))
}
function shoreColor(x,y,z){
 return new T.Color(0xb59364).lerp(new T.Color(0x566037),smooth(y,.34,1.3))
 .lerp(new T.Color(0x618e32),smooth(y,1.1,2.75)).multiplyScalar(.84+.17*sin(x*1.8+z)+.1*cos(z*3.6))
}
terrain(124,104,(u,v)=>{let x=u*34-25,z=17+30*v;return [x,hill(x,z),z]},shoreColor);

for(const [x,z,r] of [[-2,15,.83],[-.85,15.5,.54],[1,8,.38],[12,13,.56],[15,9,.72],[5,6,.37],[8,20,.53]]){
 for(let j=0;j<5;j++)put(stone,pick(rocks),x+rand()*r,-.19,z+rand()*r,r,r*(.7+rand()),r*.84,rand(),rand())
}
// 连续海床
const bed=new T.PlaneGeometry(580,580,228,228);bed.rotateX(-pi/2);
const bp=bed.attributes.position;
for(let i=0;i<bp.count;i++){
 let x=bp.getX(i),z=bp.getZ(i);
 bp.setY(i,-2.9-.11*Math.max(0,Math.hypot(x,z-20)-19)-.69*sin(.73*x)*cos(.58*z)-rand()*.55)
}
bed.computeVertexNormals();mesh(bed,new T.MeshStandardMaterial({color:0x0b6758,flatShading:true}),0,0,0);
// 浅海海床
for(let i=0;i<230;i++){
 const a=rand()*2*pi,r=Math.sqrt(rand()),radius=r*(1+.19*sin(5*a)+.11*cos(3*a));
 put(rock,0x237878,4+cos(a)*radius*17,-2.65-r*r*1.3,20+sin(a)*radius*12,rand()*2+.6,rand()*1.38,1.7,0,rand())
}
// 灯塔、护栏、灯室和守塔人的小屋
const X=14.5,Y=9,Z=0;
for(let i=0;i<5;i++){
 let r=1.2-i*.095;
 put(new T.CylinderGeometry(r-.095,r,1.26,16),i%2?0xeb271b:0xfff3d6,X,Y+i*1.25+.625,Z,1,1,1);
 put(box,0x492a2c,X,Y+i*1.25+.65,Z+r-.04,.22,.46,.09)
}
put(pole,0x312537,X,15.3,0,1.33,.25,1.33);
for(let j=0;j<12;j++){
 let a=j*pi/6;put(pole,0x302235,X+1.23*cos(a),15.68,1.23*sin(a),.028,.66,.028)
}
put(new T.TorusGeometry(1.23,.04,5,24),0x231b2b,X,16,0,1,1,1,pi/2);
mesh(new T.CylinderGeometry(.71,.71,1.35,12),lit,X,16.1,0);
for(let j=0;j<8;j++)put(pole,0x412230,X+.72*cos(j*pi/4),16.1,.72*sin(j*pi/4),.05,1.4,.05);
put(pine,0x952928,X,17.2,0,1.12,1,1.12);put(pole,0x402035,X,17.9,0,.045,1,.045);
put(box,0xffd79c,17.3,9.32,1,3,1.69,2.3);
for(let j of [-1,1]){
 put(box,0x9f3021,17.3,10.42,1+j*.72,3.5,.18,1.85,j*.6);
 mesh(box,lit,17.3+j*.78,9.26,2.17).scale.set(.55,.7,.06)
}
put(box,0x69392b,17.3,8.96,2.2,.58,1.55,.15);
put(box,0x623442,18,10.94,1,.4,1.5,.42);

lit.color.multiplyScalar(3.8);
for(let i=0;i<5;i++){
 let y=Y+i*1.25+.625;
 put(box,0x472333,X,y-.26,1.21-i*.095,.38,.08,.21);
 mesh(box,lit,X,y,1.22-i*.095).scale.set(.11,.34,.04)
}
for(let j of [-1,1]){
 put(box,0x40222b,17.3+j*.78,9.26,2.22,.045,.78,.04);
 put(box,0x40222b,17.3+j*.78,9.26,2.22,.63,.05,.04);
 for(let i=0;i<13;i++)put(box,0x6c2422,15.64+.28*i,10.51,1+j*.72,.035,.06,1.85,j*.6)
}
put(pole,0x35293d,X,16.84,0,1.04,.12,1.04);
put(pole,0x56372f,X,9.11,0,1.38,.32,1.38);
// 近景坡地与花丛
for(let i=0;i<4900;i++){
 let x=-rand()*7,z=24.5+rand()*5,y=hill(x,z),h=.1+rand()*.38;if(y<1.35||z>28.72+.62*sin(2.2*x)||x<-6.37+.63*sin(1.93*z))continue;
 put(pine,pick(greens),x,y+h*.37,z,.055,h,.055,0,0,rand()-.5);
 if(i%17===0){
 let c=pick([0xff3218,0xffb331,0xfff7ef,0xaf31ff]);
 for(let j=0;j<5;j++)put(stone,c,x+.078*cos(j*1.257),y+h+.065*sin(j*1.257),z+.05*sin(j*1.257),.081,.066,.046,-.4,0,j*1.257);
 put(stone,0xffbc28,x,y+h,z+.06,.053,.06,.065)
 }
}
for(let i=0;i<33;i++){
 let x=-rand()*15;if(hill(x,25)<1.6)continue;put(rock,pick(rocks),x,1.4,25,1.5,hill(x,25)-1,1.6)
}


// 前景侧枝沿块面形成框景
function branch(a,b,r){
 let d=b.clone().sub(a),p=a.clone().lerp(b,.5);
 const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());
 const e=new T.Euler().setFromQuaternion(q);
 put(pole,0x572d23,...p.toArray(),r,d.length(),r,e.x,e.y,e.z)
}
let base=V(-7.6,4.5,24),tip=V(-6.02,11.2,24);
branch(base,tip,.26);
for(let i=0;i<16;i++){
 let p=base.clone().lerp(tip,.54+i*.029),b=p.clone().add(V(.45+rand()*1.5,.52+rand()*.54,rand()-.5));
 branch(p,b,.07);
 for(let j=0;j<5;j++)put(stone,pick([0x1b4331,0x315328,0x0f352c]),b.x+rand()-.5,b.y+.2*rand(),b.z+rand()-.4,.84,.24,.68,0,rand(),-.18)
}
for(let i=0;i<55;i++){
 let a=V(-6.3+rand()*1.86,8.4+rand()*1.9,24+rand()*.8);
 put(stone,pick([0x366341,0x44621b,0x326335]),a.x,a.y+.52,a.z,.32+rand()*.43,.132,.36,0,rand(),-.18)
}
for(let i=0;i<12;i++){
 let x=-rand()*6,z=24.7+rand()*.45;
 put(rock,pick(rocks),x,hill(x,z)-.24,z,.59,.51,.62,rand(),rand())
}
// 源头为泉潭，岩块压住水面起点
for(let j=0;j<29;j++){
 let a=j*.115,x=9.05+1.61*cos(a),z=-3.38-1.44*sin(a),r=.41+.5*rand();
 put(rock,pick(rocks),x,8.91+rand()*.27,z,r,r*1.43,r,rand(),rand());
 if(j%5===0)tree(x,9.31,z-.39,1.54+rand())
}
for(let i=0;i<84;i++){
 const x=4.75+rand()*12.6,z=5.28+.87*rand();
 if(Math.abs(x-9)<1.29)continue;
 let r=.25+.55*rand(),y=(1+rand()*5.76);
 put(pick(columns),pick(rocks),x,y/2-.4,z,r,1+y,r,.04,rand(),-.16)
}
for(let j=0;j<1500;j++){
 const x=6.4+rand()*11,z=rand()*8-3.88,s=stream(z);
 if(Math.abs(x-s.x)<s.w+.32||x>13&&z<2.7)continue;
 const y=shelf(x,z);
 put(pine,pick(greens),x,y+.052,z,.045,.13+rand()*.21,.048,0,0,rand()-.5);
 if(j%9===0)put(stone,pick([0xffcc28,0xff623a,0xcc80ef]),x,y+.17,z,.055,.07,.06)
}
// 潮间带、林线和居民点共用局部高度函数
function grove(cx,cz,rx,rz,height,n,avoid=()=>false){
 for(let i=0;i<n;i++){
  const x=cx+(rand()*2-1)*rx,z=cz+(rand()*2-1)*rz,y=height(x,z);
  if(avoid(x,z))continue;
  if(y>.94){
   if(rand()<.67)tree(x,y-.25,z,1.2+rand()*3.18);
   else put(rock,pick(greens),x,y-.08,z,.53,.36,.49)
  }else if(y>-.84){
   const r=.28+rand()*.79;
   put(stone,pick(rocks),x,y-.32,z,r,r*.95,r*.87,rand(),rand())
  }
 }
}
grove(-8,32,14,12,hill,290,(x,z)=>(x>-8&&z<36)||(x>-3&&z<40));
for(let j=0;j<3900;j++){
 const x=-20+rand()*23,z=23+rand()*19,y=hill(x,z);
 if(y<1.25||z<28.1&&x>-6.4)continue;
 const h=.11+rand()*.34;
 put(pine,pick(greens),x,y+h*.33,z,.068,h,.061,0,0,rand()-.5);
 if(j%7===0)put(stone,pick([0xffce29,0xc084fa,0xff5959]),x,y+h,z,.08,.07,.085)
}
function cottage(x,y,z){
 put(box,0x735145,x,y-.35,z,3.05,1.45,2.5);
 put(box,0xffd59d,x,y+1,z,2.93,1.84,2.35);
 for(let s of [-1,1]){
  put(box,0xb73f21,x,y+2.23,z+s*.7,3.62,.18,1.83,s*.61);
  put(box,0x572b23,x,y+.87,z+s*1.2,.61,1.55,.12);
  for(let a of [-1,1]){
   const wx=x+a*.92;
   put(box,0x542d2a,wx,y+1.07,z+s*1.2,.68,.83,.1);
   mesh(box,lit,wx,y+1.07,z+s*1.26).scale.set(.55,.67,.035);
   put(box,0x6a3528,wx,y+1.07,z+s*1.29,.044,.73,.045);
   put(box,0x6a3528,wx,y+1.07,z+s*1.29,.63,.044,.045);
   put(box,0x563327,x+a*1.42,y+1.04,z+s*1.18,.12,1.87,.12)
  }
  put(box,0x542d23,x,y+1.74,z+s*1.37,1.04,.095,.61,s*.14);
  put(box,0xa2673d,x,y+.23,z+s*1.39,.92,.19,.63);
  put(box,0x55302a,x,y+1.76,z+s*1.43,3.61,.12,.09);
  for(let i=0;i<12;i++)put(box,0x863328,x-1.65+i*.3,y+2.31,z+s*.71,.039,.046,1.8,s*.61);
  put(box,0xffbd52,x+s*1.49,y+1.1,z,.08,.6,.58)
 }
 put(box,0x482835,x+.95,y+3.28,z+.32,.53,.16,.55);
 put(box,0x854b34,x+.95,y+2.57,z+.32,.4,1.39,.44);
 put(box,0xe2ad7f,x,y+1.95,z,2.92,1.28,1.28,pi/4)
}
let villageHeight;
function island(x,z,rx,rz,peak,n,homes=[]){
 const phase=rand()*6;
 function elevation(a,b){
  const u=(a-x)/rx,v=(b-z)/rz;
  const r=Math.hypot(u,v)+.088*sin(u*7+phase)*cos(v*5)+.044*sin(v*12+u*4);
  let h=peak*(1-smooth(r,.045,1.09))+.78*sin(a*.81)*cos(b*.67)+.29*sin(a*1.74+b*.95)-1.18;
  for(let [dx,dz,y] of homes)h=T.MathUtils.lerp(y,h,smooth(Math.hypot(a-x-dx,b-z-dz),2.1,4.25));
  // 外环连续下沉至海床下，消除海底方形色块
  if(homes.length>1){
   const ramp=Math.min(3.14,.24+.673*(b-51.9));
   h=T.MathUtils.lerp(h,Math.min(h,ramp),1-smooth(Math.abs(a-9),1.13,1.95))
  }
  return h-14*smooth(r,.97,1.18)
 }
 if(homes.length>1)villageHeight=elevation;
 terrain(66,56,(u,v)=>{
  let a=x+rx*(u-.5)*2.65,b=z+rz*(v-.5)*2.65;return [a,elevation(a,b),b]
 },shoreColor);
 grove(x,z,rx,rz,elevation,n,(a,b)=>homes.some(([dx,dz])=>Math.hypot(a-x-dx,b-z-dz)<3));
 for(const [dx,dz,y] of homes)cottage(x+dx,y,z+dz)
}
island(7,61,18,10,7,165,[[-4,-3,3.73],[2,-4,3.22],[7,-2,3.63]]);
island(-32,54,11,13,9,91);
island(-47,20,12,15,11,142,[ [4,1,5.3] ]);
island(40,41,12,11,7.6,135,[[0,-2,5.7]]);
island(57,12,14,19,10,245);
island(-19,-21,10,7,5.6,63);
island(30,-33,15,10,10,97);
island(-48,-39,12,8,5,55);
island(-3,85,22,8,11,88);
// 村前栈桥，立柱入水，坡道接入沙滩
for(let j=0;j<18;j++){
 let z=46+j*.33;
 put(box,j%2?0xaf7345:0xbc8456,9,.63,z,2.26,.15,.31);
 if(j%4===0)for(let x of [8,10])put(pole,0x5d3a30,x,-.27,z,.097,2.95,.097)
}
for(let j=0;j<=16;j++){
 let z=51.91+j*.245,y=.67+j*.169;
 put(box,j%2?0x9d6437:0xc0874c,9,y,z,1.73,.22,.275);
 if(j%4===0){
  for(let s of [-1,1]){
   put(pole,0x5d3a30,9+s*.81,y-1,z,.065,3.55,.065);
   if(j<16)put(box,0xc17939,9+s*.81,y+1.02,z+.49,.085,.086,1.21,-.6)
  }
 }
}
const oldSeed=seed;
for(let i=0;i<600;i++){
 let x=rand()*24-5,z=rand()*7+54.35;
 if(Math.abs(x-9)<1.5||[[3,58],[9,57],[14,59]].some(([a,b])=>Math.abs(a-x)<1.75&&Math.abs(b-z)<1.48))continue;
 let y=villageHeight(x,z);
 if(y<.9)continue;
 put(pine,pick(greens),x,y,z,.097,.57,.102,0,0,.18);
 if(i%6===0)put(rock,pick(greens),x,y-.044,z,.37,.32,.41)
}
seed=oldSeed;
// 岩拱背侧的拱肩与岩柱，留出中央通行空间
for(let j=0;j<32;j++){
 const x=16.25+j*.31,z=-2.33;
 const v=Math.min(1,Math.max(-1,(x-20.9)/5.04));
 const b=5.62*Math.sqrt(1-v*v)+.38;
 const y=8.41-.095*(x-15)+rand()*.2;
 put(pick(columns),pick(rocks),x-.09,(b+y)/2,z,.51,y-b,.64,0,.17,-.05);
 put(rock,pick(greens),x,y-.04,z,.54,.19,.82)
}
// 灯塔背岸的碎岩、灌木和通向海面的斜坡
for(let j=0;j<92;j++){
 const x=5.1+rand()*13.3,z=-5.4-rand()*4.65;
 const y=1.12+(z+10.2)*1.62+rand()*1.38;
 crag(x,z,y,1.1+rand()*.67);
 if(j%4===0&&z<-6.75)tree(x,y-.22,z,1.1+rand()*1.55)
}
for(let j=0;j<36;j++){
 let x=16.78+rand()*1.08,z=-5.55+rand()*10.55;
 let y=2.2+rand()*6;
 if(Math.abs(z)<2.6)continue;
 crag(x,z,y,1.1)
}
// 从海湾另一侧看也有完整的窗、屋檐和墙面
put(box,0xffcd89,17.3,10.05,1,2.96,1.39,1.39,pi/4);
for(const side of [-1,1]){
 mesh(box,lit,17.3+side*.77,9.36,-.188).scale.set(.55,.61,.065);
 put(box,0x483028,17.3+side*.77,9.36,-.227,.052,.68,.04);
 mesh(box,lit,17.3+side*1.51,9.45,1).scale.set(.065,.52,.45)
}
for(let j=0;j<5;j++){
 let r=1.18-.095*j;
 put(box,0x543025,X,9.62+1.25*j,-r,.29,.46,.1);
 mesh(box,lit,X,9.62+1.25*j,-r-.06).scale.set(.14,.33,.04)
}

// 在后山脚增添小型潮池与礁石
for(let j=0;j<75;j++){
 const a=rand()*pi*2;
 let x=7+cos(a)*(14+rand()*4),z=-14+sin(a)*(6+rand()*2);
 let r=.23+rand()**2*1.2;
 put(stone,pick(rocks),x,-.15,z,r,r*.9,r*1.3,0,rand())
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

