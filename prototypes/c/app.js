import {site, sections, work, writing} from '../../shared/content.js';
import {hero, mark, sketch, svg, path} from './ink.js';

const ui = {
  notebook:['私人手账','Personal notebook'], cover:['回到扉页','Back to cover'],
  draft:['草稿','Draft'], pending:['待补','Pending'], work:['工作手记','Work journal'],
  writing:['文字手记','Writing journal'], memory:['记忆立体书','Memory book'],
  language:['切换到英文','Switch to Chinese'], langs:['中','EN'],
  index:['手账目录','Notebook index'], workDesc:['机器人与项目','Robots & projects'],
  writingDesc:['文章与随笔','Essays & notes'], memoryDesc:['翻开立体书','Open the pop-up book']
};
const app = document.querySelector('#app');
let cleanup, renderId=0;
function hashParts(){
  const [route, query=''] = location.hash.slice(1).split('?');
  return {parts:(route || '/').split('/').filter(Boolean), params:new URLSearchParams(query)};
}
function language() {
  const override = hashParts().params.get('lang') || new URLSearchParams(location.search).get('lang');
  return (override || localStorage.getItem('lunaria-c-lang')) === 'en' ? 'en' : 'zh';
}
const arrow = svg('0 0 30 24',path('M4 13Q14 12 25 11M19 5L26 11 20 18'));
const under = svg('0 0 285 23',path('M5 14Q105 -1 278 8L273 13Q111 8 5 19Z','#e8ba99','stroke="none"')+path('M30 19Q136 9 240 15','none','stroke-width="1.3"'));
function header(home, t, lang) {
  return `<header><a class="brand" href="#/" aria-label="${t('cover')}">${mark}<span><i>${site.handle}</i><b>/</b>${t('notebook')}</span></a>
  <button class="language" aria-label="${t('language')}"><span class="${lang==='zh'?'chosen':''}" lang="zh">${ui.langs[0]}</span><span class="${lang==='en'?'chosen':''}" lang="en">${ui.langs[1]}</span></button></header>
  ${home?'':`<a class="back" href="#/">← &nbsp;${t('cover')}</a>`}`;
}
function cover(lang,t){
  return `<main class="cover"><section class="titlepage"><div class="signature"><h1>${site.handle}${under}</h1>
  <p class="intro">${site.intro[lang]} <small class="draft">${t('draft')}</small></p></div>
  <div class="stilllife">${hero()}</div></section>
  <nav class="tabs" aria-label="${t('index')}">${Object.keys(sections).map(k=>`<a class="tab ${k}" href="#/${k}"><span class="tape"></span><span class="icon">${sketch(k)}</span><span class="tabtext"><strong>${sections[k][lang]}</strong><small>${t(k+'Desc')}</small></span>${arrow}</a>`).join('')}</nav></main>`;
}
function ledger(route,lang,t){
  const items=route==='work'?work:writing;
  const cards=items.map((item,i)=>{
    const number=`<span class="serial">${String(i+1).padStart(2,'0')}</span>`;
    if(item.href)return `<a class="project" href="${item.href}">${number}<div><small>${item.kind[lang]}</small><h2>${item.title[lang]} ↗</h2><p>${item.summary[lang]}</p></div></a>`;
    return `<article class="project">${number}<div><h2>${item.kind?.[lang] || sections.writing[lang]}</h2><p>${item.title[lang]}</p></div>${item.placeholder?`<small class="draft">${t('pending')}</small>`:''}</article>`;
  });
  return `<main class="ledger"><div class="ledgerhead">${sketch(route)}<h1>${t(route)}</h1></div><div class="project-list">${cards.join('')}</div></main>`;
}
document.addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.classList.add('keyboard-nav')});
document.addEventListener('pointerdown',()=>document.documentElement.classList.remove('keyboard-nav'));
let touchStart;
document.addEventListener('pointerdown',e=>{touchStart = [e.clientX,e.clientY]});
document.addEventListener('pointerup',e=>{
  if(!touchStart || hashParts().parts.length) return;
  const dx=e.clientX-touchStart[0], dy=e.clientY-touchStart[1]; touchStart=null;
  if(dx>70 && dx>2*Math.abs(dy)) location.hash='/memory';
});
document.addEventListener('pointercancel',()=>touchStart=null);
let lastKey='';
async function render(){
  const {parts,params} = hashParts();
  // Canonicalize the shareable hash spelling so internal links inherit the override.
  if(['en','zh'].includes(params.get('lang'))){
    const url=new URL(location.href);
    url.searchParams.set('lang',params.get('lang'));
    params.delete('lang');url.hash='/'+parts.join('/')+(params.size?'?'+params:'');
    history.replaceState(null,'',url);
  }
  const route=Object.hasOwn(sections,parts[0])?parts[0]:'';
  const lang=language(), t=k=>ui[k][lang==='en'?1:0];
  const key=route+'/'+lang;
  if(lastKey===key && route==='memory' && cleanup){cleanup.update(parts);return}
  const id=++renderId;
  cleanup?.dispose(); cleanup=null; lastKey=key;
  document.documentElement.lang=lang==='en'?'en':'zh-CN';
  document.title=route?`${t(route)} · ${site.handle}`:site.handle;
  app.innerHTML=`<div class="sheet ${route||'home-sheet'}">${header(!route,t,lang)}${!route?cover(lang,t):route==='memory'?'<main id="memory"></main>':ledger(route,lang,t)}<div class="fold" aria-hidden="true"></div></div>`;
  window.scrollTo(0,0);
  app.querySelector('.language').onclick=()=>{
    const next=lang==='en'?'zh':'en';
    localStorage.setItem('lunaria-c-lang',next);
    const url=new URL(location.href);
    url.searchParams.delete('lang'); params.delete('lang');
    url.hash='/'+parts.join('/')+(params.size?'?'+params:'');
    history.replaceState(null,'',url); render();
  };
  if(route==='memory'){
    const {mount}=await import('./memory.js');
    if(id===renderId) cleanup=mount(app.querySelector('#memory'),lang,parts);
  }
}
window.addEventListener('hashchange',render); render();

