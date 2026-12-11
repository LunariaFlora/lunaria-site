import { Motion } from './motion.js';

// The host supplies a sized container. No globals, CSS imports or site router required.
export function mountPet(container, options = {}) {
  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {display:'block',width:'100%',height:'100%',touchAction:'none',cursor:'grab'});
  canvas.setAttribute('aria-label',options.label || 'Nuonota Pet');
  canvas.tabIndex=0;
  container.append(canvas);
  const listeners = new AbortController();
  const {signal}=listeners;
  const motion=new Motion();
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let scene, bitmap, loading=false, visible=false, failed=false, ready=false;
  const loadMode=options.load ?? (options.defer ? 'interaction' : 'idle');
  let hostPainted=!options.idleAfter;
  let enabled=false, idleFrame=0, idleTask=0;
  const scheduleIdle=window.requestIdleCallback?.bind(window) ?? (fn=>setTimeout(fn,50));
  const cancelIdle=window.cancelIdleCallback?.bind(window) ?? clearTimeout;
  let frame=0, last=null, fps=options.fps===30 ? 30 : 60;
  let pointer=null, moved=false, origin, start, next=0;
  const on=(obj,event,fn)=>obj.addEventListener(event,fn,{signal});
  const active=()=>enabled && visible && !document.hidden && !signal.aborted;
  function resize(){
    if(!scene) return;
    scene.resize(Math.max(1,container.clientWidth),Math.max(1,container.clientHeight));
    [motion.x,motion.y]=scene.limit(motion.x,motion.y);
  }
  function draw(dt){
    motion.step(dt,media.matches);
    scene.draw(motion);
    if(!ready){ready=true;options.onReady?.();}
    options.onFrame?.(motion);
  }
  function tick(time){
    if(!active()) return;
    if(last===null || time+.5>=next){
      const dt=last===null ? 0 : Math.min(.08,(time-last)/1000);
      draw(dt);last=time;
      const interval=1000/fps;
      next=next>0 && time-next<interval ? next+interval : time+interval;
    }
    frame=requestAnimationFrame(tick);
  }
  async function load(){
    loading=true;
    try{
      const [renderer,data,image]=await Promise.all([
        import('./runtime/scene.js'),
        import('./model.js').then(m=>m.loadModel(signal)),
        fetch(new URL('./assets/albedo.webp',import.meta.url),{signal}).then(r=>{
          if(!r.ok)throw new Error('Texture HTTP '+r.status);
          return r.blob();
        })
      ]);
      if(signal.aborted)return;
      const decoded=await createImageBitmap(image);
      if(signal.aborted){decoded.close();return;}
      bitmap=decoded;scene=renderer.createScene(canvas,data,bitmap,options.pixelRatio ?? 1.75);
      resize();
    }catch(e){if(!signal.aborted){failed=true;options.onError?.(e);}}
    finally{loading=false;}
    sync();
  }
  function sync(){
    cancelAnimationFrame(frame);cancelAnimationFrame(idleFrame);cancelIdle(idleTask);last=null;next=0;
    if(!enabled && loadMode==='idle' && hostPainted && visible && !document.hidden && !signal.aborted){
      // Give the poster a paint opportunity before requesting the WebGL chunk.
      idleFrame=requestAnimationFrame(()=>{
        idleFrame=requestAnimationFrame(()=>{idleTask=scheduleIdle(activate,{timeout:1200});});
      });
    }
    if(!active() || failed) return;
    if(!scene){if(!loading) void load();return;}
    if(options.manual){draw(0);return;}
    frame=requestAnimationFrame(tick);
  }
  const visibility=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();});
  visibility.observe(container);
  const size=new ResizeObserver(resize);size.observe(container);
  on(document,'visibilitychange',sync);
  options.idleAfter?.then(()=>{hostPainted=true;if(!enabled)sync();});
  function play(action){
    activate();
    if(!media.matches && ['happy','turn','orbit'].includes(action)) motion.start(action);
  }
  function activate(){
    if(enabled && !failed)return;
    enabled=true;failed=false;sync();
  }
  function release(click){
    if(pointer===null)return;
    const id=pointer;pointer=null;motion.dragging=false;canvas.style.cursor='grab';
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    if(click && !moved)play('happy');
  }
  on(canvas,'pointerdown',e=>{
    if(e.button!==0 || pointer!==null)return;
    activate();
    pointer=e.pointerId;start=[e.clientX,e.clientY];origin=[motion.x,motion.y];moved=false;
    motion.start('idle');motion.cursor=0;
    canvas.setPointerCapture(pointer);canvas.style.cursor='grabbing';
  });
  on(canvas,'pointermove',e=>{
    if(pointer===null){
      const r=canvas.getBoundingClientRect();
      const reach=Math.min(100,r.width*.2);
      motion.cursor=Math.max(-2.5,Math.min(2.5,(e.clientX-r.left-r.width/2-motion.x)/reach));return;
    }
    if(e.pointerId!==pointer)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    moved ||= Math.abs(dx)+Math.abs(dy)>4;
    if(moved){
      motion.dragging=true;
      const x=origin[0]+dx,y=origin[1]+dy;
      [motion.x,motion.y]=scene ? scene.limit(x,y) : [x,y];
    }
  });
  on(canvas,'pointerup',e=>{if(e.pointerId===pointer)release(true);});
  for(const event of ['pointercancel','lostpointercapture'])on(canvas,event,e=>{if(e.pointerId===pointer)release(false);});
  on(canvas,'pointerleave',()=>{motion.cursor=0;});
  on(canvas,'contextmenu',e=>{e.preventDefault();play('turn');});
  on(canvas,'keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();play('happy');}});
  return {
    activate, play, setFPS(value){fps=value===30?30:60;next=0;},
    step(dt){if(options.manual && scene && active())draw(dt);},
    destroy(){
      release(false);listeners.abort();visibility.disconnect();size.disconnect();cancelAnimationFrame(frame);
      cancelAnimationFrame(idleFrame);cancelIdle(idleTask);
      scene?.dispose();bitmap?.close();canvas.remove();
    }
  };
}
