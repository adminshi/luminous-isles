'use strict';
const styles=[
 // 时刻、天气、曝光、饱和度、泛光、色温偏移、晚霞色调、浪高
 [17.73,0,1.09,1.12,.82,.14,0,1],
 [12,0,1.07,1.16,.42,-.055,0,.74],
 [18.18,0,1.15,1.04,1.04,.015,1.37,.62],
 [22,0,1.45,1.02,.94,-.16,.09,.82],
 [16.85,3,.89,.91,.55,-.16,.11,1.86]
];
const shots=[null,[0,7,32,0,5,0,54,29],[-2.5,12.5,19.5,9.5,7.45,4.9,60,19],
 [12,16,11,9,8,2,56,11],[5,11,15,14.5,12,0,44,18],[-1,2.2,20,12.2,7,4,55,20],
 [3,6.6,39,9,2.6,57,49,17],[20,18,-26,14,9,0,54,29],[0,55,58,1,0,13,58,71]];
const controls=['hour','weather','exposure','sat','bloom','wave','mode','wind','sharp'];
let previous=null;
function compose(){
 if(!previous)return resize();
 const chosen=+$('ratio').value;
 $('pixels').lastElementChild.disabled=chosen<1.6;
 if(chosen<1.6&&$('pixels').value==='3840')$('pixels').value='2560';
 const aspect=chosen,w=Math.min(innerWidth,innerHeight*aspect),height=w/aspect;
 const k=Math.min(devicePixelRatio*Number($('quality').value),Math.sqrt(8300000/(w*height)));
 gl.setPixelRatio(k);gl.setSize(w,height);
 cam.aspect=aspect;cam.fov=+$('lensFov').value;cam.updateProjectionMatrix();
 lens.x=+$('focus').value;lens.y=+$('blur').value;
 $('focusVal').value=lens.x;$('fovVal').value=cam.fov+'°';
 Object.assign($('guides').style,{width:w+'px',height:height+'px',margin:'auto'});
 $('guides').hidden=!$('grid').checked||$('hud').hidden
}
function applyStyle(){
 const s=styles[$('look').selectedIndex];h=s[0];$('hour').value=h;$('weather').selectedIndex=s[1];
 ['exposure','sat','bloom'].forEach((id,i)=>$(id).value=s[i+2]);
 lens.z=s[5];lens.w=s[6];$('wave').value=s[7];$('wind').value=s[1]===3?2.5:1
}
$('point').onchange=()=>{
 const a=shots[$('point').selectedIndex];if(!a)return;
 cam.position.fromArray(a);cam.lookAt(...a.slice(3,6));$('lensFov').value=a[6];$('focus').value=a[7];compose()
};
function togglePhoto(){
 if(!previous){
  previous={pos:cam.position.clone(),q:cam.quaternion.clone(),h,t,paused,cruise,progress,cycle:$('cycle').checked,panel:$('panel').hidden,values:controls.map(id=>$(id).value)};
  fly(false);$('cycle').checked=false;paused=$('freeze').checked=true;
  $('mode').selectedIndex=0;$('mode').onchange();$('panel').hidden=true;
  $('point').selectedIndex=0;$('lensFov').value=cam.fov;applyStyle()
 }else{
  const s=previous;controls.forEach((id,i)=>$(id).value=s.values[i]);$('mode').onchange();
  cam.position.copy(s.pos);cam.quaternion.copy(s.q);h=s.h;t=s.t;paused=s.paused;progress=s.progress;fly(s.cruise);
  $('cycle').checked=s.cycle;$('panel').hidden=s.panel;previous=null;lens.set(26,0,0,0);$('guides').hidden=true
 }
 $('hud').hidden=false;$('show').hidden=true;
 document.querySelector('footer').hidden=document.querySelector('header').hidden=!!previous;
 $('photo').hidden=!previous;compose()
}
window.onresize=compose;
$('cinema').onclick=$('back').onclick=togglePhoto;
$('look').onchange=applyStyle;
$('freeze').onchange=()=>paused=$('freeze').checked;
for(let id of ['ratio','lensFov','focus','blur','grid'])$(id).oninput=compose;
for(let id of ['hide','show'])$(id).addEventListener('click',()=>{if(previous)compose()});
function capture(width){
 const height=Math.round(width/cam.aspect);
 if(width*height>9600000)throw Error('像素数量过大');
 try{
  gl.setPixelRatio(1);gl.setSize(width,height,false);
  U.amp.value=+$('wave').value;U.breeze.value=+$('wind').value;
  lighting(h,$('weather').selectedIndex,t,0);drawBay();
  if(gl.getContext().isContextLost())throw Error('图形内存不足');
  const url=canvas.toDataURL('image/png');
  if(url.length<100)throw Error('无法生成图片');
  return url
 }finally{compose();drawBay()}
}
$('save').onclick=()=>{
 try{
  const a=document.createElement('a');a.download='暮色海湾-'+$('look').value+'.png';
  a.href=capture(+$('pixels').value);a.click()
 }catch{alert('请降低导出宽度后重试。')}
};

