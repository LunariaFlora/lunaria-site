// Orthographic paper theatre. Coordinates are X across the crease, Y up and Z toward the reader.
import {books} from '../../shared/content.js';
import {ink,blue,paper,peach,path} from './ink.js';
const cream='#f7eedc', shade='#a5bdc9', edge='#486586', grey='#788797';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const at=(x,y,body,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const circle=(x,y,r,fill=paper)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const rect=(x,y,w,h,fill)=>path(`M${x} ${y}h${w}v${h}h${-w}z`,fill);
const thin=d=>path(d,'none','stroke-width=".62"');
const text=(x,y,value,size=7)=>`<text x="${x}" y="${y}" fill="${ink}" stroke="none" text-anchor="middle" font-family="Georgia,serif" font-size="${size}">${value}</text>`;
const palette=[blue,cream,peach,'#dae3dd','#e1d7bd'];
function windowDrawing(w,h,gothic=false){
  const top=gothic?`Q${w*.11} 12 ${w/2} 0Q${w*.89} 12 ${w} ${w/2}`:`A${w/2} ${w/2} 0 0 1 ${w} ${w/2}`;
  const opening=path(`M0 ${h}V${w/2}${top}V${h}Z`,blue);
  return opening+path(`M${w/2} 5v${h-5}M2 ${w/2+6}h${w-4}M2 ${h*.73}h${w-4}`)+
    thin(`M5 ${h*.62}l7 -9M8 ${h*.63}l8 -11M${w-10} ${h*.84}l6 -8`)+rect(-3,h,w+6,3,paper);
}
function shelving(w,h,rows){
  let s=rect(0,0,w,h,'#97afbe')+rect(3,3,w-6,h-5,'#d7d5c7');
  for(let j=0;j<rows;j++){
    const bottom=(j+1)*(h-3)/rows;
    for(let i=0;i<Math.floor((w-10)/7);i++){
      const ht=10+(i*3+j*7)%8, x=5+i*7,y=bottom-ht;
      s+=rect(x,y,5.1,ht,palette[(i+j)%5])+thin(`M${x+1} ${y+3}h3M${x+1} ${bottom-2}h3`);
    }
    s+=rect(1,bottom,w-2,2,cream);
  }return s;
}
const plant=path('M0 3Q-5 -12 -1 -30M0 -5q-12 -4 -13 -13q10 0 13 13M-1 -13q13 -12 10 -18q-12 4 -10 18M-2 -19q-8 -3 -8 -12q8 1 8 12',' #c1ceca')+path('M-9 0L10 0 7 16Q0 19 -6 15Z',peach)+rect(-10,-2,21,4,paper);
function lamp(){
  return path('M-10 0Q0 -6 10 0L8 2H-10Z',shade)+path('M0 -2v-7l-10 -19 16 -16M-3 -5l-9 -23 16 -17')+
    circle(-11,-28,2,peach)+circle(5,-44,2,peach)+path('M5 -44q10 -9 18 9l-17 7q-4 -12 -1 -16Z',blue)+thin('M9 -43q5 0 10 8');
}
function atlas(){
  const coast='M2 70Q22 63 32 69T68 73Q79 74 86 67T107 63Q119 59 138 68T165 75Q178 72 186 65T209 62Q226 63 237 53T256 48Q273 47 280 42L297 38';
  let terrain=path(coast+'V94L223 91 151 98 73 92 2 97Z','#b7d2dc');
  terrain+=path(coast,'none','stroke-width="1.1"');
  for(const [x,y,r,n] of [[43,34,26,5],[130,37,32,6],[219,28,24,4]]){
    terrain+=repeat(n,i=>{
      const k=(n-i)/n;
      const ring=Array.from({length:55},(_,j)=>{
        const a=j*Math.PI*2/54,noise=1+.15*Math.cos(a*3+i*.14)+.11*Math.sin(a*5+i*.13);
        return (j?'L':'M')+(x+Math.cos(a)*r*k*noise*1.24).toFixed(1)+' '+(y+Math.sin(a)*r*k*noise*.72).toFixed(1);
      }).join('')+'Z';
      return path(ring,i===0?'#e0e3ce':'none','stroke="#8d9d93" stroke-width=".68"');
    });
  }
  terrain+=repeat(29,i=>thin(`M${8+i*9.6} ${81+Math.sin(i*1.9)*7}q2 1.5 5 0`));
  const stops=[[25,57],[65,40],[97,55],[161,30],[190,45],[245,32]];
  terrain+=path('M25 57Q43 60 65 40T97 55Q121 73 161 30Q170 21 190 45Q203 58 245 32','none','stroke="#a57152" stroke-width="1.6" stroke-dasharray="2 3"')+
    stops.map(([x,y])=>circle(x,y,2.1,peach)).join('');
  return terrain;
}
function partsOfScene(page,selected,lang){
  const objects=[];
  function panel(x,y,z,art,side='front',opt={}){
    objects.push({type:'panel',x,y,z,art,side,...opt});
  }
  function box(x,y,z,w,h,d,colors,opt={}){
    objects.push({type:'box',x,y,z,w,h,d,colors,...opt});
  }
  const neutral=[cream,'#c5bda7','#f8f0d9'];
  if(page===0){
    // The rear panel is cut to a stepped roofline. The spines stand independently in front.
    panel(-176,119,-69,path('M0 119V10L9 0H221L229 8V119Z',cream)+
      thin('M5 10L223 9M7 109h214')+at(12,17,windowDrawing(42,74))+
      at(69,13,shelving(82,50,2))+at(163,21,rect(0,0,42,32,blue)+rect(3,3,36,26,paper)+path('M5 25L15 14l7 6 7 -10 7 16Z',shade)+circle(10,9,2,peach))+
      thin('M65 82h48M66 85h25M158 74h46M159 78h23'));
    panel(-175,83,-68,path('M0 83V5L6 0H90L96 7V83Z','#d6e2e3')+at(16,14,windowDrawing(24,45))+at(55,15,windowDrawing(24,45)),'side');
    panel(55,100,-69,path('M0 100V7L6 1H98L106 8V100Z','#dce5e3')+
      at(12,12,windowDrawing(48,63))+at(70,19,rect(0,0,24,30,paper)+circle(12,12,6,peach)+thin('M5 23h14M7 26h9'))+thin('M5 88h96M64 56h35M66 59h19'));
    // Desk, lamp and plant occupy a separate paper fold on the right leaf.
    for(const x of [57,132])for(const z of [-53,-18])box(x,0,z,4,44,4,neutral);
    box(50,44,-59,95,4,47,neutral);
    panel(89,49,-40,lamp());
    panel(125,64,-46,plant);
    box(60,49,-38,23,2,14,[peach,cream,paper]);
    box(-160,0,23,181,7,55,[blue,shade,cream]);
    books.forEach((b,i)=>{
      const height=[60,70,63,72,55,68,62,57][i];
      const pull={read:18,half:9,started:3,preface:0}[b.status]+(selected===i?20:0);
      const x=-154+i*21.1,z=28+pull;
      const tag={link:i,sort:1+i*.05};
      box(x,7,z,16,height,18,[palette[i%5],shade,paper],tag);
      if(selected===i)panel(x+4,21+height,z+17,path('M0 15L0 0 9 0 9 14 4 11Z',peach),'front',tag);
      const title=lang==='zh'?Array.from(b.zh).map((ch,n)=>text(8,20+n*5.4,ch,5.4)).join(''):
        `<text transform="translate(6 12) rotate(90)" font-size="5" fill="${ink}" stroke="none" textLength="${height-26}" lengthAdjust="spacingAndGlyphs">${b.en}</text>`;
      panel(x,7+height,z+18.12,path(`M1 3Q8 1 15 3M1 ${height-3}Q8 ${height-1} 15 ${height-3}`)+rect(2,9,12,height-19,cream)+title+text(8,height-4,i+1,4),'front',tag);
    });
    box(82,0,29,30,18,25,[blue,shade,cream]);box(79,18,26,36,3,31,neutral);
    panel(83,43,28,path('M-3 23V0Q13 -6 32 0V21H28V3Q13 0 1 4v19Z',blue));
  }
  if(page===1){
    const hills=atlas();
    const drawing=path('M0 5L72 0 151 7 222 0 300 8 300 102 222 95 151 102 72 96 0 102Z',cream)+hills+
      path('M72 1L151 8V101L72 95Z','#536a7a0e','stroke="none"')+
      path('M72 2v93M151 8v92M222 2v91','none','stroke-dasharray="3 3" opacity=".65"')+
      at(273,23,circle(0,0,10,cream)+path('M0 -8l3 11 -3 -2 -3 3Z',ink));
    const cuts=[0,72,151,222,300],depth=[0,17,0,17,0];
    cuts.slice(0,-1).forEach((left,i)=>{
      const width=cuts[i+1]-left;
      const art=`<clipPath id="fold-${i}"><rect width="${width+.1}" height="104"/></clipPath><g clip-path="url(#fold-${i})">${at(-left,0,drawing)}</g>`;
      panel(-163+left,102,-62+depth[i],art,'front',{slope:(depth[i+1]-depth[i])/width});
    });
    const icons=[
      path('M-17 0l12 -22 6 8 5 -9L21 0Z',blue)+thin('M-5 -21l-1 11 5 -4M7 -22l-2 12'),
      path('M-15 0Q-6 -8 0 -6T17 -6Q12 2 -15 0Z',blue)+path('M-2 -7v-16l13 15Z',paper),
      path('M-19 -7q10 -4 19 0t20 0M-16 -2q8 -4 16 0t16 0')+path('M-12 -11q12 -14 24 0Z',blue),
      [-10,0,10].map((x,j)=>at(x,j===1?-2:0,circle(0,-16,3.1,cream)+path('M-4 -19l2 -3h4l2 3Z',shade)+path('M-3 -12l-2 8 2 1v5h2v-5h2v5h2v-5l2 -1 -2 -8Z',peach)+thin('M-2 -9h5M-2 -7h4'))).join(''),
      path('M-17 0v-19h7V0h2v-26l7 -6v32h2v-16h6v16h2v-23h6v23Z',blue),
      path('M-17 0Q-16 -18 -6 -18T5 -3Q9 -15 16 -8L20 0Z',paper)
    ];
    [[-122,-12],[-59,10],[17,-22],[106,-3],[-70,64],[54,62]].forEach(([x,z],i)=>{
      const art=path('M-21 0L-21 -29Q-19 -36 -14 -36H17L21 -31V0Z',paper)+at(0,-3,icons[i],.8)+rect(-9,0,18,4,cream);
      panel(x,4,z,at(0,0,art)+(text(0,-28,String(i+1).padStart(2,'0'),5)),'front',{pencil:i===5});
    });
  }
  if(page===2){
    const battlement=w=>path(`M0 145V5h10v7h9V3h12v9h10V4h12v8h9V3h12v9h9V4h12v8h8V3h${w-103}v142Z`,cream);
    const masonry=repeat(38,i=>{const x=4+(i*47)%198,y=18+(i*23)%111;return thin(`M${x} ${y}h10v-3m0 3h5`)});
    panel(-164,145,-66,battlement(222)+`<g opacity=".42">${masonry}</g>`+at(13,24,windowDrawing(36,82,true))+at(60,28,windowDrawing(36,78,true))+
      at(112,38,shelving(92,88,4))+thin('M5 133h209M16 117h28M19 121h11'));
    panel(-163,102,-63,rect(0,0,110,102,'#d5deda')+at(8,9,shelving(92,82,4)),'side');
    box(79,0,-70,44,97,27,[blue,shade,cream]);
    panel(101,117,-43,path('M-22 117V20H-27L0 -10 27 20H22V117Z',blue)+path('M-26 19L0 -11 26 19Z',peach)+at(-10,33,windowDrawing(21,32,true))+thin('M-19 88h12M7 78h10M-2 -5l-15 23M-21 92h7v3h10M4 103h12v-4M-13 73h9'));
    panel(-143,116,-36,at(0,0,path('M0 -8v10M-6 8l6 -7 6 7Z',shade)+path('M-6 8h12l-2 12h-7Z',peach)+thin('M-2 9v10M3 9v10')));
    for(const x of [-28,39])box(x,0,12,6,32,6,neutral);
    box(-36,32,-16,87,5,44,neutral);
    panel(-12,47,9,path('M0 0Q8 -5 15 -1Q24 -6 32 -3L34 9Q23 7 16 12Q6 9 -2 12Z',paper)+thin('M15 -1l1 12M3 3l8 -1M19 3l9 -2'));
    panel(-93,88,26,path('M0 88L24 0M10 89L34 1','none','stroke-width="2.5"')+repeat(8,i=>path(`M${3+i*2.7} ${78-i*9}l9 1`)));
  }
  if(page===3){
    panel(-163,141,-61,path('M0 141V66L105 0 220 69V141Z',cream)+path('M-5 66L105 -4 226 67 222 72 105 5 1 72Z',shade)+
      at(75,31,windowDrawing(52,62))+at(14,85,rect(0,0,46,32,'#ddc6a8')+rect(4,4,16,14,paper)+rect(23,11,17,16,blue)+path('M9 10l23 10','none','stroke="#ae7759"'))+
      thin('M4 135h209M131 67l63 38M152 70l41 24')+
      at(150,76,shelving(55,43,2)));
    panel(-164,72,-59,path('M0 72V0H95L100 6v66Z','#d4dfe2')+at(14,14,rect(0,0,50,35,paper)+path('M2 27l14 -13 10 7 8 -10 15 17Z',blue)),'side');
    panel(103,83,-35,path('M-15 83L-3 77 7 81 15 81 2 75V21L18 11 16 8 2 16V2H-2V24L-14 16 -15 19 -2 30V75Z',shade)+
      path('M-15 23l-4 4 -5 29 9 1 3 -15 2 26 17 -1 -3 -33 4 13 7 -3 -11 -21 -7 -4Z',cream)+thin('M-10 28l5 9 4 -11M-5 37l4 26'));
    for(const x of [-91,11])box(x,0,-8,5,40,5,neutral);
    box(-9,2,-34,32,36,31,[blue,shade,paper]);
    box(-97,39,-41,125,5,46,neutral);
    panel(-5,35,-2,rect(0,0,22,11,cream)+circle(11,5,1.2,ink));
    panel(-72,45,-18,lamp());
    panel(-26,47,-19,circle(0,-14,10,blue)+circle(0,-14,7,paper)+path('M7 -7l10 11 -2 2L5 -4Z',peach));
    box(72,0,19,50,29,31,[peach,shade,cream]);
    panel(72,29,50,path('M0 8h50M8 0v28M40 0v28')+rect(21,6,8,7,blue)+at(11,14,path('M0 0l9 -2 2 8 -10 1Z',paper)+thin('M2 3l4 -1')));
    panel(88,37,38,path('M0 7V3Q8 -2 16 3v4','none','stroke-width="2.5"'));
  }
  return objects;
}
const sceneCache=new Map();
const asPoints=points=>points.map(p=>p.map(x=>x.toFixed(2)).join(',')).join(' ');
const face=(points,color,attrs='')=>`<polygon points="${asPoints(points)}" fill="${color}" ${attrs}/>`;
const project=([x,y,z])=>[x*.95-z*.55,x*.16+z*.5-y*.96];
function foldProjection(lift){
  const a=lift*Math.PI/2, up=Math.sin(a), back=Math.cos(a)*.84;
  return ([x,y,z])=>project([x,y*up,z-y*back]);
}
function curledLeaf(turn){
  const a=turn*Math.PI, x=Math.cos(a)*188, y=Math.sin(a)*164;
  const edge=z=>Array.from({length:13},(_,i)=>{
    const r=i/12;
    return project([x*r,y*r+Math.sin(r*Math.PI)*Math.sin(a)*33,z]);
  });
  return asPoints([...edge(-85),...edge(96).reverse()]);
}
export function renderModel(page,{selected=-1,lang='zh',joints}={}){
  const raised=project;
  const hinged=(attr,value)=>{
    if(!joints)return '';
    joints.push({attr,value});return 'data-hinge=""';
  };
  const poly=(points,color,fn=project,attrs='')=>face(points.map(fn),color,attrs);
  const foldedFace=(points,color)=>poly(points,color,raised,hinged('points',fn=>asPoints(points.map(fn))));
  const floor=(x,z,w,d,y,color)=>poly([[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]],color);
  let body='<ellipse cx="4" cy="30" rx="197" ry="47" transform="rotate(9 4 30)" fill="url(#book-shadow)" stroke="none"/>'+
    floor(-196,-86,392,186,-9,'#8399ad');
  for(let i=0;i<5;i++)body+=floor(-192+i*.4,-84,385-i*.75,181+i*.6,-7+i*1.4,i%2?cream:'#ddd7c6');
  for(const [x,w,c] of [[-190,190,'#f1e9d8'],[0,190,'#f9f1e0']]){
    body+=floor(x,-86,w,181,0,c);
    const ruled=(xx,zz,ww,dd)=>poly([[xx,.2,zz],[xx+ww,.2,zz],[xx+ww,.2,zz+dd],[xx,.2,zz+dd]],'none',project,'stroke-width=".42" opacity=".47"');
    body+=ruled(x+5,-81,w-10,171);
    for(let i=0;i<8;i++)body+=ruled(x+9,-72+i*19,w-18,.1);
  }
  body+=poly([[-6,0,-86],[0,.4,-86],[0,.4,95],[-6,0,95]],'#8f8c7233',project,'stroke="none"');
  body+=poly([[155,-1,85],[169,-1,85],[169,-1,116],[161,-1,111],[155,-1,116]],peach);
  if(page===0||page===2){
    const x=page===0?44:-43,z=page===0?4:1;
    body+=floor(x,z,99,61,.4,'#e6c5a8')+floor(x+4,z+4,91,53,.6,'#f2dcca');
    for(let i=0;i<18;i++)body+=poly([[x+3+i*5.3,1,z+60],[x+3+i*5.3,1,z+64]],'none',project,'stroke="#a69381" stroke-width=".7"');
  }
  const key=[page,selected,lang].join('/');
  if(!sceneCache.has(key))sceneCache.set(key,partsOfScene(page,selected,lang));
  const objects=sceneCache.get(key);
  // Contact and projected shadows share the floor plane before any pop-ups are painted.
  for(const o of objects){
    if(o.type==='box')body+=poly([[o.x,.4,o.z],[o.x+o.w,.4,o.z],[o.x+o.w+o.h*.24,.4,o.z+o.d+o.h*.16],[o.x+o.h*.24,.4,o.z+o.d+o.h*.16]],'#53616c26',project,'stroke="none"');
    else if(o.type==='panel' && o.y>=65 && o.link===undefined){
      // Project the actual cut-paper silhouette along the light ray onto the page.
      const cast=(x,h,z)=>project([x+h*.14,.4,z+h*.19]);
      const a=cast(o.x,o.y,o.z), b=cast(o.x+(o.side==='front'?1:0),o.y,o.z+(o.side==='side'?1:o.slope||0)), c=cast(o.x,o.y-1,o.z);
      const matrix=[b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1],...a];
      const shadowArt=o.art.replaceAll('id="fold-','id="shade-fold-').replaceAll('url(#fold-','url(#shade-fold-');
      body+=`<g class="cast" opacity=".12" transform="matrix(${matrix.join(' ')})">${shadowArt}</g>`;
    }
  }
  // Fold-out gussets at the outer edges connect the standing sheets to the base.
  for(const x of [-161,page===3?31:103])body+=foldedFace([[x,0,-70],[x,62,-70],[x+27,0,-47]],'#c3d1d4');
  for(const o of objects){
    const {x,y,z,w,h,d,colors,art}=o;
    let g='';
    if(o.type==='panel'){
      // Map illustration coordinates onto a real vertical plane, including the fold angle.
      const matrix=fn=>{
        const origin=fn([x,y,z]),right=fn([x+(o.side==='front'?1:0),y,z+(o.side==='side'?1:o.slope||0)]),down=fn([x,y-1,z]);
        return `matrix(${[right[0]-origin[0],right[1]-origin[1],down[0]-origin[0],down[1]-origin[1],...origin].join(' ')})`;
      };
      g=`<g transform="${matrix(raised)}" ${hinged('transform',matrix)} ${o.pencil?'opacity=".64" stroke="#7b7d80"':''}>${art}</g>`;
    }else{
      g=foldedFace([[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d]],colors[0])+
        foldedFace([[x+w,y,z],[x+w,y+h,z],[x+w,y+h,z+d],[x+w,y,z+d]],colors[1])+
        foldedFace([[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]],colors[2]);
    }
    body+=o.link===undefined?g:`<a href="#/memory/study/${o.link+1}" tabindex="-1" aria-label="${books[o.link][lang]}">${g}</a>`;
  }
  body+='<polygon class="turning-leaf" fill="'+cream+'" points=""/>';
  const materials=`<defs><radialGradient id="book-shadow"><stop stop-color="#374054" stop-opacity=".25"/><stop offset=".7" stop-color="#4e5360" stop-opacity=".12"/><stop offset="1" stop-color="#5c626a" stop-opacity="0"/></radialGradient><filter id="ink-tooth" x="-5%" y="-6%" width="110%" height="112%">
    <feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="2" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale=".58" result="drawing"/>
    <feTurbulence type="fractalNoise" baseFrequency=".029" numOctaves="3" result="wash"/><feColorMatrix in="wash" type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".13"/></feComponentTransfer>
    <feComposite in2="drawing" operator="in"/><feBlend in2="drawing" mode="multiply"/></filter></defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-251 -218 512 323" stroke="${edge}" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${materials}<g class="model-ink">${body}</g></svg>`;
}

// Keep the ink drawings mounted. A moving fold changes coordinates, never the artwork.
export function paperTheatre(stage,lang){
  let key='',joints=[],leaf;
  return (page,{lift=1,turn=0,selected=-1}={})=>{
    const nextKey=page+'/'+selected;
    if(nextKey!==key){
      key=nextKey;joints=[];
      stage.innerHTML=renderModel(page,{lang,selected,joints});
      stage.querySelectorAll('[data-hinge]').forEach((el,i)=>joints[i].el=el);
      leaf=stage.querySelector('.turning-leaf');
    }
    const projection=foldProjection(lift);
    for(const joint of joints)joint.el.setAttribute(joint.attr,joint.value(projection));
    leaf.setAttribute('points',turn?curledLeaf(turn):'');
  };
}

