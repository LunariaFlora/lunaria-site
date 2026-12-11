import * as T from 'three';
import {makeModel} from './models.js';

export function mount(host,id,{detail=false,turn=0,studio=false}={}) {
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:studio});
  renderer.setPixelRatio(studio?1:Math.min(devicePixelRatio,innerWidth<650?1.35:1.75));
  renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.VSMShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  const scene=new T.Scene(),model=makeModel(id);scene.add(model);
  scene.add(new T.HemisphereLight('#ffefcf','#a6b8c0',1.44));
  const key=new T.DirectionalLight('#ffe9cd',2.85);key.position.set(-3.1,11.2,4.2);key.castShadow=true;
  key.shadow.mapSize.setScalar(innerWidth<650?1024:2048);
  Object.assign(key.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:32});
  key.shadow.normalBias=.012;key.shadow.bias=-.00015;key.shadow.radius=4;key.shadow.blurSamples=6;
  scene.add(key);
  const fill=new T.DirectionalLight('#c2d9ef',1.06);fill.position.set(5,3,-3);scene.add(fill);
  const floor=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({color:'#656862',opacity:.12}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.744;floor.receiveShadow=true;scene.add(floor);
  const contact=document.createElement('canvas');contact.width=contact.height=128;
  const ctx=contact.getContext('2d'),gradient=ctx.createRadialGradient(64,64,3,64,64,64);
  gradient.addColorStop(0,'rgba(54,47,35,.54)');gradient.addColorStop(.52,'rgba(55,49,40,.34)');gradient.addColorStop(1,'rgba(55,49,40,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const tex=new T.CanvasTexture(contact);
  const shadow=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshBasicMaterial({transparent:true,map:tex,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-.737;scene.add(shadow);
  const camera=new T.OrthographicCamera(-5,5,5,-5,.1,100);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const y=id==='castle'?2.84:id==='work'?.16:1.14;
  const azimuth=id==='study'||id==='castle'?.66:.77;
  const targetZoom=detail?1.06:1;
  let angle=turn,goal=turn,zoom=detail&&!reduced.matches?.82:targetZoom,frame=0,last=0;
  host.replaceChildren(renderer.domElement);
  function draw(){
    const width=host.clientWidth,height=host.clientHeight;
    if(!width||!height)return;
    const aspect=width/height;
    const half=Math.max((id==='castle'?5.97:id==='work'?3.72:4.44),5.16/aspect)/zoom;
    camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;
    camera.position.set(15*Math.sin(azimuth+angle),y+10.2,15*Math.cos(azimuth+angle));
    camera.lookAt(0,y,0);camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  function tick(time){
    frame=0;const ease=reduced.matches?1:1-Math.exp(-Math.min(time-last,64)/120);last=time;
    angle+=(goal-angle)*ease;zoom+=(targetZoom-zoom)*ease;draw();
    if(Math.abs(angle-goal)+Math.abs(zoom-targetZoom)>.001)frame=requestAnimationFrame(tick);
  }
  function animate(){if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
  function resize(){renderer.setSize(host.clientWidth,host.clientHeight,false);draw()}
  const observer=new ResizeObserver(resize);observer.observe(host);resize();if(detail)animate();
  return {
    turn(amount){goal+=amount;animate()},
    dispose(){observer.disconnect();cancelAnimationFrame(frame);scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});key.shadow.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()}
  };
}
