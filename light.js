'use strict';
const U={sun:{value:V()},clock:{value:0},storm:{value:0},amp:{value:1},breeze:{value:1}};
const common=`
uniform vec3 sun;
uniform float clock,storm,amp,breeze;
varying vec3 world;
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fb(vec2 p){return noise(p)*.54+noise(p*2.15)*.26+noise(p*4.3)*.13+noise(p*9.)*.07;}
float day(){return smoothstep(-.17,.024,sun.y);}
float gold(){return 1.-smoothstep(.04,.5,abs(sun.y));}
vec3 air(vec3 d){
 float h=max(0.,d.y);
 vec3 base=mix(vec3(.045,.064,.16),mix(vec3(.43,.78,1.),vec3(1.,.275,.16),gold()),day());
 vec3 top=mix(vec3(.002,.006,.04),vec3(.005,.067,.257),day());
 vec3 c=mix(base,top,1.-exp(-h*12.));
 c+=vec3(2.,.38,.045)*exp(-distance(d,sun)*5.4)*day();
 return mix(c,vec3(.21,.29,.4)*(.16+.84*day()),storm*.88);
}
`;
function shader(body,vertex=''){
 return new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:common+`
 void main(){world=(modelMatrix*vec4(position,1.)).xyz;`+vertex+`
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
 fragmentShader:common+'void main(){vec3 d=normalize(world-cameraPosition);'+body+'}'})
}
// 方向域云层，沿光照方向重采样以突出云缘和透光区
const sky=mesh(new T.SphereGeometry(340,48,24),shader(`
 vec3 c=air(d);
 float r=distance(d,sun);
 c+=vec3(13.,9.,3.)*(1.-smoothstep(.033,.035,r)+.12*exp(-r*20.))*(1.-storm);
 vec3 moon=normalize(vec3(.22,.29,-1.));
 c+=(1.-smoothstep(-.12,-.04,sun.y))*(vec3(2.,2.,3.)*(1.-smoothstep(.027,.029,distance(d,moon)))+.18*exp(-distance(d,moon)*8.));
 vec2 star=d.xy*380.;
 c+=step(.995,hash(floor(star)))*(1.-smoothstep(.04,.35,length(fract(star)-.5)))*(1.-day());
 if(d.y>.015){
  vec2 p=d.xz/(d.y+.19)*2.4+clock*breeze*.012;
  p+=.33*vec2(fb(p*2.),fb(p+9.));
  float f=fb(p)+.043*noise(p*32.)+.018*noise(p*83.)+.056*sin(d.x*9.+d.y*3.)-.16*smoothstep(.18,.39,d.y)*smoothstep(-.29,.05,d.x);
  float a=smoothstep(.525,.555,f+storm*.23)*smoothstep(.02,.105,d.y);
  float edge=1.-smoothstep(.52,.655,f);
  float shade=fb(p+.18*normalize(sun.xz));
  vec3 cloud=mix(vec3(1.28,.24,.08),vec3(.44,.092,.123),smoothstep(.38,.65,shade));
  cloud+=vec3(5.,1.33,.09)*edge*exp(-r*2.7);
  cloud=mix(vec3(.82,.91,1.1)*(.53+edge),cloud,gold());
  c=mix(c,mix(cloud,vec3(.12,.18,.28),storm)*(.072+.928*day()),a);
  float rays=pow(noise(vec2(atan(d.x-sun.x,d.y-.32)*21.,clock*.047)),3.);
  c+=vec3(1.,.53,.17)*rays*exp(-r*4.)*day()*gold()*(1.-a)*(1.-storm);
 }
 gl_FragColor=vec4(c,1.);
`),0,0,0);
sky.material.depthWrite=false;sky.renderOrder=-5;
const seaGeo=new T.PlaneGeometry(440,440,125,125);seaGeo.rotateX(-pi/2);
const sea=mesh(seaGeo,new T.MeshBasicMaterial({color:0x008a99}),0,0,0);

// 同一张参数网格先沿河床前进，再沿具有水平初速的抛物线下落
const water=new T.PlaneGeometry(2,2,64,152),pWater=water.attributes.position;
for(let i=0;i<pWater.count;i++){
 const cross=pWater.getX(i),u=1-pWater.getY(i);
 const tau=Math.max(0,u-1),z=lip-10.3*Math.max(0,1-u);
 const s=stream(z),spread=1-.15*sin(tau*pi)+.25*tau*tau;
 const lateral=cross*spread*(s.w+.19);
 pWater.setXYZ(i,s.x+lateral+.38*tau*tau,s.y-8.68*tau*tau-.19*tau,z+2.21*tau+.13*tau*sin(12*cross))
}
water.computeVertexNormals();
const falls=mesh(water,new T.ShaderMaterial({
 uniforms:U,side:T.DoubleSide,
 vertexShader:`
 uniform float clock;
 varying vec2 flow;
 void main(){
  flow=vec2(uv.x,1.-uv.y);
  vec3 p=position;
  float fall=smoothstep(.5,1.,flow.y);
  p.z+=fall*.13*sin(flow.x*41.+flow.y*15.-clock*4.);
  p.y+=.017*sin(flow.x*24.+flow.y*89.-clock*5.);
  p.x+=fall*.08*sin(flow.y*18.-clock*3.+flow.x*7.);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,fragmentShader:common+`
 varying vec2 flow;
 void main(){
  float u=flow.x,v=flow.y;
  float t=clock*.41;
  float fall=smoothstep(.46,.61,v);
  float edge=abs(2.*u-1.);
  float streak=fb(vec2(23.*u+sin(13.*v-3.*t)*.19,v*8.-t*4.));
  float lace=fb(vec2(48.*u,v*21.-t*9.));
  float broken=fall*(.23+v*v*.21);
  if(edge>.97-broken*(.94-streak+.3*sin(51.*u))||fall>.76&&streak+.25*lace<.415)discard;
  vec3 river=mix(vec3(.012,.139,.174),vec3(.064,.56,.51),lace);
  float ripple=noise(vec2(8.*u,v*140.-clock*4.));
  river+=vec3(.24)*smoothstep(.74,.98,ripple);
  vec3 plume=mix(vec3(.065,.38,.53),vec3(.94,1.28,1.49),smoothstep(.37,.8,streak+.16*lace));
  float lipFoam=exp(-abs(v-.515)*53.)*lace;
  vec3 c=mix(river,plume,smoothstep(.46,.55,v))+.55*lipFoam+.13*smoothstep(.84,1.,v);
  gl_FragColor=vec4(c*(.18+.82*day())*(1.-.44*storm),1.);
 }`
}),0,0,0);

