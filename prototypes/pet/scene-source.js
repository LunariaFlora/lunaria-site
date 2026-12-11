// WebGL implementation of MoonRig. Keep the source rig's Z-up bind-model space.
import * as T from 'three';
const rad = Math.PI / 180;
const V = (x,y,z) => new T.Vector3(x,y,z);
const matrix = a => new T.Matrix4().set(...a);
const material = options => new T.MeshBasicMaterial({side:T.DoubleSide, ...options});

function skeleton(data) {
  const bones = data.map(b => {
    const bone = new T.Bone();
    bone.name = b.name;
    matrix(b.local).decompose(bone.position, bone.quaternion, bone.scale);
    return bone;
  });
  data.forEach((b,i) => { if (b.parent >= 0) bones[b.parent].add(bones[i]); });
  const inv = data.map(b => matrix(b.inverse));
  const controls = bones.map((b,i) => ({
    base:b.quaternion.clone(), segment:Number(b.name.match(/(\d+)_/)[1]),
    side:b.name.endsWith('_L') ? 1 : -1,
    axes:[V(0,1,0),V(1,0,0),V(0,0,1)].map(a => a.transformDirection(inv[i]))
  }));
  return {bones, controls, skin:new T.Skeleton(bones,inv)};
}

function geometry(part) {
  const g = new T.BufferGeometry(), indices = [], weights = [];
  g.setIndex(part.triangles);
  g.setAttribute('position',new T.Float32BufferAttribute(part.vertices.flatMap(v => v.p),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(part.vertices.flatMap(v => v.uv),2));
  for (const v of part.vertices) {
    const sum = v.weights.reduce((s,w) => s+w[1],0);
    for (let k=0;k<4;k++) {
      indices.push(v.weights[k]?.[0] ?? 0);
      weights.push(sum ? (v.weights[k]?.[1] ?? 0)/sum : Number(k===0));
    }
  }
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  g.computeVertexNormals();
  return g;
}

function ribbonMaterial() {
  return new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 vUv;
    void main(){
      float d=abs(vUv.x-.52);
      float core=1.-smoothstep(.015,.19,d);
      float alpha=(1.-smoothstep(.12,.50,d))*(.68+.30*core);
      alpha*=smoothstep(0.,.19,vUv.y)*(1.-smoothstep(.80,1.,vUv.y));
      gl_FragColor=vec4(mix(vec3(.23,.32,.72),vec3(1.,.98,.81),core),alpha);
      #include <colorspace_fragment>
    }`
  });
}

function makeRibbon(part, g, skin) {
  const pos = g.getAttribute('position');
  pos.setUsage(T.DynamicDrawUsage);
  const groups = new Map();
  part.vertices.forEach((v,k) => {
    const key = v.uv[1].toFixed(4);
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(k);
  });
  const side = part.name.endsWith('01') ? 1 : -1;
  const rest = V(), tmp = V(), sum = V(), transform = new T.Matrix4();
  return function deform(m) {
    part.vertices.forEach((v,k) => {
      rest.fromArray(v.p); sum.set(0,0,0);
      let total = 0;
      for (const [index,w] of v.weights) {
        transform.fromArray(skin.boneMatrices,index*16);
        sum.addScaledVector(tmp.copy(rest).applyMatrix4(transform),w);
        total += w;
      }
      if (total) sum.divideScalar(total); else sum.copy(rest);
      pos.setXYZ(k,sum.x,sum.y,sum.z);
    });
    for (const section of groups.values()) {
      const u = Math.min(1,Math.max(0,part.vertices[section[0]].uv[1]));
      const weight = u*u*(3-2*u), link = Math.floor(u*5);
      let cx=0,cy=0;
      for (const k of section) {cx+=pos.getX(k);cy+=pos.getY(k);}
      cx/=section.length;cy/=section.length;
      const dx=weight*(-cx*.65 + Math.sin(m.phase*1.45-u*5.5+side*.30)*.016 + side*Math.sin(u*2*Math.PI)*.012
        -m.chain.bend.value[link]*.002 - m.chain.twist.value[link]*.0015);
      const dy=weight*(-(cy-.085)*.52 + Math.sin(m.phase*1.25-u*5)*.019 + m.chain.depth.value[link]*.002);
      for (const k of section) pos.setXY(k,pos.getX(k)+dx,pos.getY(k)+dy);
    }
    pos.needsUpdate=true;
  };
}

function aura(parent) {
  const star = new T.Shape();
  for (let i=0;i<8;i++) {
    const a=i*Math.PI/4, r=i%2 ? .23 : 1;
    star[i ? 'lineTo':'moveTo'](Math.sin(a)*r, Math.cos(a)*r);
  }
  star.closePath();
  const geo=new T.ShapeGeometry(star), ivory=material({color:0xffffeb});
  const stars=Array.from({length:9},()=>{
    const s=new T.Mesh(geo,ivory);s.rotation.x=Math.PI/2;parent.add(s);return s;
  });
  const trails=[0,1].map(i=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(74*3),3));
    const ids=[];
    for(let j=0;j<36;j++){let k=2*j;ids.push(k,k+1,k+2,k+1,k+3,k+2);}
    g.setIndex(ids);
    const arc=new T.Mesh(g,material({color:i?0xd8e6ff:0xffffd9,transparent:true,opacity:i?.68:.9,depthWrite:false}));
    arc.frustumCulled=false;parent.add(arc);return g.attributes.position;
  });
  return t=>{
    stars.forEach((s,i)=>{
      const a=i*2.39996+t*.23, r=.238+i%3*.026;
      s.position.set(Math.cos(a)*r,.225+Math.sin(a*2)*.035,.473+Math.sin(a)*r);
      s.scale.setScalar(.001+.010*Math.pow(.5+.5*Math.sin(t*2.2+i*4.79992),3));
    });
    trails.forEach((pos,i)=>{
      const start=i ? -t*.41+Math.PI : t*.60, length=i?.80:.65;
      for (let j=0;j<=36;j++){
        const a=start-length+j/36*length, w=.0007+.004*(j/36)**2;
        for(let side=0;side<2;side++){
          const r=(i?.266:.250)+(side?1:-1)*w;
          pos.setXYZ(2*j+side,Math.cos(a)*r,.245+i*.025+Math.sin(a*2)*.018,.473+Math.sin(a)*r);
        }
      }
      pos.needsUpdate=true;
    });
  };
}

export function createScene(canvas, data, bitmap, dpr) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(), placement=new T.Group(), model=new T.Group();
  camera.up.set(0,0,1);camera.position.set(0,-3,.09);camera.lookAt(0,0,.09);camera.near=.1;camera.far=10;
  scene.add(placement);placement.add(model);model.position.z=-.29;
  const {bones,controls,skin}=skeleton(data.bones);
  const tex=new T.Texture(bitmap);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
  const body=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,emissive:0x26243c});
  const moon=new T.MeshLambertMaterial({color:0xfff6c8,side:T.DoubleSide,emissive:0x322f32});
  scene.add(new T.AmbientLight(0xffffff,1.74));
  const key=new T.DirectionalLight(0xfff8ec,1.85);key.position.set(-2,-4,4);scene.add(key);
  const ribbons=[];
  for(const part of data.meshes){
    const g=geometry(part);
    let mesh;
    if(part.name.startsWith('Eff_')){
      mesh=new T.Mesh(g,ribbonMaterial());
      ribbons.push(makeRibbon(part,g,skin));
    }else{
      mesh=new T.SkinnedMesh(g,part.name==='Body'?body:moon);
      mesh.bindMode='detached'; mesh.bind(skin,new T.Matrix4());
    }
    mesh.frustumCulled=false;model.add(mesh);
  }
  const effects=aura(model), angles=[0,0,0], rotation=new T.Quaternion();
  let units=1, width=1, height=1;
  return {
    resize(w,h){
      width=w;height=h;
      // Leave room for the orbit lift, peripheral stars and bottom ribbon tips.
      units=Math.max(1.62/h,1.80/w);
      camera.left=-w*units/2;camera.right=-camera.left;camera.top=h*units/2;camera.bottom=-camera.top;
      camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(dpr,window.devicePixelRatio));
      renderer.setSize(w,h,false);
    },
    limit(x,y){
      const travelX=Math.max(0,width/2-.69/units-6);
      const travelY=Math.max(0,height/2-.71/units-6);
      return [Math.max(-travelX,Math.min(travelX,x)),Math.max(-travelY,Math.min(travelY,y))];
    },
    draw(m){
      for(let i=0;i<bones.length;i++){
        const b=bones[i], c=controls[i];
        m.pose(b.name,c.segment,c.side,angles);
        b.quaternion.copy(c.base);
        for(let j=2;j>=0;j--) if(angles[j]) b.quaternion.multiply(rotation.setFromAxisAngle(c.axes[j],angles[j]*rad));
      }
      bones[0].updateMatrixWorld(true);skin.update();
      for(const deform of ribbons) deform(m);
      effects(m.phase);
      placement.position.set(m.x*units+m.sway,0,.29-m.y*units+m.float);
      placement.rotation.set(0,m.roll*rad,m.yaw*rad,'YXZ');
      renderer.render(scene,camera);
    },
    dispose(){
      const materials=new Set(), geometries=new Set();
      model.traverse(o=>{if(o.material)materials.add(o.material);if(o.geometry)geometries.add(o.geometry);});
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
      skin.dispose();tex.dispose();renderer.dispose();renderer.forceContextLoss();
    }
  };
}
