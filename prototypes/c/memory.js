import './memory.css';
import {books, bookStatus, places, childhoodWorlds} from '../../shared/content.js';
import {paperTheatre} from './model.js';
import {sketch} from './ink.js';

const pages=['study','journeys','castle','attic'];
const words={
  book:['记忆立体书','Memory book'], study:['书房','The study'], journeys:['旅途','Journeys'], castle:['古堡书库','Castle library'], attic:['侦探阁楼','Detective’s attic'],
  turn:['翻页','Turn the page'], prev:['上一页','Previous page'], next:['下一页','Next page'], shelf:['架上的八本书','Eight books on the shelf'],
  pull:['书脊抽得越远，读得越多。','The further a spine slides out, the more I’ve read.'], details:['阅读记录','Reading note'], return:['放回书架','Return to shelf'],
  finished:['读完','Finished'], half:['读到一半','Halfway'], started:['刚开始','Started'], preface:['只读前言','Preface only'],
  places:['沿途地标','Map pins'], margin:['页边地名','More places in the margin'], faded:['儿时印象','Childhood memory'], uncertain:['待确认','Uncertain'],
  castleNote:['尖拱窗下摊着一本书。一架窄梯，靠在高高的书墙边。','A book lies open beneath pointed windows. A narrow ladder leans against the shelves.'],
  atticNote:['斜屋顶下，一盏折臂灯照着放大镜。线索钉在墙上，旅行箱搁在桌边。','Under the pitched roof, a lamp lights a magnifying glass. Clues are pinned to the wall, a suitcase beside the desk.'],
  homage:['童年故事 · 原创纸景','Childhood stories · Original paper scene'], status:['阅读进度','Reading progress'], pins:['地标','Pin'], leaf:['书页目录','Book contents'],
  turnHint:['拖动书页或使用箭头','Drag the page or use the arrows']
};
const flat=places.groups.flatMap(g=>g.items), pins=[12,10,11,17,2,16];
const statuses={read:'finished',half:'half',started:'started',preface:'preface'};
export function mount(root,lang,parts){
  const t=k=>words[k][lang==='en'?1:0];
  let current=-1,selected=-1,frame=0,drag,token=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  root.innerHTML=`<div class="memory-head"><h1 class="memory-title">${t('book')}</h1><nav class="chapters" aria-label="${t('leaf')}">${pages.map((key,i)=>`<a href="#/memory/${key}"><i>${['I','II','III','IV'][i]}</i> ${t(key)}</a>`).join('')}</nav></div>
    <div class="spread"><section class="theatre"><div class="stage"></div><div class="controls"><button aria-label="${t('prev')}">←</button><div><b id="caption"></b><small>${t('turnHint')}</small></div><button aria-label="${t('next')}">→</button></div></section><aside class="margin"></aside></div>`;
  const stage=root.querySelector('.stage'),margin=root.querySelector('.margin');
  const go=delta=>{location.hash='/memory/'+pages[(current+delta+4)%4]};
  const buttons=root.querySelectorAll('.controls button');
  buttons[0].onclick=()=>go(-1);buttons[1].onclick=()=>go(1);
  function key(e){
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(e.key==='ArrowRight'?1:-1)}
    if(e.key==='Escape'&&selected>=0)location.hash='/memory/study';
  }
  document.addEventListener('keydown',key);
  stage.onpointerdown=e=>{if(e.button===0)drag=[e.clientX,e.clientY]};
  stage.onpointermove=e=>{
    if(!drag||reduce.matches)return;
    const dx=e.clientX-drag[0], dy=e.clientY-drag[1];
    if(Math.abs(dx)<12 || Math.abs(dx)<1.4*Math.abs(dy))return;
    stage.setPointerCapture(e.pointerId);
    cancelAnimationFrame(frame);stage.classList.add('moving');
    const bend=Math.min(.32,Math.abs(dx)/stage.clientWidth*.7);
    frame=requestAnimationFrame(()=>draw(current,{lift:1-bend*1.8,turn:dx<0?bend:1-bend}));
  };
  let suppress=false;
  stage.onpointerup=e=>{
    if(!drag)return;
    const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=null;
    if(Math.abs(dx)>36 && Math.abs(dx)>Math.abs(dy)*1.4){
      suppress=true;go(dx<0?1:-1);setTimeout(()=>suppress=false,0);
    }else if(stage.classList.contains('moving')){cancelAnimationFrame(frame);stage.classList.remove('moving');draw(current)}
  };
  stage.onpointercancel=()=>{drag=null;cancelAnimationFrame(frame);stage.classList.remove('moving');draw(current)};
  stage.addEventListener('click',e=>{if(suppress)e.preventDefault()},true);
  function info(){
    if(current===0){
      if(selected>=0){
        const b=books[selected];
        const height={read:100,half:50,started:16,preface:7}[b.status];
        return `<div class="reading-slip"><span class="slip-label">${t('details')} · ${String(selected+1).padStart(2,'0')} / 08</span><h2>${b[lang]}</h2><div class="progress-line"><i style="width:${height}%"></i></div><p>${bookStatus[b.status][lang]}</p><a class="return" href="#/memory/study">← ${t('return')}</a></div>`;
      }
      return `<h2>${t('shelf')}</h2><p class="margin-note">${t('pull')}</p><div class="shelf-index">${books.map((b,i)=>`<a href="#/memory/study/${i+1}"><i>${i+1}</i><span>${b[lang]}</span><small>${t(statuses[b.status])}</small></a>`).join('')}</div>`;
    }
    if(current===1){
      return `<h2>${t('places')}</h2><p class="margin-note">${places.note[lang]}</p><ol class="pins">${pins.map((n,i)=>`<li class="${flat[n].faded?'faded':''}"><i>${String(i+1).padStart(2,'0')}</i>${flat[n][lang]} ${flat[n].faded?`<small>${t('faded')}</small>`:''}</li>`).join('')}</ol><details><summary>${t('margin')}</summary>${places.groups.map(g=>`<h3>${g.name[lang]}</h3><p>${g.items.filter(p=>!pins.includes(flat.indexOf(p))).map(p=>`<span class="${p.uncertain?'uncertain':''}">${p[lang]}${p.uncertain?' ? · '+t('uncertain'):''}</span>`).join(' / ')}</p>`).join('')}</details>`;
    }
    return `<div class="story"><span class="slip-label">${t('homage')}</span><h2>${childhoodWorlds[current-2][lang]}</h2><p>${t(current===2?'castleNote':'atticNote')}</p><div class="story-mark">${sketch(current===2?'writing':'memory')}</div></div>`;
  }
  const positionScene=paperTheatre(stage,lang);
  function draw(page,options={}) {positionScene(page,{selected,...options});}
  function update(route){
    const previous=current,oldSelected=selected;
    current=Math.max(0,pages.indexOf(route[1]));
    const number=Number(route[2]);
    selected=current===0&&Number.isInteger(number)&&number>=1&&number<=books.length?number-1:-1;
    margin.innerHTML=info();
    root.querySelectorAll('.chapters a').forEach((a,i)=>i===current?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    root.querySelector('#caption').textContent=`${String(current+1).padStart(2,'0')} / 04　${t(pages[current])}`;
    cancelAnimationFrame(frame);stage.classList.remove('moving');const id=++token;
    if(previous===current||reduce.matches){
      draw(current);
      if(previous===current && oldSelected!==selected){
        const focusTarget=selected>=0?margin.querySelector('.return'):margin.querySelectorAll('.shelf-index a')[oldSelected];
        if(document.documentElement.classList.contains('keyboard-nav'))focusTarget?.focus({preventScroll:true});
        if(selected>=0 && margin.getBoundingClientRect().top<0)margin.scrollIntoView({block:'start'});
      }
      return;
    }
    const start=performance.now(),duration=previous<0?520:640,reverse=(current-previous+4)%4===3;
    stage.classList.add('moving');
    const step=now=>{
      if(id!==token)return;
      const u=Math.min(1,(now-start)/duration);
      if(u===1){draw(current);stage.classList.remove('moving');return}
      const changing=previous>=0;
      const v=changing?Math.max(0,(u-.43)/.57):u;
      const open=1-Math.exp(-5*v)*Math.cos(5*v);
      draw(changing&&u<.43?previous:current,{lift:changing&&u<.43?1-u/.45:open,turn:changing?(reverse?1-u:u):0});
      frame=requestAnimationFrame(step);
    };
    frame=requestAnimationFrame(step);
  }
  update(parts);
  return {update,dispose(){token++;cancelAnimationFrame(frame);document.removeEventListener('keydown',key)}};
}

