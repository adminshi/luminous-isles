'use strict';
const $=id=>document.getElementById(id),canvas=gl.domElement;
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=Math.max(54,Math.min(98,2*Math.atan(.7/cam.aspect)*180/pi));cam.updateProjectionMatrix();
 gl.setPixelRatio(Math.min(Math.sqrt(8300000/(innerWidth*innerHeight)),Math.min(1.6,devicePixelRatio)*Number($('quality').value)));gl.setSize(innerWidth,innerHeight)
}
window.onresize=$('quality').onchange=resize;resize();
const route=new T.CatmullRomCurve3([[0,7,32],[-6,4,19],[13,3,11],[20.8,2,4],[20.8,3,-3],[30,12,-6],[22,17,5],[6,13,12],[0,7,32]].map(v=>V(...v)));
let cruise=false,progress=0,drag=false,paused=false,t=0,h=17.7;
function fly(on){cruise=on;$('tour').classList.toggle('active',on);$('tour').textContent=on?'停止':'▷ 巡航'}
function home(){fly(false);cam.position.set(0,7,32);cam.rotation.set(-.063,0,0,'YXZ')}
home();$('home').onclick=home;
$('tour').onclick=()=>{fly(!cruise);paused=false;progress=0};
$('settings').onclick=()=>{$('panel').hidden=!$('panel').hidden};
$('show').onclick=$('hide').onclick=()=>{$('show').hidden=$('hud').hidden;$('hud').hidden=!$('hud').hidden};
$('shot').onclick=()=>{let a=document.createElement('a');a.href=canvas.toDataURL();a.download='暮色海湾.png';a.click()};
$('hour').oninput=()=>{h=+$('hour').value};
$('preset').onclick=()=>{h=h>=17&&h<19?22:h>=19?7:h<10?12:17.7;$('hour').value=h};
const keys=new Set();
window.onkeydown=e=>{
 if(e.repeat)return;
 if(e.code==='KeyP'){togglePhoto();return}
 keys.add(e.code);
 if(e.code==='KeyR'){home();$('point').selectedIndex=1}
 if(e.code==='KeyH')$('hide').click();
 if(e.code==='KeyF')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
 if(e.code==='Space'){e.preventDefault();paused=!paused;$('freeze').checked=paused}
};
window.onkeyup=e=>keys.delete(e.code);window.onblur=()=>keys.clear();
canvas.onpointerdown=e=>{fly(false);drag=true;canvas.setPointerCapture(e.pointerId)};
canvas.onlostpointercapture=()=>drag=false;
canvas.onpointermove=e=>{if(drag){
 cam.rotation.y-=e.movementX*.004;cam.rotation.x=T.MathUtils.clamp(cam.rotation.x-e.movementY*.004,-1.54,1.54)
}};
canvas.onwheel=e=>{fly(false);cam.translateZ(Math.sign(e.deltaY)*1.4)};
function navigate(dt){
 let k=c=>Number(keys.has('Key'+c)),speed=(keys.has('ShiftLeft')?19:6)*dt;
 if(cruise){
  progress+=dt/35;
  if(progress>=1)return home();
  cam.position.copy(route.getPointAt(progress));
  const ahead=route.getPointAt(Math.min(1,progress+.04));
  ahead.lerp(V(13,12,0),T.MathUtils.smoothstep(progress,.52,.68));
  ahead.lerp(V(0,5,0),T.MathUtils.smoothstep(progress,.8,1));cam.lookAt(ahead)
 }else{
 cam.translateX((k('D')-k('A'))*speed);cam.translateZ((k('S')-k('W'))*speed);
 cam.position.y+=(k('E')-k('Q'))*speed;cam.position.clamp(V(-60,.5,-48),V(65,65,70))
 }
}
const heightMat=new T.ShaderMaterial({vertexShader:`varying float h;
void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p;h=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,
fragmentShader:`varying float h;void main(){gl_FragColor=vec4(mix(vec3(.06,.25,.52),vec3(1.,.85,.26),clamp(h/17.,0.,1.)),1.);}`});
const modes=[null,new T.MeshBasicMaterial({wireframe:true,color:0x6cdac7}),new T.MeshNormalMaterial(),new T.ShaderMaterial({vertexShader:heightMat.vertexShader.replace('h=p.y;', 'h=-(viewMatrix*p).z;'),fragmentShader:'varying float h;void main(){gl_FragColor=vec4(vec3(exp(-.028*h)),1.);}'}),new T.MeshBasicMaterial({color:0xabbbb7}),heightMat];
$('mode').onchange=()=>{
 let i=$('mode').selectedIndex;
 scene.overrideMaterial=modes[i];mist.forEach(m=>m.visible=!i);sky.visible=lamp.visible=!i;cam.far=460;cam.updateProjectionMatrix()
};
$('shade').onchange=()=>{gl.shadowMap.enabled=$('shade').checked;gl.shadowMap.needsUpdate=true};
let last=performance.now(),stamp=last,count=0;
function frame(now){
 let dt=Math.min(.1,(now-last)/1000);last=now;
 if(!paused){t+=dt;if($('cycle').checked){h=(h+dt*.25)%24;$('hour').value=h}}
 navigate(paused&&cruise?0:dt);
 $('time').value=$('preset').textContent=[Math.floor(h),Math.floor(h*60+.0001)%60].map(n=>('0'+n).slice(-2)).join(':');
 U.amp.value=+$('wave').value;U.breeze.value=+$('wind').value;
 lighting(h,$('weather').selectedIndex,t,paused?0:dt);
 boat.position.set(-8+sin(t*.1)*2,.12*sin(t*1.6),7);boat.rotation.z=.07*sin(t*1.7);
 if($('mode').selectedIndex){rain.visible=false;beam.visible=false}else beam.visible=true;
 drawBay();count++;
 if(now-stamp>1000){$('fps').textContent=(count*1000/(now-stamp)).toFixed(1)+' FPS';count=0;stamp=now}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
