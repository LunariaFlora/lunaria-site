import * as T from 'three';
import {books} from '../../shared/content.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Build in miniature units. Batch opaque surfaces by material after assembly.
export function makeModel(id) {
  let seed=217;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const group=new T.Group(), batches=new Map(), geometries=new Map();
  const matrix=new T.Matrix4(), dummy=new T.Object3D();
  const stone='#b5af9a', wood='#80593e', dark='#4e493d', brass='#b18e56', paper='#f1dfbb';
  const colorBooks=['#526b70','#b38e5c','#6a6455','#855e51','#59695d','#53606b','#b5a482','#765044'];
  function geo(key,fn){ if(!geometries.has(key)) geometries.set(key,fn()); return geometries.get(key); }
  function shape(g,c,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0) {
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();matrix.copy(dummy.matrix);
    let solid=g.index?g.toNonIndexed():g.clone(); solid.deleteAttribute('uv');solid.applyMatrix4(matrix);
    const tint=new T.Color(c==='water'?'#4f9ba8':c), colors=[];
    for(let i=0;i<solid.attributes.position.count;i++)colors.push(tint.r,tint.g,tint.b);
    solid.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const key=c==='water'?'water':'opaque';
    if(!batches.has(key))batches.set(key,[]);batches.get(key).push(solid);
  }
  function box(x,y,z,w,h,d,c,r=0,angle=0) {
    const key=r?[w,h,d,r].join(','):'cube';
    const g=geo(key,()=>r?new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/2,h/2,d/2)):new T.BoxGeometry());
    shape(g,c,x,y,z,r?1:w,r?1:h,r?1:d,0,angle);
  }
  function cyl(x,y,z,rt,rb,h,c,n=16,rx=0,ry=0,rz=0) {
    const g=geo([rt,rb,h,n].join('/'),()=>new T.CylinderGeometry(rt,rb,h,n));
    shape(g,c,x,y,z,1,1,1,rx,ry,rz);
  }
  function rock(x,y,z,w,h,d,c) {
    shape(geo('rock',()=>new T.IcosahedronGeometry(1,0)),c,x,y,z,w,h,d,.1,random()*6,.12);
  }
  function beam(a,b,r,c) {
    const start=new T.Vector3(...a),end=new T.Vector3(...b);
    const delta=end.clone().sub(start),mid=start.addScaledVector(delta,.5);
    const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize()));
    shape(geo('rod',()=>new T.CylinderGeometry(1,1,1,8)),c,...mid.toArray(),r,delta.length(),r,rot.x,rot.y,rot.z);
  }
  function plinth(surface){
    box(0,-.64,0,5.96,.17,5.96,'#665744',.07);
    box(0,-.45,0,6,.32,6,'#a19075',.07);
    box(0,-.286,0,5.985,.035,5.985,'#d1bb91',.012);
    box(0,-.16,0,6,.23,6,'#8c795e',.06);
    box(0,-.04,0,6,.13,6,surface,.05);
    for(let i=0;i<180;i++){
      const u=random()*5.8-2.9,y=-.57+random()*.45;
      const w=.018+random()*.09,c=random()>.5?'#b4a58d':'#80715b';
      if(i%2)box(u,y,2.999,w,.009,.008,c);
      else box(2.999,y,u,.008,.009,w,c);
    }
  }
  function pine(x,y,z,h) {
    cyl(x,y+h*.27,z,.025,.045,h*.54,wood,7);
    for(let k=0;k<5;k++){
      const rad=h*(.25-k*.04);
      cyl(x,y+h*(.32+k*.143),z,0,rad,h*(.46-k*.039),['#495847','#50644e','#5c7056','#657c62','#758b6e'][k],8,0,k*.75+random()*.3);
      for(let j=0;j<4;j++){
        const a=j*1.57+k*.74;
        cyl(x+rad*.48*Math.cos(a),y+h*(.285+k*.143),z+rad*.48*Math.sin(a),0,rad*.53,h*.22,'#51664e',6,0,a);
      }
    }
  }
  function landscape(){
    plinth('#a7aa93');
    function height(x,z){
      const peak=(cx,cz,sx,sz,h)=>h*Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2));
      return -.4+peak(-1.28,-.92,1.16,1.46,2.32)+peak(.12,-1.55,1.27,1.24,1.55)+peak(-1.78,.5,1.01,1.5,1.03)+.095*Math.sin(x*4+Math.sin(z*2))+.055*Math.cos(z*5+x);
    }
    const steps=34,verts=[],cols=[],p=(i,j)=>{let x=-2.93+i*5.86/steps,z=-2.93+j*5.86/steps;return [x,Math.max(.02,height(x,z)),z]};
    for(let i=0;i<steps;i++)for(let j=0;j<steps;j++){
      const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);
      for (const tri of [[a,c,b],[a,d,c]]){
        const slope=Math.max(...tri.map(v=>v[1]))-Math.min(...tri.map(v=>v[1]));
        const tint=new T.Color(tri[0][1]<.34?'#afb096':slope>.20?'#9d9884':'#81916e').multiplyScalar(.87+random()*.18);
        for(const v of tri){verts.push(...v);cols.push(tint.r,tint.g,tint.b)}
      }
    }
    const terrain=new T.BufferGeometry();terrain.setAttribute('position',new T.Float32BufferAttribute(verts,3));terrain.setAttribute('color',new T.Float32BufferAttribute(cols,3));terrain.computeVertexNormals();batches.get('opaque').push(terrain);
    for(let i=0;i<230;i++){
      const x=random()*5.6-2.8,z=random()*5.6-2.8,y=height(x,z),s=.05+random()*.17;
      if(y>0)rock(x,y-.04,z,s,s*.86,s*1.2,['#aaab96','#858e7c','#99967e'][i%3]);
    }
    box(0,.155,0,5.97,.26,5.97,'water',.05);
    for(let i=0;i<110;i++){
      const x=random()*5.54-2.77,z=random()*5.44-2.72;
      if(height(x,z)<.26) box(x,.289,z,.07+random()*.25,.006,.009,i%3?'#99bbbb':'#cdd6ca',0,-.21);
    }
    for(let i=0;i<130;i++){
      const x=random()*5.2-2.6,z=random()*4.7-2.55,y=height(x,z);
      if(y>.33 && Math.abs(x-(-.43+.55*Math.sin(z*1.6)))>.48 && Math.hypot(x+1.27,z+.93)>.65)pine(x,y-.035,z,.28+random()*.7);
    }
    for(let i=0;i<35;i++){
      const z=1.67-i*.086,x=-.43+.55*Math.sin(z*1.6),y=Math.max(.30,height(x,z)+.024);
      box(x,y,z,.43,.10,.145,i%3?'#c8c2a5':'#aba68f',.022,-.35*Math.cos(z*1.6));
    }
    const tx=-1.27,tz=-.93,ty=height(tx,tz)+.05;
    box(tx,ty-.13,tz,.91,.40,.87,stone,.025);
    for(const dx of [-.32,.32])for(const dz of [-.3,.3])cyl(tx+dx,ty+.37,tz+dz,.032,.041,.67,'#755543');
    box(tx,ty+.71,tz,.92,.09,.89,wood,.025);
    for(const z of [-.3,.3])box(tx,ty+.28,tz+z,.69,.046,.04,'#825e44',.008);
    for(const dx of [-.36,.36])for(let k=0;k<3;k++)box(tx+dx,ty+.55+k*.06,tz,.10+k*.045,.06,.68+k*.06,wood,.01);
    cyl(tx,ty+.83,tz,.38,.8,.24,'#485753',4,0,Math.PI/4);
    cyl(tx,ty+1.02,tz,.05,.42,.15,'#59625a',4,0,Math.PI/4);
    for(let i=0;i<11;i++){
      const along=(i-5)*.084;
      for(const sign of [-1,1])beam([tx+along,ty+.72,tz+sign*.52],[tx+along*.50,ty+.96,tz+sign*.26],.011,'#66716a');
    }
    cyl(tx,ty+1.13,tz,.025,.055,.11,brass);
    for(let j=0;j<10;j++)box(.2+j*.105,.35,1.68,.1,.09,.39,j%2?wood:'#927558',.009);
    for(const dx of [.23,1.11])for(const dz of [1.55,1.81])cyl(dx,.18,dz,.035,.04,.40,wood);
    // An anchored rowboat, hollow above its keel.
    const bx=1.58,bz=1.84;
    const hull=new T.Shape();hull.moveTo(-.46,0);hull.quadraticCurveTo(-.31,-.22,.34,-.12);hull.quadraticCurveTo(.57,0,.34,.12);hull.quadraticCurveTo(-.31,.22,-.46,0);
    const rim=new T.ExtrudeGeometry(hull,{depth:.11,bevelEnabled:true,bevelSize:.023,bevelThickness:.02,bevelSegments:1});shape(rim,wood,bx,.30,bz,1,1,1,-Math.PI/2,.12);rim.dispose();
    box(bx,.42,bz,.47,.02,.17,dark,.04,.16);
    for(const dx of [-.115,.11])box(bx+dx,.442,bz,.045,.025,.20,paper,.008,.15);
  }
  function volume(x,y,z,h,w,c){
    box(x,y+h/2,z,w,h,.35,c,.022);
    for(const band of [.12,.78,.88])box(x,y+h*band,z+.176,w*.76,.018,.009,brass);
    box(x,y+h*.57,z+.176,w*.63,h*.16,.012,'#d3bc8e',.008);
  }
  function table(x,z,y=1.12){
    for(const dx of [-.82,.82])for(const dz of [-.4,.4])box(x+dx,y/2,z+dz,.09,y,.09,wood,.018);
    box(x,y,z,1.97,.16,1.07,'#987552',.06);
    box(x,y-.2,z+.08,1.75,.24,.74,wood,.025);
    box(x,y-.2,z+.47,.18,.035,.05,brass,.012);
  }
  function chair(x,z){
    for(const dx of [-.23,.23])for(const dz of [-.2,.2])cyl(x+dx,.31,z+dz,.037,.048,.55,wood);
    box(x,.61,z,.63,.14,.57,'#676e5f',.06);
    for(const dx of [-.25,.25])box(x+dx,.92,z+.22,.07,.66,.07,wood,.018);
    box(x,1.19,z+.22,.60,.26,.075,wood,.03);
  }
  function lamp(x,y,z){
    cyl(x,y+.055,z,.19,.21,.09,'#66634d');cyl(x,y+.096,z,.12,.16,.04,brass);
    beam([x,y+.11,z],[x,y+.61,z],.028,brass);
    beam([x,y+.60,z],[x+.19,y+.64,z],.024,brass);
    cyl(x+.20,y+.58,z,.09,.235,.18,'#45676a',32);
    cyl(x+.20,y+.493,z,.23,.224,.018,brass,32);
    cyl(x+.20,y+.48,z,.19,.19,.01,'#f2d79f');
  }
  function study(){
    plinth('#746048');
    for(let j=0;j<17;j++){
      const z=-2.81+j*.35,split=j%3-.6;
      box((-2.94+split)/2,.064,z,split+2.93,.075,.34,['#b18e69','#be9b76','#c3a380'][j%3],.011);
      box((2.94+split)/2,.064,z,2.92-split,.075,.34,['#c3a380','#b18e69','#be9b76'][j%3],.011);
    }
    const wall='#c8bea3';
    box(0,1.59,-2.82,5.82,3.15,.21,wall,.045);
    // The side wall frames a real window opening with bars and a deep sill.
    box(-2.83,.49,0,.23,.96,5.83,wall,.035);
    box(-2.83,2.97,0,.23,.44,5.83,wall,.035);
    for(const z of [-2.05,1.97])box(-2.83,1.86,z,.23,1.83,1.8,wall,.025);
    box(-2.72,1.02,-.04,.37,.12,2.42,'#8c7357',.035);
    for(const z of [-1.15,-.44,.35,1.09])box(-2.84,1.89,z,.13,1.79,.068,wood,.016);
    box(-2.83,1.97,-.04,.13,.066,2.32,wood,.012);
    for(const y of [.22,2.86,3.16]){
      box(0,y,-2.69,5.91,.12,.16,wood,.025);box(-2.72,y,0,.16,.12,5.85,wood,.025);
    }
    for(const x of [-2.57,-.55,2.72])box(x,1.58,-2.67,.11,3.02,.12,wood,.022);
    // Framed star chart on the plaster wall.
    box(-1.63,2.04,-2.62,1.28,.98,.095,wood,.024);
    box(-1.63,2.04,-2.55,1.14,.84,.045,'#697c78');
    for(let j=0;j<34;j++)rock(-2.13+random(),1.70+random()*.65,-2.51,.012,.012,.012,paper);
    for(let j=0;j<3;j++){
      const g=new T.TorusGeometry(.16+j*.06,.009,4,32);shape(g,paper,-1.63,2.04,-2.51,1,.72,1,0,0,j*.9);g.dispose();
    }
    // Eight individual bound volumes on two shelves.
    box(1.03,1.38,-2.41,2.87,2.52,.11,'#635442',.02);
    for(const x of [-.42,2.48])box(x,1.41,-2.20,.12,2.62,.59,wood,.02);
    for(const y of [.26,1.29,2.48,2.62])box(1.03,y,-2.20,3.02,.11,.63,wood,.025);
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
    const context=canvas.getContext('2d'),english=document.documentElement.lang==='en';
    const labels=new T.CanvasTexture(canvas);labels.colorSpace=T.SRGBColorSpace;
    const labelMat=new T.MeshBasicMaterial({map:labels,transparent:true,depthWrite:false});
    for(let j=0;j<8;j++){
      const x=-.13+(j%4)*.46,y=j<4?.32:1.35,h=.64+(j*3%5)*.07,w=.25+j%3*.035;
      volume(x,y,-2.12,h,w,colorBooks[j]);
      const cx=j%8*128;
      context.save();context.fillStyle='#efe1b7';context.textAlign='center';
      if(english){context.translate(cx+65,251);context.rotate(-Math.PI/2);context.font='36px Georgia';context.fillText(books[j].en,0,8,398)}
      else{const chars=[...books[j].zh];context.font='44px SimSun';chars.forEach((ch,i)=>context.fillText(ch,cx+64,236+(i-(chars.length-1)/2)*53))}
      context.restore();
      const g=new T.PlaneGeometry(w*.94,h*.59),uv=g.getAttribute('uv');
      for(let i=0;i<uv.count;i++)uv.setX(i,(j+uv.getX(i))/8);
      const label=new T.Mesh(g,labelMat);label.position.set(x,y+h*.43,-1.931);group.add(label);
    }
    labels.needsUpdate=true;
    // Woven rug under the writing desk.
    box(-.05,.125,.49,3.8,.035,2.8,'#626e6b',.026);
    for(let j=0;j<3;j++){
      const w=3.59-j*.12,d=2.59-j*.12;
      for(const sign of [-1,1]){
        box(-.05,.148,.49+sign*d/2,w,.008,.021,'#c4b48d');
        box(-.05+sign*w/2,.148,.49,.022,.008,d,'#c4b48d');
      }
    }
    for(let i=0;i<30;i++)for(const z of [-.95,1.92])box(-1.84+i*.123,.125,z,.034,.018,.12,'#c5b997');
    table(-.48,-.13);chair(-.50,.82);lamp(-1.12,1.21,-.34);
    for(const dx of [-.14,.14])box(-.1+dx,1.235,-.08,.29,.045,.43,paper,.015,-.19);
    for(let i=0;i<5;i++)box(.03,1.262,-.19+i*.049,.17,.006,.009,'#948a74',0,-.19);
    cyl(.23,1.30,-.46,.095,.08,.18,'#ded9c2');
    cyl(.23,1.392,-.46,.074,.074,.01,'#645444');
    beam([-.36,1.24,.14],[-.05,1.24,.25],.014,'#354753');
    for(let k=0;k<9;k++)box(-1.36+k*.12,1.207,.28,.04+random()*.07,.006,.011,'#9d7a58');
    for(let j=0;j<8;j++)for(let k=0;k<5;k++){
      const x=-1.53+j*.42,z=-.46+k*.46;
      box(x,.148,z,.075,.008,.075,'#aeaa87',0,.785);
    }
    cyl(-2.12,.38,1.86,.31,.21,.52,'#a1866a');
    for(let i=0;i<23;i++){
      const a=i*2.4,h=.3+random()*.69,r=.18+random()*.36;
      const end=[-2.12+r*Math.cos(a),.55+h,1.86+r*Math.sin(a)];
      beam([-2.12,.53,1.86],end,.012,'#687354');
      rock(...end,.12,.22,.09,i%2?'#5c765d':'#828e65');
    }
  }
  function castle(){
    plinth('#989482');
    // Mismatched flagstones and a tall, stone-vaulted reading hall.
    for(let j=0;j<10;j++)for(let k=0;k<9;k++)
      box(-2.65+k*.663,.062,-2.69+j*.596,.648,.11,.58,['#bfb8a5','#a9a697','#b2af9f'][(j*7+k*3)%3],.022);
    for(let row=0;row<12;row++){
      const height=.22+row*.317;
      for(let k=0;k<8;k++){
        const x=-2.55+k*.73;
        box(x,height,-2.72,.71,.30,.30,['#aaa89a','#bcb8a8','#b4afa0'][(k+row*5)%3],.018);
        if(k<5)box(-2.79,height,x,.30,.30,.71,['#aaa89a','#bcb8a8','#b4afa0'][(k+row*2)%3],.018);
      }
    }
    // Three lancet windows. Each light is an original polygonal pane.
    for(const x of [-1.74,0,1.74]){
      const width=1.02, start=1.72, shoulder=2.77,top=3.46,z=-2.54;
      const outline=new T.Shape();outline.moveTo(-width/2,start);outline.lineTo(width/2,start);outline.lineTo(width/2,shoulder);
      outline.quadraticCurveTo(width/2,3.11,0,top);outline.quadraticCurveTo(-width/2,3.11,-width/2,shoulder);outline.closePath();
      const pane=new T.ShapeGeometry(outline);shape(pane,'#759aa1',x,0,z);pane.dispose();
      for(const sign of [-1,1]){
        beam([x+sign*.55,start,z+.06],[x+sign*.55,shoulder,z+.06],.064,'#e1d6b9');
        beam([x+sign*.55,shoulder,z+.06],[x+sign*.42,3.06,z+.06],.068,'#e1d6b9');
        beam([x+sign*.42,3.06,z+.06],[x,top+.02,z+.06],.067,'#e1d6b9');
        beam([x+sign*.38,start+.22,z+.06],[x,2.55,z+.06],.021,brass);
      }
      beam([x,start,z+.07],[x,top-.05,z+.07],.029,'#d1c8ad');
      for(const y of [1.93,2.47,2.85])box(x,y,z+.08,.91,.04,.035,'#cecaaf');
      box(x,start,z+.05,1.21,.10,.22,stone,.022);
    }
    for(const [x,z,h] of [[-2.66,-2.61,4.60],[2.67,-2.61,3.65],[-2.67,.69,2.70]]){
      cyl(x,.16+h/2,z,.38,.46,h,'#afae9f',12);
      for(let j=0;j<6;j++)cyl(x,.32+j*(h-.3)/6,z,.46-j*.012,.46-j*.012,.051,'#939789',12);
      cyl(x,h+.17,z,.5,.40,.19,stone,12);cyl(x,h+.76,z,.02,.58,1.06,'#516978',12);
      cyl(x,h+1.38,z,.016,.05,.24,brass);
    }
    for(let j=0;j<9;j++)box(-2.20+j*.55,3.98,-2.72,.28,.46,.34,stone,.024);
    // A raised book gallery and its staircase.
    box(.34,.83,-1.88,4.65,1.5,1.24,'#8e8a79',.045);
    for(let j=0;j<7;j++){
      const x=-1.42+j*.44;
      for(let row=0;row<2;row++)volume(x,.19+row*.63,-1.24,.44+(j%3)*.06,.20+j%2*.05,colorBooks[(j+row)%8]);
    }
    for(const y of [.15,.78,1.56])box(.34,y,-1.27,4.67,.10,.57,wood,.025);
    for(let j=0;j<8;j++)box(2.13,.12+j*.09,1.39-j*.30,1,.16+j*.18,.32,stone,.024);
    for(let j=0;j<5;j++)cyl(1.60,.52+j*.32,1.4-j*.54,.032,.035,.67,brass);
    beam([1.60,.85,1.4],[1.60,2.13,-.76],.04,brass);
    for(let j=0;j<5;j++)cyl(-1.73+j*.72,1.83,-1.45,.035,.045,.51,wood);
    box(-.29,2.10,-1.45,3.05,.082,.082,wood,.021);
    cyl(-.76,.61,.75,.12,.22,1.12,wood);cyl(-.76,1.19,.75,.76,.72,.10,wood,20);
    for(const dx of [-.13,.13])box(-.76+dx,1.27,.79,.26,.056,.38,paper,.013);
    for(let j=0;j<3;j++){
      const x=-1.20+j*.13,y=1.48+(j%2)*.14;
      cyl(x,1.31,.46,.086,.11,.09,brass);cyl(x,(1.33+y)/2,.46,.031,.031,y-1.33,paper);
      rock(x,y+.045,.46,.022,.058,.022,'#d3a451');
    }
    chair(-.72,1.70);
  }
  function city(){
    plinth('#b6b2a1');
    for(const z of [-1.66,.62,2.25])box(0,.061,z,5.88,.07,.46,'#888d84',.014);
    for(const x of [-1.60,.49])box(x,.062,0,.44,.072,5.89,'#888d84',.014);
    for(let j=0;j<11;j++)box(-2.60+j*.51,.104,.62,.22,.01,.025,paper);
    for(const [x,z,w,d,h] of [[-2.30,-.61,.75,1.23,1.45],[-.63,-.53,1.25,1.4,2.75],[1.36,-.61,1.15,1.25,1.58],[2.45,-.5,.56,1.26,2.04],[-.61,-2.24,1.14,.69,3.63],[1.58,-2.27,1.62,.75,2.38],[-2.24,1.40,.87,.87,.95],[-.55,1.43,1.15,.89,1.12]]){
      box(x,h/2+.12,z,w,h,d,'#a8a99b',.04);
      box(x,h+.15,z,w+.08,.10,d+.08,'#797e72',.032);
      box(x,h+.29,z,w*.62,.21,d*.62,'#bfc0b0',.024);
      if(h>2){
        cyl(x+w*.23,h+.52,z+d*.20,.115,.12,.34,'#85877c');
        cyl(x+w*.23,h+.70,z+d*.20,0,.145,.095,'#646f6b');
        for(const sign of [-1,1])box(x+sign*(w/2-.037),h/2+.12,z+d/2,.034,h,.044,'#d0c9b6');
      }else{
        box(x,.32,z+d/2,.23,.38,.03,'#4b5d5e');
        for(let k=0;k<7;k++)box(x+(k-3)*w/7,.57,z+d/2+.056,w/7,.055,.16,k%2?'#a6afa6':'#d7cdb5',.005);
      }
      for(let row=0;row<Math.floor(h/.36);row++){
        for(let col=0;col<3;col++)box(x+(col-1)*w*.29,.37+row*.35,z+d/2,w*.17,.17,.035,'#617477',.009);
        for(let col=0;col<3;col++)box(x+w/2,.37+row*.35,z+(col-1)*d*.28,.035,.17,d*.17,'#697c7e',.009);
      }
    }
    for(let j=0;j<6;j++){const x=.96+j%3*.67,z=1.20+Math.floor(j/3)*.60;cyl(x,.37,z,.042,.052,.65,wood);rock(x,.87,z,.30,.40,.32,'#78876d')}
    for(const x of [-1.25,.82,2.68]){
      cyl(x,.38,2.02,.023,.035,.66,'#5c6b67');cyl(x,.75,2.02,.067,.048,.14,'#e1d4b0');
      cyl(x,.85,2.02,0,.095,.10,'#66756f');
    }
    for(let k=0;k<2;k++){
      const x=-.98+k*1.23;
      box(x,.19,2.26,.51,.15,.22,'#748a85',.04);box(x-.03,.31,2.26,.29,.11,.19,'#637579',.035);
      for(const dx of [-.15,.15])for(const dz of [-.11,.11])cyl(x+dx,.15,2.26+dz,.062,.062,.04,dark,12,Math.PI/2);
    }
    for(let j=0;j<6;j++)box(.30+j*.078,.107,.32,.046,.016,.24,paper);
  }
  function workshop(){
    plinth('#c7c5b3');
    for(const [x,z,w,d] of [[0,-1.86,4.52,.14],[-2.2,0,.14,3.8],[0,1.84,4.51,.14],[2.20,0,.14,3.8]])box(x,.046,z,w,.024,d,'#505855');
    for(let i=0;i<8;i++)for(let j=0;j<2;j++)box(-1.69+i*.16,.066,1.24+j*.15,.16,.014,.15,(i+j)%2?paper:dark);
    for(const [x,z] of [[2.46,-2.36],[-2.46,-2.36],[2.45,2.37]]){cyl(x,.27,z,.09,.23,.44,'#ac8562');cyl(x,.27,z,.145,.17,.07,paper)}
    box(0,.62,.04,1.90,.22,2.56,'#586e70',.12);
    box(0,.78,-.03,1.53,.11,1.91,'#a99370',.05);
    for(const x of [-.96,.96])for(const z of [-.77,.84]){
      cyl(x,.44,z,.42,.42,.27,'#393d38',24,0,0,Math.PI/2);
      cyl(x+Math.sign(x)*.15,.44,z,.255,.255,.045,'#9b9c8b',20,0,0,Math.PI/2);
      for(let j=0;j<12;j++)box(x,.44+.41*Math.cos(j*.524),z+.41*Math.sin(j*.524),.28,.06,.09,'#535650',.016);
    }
    for(const x of [-.65,.65])for(const z of [-.65,.65])cyl(x,1.06,z,.045,.056,.53,brass);
    box(0,1.33,0,1.60,.09,1.65,'#476565',.035);
    box(0,1.43,-.12,.64,.12,.52,'#454947',.025);
    for(let j=0;j<11;j++)box(-.28+j*.055,1.51,-.12,.021,.05,.42,'#92968e');
    for(const x of [-.51,.51])cyl(x,1.06,.83,.16,.16,.16,'#969c96',20,Math.PI/2);
    box(0,1.64,-.50,.10,.6,.10,dark,.02);
    box(0,1.95,-.46,.48,.38,.20,'#515c59',.035);
    cyl(0,1.95,-.30,.12,.13,.14,dark,20,Math.PI/2);
    cyl(0,1.95,-.21,.071,.071,.042,'#839d9e',20,Math.PI/2);
  }
  if(id==='land')landscape();
  else if(id==='city')city();
  else if(id==='work')workshop();
  else if(id==='castle')castle();
  else study();
  for(const [key,list] of batches){
    const water=key==='water';
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:water?.23:.82,metalness:water?.09:.015,transparent:water,opacity:water?.66:1});
    // Materials carry the vertex tints of all the individual pieces.
    const mesh=new T.Mesh(mergeGeometries(list),mat);
    mesh.castShadow=!water;mesh.receiveShadow=true;group.add(mesh);
    list.forEach(g=>g.dispose());
  }
  geometries.forEach(g=>g.dispose());
  return group;
}
