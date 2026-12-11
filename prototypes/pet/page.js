import {mountPet} from './pet.js';
import {makeTrace} from './trace.js';

const words = {
  zh: {
    waiting:'等待拖动', dragging:'拖动中', settling:'余摆', held:'上一次拖动', paused:'已暂停',
    touchHint:'用手指拖动月灵，再突然换向。轻点它会鞠躬。',
    collection:'桌宠', title:'努昂诺塔', subtitle:'Nuonota Pet', power:'30 fps 省电',
    happy:'鞠躬', turn:'侧目', spin:'轻旋一周', hint:'指针靠近时，月灵会转头。拖动它，再试着突然换向。',
    intro:'努昂诺塔是 Windows 桌宠的网页移植。原版是一个可离线运行的 .NET 单文件程序。',
    motion:'它是怎么动的', mechanism:'身体先动，两侧长片和身后的两条光带随后跟上。平移速度、加速度和转向角速度共同驱动六段阻尼，越靠近末端，转向越迟。',
    gather:'光带先向内收拢，再一起向后偏移。即使已经收拢，松手时仍能看见末端的余摆。',
    angle:'弯曲角度', root:'根段', tip:'末段', plotNote:'水平拖动后松手，可以看到末段越过零线，再慢慢收稳。',
    drawings:'两种画法', sprites:'精灵图', atlas:'原版图集有 73 格，通过切换画格来变换姿态。',
    rig:'骨骼模型', bones:'3D 版用 47 根骨骼带动模型，转身时可以看见背后的月牙。',
    credit:'模型与贴图归原作者所有，来自 The Spriters Resource 公开归档。归档没有动画片段，桌宠动作依据游戏录像逐帧观察后重新编排。',
    repo:'GitHub 仓库', error:'互动场景未能加载。请检查网络连接和浏览器的 WebGL 支持。', retry:'重新加载'
  },
  en: {
    waiting:'Awaiting drag', dragging:'Dragging', settling:'Settling', held:'Last drag', paused:'Paused',
    touchHint:'Drag with a finger, then change direction. Tap for a bow.',
    collection:'Desktop pets', title:'Nuonota', subtitle:'努昂诺塔', power:'30 fps saver',
    happy:'Bow', turn:'Glance', spin:'Light spin', hint:'Move your pointer to catch its eye. Drag, then change direction.',
    intro:'Nuonota brings a Windows desktop pet to the web. The original runs offline as a single .NET executable.',
    motion:'How it moves', mechanism:'The body leads. The long side panels and two rear ribbons follow in six damped segments. Their motion depends on speed, acceleration and how fast the body turns. The tips are the last to change direction.',
    gather:'The ribbons gather inward first, then receive the same trailing offset. Release the spirit and the gathered tips still swing back.',
    angle:'Bend angle', root:'Root', tip:'Tip', plotNote:'Drag sideways and release. Watch the tip swing past zero as it settles.',
    drawings:'Two ways to draw it', sprites:'Sprite atlas', atlas:'The original cycles through poses from a 73-cell sprite sheet.',
    rig:'Skeletal model', bones:'In 3D, 47 bones carry the mesh through a full turn, revealing the crescent at its back.',
    credit:'The model and textures belong to their original creators and come from the public archive at The Spriters Resource. The archive contains no animation clips. The pet’s movements were choreographed from frame-by-frame observation of gameplay recordings.',
    repo:'GitHub repository', error:'The interactive scene could not load. Check your connection and browser support for WebGL.', retry:'Try again'
  }
};
const $ = selector => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const override = params.get('lang') || new URLSearchParams(location.hash.split('?')[1]).get('lang');
let lang = (override || localStorage.getItem('nuonota.lang')) === 'en' ? 'en' : 'zh';
if (override) localStorage.setItem('nuonota.lang', lang);
function translate() {
  const w = words[lang];
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  document.title = w.title + ' · Lunaria';
  document.querySelectorAll('[data-key]').forEach(el => el.textContent = w[el.dataset.key]);
  if (matchMedia('(pointer: coarse)').matches) $('.caption').textContent = w.touchHint;
  $('#stage canvas')?.setAttribute('aria-label', w.title + ' · ' + w.hint);
  for (const id of ['en','zh']) $('#'+id).setAttribute('aria-pressed', String(lang === id));
}
for (const id of ['en','zh']) $('#'+id).onclick = () => {
  lang = id;
  localStorage.setItem('nuonota.lang', id);
  if (override) {
    const url = new URL(location.href);
    url.searchParams.set('lang', id);
    history.replaceState(null, '', url);
  }
  translate();
};
const power = $('#power');
power.checked = localStorage.getItem('nuonota.fps') === '30';
const manual = params.get('capture') === '1';
const traceState = $('.trace-state');
const trace = makeTrace($('#trace'), key => {
  if (traceState.dataset.key === key) return;
  traceState.dataset.key = key;
  traceState.textContent = words[lang][key];
});
const floor = $('.floor'), dome = $('.dome');
let shadowX, shadowY;
function posterPainted() {
  const decoded = $('#poster img').decode().catch(() => {});
  if (!window.PerformanceObserver?.supportedEntryTypes?.includes('paint') ||
      performance.getEntriesByName('first-contentful-paint').length) return decoded;
  const painted = new Promise(resolve => {
    const observer = new PerformanceObserver(list => {
      if (!list.getEntriesByName('first-contentful-paint').length) return;
      observer.disconnect();
      resolve();
    });
    observer.observe({type:'paint', buffered:true});
  });
  return Promise.all([decoded, painted]);
}
const pet = mountPet($('#stage'), {
  manual, load:'idle', idleAfter:posterPainted(), fps:power.checked ? 30 : 60,
  onReady() {
    $('#poster').hidden = true;
    $('#error').hidden = true;
    document.body.dataset.ready = 'true';
  },
  onFrame(m) {
    if (m.x !== shadowX || m.y !== shadowY) {
      floor.style.transform = 'translate('+m.x+'px,'+m.y+'px)';
      dome.style.transform = 'translate('+m.x*.28+'px,'+m.y*.2+'px)';
      shadowX = m.x;
      shadowY = m.y;
    }
    trace(m);
    if (manual) window.petSample = {x:m.x,speed:m.speed,yaw:m.yaw,bend:[...m.chain.bend.value],twist:[...m.chain.twist.value],depth:[...m.chain.depth.value]};
  },
  onError(e) {console.warn(e); $('#error').hidden = false;}
});
power.onchange = () => {
  localStorage.setItem('nuonota.fps', power.checked ? '30' : '60');
  pet.setFPS(power.checked ? 30 : 60);
};
$('#retry').onclick = () => pet.activate();
document.querySelectorAll('[data-act]').forEach(b => b.onclick = () => pet.play(b.dataset.act));
translate();
if (manual) {window.petStep = dt => pet.step(dt); pet.activate();}
else if (params.has('live')) pet.activate();