const haze=new T.FogExp2(0xf2a087,.012);scene.fog=haze;
const hemi=new T.HemisphereLight(0xb1cbff,0x956e9d,1.5),key=new T.DirectionalLight(0xffbf71,3);
scene.add(hemi,key);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-37,right:37,top:37,bottom:-37,far:145});key.shadow.camera.updateProjectionMatrix();
key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.045;
const glow=document.createElement('canvas');glow.width=glow.height=128;
const ctx=glow.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
grad.addColorStop(0,'#fff');grad.addColorStop(.24,'#ffaf36aa');grad.addColorStop(1,'#ff631000');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
let lamp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glow),blending:T.AdditiveBlending,depthWrite:false}));
lamp.position.set(X,16.15,.85);lamp.scale.setScalar(5);scene.add(lamp);
// 瀑布撞击形成的雾团，使用径向渐隐贴片
const mist=[];
const mistCanvas=document.createElement('canvas');mistCanvas.width=mistCanvas.height=64;
const mc=mistCanvas.getContext('2d'),mg=mc.createRadialGradient(32,32,0,32,32,32);
mg.addColorStop(0,'#d3faff');mg.addColorStop(1,'#d3faff00');mc.fillStyle=mg;mc.fillRect(0,0,64,64);
const mistTex=new T.CanvasTexture(mistCanvas);
for(let j=0;j<14;j++){
 const m=new T.Sprite(new T.SpriteMaterial({map:mistTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 scene.add(m);mist.push(m)
}
const rainGeo=new T.BufferGeometry(),drops=new Float32Array(4200);
for(let i=0;i<drops.length;i++)drops[i]=rand()*50-25;
rainGeo.setAttribute('position',new T.BufferAttribute(drops,3));
const rain=new T.Points(rainGeo,new T.PointsMaterial({size:.09,transparent:true,opacity:.78}));scene.add(rain);
// 瀑布水雾、灯塔光束和海鸟
const spray=new T.InstancedMesh(stone,new T.MeshBasicMaterial({color:0xd1faff,transparent:true,opacity:.29,depthWrite:false}),95);
scene.add(spray);spray.frustumCulled=false;
const pivot=new T.Group();scene.add(pivot);pivot.position.set(X,16.1,0);
const beam=mesh(new T.ConeGeometry(2.4,21,24,1,true),new T.MeshBasicMaterial({color:0xffda77,transparent:true,side:T.DoubleSide,depthWrite:false}),10.5,0,0,pivot);
beam.material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{power:{value:0}},vertexShader:"varying float k;void main(){k=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform float power;varying float k;void main(){gl_FragColor=vec4(1.,.87,.53,power*k);}" });beam.rotation.z=pi/2;
const birds=[];
for(let j=0;j<6;j++){
 let bird=new T.Group();scene.add(bird);birds.push(bird);
 for(let s of [-1,1])mesh(box,new T.MeshBasicMaterial({color:0xffefd5}),.24*s,0,0,bird).scale.set(.53,.064,.16)
}
function effects(t,day){
 mist.forEach((m,i)=>{
 let u=(t*.41+i*.372)%1;
 m.position.set(9.38+sin(i*24)*u*2.2,.25+u*1.75,7.65+.5*cos(i));
 m.scale.setScalar(1.5+u*2.2);m.material.opacity=(1-u)*(.03+.17*day)
 });
 beam.material.uniforms.power.value=.19*(1-day);pivot.rotation.y=t*.72;
 birds.forEach((b,j)=>{
 b.position.set(-4+sin(t*.13+j*.35)*8,14+sin(t*.61+j)*1.4+j*.38,-8-j);
 b.children.forEach((m,i)=>m.rotation.z=(i?1:-1)*(.28+.36*sin(t*4+j)))
 });
 for(let i=0;i<95;i++){
 let f=(i*.371+t*.82)%1;
 obj.position.set(9.38+sin(i*41)*f*1.55,.06+4*f*(1-f)*(.56+.42*sin(i)),7.67+cos(i*33)*f);
 obj.rotation.set(i,t,0);obj.scale.setScalar(.025+.10*(1-f));obj.updateMatrix();spray.setMatrixAt(i,obj.matrix)
 }
 spray.instanceMatrix.needsUpdate=true;
}
function lighting(h,w,t,dt){
 if(Math.abs((lighting.prev??-10)-h)>.04){gl.shadowMap.needsUpdate=true;lighting.prev=h}
 let a=(h-12)*pi/12,day=T.MathUtils.smoothstep(cos(a),-.19,.06),warm=1-T.MathUtils.smoothstep(Math.abs(cos(a)),.04,.52);
 let sun=U.sun.value.set(-.48*sin(a),cos(a)*(.35+.65*Math.abs(cos(a))),-.87).normalize(),storm=[0,.49,.65,1,.82][w];
 U.clock.value=t;U.storm.value=storm;
 hemi.intensity=.65+day*1.14;key.position.copy(sun).multiplyScalar(64);key.position.y+=22;key.position.z+=56;
 key.color.set(0xfff5de).lerp(new T.Color(0xffb13d),warm);
 key.intensity=day*(1-storm*.9)*6.7;
 haze.color.set(0x283767).lerp(new T.Color(0xb4ddf6).lerp(new T.Color(0x877caa),warm),day).lerp(new T.Color(0x758498),storm*.8);
 haze.density=w===2?.036:.008+storm*.008;
 effects(t,day);sky.position.copy(cam.position);lamp.material.opacity=1-day*.55;
 rain.visible=w>=3;
 if(rain.visible){
  rain.position.copy(cam.position);rain.material.size=w===3?.065:.14;
  for(let i=1;i<drops.length;i+=3)drops[i]=(drops[i]+75-dt*(w===3?19:3))%50-25;
  rainGeo.attributes.position.needsUpdate=true
 }
}


