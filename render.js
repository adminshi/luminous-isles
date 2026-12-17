'use strict';
// 不透明场景保留浮点颜色和深度。屏幕空间水面由相机射线求交生成。
const hdr=gl.extensions.has('EXT_color_buffer_float');
const opts={type:hdr?T.HalfFloatType:T.UnsignedByteType};
const land=new T.WebGLRenderTarget(1,1,{...opts,depthTexture:new T.DepthTexture(1,1)});
const color=new T.WebGLRenderTarget(1,1,{...opts,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
const lens=new T.Vector4(25,0,0,0);
const uniforms={shoreMap:{value:null},lens:{value:lens},...U,landMap:{value:land.texture},depthMap:{value:land.depthTexture},imageMap:{value:color.texture},
 inv:{value:new T.Matrix4()},eye:{value:cam.position},px:{value:new T.Vector2()},grade:{value:new T.Vector4()}};
function pass(code){
 return new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:common+`
 varying vec2 st;
 uniform vec2 px;
 uniform vec4 grade,lens;
 uniform vec3 eye;
 uniform mat4 inv;
 uniform sampler2D shoreMap,landMap,depthMap,imageMap;
 float depthAt(vec2 uv){return 46./(460.-texture2D(depthMap,uv).r*459.9);}
 `+code})
}
const waterPass=pass(`
float waves(vec2 p,float t){
 return amp*(.065*sin(dot(p,vec2(.46,1.6))+t)+.045*sin(dot(p,vec2(2.,-.38))+1.35*t)+.026*sin(dot(p,vec2(.81,3.43))-t));
}
void main(){
 vec3 c=texture2D(landMap,st).rgb;
 float z=depthAt(st);
 vec4 v=inv*vec4(st*2.-1.,1.,1.);
 vec3 ray=(v.xyz/v.w-eye)/460.;
 vec3 d=normalize(ray);
 float t=clock*(.67+.67*breeze);
 float dist=ray.y<0.?eye.y/max(.00001,-ray.y):100000.;
 if(dist<205.){
  for(int j=0;j<2;j++)dist=(eye.y-waves(eye.xz+dist*ray.xz,t))/max(.001,-ray.y);
 }
 if(ray.y<0. && (z>dist || z>320.)){
  vec2 p=eye.xz+ray.xz*min(dist,420.);
  // 天空深度为远裁面，近地平线的交点可能在其后；按深海处理，避免指数溢出。
  float gap=z>320.?100.:max(0.,(z-dist)*max(.09,-d.y));
  float f=fb(p*1.35+vec2(.18,-.28)*t);
  vec2 n=vec2(f-.5,noise(p*vec2(2.3,6.)+t*.5)-.5);
  n+=.25*(vec2(noise(p*10.+t),noise(p*17.-t))-.5);
  vec3 N=normalize(vec3(n.x*.55*amp,1.,n.y*.32*amp));
  vec3 R=reflect(d,N);
  float fres=pow(1.-abs(dot(N,d)),4.);
  vec2 coord=((p+vec2(100.,78.))*5.+.5)/1024.;
  float chart=texture2D(shoreMap,coord).r;
  float edge=min(min(coord.x,1.-coord.x),min(coord.y,1.-coord.y));
  float bathy=mix(9.,8.*chart,smoothstep(.0,.05,edge));
  // 岩拱下方有通道，海床不应被拱顶的投影抬高。
  float passage=(1.-smoothstep(2.3,4.65,abs(p.x-21.)))*(1.-smoothstep(3.6,5.6,abs(p.y)));
  bathy=mix(bathy,4.7,passage);
  float lagoon=length((p-vec2(4.,20.))*vec2(.88,1.12))+6.*(fb(p*.15)-.5);
  float shallow=max(exp(-.54*bathy),(1.-smoothstep(4.,25.,lagoon))*(.55+.28*f));
  vec2 q=st+n*.034*amp;
  vec3 bottom=texture2D(landMap,depthAt(q)>dist?q:st).rgb;
  vec3 w=mix(vec3(.003,.074,.126),vec3(.001,.32,.225),shallow)*(.48+f*.84);
  float caustic=1.-smoothstep(.0,.039,abs(f+.14*noise(p*5.)-.56));
  w+=shallow*(.18*min(bottom,vec3(.15,.47,.55))+vec3(.04,.58,.28)*caustic);
  w*=.18+.82*day();
  w=mix(w,air(R),fres*.21);
  float spec=distance(R,sun);
  w+=vec3(1.,.55,.095)*(16.*exp(-spec*32.)+.2*exp(-spec*8.))*day()*(1.-storm);
  gap=mix(gap,bathy,.9*smoothstep(.25,.9,gap));
  float foam=1.-smoothstep(.015,.17,abs(gap-.2+f*.6-.15*sin(t+f*19.)));
  foam+=1.-smoothstep(.02,.12,abs(gap-.85+f*.73));
  float splash=length((p-vec2(9.38,7.68))*vec2(.65,1.));
  foam+=1.-smoothstep(.18,1.74,splash+f*.76);
  w=mix(w,vec3(.78,1.24,1.3)*(.13+.87*day()),clamp(foam,0.,1.));
  float farSea=smoothstep(75.,205.,dist);
  w=mix(w,vec3(.015,.095,.17)*(.25+.75*day()),farSea*.85);
  vec3 horizon=air(normalize(vec3(d.x,.0001,d.z)));
  // 水面在视线平行海面时与天幕相接，保留日轮下缘。
  horizon+=vec3(13.,9.,3.)*(1.-smoothstep(.033,.035,distance(d,sun)))*(1.-storm)*day();
  c=mix(w,horizon,smoothstep(.0,1.,max(farSea*.58,1.-abs(d.y)*14.)));
 }else if(z<85.){
  // 局部接触阴影：仅累积邻近且位于当前片元之前的遮挡
  float ao=0.;
  for(int i=0;i<8;i++){
   float a=float(i)*2.4;
   float dz=z-depthAt(st+vec2(cos(a),sin(a))*px*(3.+float(i)));
   ao+=smoothstep(.08,.38,dz)*(1.-smoothstep(.6,3.,dz));
  }
  c*=1.-ao*.058;
 }
 gl_FragColor=vec4(c,min(min(z,dist),160.)/160.);
}`);
const finish=pass(`
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec3 c=texture2D(imageMap,st).rgb;
 // 利用局部亮度梯度，沿轮廓方向混合相邻采样
 vec3 l=vec3(.213,.715,.072);
 float a=dot(texture2D(imageMap,st+px*vec2(-1.,-1.)).rgb,l);
 float b=dot(texture2D(imageMap,st+px*vec2(1.,-1.)).rgb,l);
 float e=dot(texture2D(imageMap,st+px*vec2(-1.,1.)).rgb,l);
 float f=dot(texture2D(imageMap,st+px).rgb,l);
 vec2 dir=vec2(a+b-e-f,e+a-b-f);
 float span=length(dir);
 vec2 dv=px*dir/(span+.018);
 vec3 blend=.5*(texture2D(imageMap,st+dv*.62).rgb+texture2D(imageMap,st-dv*.62).rgb);
 c=mix(c,blend,.62*smoothstep(.045,.32,span));
 vec3 glow=vec3(0.);
 for(int i=2;i<7;i++)glow+=max(textureLod(imageMap,st,float(i)).rgb-.72,0.)*.18;
 vec3 local=textureLod(imageMap,st,1.).rgb;
 c+=grade.w*clamp(c-local,-.28*c,.44*c)+grade.z*glow;
 if(lens.y>0.){
  float z=texture2D(imageMap,st).a*160.;
  float coc=clamp(abs(1.-lens.x/max(.15,z))*lens.y,0.,4.);
  c=mix(c,textureLod(imageMap,st,coc).rgb,.9*smoothstep(.1,1.4,coc));
 }
 c*=vec3(1.+lens.z,1.,1.-lens.z);
 c=film(max(c*grade.x*.93,0.));
 c+=lens.w*vec3(.056,-.023,.09)*smoothstep(.07,.8,c.r);
 c=mix(vec3(dot(c,vec3(.213,.715,.072))),c,grade.y);
 c*=1.-.26*dot(st-.5,st-.5);
 gl_FragColor=vec4(pow(max(c,0.),vec3(.45455)),1.);
}`);
const quad=mesh(new T.PlaneGeometry(2,2),finish,0,0,0,post);
function drawBay(){
 if(scene.overrideMaterial){sea.visible=true;gl.render(scene,cam);return}
 sea.visible=false;
 const w=canvas.width,h=canvas.height;
 land.setSize(w,h);color.setSize(w,h);
 uniforms.px.value.set(1/w,1/h);
 uniforms.grade.value.set(...['exposure','sat','bloom','sharp'].map(id=>+$(id).value));
 gl.setRenderTarget(land);gl.render(scene,cam);
 uniforms.inv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
 quad.material=waterPass;gl.setRenderTarget(color);gl.render(post,ortho);
 quad.material=finish;gl.setRenderTarget(null);gl.render(post,ortho)
}
