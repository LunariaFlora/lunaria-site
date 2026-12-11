import {site,sections,work,writing,books,bookStatus,places,childhoodWorlds} from '../../shared/content.js';
import './style.css';
import {pins,paintChart} from './chart.js';
import workArt from './art/work.png';
import writingArt from './art/writing.png';
import memoryArt from './art/memory.png';
import roverScreen from './art/desktop-rover.png';
import chipArt from './art/chip.png';
import gearArt from './art/gears.png';
import petArt from '../pet/assets/portrait.webp';
const images={work:workArt,writing:writingArt,memory:memoryArt};
const dict={
  os:['Archive OS','Archive OS'],desktop:['桌面','Desktop'],lang:['语言','Language'],draft:['简介草稿','Intro draft'],
  explore:['下滑进入记忆','Scroll to memory'],open:['打开','Open'],back:['返回桌面','Back to desktop'],
  shelf:['书架','Bookshelf'],map:['旅行地图桌','Map table'],door:['童年之门','Childhood door'],room:['记忆房间','Memory room'],
  folder:['文件夹','Folder'],project:['项目待补','Project pending'],essay:['文章待补','Essay pending'],
  choose:['点选房间里的物件','Select an object in the room'],quality:['像素大小','Pixel size'],
  close:['关闭窗口','Close window'],status:['阅读进度','Reading progress'],clear:['去过','Visited'],
  faded:['模糊的记忆','Faded memory'],uncertain:['还不确定','Uncertain'],shelfIndex:['查看书架','Browse shelf'],
  castle:['石拱窗下，一张长桌留给夜读的人。','A long table beneath a stone arch waits for a night reader.'],
  detective:['屋顶的天窗下摊着一张手绘街区图。','A hand-drawn street map lies beneath the attic skylight.'],
  noGL:['此设备可用下方目录浏览房间。','Explore this room using the directory below.'],
  roomLoading:['正在打开房间…','Opening room…'],pages:['阅读记录','Reading file'],previous:['上一本','Previous book'],next:['下一本','Next book'],
  object:['房间目录','Room directory'],files:['个文件','files'],projectType:['项目分类','Project type']
};
const app=document.querySelector('#app'),bar=document.querySelector('#bar');
const key='lunaria-a-language';
const readLang=()=>{try{return localStorage.getItem(key)}catch{return null}};
let lang=readLang()==='en'?'en':'zh',current='',dispose=null,observer=null,epoch=0;
const t=k=>dict[k][lang==='zh'?0:1],l=o=>o[lang];
const folder='<i class="folder" aria-hidden="true"></i>';
const star='<i class="spark" aria-hidden="true">✦</i>';
const safePaths=['work','writing','memory'];
const allPlaces=places.groups.flatMap(g=>g.items);
const link=(id='')=>'#/'+id;
function chrome(title){return `<span class="chrome">${folder}<b>${title}</b><i class="vents"></i><i class="win-mark" aria-hidden="true"></i></span>`}
function header(id){
  bar.innerHTML=`<div class="menubar"><a class="brand" href="#/"><i class="disk" aria-hidden="true"></i>${t('os')}</a><span class="menu-sep">/</span><a class="crumb" href="#/">${t('desktop')}</a>${id?`<span class="menu-sep">/</span><span class="crumb">${l(sections[id])}</span>`:''}<div class="locale" role="group" aria-label="${t('lang')}">${['zh','en'].map((s,i)=>`<button data-lang="${s}" lang="${s}" aria-pressed="${lang===s}">${i?'EN':'中文'}</button>`).join('')}</div></div>`;
}
function windowLink(id){
  const label=lang==='zh'?l(sections[id]):t('open');
  return `<a class="file-window ${id}" href="${link(id)}" aria-label="${l(sections[id])}">${chrome(id+'.dir')}<div class="thumb"><img src="${id==='work'?roverScreen:images[id]}" alt="">${id==='work'?'<i class="optic left"></i><i class="optic right"></i>':''}</div><span class="win-foot"><strong>${id.toUpperCase()}</strong><span>${label}<b aria-hidden="true">↗</b></span></span></a>`;
}
function desktop(){
  app.innerHTML=`<section class="desktop"><div class="desk-main"><div class="profile"><div class="profile-path"><i class="fileglyph"></i> ~/lunaria/profile.txt</div><h1>${site.handle}${star}</h1><div class="intro"><p>${l(site.intro)}</p>${site.intro.placeholder?`<small class="stamp">${t('draft')}</small>`:''}</div></div><nav class="stack">${safePaths.map(windowLink).join('')}</nav></div><div class="statusbar"><span class="statuspath"><i class="led"></i> ~/desktop</span><a href="#/memory"><span aria-hidden="true">↓</span> ${t('explore')}</a></div></section><a class="scroll-gate" href="#/memory">${folder} memory.exe ↓</a>`;
  const desk=app.querySelector('.desktop'),sensor=desk.querySelector('.work .thumb');
  if(matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
    desk.onpointermove=e=>{
      const r=sensor.getBoundingClientRect();
      sensor.style.setProperty('--look-x',Math.round(Math.max(-1,Math.min(1,(e.clientX-r.left-r.width*.43)/200))*3)+'px');
      sensor.style.setProperty('--look-y',Math.round(Math.max(-1,Math.min(1,(e.clientY-r.top-r.height*.28)/150))*2)+'px')
    };
    desk.onpointerleave=()=>{sensor.style.removeProperty('--look-x');sensor.style.removeProperty('--look-y')}
  }
  observer=new IntersectionObserver(([entry])=>{if(entry.intersectionRatio>.9&&window.scrollY>45){location.hash='/memory'}},{threshold:[.91]});
  observer.observe(document.querySelector('.scroll-gate'));
}
function pageHead(id,title,extension){return `<div class="pagehead"><div><div class="profile-path">${folder} ~/desktop/${id}.${extension}</div><h1>${title}</h1></div><a class="back" href="#/">← ${t('back')}</a></div>`}
function directory(id){
  const isWork=id==='work',rows=isWork?work:writing;
  const covers={w1:workArt,w2:chipArt,w3:gearArt,nuonota:petArt};
  const cards=rows.map(r=>{
    const frame=chrome(r.id+'.'+(isWork?'project':'txt'));
    const art=`<div class="record-art"><img src="${covers[r.id] || images[id]}" alt=""></div>`;
    if(r.href)return `<a class="record" href="${r.href}">${frame}${art}<div class="record-copy"><small>${l(r.kind)}</small><h2>${l(r.title)} ↗</h2><p>${l(r.summary)}</p></div></a>`;
    return `<article class="record">${frame}${art}<div class="record-copy${r.placeholder?' pending':''}"><h2>${isWork?l(r.kind):l(r.title)}</h2>${isWork?`<span class="${r.placeholder?'stamp':''}">${l(r.title)}</span>`:''}</div></article>`;
  });
  app.innerHTML=`<section class="page">${pageHead(id,l(sections[id]),'dir')}<div class="records">${cards.join('')}</div></section>`;
}
const memHref=s=>link('memory'+(s?'/'+s:''));
function room(){
  const version=epoch;
  app.innerHTML=`<section class="page room-page">${pageHead('memory',t('room'),'exe')}<div class="room-window">${chrome('memory.exe')}<div class="stage"><div id="viewport" aria-label="${t('room')}"></div><div class="stage-tools"><label>${t('quality')} <select id="pixels" aria-label="${t('quality')}"><option value="1">1×</option><option selected value="1.5">1.5×</option><option value="2.5">2.5×</option></select></label></div><span class="loading">${t('roomLoading')}</span></div><nav class="room-nav" aria-label="${t('object')}">${['shelf','map','door'].map((k,i)=>`<a href="${memHref(k)}"><span aria-hidden="true">${['▥','⌖','♜'][i]}</span> ${t(k)}</a>`).join('')}</nav><div class="room-foot"><i class="led"></i>${t('choose')}</div></div></section>`;
  import('./room.js').then(({mount})=>{
    if(epoch!==version)return;
    dispose=mount(document.querySelector('#viewport'),lang,id=>{location.hash=memHref(id)},document.querySelector('#pixels'));
    document.querySelector('.loading')?.remove();
  }).catch(()=>{if(epoch===version)document.querySelector('.loading').textContent=t('noGL')});
}
const napkin=(obj,idx,kind)=>`<a href="${memHref(kind+'-'+idx)}" class="file-row ${obj.faded?'faded':''}"><span>${obj.uncertain?'?':kind==='place'?'⌖':'▥'}</span> <span class="row-title">${l(obj)}</span>${kind==='book'?`<small>${l(bookStatus[obj.status])}</small>`:''} <b>›</b></a>`;
function detail(file){
  const existing=document.querySelector('dialog');
  if(!file){if(existing)existing.close();existing?.remove();return}
  let title,body,fileName=file+'.dir';
  if(file==='shelf'){title=t('shelf');body=books.map((b,i)=>napkin(b,i,'book')).join('')}
  else if(file==='map'){title=t('map');body=`<div class="atlas"><canvas width="640" height="400" aria-hidden="true"></canvas>${allPlaces.map((p,i)=>`<a class="pin ${p.faded?'faded':''} ${p.uncertain?'unsure':''}" style="left:${pins[i][0]/6.4}%;top:${pins[i][1]/4}%" href="${memHref('place-'+i)}" aria-label="${l(p)}" title="${l(p)}">${p.uncertain?'?':''}</a>`).join('')}</div><div class="map-key"><span>◌ ${t('faded')}</span><span>? ${t('uncertain')}</span></div><p>${l(places.note)}</p>`+places.groups.map(g=>`<h3>${l(g.name)}</h3>${g.items.map(p=>napkin(p,allPlaces.indexOf(p),'place')).join('')}`).join('')}
  else if(file==='door'){title=t('door');body=childhoodWorlds.map((w,i)=>`<a class="world-link" href="${memHref(w.id)}"><span class="world-pic world-${i}"></span>${l(w)} ↗</a>`).join('')}
  else if(childhoodWorlds.some(w=>w.id===file)){title=l(childhoodWorlds.find(w=>w.id===file));body=`<div class="world-pic large world-${file==='castle'?0:1}"></div><p>${t(file)}</p>`;fileName=file+'.room'}
  else if(/^book-[0-7]$/.test(file)){
    const i=Number(file.slice(5)),b=books[i];title=l(b);fileName=file+'.log';
    body=`<div class="book-plate"><div class="binding ${b.status}"><i></i><span>${title}</span><b aria-hidden="true">✧</b></div></div><div class="read-state"><span>${t('status')}</span><strong>${l(bookStatus[b.status])}</strong></div><div class="book-links"><a href="${memHref('book-'+((i+7)%8))}">← ${t('previous')}</a><a href="${memHref('book-'+((i+1)%8))}">${t('next')} →</a></div>`;
  }else if(/^place-\d+$/.test(file)&&allPlaces[Number(file.slice(6))]){
    const p=allPlaces[Number(file.slice(6))]; title=l(p);fileName=file+'.pin';
    body=`<div class="place-plate"><span class="${p.faded?'faded':''}">${p.uncertain?'?':'⌖'}</span></div><div class="read-state">${l(places.groups.find(g=>g.items.includes(p)).name)}<strong>${t(p.faded?'faded':p.uncertain?'uncertain':'clear')}</strong></div><p>${l(places.note)}</p><a class="back" href="${memHref('map')}">← ${t('map')}</a>`;
  }else return detail('');
  const dialog=existing??document.createElement('dialog');
  dialog.className='detail';
  dialog.setAttribute('aria-labelledby','detail-title');
  dialog.innerHTML=`<div class="dialogbar">${chrome(fileName)}<button id="close" aria-label="${t('close')}">×</button></div><div class="detail-body"><h2 id="detail-title">${title}</h2>${body}</div>`;
  const map=dialog.querySelector('.atlas canvas');if(map)paintChart(map.getContext('2d'),lang);
  if(!existing){
    app.append(dialog);
    dialog.addEventListener('cancel',e=>{e.preventDefault();location.hash=memHref('')});
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)location.hash=memHref('')}});
    dialog.showModal();
  }
  dialog.querySelector('#close').onclick=()=>{location.hash=memHref('')};
  dialog.querySelector('#close').focus({preventScroll:true});
}
function render(){
  const [path,qs]=location.hash.slice(1).split('?');
  const override=new URLSearchParams(qs).get('lang')??new URLSearchParams(location.search).get('lang');
  if(['en','zh'].includes(override))lang=override;
  try{localStorage.setItem(key,lang)}catch{}
  const [,raw,file]=path.split('/');
  const id=safePaths.includes(raw)?raw:'',signature=id+'|'+lang;
  if(signature!==current){
    epoch++;dispose?.();dispose=null;observer?.disconnect();
    current=signature;document.documentElement.lang=lang==='zh'?'zh-CN':'en';header(id);
    document.title=(id?l(sections[id])+' · ':'')+site.handle+' · Archive OS';
    if(id==='memory')room();else if(id)directory(id);else desktop();
    window.scrollTo(0,0);
  }
  if(id==='memory')detail(file);
}
bar.addEventListener('click',e=>{const s=e.target.closest('[data-lang]')?.dataset.lang;if(!s)return;
  lang=s;const url=new URL(location.href);url.searchParams.delete('lang');
  const [p,q]=url.hash.split('?');const params=new URLSearchParams(q);params.delete('lang');url.hash=(p||'#/')+(params.size?'?'+params:'');
  history.replaceState(null,'',url);render();bar.querySelector('[data-lang="'+s+'"]').focus()
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',render);render();
