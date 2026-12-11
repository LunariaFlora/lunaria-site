import './style.css';
import {site,sections,work,writing,books,bookStatus,places,childhoodWorlds} from '../../shared/content.js';
import {copy,ids,folios} from './catalog.js';

const app=document.querySelector('#app');
const images=import.meta.glob('./assets/*.webp',{eager:true,query:'?url',import:'default'});
const image=id=>images['./assets/'+id+'.webp'];
let lang, active, view, observer, renderToken=0;
const local=(k)=>copy[k][lang==='en'?1:0];
const tr=o=>o[lang];
const n=i=>String(i+1).padStart(2,'0');
const seedMark='<svg viewBox="0 0 40 44" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.15"><path d="M9 40Q24 30 26 4M16 33Q9 27 5 18M20 25Q28 22 35 13"/><path d="M25 18C15 10 23 2 27 1C32 8 33 14 25 18ZM15 32C5 32 1 24 2 17C10 16 18 23 15 32ZM22 25C23 16 30 11 38 11C38 19 32 26 22 25Z"/><path d="M25 17L27 4M14 31L4 19M24 24L36 13"/></svg>';
function header(section=''){
  return '<header><div class="head-inner"><a class="brand" href="#/" aria-label="'+site.handle+'">'+seedMark+'<span>'+site.handle+'</span></a>'+
   (section?'<nav class="top-nav">'+Object.keys(sections).map(k=>'<a href="#/'+k+'" '+(k===section?'aria-current="page"':'')+'>'+tr(sections[k])+'</a>').join('')+'</nav>':'')+
   '<div class="languages" role="group" aria-label="'+local('language')+'">'+['zh','en'].map((l,i)=>'<button data-lang="'+l+'" lang="'+l+'" aria-pressed="'+(lang===l)+'">'+copy.languageNames[i]+'</button>').join('<i>/</i>')+'</div></div></header>';
}
function home(){
  const intro=tr(site.intro);
  const lines=lang==='zh'?intro.match(/^(.+?，)(.+?AI) (.+)$/u):intro.match(/^(.+?\.) (.+?AI) (.+)$/);
  return '<div class="cover">'+header()+'<main class="cover-main"><div class="hero"><div class="lead"><div class="draft"><i></i>'+local('draft')+'</div><h1>'+
    (lines?lines.slice(1).map((line,i)=>'<span class="line-'+i+'">'+line.replace('AI','<em>AI</em>')+'</span>').join(' '):intro)+'</h1></div>'+
    '<a href="#/memory/land" class="print"><div class="print-art"><img src="'+image('engraving')+'" alt=""></div><div class="legend"><i>Fig. II</i><span>'+local('illustration')+'</span></div></a></div>'+
    '<nav class="entries">'+Object.keys(sections).map((k,i)=>'<a href="#/'+k+'"><span class="entry-index">'+folios[i]+'.</span><span class="entry-text"><strong>'+tr(sections[k])+'</strong><small>'+local(k+'Entry')+'</small></span><span class="arrow">↗</span></a>').join('')+'</nav></main></div>';
}
function heading(section,title){
  return '<div class="page-head"><div class="breadcrumb"><a href="#/">'+local('home')+'</a><b>/</b>'+tr(sections[section])+'</div><h1>'+local(title)+'</h1></div>';
}
function surface(id,detail=false){
  return '<div class="surface '+(detail?'closeup':'')+'" data-model="'+id+'"><img loading="lazy" class="poster" src="'+image(id)+'" alt=""><div class="webgl" aria-hidden="true"></div></div>';
}
function spin(){return '<button class="turn" data-turn aria-label="'+local('turn')+'" title="'+local('turn')+'">⟳</button>'}
function strip(id){
  return '<nav class="strip" aria-label="'+local('collection')+'">'+ids.map((key,i)=>'<a href="#/memory?block='+key+'" '+(key===id?'aria-current="true"':'')+'><img loading="lazy" src="'+image(key)+'" alt=""><span><i>'+folios[i]+'.</i> '+local(key+'Short')+'</span></a>').join('')+'</nav>';
}
function memoryGallery(id,below=false){
  const i=ids.indexOf(id),tag=below?'h2':'h1';
  return '<section class="gallery wrap">'+(below?'<div class="page-head"><'+tag+'>'+local('memory')+'</'+tag+'></div>':heading('memory','memory'))+
    '<div class="gallery-plate"><div class="plate-caption"><i>Fig. '+folios[i]+'</i><h2>'+local(id)+'</h2><p>'+local(id+'Desc')+'</p><a class="read" href="#/memory/'+id+'">'+local('open')+' <b>↗</b></a></div>'+
    '<div class="model-side">'+surface(id)+'<a class="hotspot" href="#/memory/'+id+'" aria-label="'+local('detail')+'"></a></div>'+
    '<div class="plate-controls"><span>'+local('swipe')+'</span><button data-step="-1" aria-label="'+local('prev')+'">←</button><button data-step="1" aria-label="'+local('next')+'">→</button>'+spin()+'</div></div>'+
    strip(id)+'</section>';
}
function notes(id){
  if(id==='study')return '<ol class="books">'+books.map((book,i)=>'<li><i>'+n(i)+'</i><span>'+tr(book)+'</span><small class="status s-'+book.status+'">'+tr(bookStatus[book.status])+'</small></li>').join('')+'</ol>';
  if(id==='castle')return childhoodWorlds.map((world,i)=>'<div class="world"><i>'+folios[i]+'.</i><h3>'+tr(world)+'</h3><p>'+local(i?'detectiveNote':'castleNote')+'</p></div>').join('');
  const groups=id==='land'?[places.groups[2]]:places.groups.filter((_,i)=>i!==2);
  return '<p class="travelnote">'+tr(places.note)+'</p>'+groups.map(g=>(groups.length>1?'<h3 class="place-group">'+tr(g.name)+'</h3>':'')+'<ul class="places">'+g.items.map(p=>'<li class="'+(p.faded?'faded':p.uncertain?'uncertain':'')+'">'+tr(p)+(p.faded||p.uncertain?'<small>'+local(p.faded?'haze':'unsure')+'</small>':'')+'</li>').join('')+'</ul>').join('');
}
function detailPage(id){
  const i=ids.indexOf(id);
  return '<main class="wrap detail"><a class="back" href="#/memory?block='+id+'">← '+local('back')+'</a><div class="spread"><div class="detail-image"><div class="plate-label"><i>Fig. '+folios[i]+'</i><span>'+local('memory')+'</span></div>'+surface(id,true)+'<div class="rotation"><span>'+local('turnHint')+'</span>'+spin()+'</div></div><article class="folio"><div class="folio-type">'+local(id==='study'?'reading':id==='castle'?'worlds':'travel')+'</div><h1>'+local(id)+'</h1>'+notes(id)+'</article></div></main>';
}
function workPage(){
  const cards=work.map((p,i)=>p.href
    ? `<a class="project" href="${p.href}"><i>${n(i)}</i><div><small>${tr(p.kind)}</small><h2>${tr(p.title)} ↗</h2><p>${tr(p.summary)}</p></div></a>`
    : `<article class="project"><i>${n(i)}</i><div><h2>${tr(p.kind)}</h2><span class="pending">${tr(p.title)}</span></div></article>`);
  return '<main class="wrap">'+heading('work','work')+'<div class="work-spread"><figure class="work-plate"><div class="plate-label"><i>Fig. W</i><span>'+local('robot')+'</span></div>'+surface('work',true)+'<figcaption>'+local('robotCaption')+spin()+'</figcaption></figure><div class="project-list">'+cards.join('')+'</div></div></main>';
}
function writingPage(){return '<main class="wrap">'+heading('writing','writing')+writing.map((w,i)=>'<article class="writing-row"><i>'+folios[i]+'.</i><h2>'+tr(w.title)+'</h2><span class="pending">'+local('essay')+'</span></article>').join('')+'</main>'}
function change(delta){const i=(ids.indexOf(active.id)+delta+ids.length)%ids.length;location.hash='/memory?block='+ids[i]}
async function render(){
  const token=++renderToken;observer?.disconnect();view?.dispose();view=null;
  const [path,query='']=location.hash.slice(1).split('?');
  const params=new URLSearchParams(query);
  const requested=params.get('lang')||new URLSearchParams(location.search).get('lang');
  if(['zh','en'].includes(requested))localStorage.setItem('lunaria-b-lang',requested);
  lang=localStorage.getItem('lunaria-b-lang')==='en'?'en':'zh';
  document.documentElement.lang=lang==='en'?'en':'zh-CN';
  const [route,sub]=(path||'/').split('/').filter(Boolean),section=Object.hasOwn(sections,route)?route:'';
  const isDetail=section==='memory'&&ids.includes(sub);
  const id=(isDetail?sub:ids.includes(params.get('block'))?params.get('block'):'study');
  const previous=active;
  active={section,id,isDetail};
  document.title=(section?tr(sections[section])+' · ':'')+site.handle;
  app.innerHTML=section?header(section)+(section==='work'?workPage():section==='writing'?writingPage():isDetail?detailPage(id):'<main>'+memoryGallery(id)+'</main>'):home()+memoryGallery(id,true);
  if(previous?.section==='memory'&&section==='memory'&&!isDetail&&!previous.isDetail&&previous.id!==id&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const direction=((ids.indexOf(id)-ids.indexOf(previous.id)+4)%4)===3?-1:1;
    app.querySelector('.model-side').animate([{opacity:.5,transform:'translateX('+direction*36+'px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
  }
  window.scrollTo(0,0);
  const host=app.querySelector('.webgl');if(!host)return;
  const start=async()=>{
    try{
      const {mount}=await import('./viewer.js');
      if(token!==renderToken)return;
      view=mount(host,host.parentElement.dataset.model,{detail:isDetail});host.parentElement.classList.add('ready');
    }catch(err){
      if(token!==renderToken)return;
      app.querySelectorAll('[data-turn]').forEach(btn=>btn.hidden=true);
      app.querySelectorAll('.rotation span').forEach(el=>el.textContent=local('fixed'));
    }
  };
  if(!section){observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){observer.disconnect();start()}});observer.observe(host)}
  else start();
}
app.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button)return;
  if(button.dataset.lang){
    const l=button.dataset.lang;localStorage.setItem('lunaria-b-lang',l);
    const url=new URL(location.href);url.searchParams.delete('lang');
    const [p,q]=url.hash.split('?'),params=new URLSearchParams(q);params.delete('lang');url.hash=p+(params.size?'?'+params:'');
    history.replaceState(null,'',url);render();app.querySelector('[data-lang="'+l+'"]')?.focus({preventScroll:true});
  }else if(button.hasAttribute('data-turn'))view?.turn(Math.PI/7);
  else if(button.dataset.step)change(+button.dataset.step);
});
let drag=null,ignoreUntil=0;
app.addEventListener('pointerdown',e=>{
 ignoreUntil=0;
 const area=e.target.closest('.model-side,.detail-image .surface,.work-plate .surface,.strip');if(!area||e.button!==0)return;
 drag={x:e.clientX,y:e.clientY,last:e.clientX,id:e.pointerId,area,browse:area.matches('.model-side,.strip')};
});
window.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(!drag.browse&&Math.abs(e.clientX-drag.x)>3){view?.turn((drag.last-e.clientX)*.009);drag.last=e.clientX}
});
window.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(drag.browse&&Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)){
   ignoreUntil=performance.now()+300;change(dx<0?1:-1);
 }else if(e.pointerType==='touch'&&drag.area.matches('.model-side')&&Math.hypot(dx,dy)<8){
   location.hash='/memory/'+active.id;
 }
 drag=null;
});
window.addEventListener('pointercancel',()=>drag=null);
app.addEventListener('dragstart',e=>{if(e.target.closest('.model-side,.strip'))e.preventDefault()});
app.addEventListener('click',e=>{if(e.detail>0&&performance.now()<ignoreUntil){e.preventDefault();e.stopPropagation()}},true);
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(active.section==='memory'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const dir=e.key==='ArrowRight'?1:-1;if(active.isDetail)view?.turn(dir*.25);else change(dir)}
 if(active.isDetail&&e.key==='Escape')location.hash='/memory?block='+active.id;
});
window.addEventListener('hashchange',render);
render();
