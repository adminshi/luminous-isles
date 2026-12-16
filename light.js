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
float day(){return smoothstep(-.19,.06,sun.y);}
float gold(){return 1.-smoothstep(.04,.5,abs(sun.y));}
vec3 air(vec3 d){
 float h=max(0.,d.y);
 vec3 top=mix(vec3(.014,.033,.135),vec3(.055,.37,.74),day());
 vec3 base=mix(vec3(.16,.21,.41),mix(vec3(.78,.95,1.),vec3(1.,.59,.39),gold()),day());
 vec3 c=mix(base,top,1.-exp(-h*4.8));
 float dist=distance(d,sun);
 c+=vec3(1.,.45,.09)*exp(-dist*3.6)*day();
 return mix(c,vec3(.39,.51,.63)*(.36+.64*day()),storm*.87);
}
`;
function shader(body,vertex=''){
 return new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:common+`
 void main(){world=(modelMatrix*vec4(position,1.)).xyz;`+vertex+`
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
 fragmentShader:common+'void main(){vec3 d=normalize(world-cameraPosition);'+body+'}'})
}
// 天幕按视线方向采样，避免相机移动时露出边缘
const sky=mesh(new T.SphereGeometry(340,48,24),shader(`
 vec3 c=air(d);
 float r=distance(d,sun);
 c+=vec3(1.,.97,.68)*(1.-smoothstep(.033,.035,r)+.18*exp(-r*10.))*(1.-storm);
 vec3 moon=normalize(vec3(.32,.29,-1.));
 c+=(1.-day())*(vec3(.92,.96,1.)*(1.-smoothstep(.027,.029,distance(d,moon)))+.14*exp(-distance(d,moon)*8.));
 vec2 star=d.xy*340.;
 c+=step(.996,hash(floor(star)))*(1.-smoothstep(.04,.35,length(fract(star)-.5)))*(1.-day());
 if(d.y>.01){
 vec2 p=d.xz/(d.y+.055)*1.6+clock*breeze*.015;
 float f=fb(p),a=smoothstep(.53-storm*.22,.61-storm*.22,f);
 vec3 cloud=mix(vec3(1.,.88,.74),vec3(.62,.34,.51),smoothstep(.55,.79,f));
 cloud=mix(vec3(.9,.95,1.),cloud,gold())+vec3(.45,.24,.05)*exp(-r*3.);
 c=mix(c,mix(cloud,vec3(.37,.44,.53),storm)*(.22+.78*day()),a*smoothstep(.02,.12,d.y));
 }
 gl_FragColor=vec4(c,1.);
`),0,0,0);
sky.material.depthWrite=false;sky.renderOrder=-5;
const seaGeo=new T.PlaneGeometry(440,440,210,210);seaGeo.rotateX(-pi/2);
const sea=mesh(seaGeo,shader(`
 vec2 p=world.xz;
 float t=clock*(.5+breeze);
 float f=fb(p*.53+vec2(.1,-.26)*t);
 vec2 n=vec2(f-.5,noise(p*vec2(1.8,5.)+t*.47)-.5);
 vec3 N=normalize(vec3(n.x*.43,1.,n.y*.29)*vec3(amp,1.,amp));
 vec3 R=reflect(d,N);
 float fres=pow(1.-abs(dot(N,d)),4.);
 float bank=length((p-vec2(12,-2))*vec2(.94,1.)) - 7.4;
 bank=min(bank,length(p-vec2(25,0))-2.6);
 float shallow=max(1.-smoothstep(0.,9.,bank),smoothstep(7.,27.,p.y));
 vec3 c=mix(vec3(.018,.29,.43),vec3(.025,.81,.69),shallow)*(.68+f*.52);
 c+=shallow*.2*(1.-smoothstep(0.,.043,abs(f-.48)));
 c*=.29+.71*day();
 c=mix(c,air(R),fres*.72);
 float spec=distance(R,sun);
 c+=vec3(1.,.69,.26)*(2.1*exp(-spec*19.)+.4*exp(-spec*6.))*day()*(1.-storm);
 float splash=length((p-vec2(9.,7.))*vec2(.65,1.));
 c+=vec3(.75,.95,1.)*(1.-smoothstep(.2,1.65,splash+f*.65))*(.4+.6*day());
 float foam=abs(bank+f*.95+.19*sin(t));
 c=mix(c,vec3(.83,1.,1.)*(.45+.55*day()),1.-smoothstep(.04,.4,foam));
 c=mix(c,air(vec3(d.x,0.,d.z)),smoothstep(65.,165.,distance(world,cameraPosition)));
 gl_FragColor=vec4(c,1.);
`,`world.y+=amp*(.084*sin(world.z*1.6+clock*1.7)+.06*sin(world.x*2.+clock));`),0,0,0);
const falls=mesh(new T.PlaneGeometry(1.6,8,14,25),shader(`
 float f=fb(vec2(world.x*10.,world.y*.4+clock*3.));
 gl_FragColor=vec4(mix(vec3(.25,.69,.79),vec3(1.),f*1.37)*(.4+.6*day()),1.);
`,`world.z+=.12*sin(world.x*15.)+.016*(8.-world.y)*(8.-world.y);`),9,4,6.18);
const haze=new T.FogExp2(0xf2a087,.012);scene.fog=haze;
const hemi=new T.HemisphereLight(0xffece8,0xbb92b6,1.5),key=new T.DirectionalLight(0xffbf71,3);
scene.add(hemi,key);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-37,right:37,top:37,bottom:-37,far:145});key.shadow.camera.updateProjectionMatrix();
key.shadow.mapSize.set(1536,1536);key.shadow.normalBias=.045;
const glow=document.createElement('canvas');glow.width=glow.height=128;
const ctx=glow.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
grad.addColorStop(0,'#fff');grad.addColorStop(.24,'#ffaf36aa');grad.addColorStop(1,'#ff631000');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
let lamp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glow),blending:T.AdditiveBlending,depthWrite:false}));
lamp.position.set(X,16.15,.85);lamp.scale.setScalar(5);scene.add(lamp);
const rainGeo=new T.BufferGeometry(),drops=new Float32Array(4200);
for(let i=0;i<drops.length;i++)drops[i]=rand()*50-25;
rainGeo.setAttribute('position',new T.BufferAttribute(drops,3));
const rain=new T.Points(rainGeo,new T.PointsMaterial({size:.09,transparent:true,opacity:.78}));scene.add(rain);
// 瀑布水雾、灯塔光束和海鸟
const spray=new T.InstancedMesh(stone,new T.MeshBasicMaterial({color:0xd1faff,transparent:true,opacity:.29,depthWrite:false}),95);
scene.add(spray);spray.frustumCulled=false;
const pivot=new T.Group();scene.add(pivot);pivot.position.set(13,16.1,0);
const beam=mesh(new T.ConeGeometry(2.4,21,24,1,true),new T.MeshBasicMaterial({color:0xffda77,transparent:true,side:T.DoubleSide,depthWrite:false}),10.5,0,0,pivot);
beam.material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{power:{value:0}},vertexShader:"varying float k;void main(){k=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform float power;varying float k;void main(){gl_FragColor=vec4(1.,.87,.53,power*k);}" });beam.rotation.z=pi/2;
const birds=[];
for(let j=0;j<6;j++){
 let bird=new T.Group();scene.add(bird);birds.push(bird);
 for(let s of [-1,1])mesh(box,new T.MeshBasicMaterial({color:0xffefd5}),.24*s,0,0,bird).scale.set(.53,.064,.16)
}
function effects(t,day){
 beam.material.uniforms.power.value=.19*(1-day);pivot.rotation.y=t*.72;
 birds.forEach((b,j)=>{
 b.position.set(-4+sin(t*.13+j*.35)*8,14+sin(t*.61+j)*1.4+j*.38,-8-j);
 b.children.forEach((m,i)=>m.rotation.z=(i?1:-1)*(.28+.36*sin(t*4+j)))
 });
 for(let i=0;i<95;i++){
 let f=(i*.371+t*.82)%1;
 obj.position.set(9+sin(i*41)*f*1.55,.06+sin(f*pi)*(.56+.42*sin(i)),7.1+cos(i*33)*f);
 obj.rotation.set(i,t,0);obj.scale.setScalar(.06+.13*f);obj.updateMatrix();spray.setMatrixAt(i,obj.matrix)
 }
 spray.instanceMatrix.needsUpdate=true;
}
function lighting(h,w,t,dt){
 if(Math.abs((lighting.prev??-10)-h)>.04){gl.shadowMap.needsUpdate=true;lighting.prev=h}
 let a=(h-12)*pi/12,day=T.MathUtils.smoothstep(cos(a),-.19,.06),warm=1-T.MathUtils.smoothstep(Math.abs(cos(a)),.04,.52);
 let sun=U.sun.value.set(-.48*sin(a),cos(a),-.87).normalize(),storm=[0,.49,.65,1,.82][w];
 U.clock.value=t;U.storm.value=storm;
 hemi.intensity=.41+day*1.24;key.position.copy(sun).multiplyScalar(64);
 key.color.set(0xfff5de).lerp(new T.Color(0xffad53),warm);
 key.intensity=day*(1-storm*.9)*3.4;
 haze.color.set(0x283767).lerp(new T.Color(0xb4ddf6).lerp(new T.Color(0xba94a3),warm),day).lerp(new T.Color(0x758498),storm*.8);
 haze.density=w===2?.036:.011+storm*.008;
 effects(t,day);sky.position.copy(cam.position);lamp.material.opacity=1-day*.55;
 rain.visible=w>=3;
 if(rain.visible){
  rain.position.copy(cam.position);rain.material.size=w===3?.065:.14;
  for(let i=1;i<drops.length;i+=3)drops[i]=(drops[i]+75-dt*(w===3?19:3))%50-25;
  rainGeo.attributes.position.needsUpdate=true
 }
}


