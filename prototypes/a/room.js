import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {books,places} from '../../shared/content.js';

const bookColors=['#667e99','#a1afc0','#71869a','#a5a2b3','#8797ab','#637e99','#96adbd','#9295a9'];
const locations=places.groups.flatMap(g=>g.items);
import {pins,paintChart} from './chart.js';
export function mount(host,lang,select,pixels){
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera();
  camera.near=.1;camera.far=70;camera.position.set(8.4,7.4,12.8);camera.lookAt(0,1.85,0);
  const materials=new Map(),sources=[],textures=[];
  const material=color=>{
    if(typeof color!=='string')return color;
    if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.88,flatShading:true}));
    return materials.get(color)
  };
  function mesh(geometry,color,x,y,z,id){
    const m=new THREE.Mesh(geometry,material(color));m.position.set(x,y,z);
    m.userData.id=id;m.castShadow=true;m.receiveShadow=true;scene.add(m);sources.push(m);return m;
  }
  function box(x,y,z,w,h,d,c,id){return mesh(new THREE.BoxGeometry(w,h,d),c,x,y,z,id)}
  function cyl(x,y,z,rt,rb,h,c,id,n=16){return mesh(new THREE.CylinderGeometry(rt,rb,h,n),c,x,y,z,id)}
  function sphere(x,y,z,r,c,id){return mesh(new THREE.SphereGeometry(r,12,8),c,x,y,z,id)}
  function texture(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;textures.push(tex);
    return new THREE.MeshStandardMaterial({map:tex,roughness:1,side:THREE.DoubleSide})
  }
  const dark='#546a80',iron='#748b9e',trim='#b3c3cb',ivory='#e8e8db',wood='#abb5b9',cab='#8699a4',deep='#485e70';
  // A stepped wooden plinth, individual floorboards and a fitted blue dado.
  box(0,-.26,0,7.1,.32,5.8,iron);
  box(0,-.08,0,7.18,.13,5.88,ivory);
  const boardColors=['#c8cacc','#cfd1ce','#d6d5ce','#c8cece'];
  for(let j=0;j<14;j++){
    const shift=j%3*.64;
    for(let left=-3.5-shift;left<3.5;left+=2){
      const a=Math.max(-3.5,left),b=Math.min(3.5,left+2);
      box((a+b)/2,.012,-2.79+j*.427,b-a-.012,.08,.414,boardColors[(j+Math.round(left+5))%4])
    }
  }
  box(0,2,-2.86,7.12,4,.14,'#c6d6df');
  box(-3.5,2.0,0,.14,4,5.8,'#d7e2e7');
  box(0,4.03,-2.86,7.2,.14,.20,ivory);
  box(-3.5,4.03,0,.20,.14,5.86,ivory);
  box(0,.53,-2.74,7.05,1.0,.12,cab);
  box(-3.39,.53,0,.12,1,5.7,'#a4b6be');
  for(let x=-3.44;x<3.5;x+=.53)box(x,.54,-2.65,.045,.95,.045,trim);
  for(let z=-2.68;z<2.9;z+=.53)box(-3.31,.54,z,.045,.95,.05,trim);
  for(const y of [.12,1.02]){
    box(0,y,-2.64,7.04,.115,.16,ivory);box(-3.3,y,0,.16,.115,5.6,ivory)
  }
  // Window bay, muntins, sill, and two gathered linen curtains.
  box(-3.39,2.5,.45,.16,2.15,2.58,iron);
  box(-3.26,2.52,.45,.12,1.94,2.37,'#afcddc');
  for(const z of [-.72,.43,1.6])box(-3.14,2.5,z,.085,2.04,.075,ivory);
  for(const y of [1.5,2.6,3.49])box(-3.14,y,.43,.085,.075,2.49,ivory);
  box(-3.16,1.42,.45,.42,.11,2.8,ivory);
  for(const end of [-.85,1.73]){
    for(let i=0;i<3;i++)cyl(-3.12,2.61,end+.089*i,.095,.075,1.92,i%2?trim:ivory,undefined,8);
  }
  const view=texture(240,160,c=>{
    const grad=c.createLinearGradient(0,0,0,160);grad.addColorStop(0,'#94b6d2');grad.addColorStop(1,'#f6ebdf');c.fillStyle=grad;c.fillRect(0,0,240,160);
    c.fillStyle='#f8f4dc';c.beginPath();c.arc(59,43,17,0,Math.PI*2);c.fill();
    for(let j=0;j<3;j++){c.fillStyle=['#b2c6d1','#93adbc','#829daa'][j];c.beginPath();c.moveTo(0,160);for(let x=0;x<=240;x+=3)c.lineTo(x,93+j*17+12*Math.sin(x*.022+j*3)+5*Math.cos(x*.087));c.lineTo(240,160);c.fill()}
  });
  const pane=mesh(new THREE.PlaneGeometry(2.35,1.93),view,-3.189,2.52,.45);pane.rotation.y=Math.PI/2;
  // Fitted bookcase. The unfinished volumes protrude by different amounts.
  box(-1.26,1.28,-2.42,3.1,2.46,.23,dark,'shelf');
  for(const x of [-2.83,.31])box(x,1.3,-2.18,.14,2.5,.75,wood,'shelf');
  for(const y of [.22,.91,2.34,2.5])box(-1.26,y,-2.18,3.25,.11,.83,ivory,'shelf');
  books.forEach((b,i)=>{
    const x=-2.62+i*.375,h=[1.09,1.19,.97,1.13,1.05,1.16,1.02,1.13][i],z=-2.13+({read:0,half:.18,started:.12,preface:.24}[b.status]);
    const id='book-'+i,col=bookColors[i];
    box(x,.99+h/2,z,.31,h,.53,col,id);
    box(x,.99+h-.038,z,.32,.045,.55,ivory,id);
    const face=texture(76,256,ctx=>{
      ctx.fillStyle=col;ctx.fillRect(0,0,76,256);ctx.fillStyle='#e9ecdf';ctx.fillRect(8,13,60,2);ctx.fillRect(8,242,60,2);
      ctx.textAlign='center';ctx.textBaseline='middle';
      if(lang==='zh'){ctx.font='24px SimSun, serif';Array.from(b.zh).forEach((ch,j)=>ctx.fillText(ch,38,127+(j-(b.zh.length-1)/2)*25))}
      else{ctx.translate(38,128);ctx.rotate(-Math.PI/2);ctx.font='21px Georgia';ctx.fillText(b.en,0,0,212)}
    });
    mesh(new THREE.PlaneGeometry(.30,h),face,x,.99+h/2,z+.268,id);
    if(b.status!=='read')box(x+.08,.99+h-.13,z+.281,.068,.24,.025,'#ddd5e4',id)
  });
  for(const x of [-2.02,-.49]){
    box(x,.56,-1.80,1.42,.55,.09,cab,'shelf');box(x,.57,-1.742,.43,.13,.03,ivory,'shelf');box(x,.57,-1.718,.29,.042,.033,dark,'shelf')
  }
  // Paneled arched doorway with stone voussoirs and a pair of shallow steps.
  const dx=1.89,base=2.22;
  const shape=new THREE.Shape();shape.moveTo(-.81,0);shape.lineTo(.81,0);shape.lineTo(.81,base);shape.absarc(0,base,.81,0,Math.PI,false);shape.closePath();
  mesh(new THREE.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:false,curveSegments:12}),'#718b9e',dx,.18,-2.69,'door');
  for(let i=0;i<11;i++){
    const angle=i*Math.PI/10,m=box(dx+Math.cos(angle)*.92,base+.18+Math.sin(angle)*.92,-2.55,.29,.25,.26,i%2?ivory:'#c8d1d3','door');
    m.rotation.z=angle+Math.PI/2
  }
  for(const sign of [-1,1])for(let i=0;i<6;i++)box(dx+sign*.93,.36+i*.36,-2.55,.26,.345,.26,i%2?ivory:'#c8d1d3','door');
  for(let i=-3;i<=3;i++)box(dx+i*.19,1.25,-2.55,.018,1.9,.03,trim,'door');
  box(dx,2.21,-2.52,1.52,.12,.05,ivory,'door');
  for(const [y,z,w,d] of [[.11,-1.94,2.14,.75],[.23,-2.15,1.99,.59]])box(dx,y,z,w,.15,d,ivory,'door');
  sphere(dx+.53,1.19,-2.42,.081,ivory,'door');
  // Woven rug with a contrasting selvedge and fringed ends.
  box(-.45,.075,.65,3.9,.035,2.40,'#889fb1');
  box(-.45,.098,.65,3.74,.012,2.22,ivory);
  box(-.45,.109,.65,3.65,.015,2.15,'#a8bac8');
  for(let i=0;i<23;i++){
    for(const z of [-.62,1.93])box(-2.29+i*.17,.069,z,.052,.028,.16,ivory)
  }
  for(const z of [-.26,1.55])box(-.45,.122,z,3.52,.012,.045,ivory);
  // Map table and a coordinate chart with engraved coast and small metal pin heads.
  const tx=.4,tz=.39,tw=2.84,td=1.80;
  for(const x of [-1.13,1.13])for(const z of [-.70,.70]){
    box(tx+x,.57,tz+z,.14,.94,.14,dark,'map');box(tx+x,.23,tz+z,.19,.13,.19,iron,'map')
  }
  box(tx,.94,tz,tw-.12,.27,td-.12,cab,'map');
  box(tx,1.12,tz,tw+.10,.14,td+.10,ivory,'map');
  const atlas=texture(640,400,c=>paintChart(c,lang));
  const chart=mesh(new THREE.PlaneGeometry(tw-.13,td-.12),atlas,tx,1.193,tz,'map');chart.rotation.x=-Math.PI/2;
  pins.forEach(([u,v],i)=>{
    const x=tx+(u/640-.5)*(tw-.13),z=tz+(v/400-.5)*(td-.12);
    const p=locations[i],id='place-'+i;
    cyl(x,1.248,z,.014,.012,.103,deep,id,8);
    const m=p.faded?new THREE.MeshStandardMaterial({color:'#8194b2',transparent:true,opacity:.42}):p.uncertain?'#b5a8bf':dark;
    sphere(x,1.316,z,.047,m,id);
    if(p.uncertain){
      const flag=texture(40,40,c=>{c.fillStyle='#c5bdcc';c.fillRect(0,0,40,40);c.fillStyle='#303f57';c.font='bold 36px monospace';c.fillText('?',9,32)});
      mesh(new THREE.PlaneGeometry(.18,.18),flag,x,1.42,z,id)
    }
  });
  // Stool, lamp and pressed-paper foliage give the room a lived-in scale.
  const sx=-1.72,sz=.36;
  for(const x of [-.23,.23])for(const z of [-.24,.24])box(sx+x,.36,sz+z,.08,.50,.08,wood);
  box(sx,.63,sz,.66,.13,.66,dark);box(sx,.72,sz,.60,.09,.59,'#acbbcb');
  for(const z of [-.24,.24])box(sx-.26,.99,sz+z,.075,.65,.075,wood);
  box(sx-.26,1.22,sz,.1,.28,.62,cab);
  cyl(-2.31,2.63,-2.12,.24,.27,.09,dark);cyl(-2.31,2.93,-2.12,.035,.052,.59,iron);
  cyl(-2.31,3.21,-2.12,.17,.36,.33,'#dedfcd',undefined,10);sphere(-2.31,3.405,-2.12,.055,dark);
  function plant(x,y,z,s){
    cyl(x,y+.19*s,z,.22*s,.14*s,.38*s,'#f2eee0');cyl(x,y+.37*s,z,.235*s,.235*s,.07*s,trim);
    for(let i=0;i<9;i++){
      const a=i*2.4,r=(i%3+1)*.055*s;
      const leaf=sphere(x+Math.cos(a)*r,y+(.51+(i%2)*.07)*s,z+Math.sin(a)*r,.13*s,i%2?'#8da9a3':'#728e91');
      leaf.scale.set(.55,2.05,.65);leaf.rotation.z=-.60*Math.cos(a);leaf.rotation.x=.55*Math.sin(a)
    }
  }
  plant(-3.04,1.49,1.21,.59);plant(2.67,.07,1.54,1.29);
  // Gallery frame with a hand-painted lunar study.
  box(-.98,3.30,-2.71,1.39,.91,.09,dark);
  const print=texture(120,75,c=>{
    c.fillStyle='#e9e8da';c.fillRect(0,0,120,75);c.fillStyle='#91a8bd';c.fillRect(7,6,106,62);c.fillStyle='#f4efd9';c.beginPath();c.arc(81,27,12,0,Math.PI*2);c.fill();
    c.fillStyle='#6c8298';c.beginPath();c.moveTo(7,59);[[27,42],[38,52],[57,36],[71,49],[89,42],[113,56],[113,68],[7,68]].forEach(p=>c.lineTo(...p));c.fill()
  });
  mesh(new THREE.PlaneGeometry(1.29,.82),print,-.98,3.30,-2.65);
  const shadowCanvas=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,'rgba(48,69,95,.55)');g.addColorStop(.65,'rgba(61,81,103,.32)');g.addColorStop(1,'rgba(75,95,112,0)');c.fillStyle=g;c.fillRect(0,0,128,128)
  });
  const contactMat=new THREE.MeshBasicMaterial({map:shadowCanvas.map,transparent:true,depthWrite:false});
  shadowCanvas.dispose();
  const contact=new THREE.Mesh(new THREE.PlaneGeometry(11.5,9.3),contactMat);
  contact.rotation.x=-Math.PI/2;contact.position.set(.14,-.46,.14);scene.add(contact);
  scene.add(new THREE.HemisphereLight('#eff5ff','#b2bbca',1.72));
  const sun=new THREE.DirectionalLight('#ffefd8',2.55);sun.position.set(-3.4,8,5.9);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:20});
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018;sun.shadow.bias=-.0006;scene.add(sun);
  const wallLight=new THREE.DirectionalLight('#c5d9ef',.75);wallLight.position.set(6,4,-2);scene.add(wallLight);
  // Batch fixed geometry, retaining the original meshes for accurate picking.
  const batches=new Map(),merged=[];
  for(const m of sources){
    m.updateMatrixWorld();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);const list=batches.get(m.material)??[];list.push(g);batches.set(m.material,list);scene.remove(m)
  }
  for(const [mat,list] of batches){
    const geometry=mergeGeometries(list);list.forEach(g=>g.dispose());
    const group=new THREE.Mesh(geometry,mat);group.receiveShadow=group.castShadow=true;scene.add(group);merged.push(group)
  }
  host.append(renderer.domElement);
  function draw(){
    const {width,height}=host.getBoundingClientRect();if(!width||!height)return;
    const aspect=width/height,v=Math.max(7.95,10.65/aspect);
    camera.left=-v*aspect/2;camera.right=-camera.left;camera.top=v/2;camera.bottom=-v/2;camera.updateProjectionMatrix();
    renderer.setSize(Math.max(1,Math.round(width/Number(pixels.value))),Math.max(1,Math.round(height/Number(pixels.value))),false);
    renderer.render(scene,camera)
  }
  const observer=new ResizeObserver(draw);observer.observe(host);pixels.onchange=draw;draw();
  const ray=new THREE.Raycaster();
  function hit(e){
    const r=host.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera);
    return ray.intersectObjects(sources,false)[0]?.object.userData.id
  }
  host.onpointermove=e=>{host.style.cursor=hit(e)?'pointer':'default'};
  host.onclick=e=>{const id=hit(e);if(id)select(id)};
  return ()=>{
    observer.disconnect();host.onclick=host.onpointermove=pixels.onchange=null;
    for(const m of [...sources,...merged,contact])m.geometry.dispose();contactMat.dispose();batches.forEach((_,m)=>m.dispose());textures.forEach(x=>x.dispose());sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()
  }
}
