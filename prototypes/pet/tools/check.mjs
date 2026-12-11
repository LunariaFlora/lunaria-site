import assert from 'node:assert/strict';
import {readFile, mkdir} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';
import {root,withBrowser} from './browser.mjs';
const errors=[];
const hardware=process.argv.includes('--hardware');
await mkdir(join(root,'shots'),{recursive:true});
await withBrowser(async(browser,url)=>{
  function watch(page){
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+': '+r.status());});
  }
  for(const [i,width,height] of [[0,1440,900],[1,390,844],[2,1440,900]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:i===1});
    watch(page);
    await page.goto(url+(i===1?'?lang=en':''),{waitUntil:'networkidle'});
    await page.waitForSelector('body[data-ready]',{timeout:20000});
    const timing=await page.evaluate(()=>({
      paint:performance.getEntriesByName('first-contentful-paint')[0].startTime,
      runtime:performance.getEntriesByType('resource').find(r=>r.name.endsWith('/runtime/scene.js')).startTime
    }));
    assert(timing.runtime>=timing.paint);
    console.log('First contentful paint / idle WebGL request (ms):',timing);
    const b=await page.locator('#stage canvas').boundingBox();
    const x=b.x+b.width/2,y=b.y+b.height*.45;
    if(i===1)await page.touchscreen.tap(x,y);
    else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+50,y+8,{steps:3});await page.mouse.up();}
    if(i===1){
      assert.equal(await page.locator('html').getAttribute('lang'),'en');
      const cdp=await page.context().newCDPSession(page);
      const touch=async(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
      await touch('touchStart',[{x,y}]);await touch('touchMove',[{x:x-44,y:y+12}]);await touch('touchEnd',[]);
      await page.waitForTimeout(120);assert.notEqual(await page.locator('.floor').evaluate(e=>e.style.transform),'translate(0px, 0px)');
    }
    if(i<2 && !hardware)await page.screenshot({path:join(root,'shots',i?'mobile-live-en.png':'desktop-live-zh.png')});
    await page.locator('#en').click();await page.locator('label.power').click();
    await page.goto(url);assert.equal(await page.locator('html').getAttribute('lang'),'en');
    assert(await page.locator('#power').isChecked());await page.close();
  }
  // Exercise an independent embed without the demo controls.
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  watch(page);
  await page.route('**/embed',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body></body>'}));
  await page.goto(url+'embed');
  await page.evaluate(async hardware=>{
    document.body.replaceChildren();
    const host=document.createElement('div');host.style.cssText=hardware?'width:1140px;height:455px':'width:720px;height:420px';document.body.append(host);
    const {mountPet}=await import('./pet.js');
    window.host=host;window.samples=[];
    window.instance=mountPet(host,{load:'interaction',onFrame:m=>window.samples.push({at:performance.now(),yaw:m.yaw,bend:m.chain.bend.value[0],phase:m.phase,float:m.float})});
  },hardware);
  await page.waitForTimeout(400);
  assert(await page.evaluate(()=>!performance.getEntriesByType('resource').some(r=>/runtime|rig.gz|albedo|model.js/.test(r.name))));
  const embed=await page.locator('canvas').boundingBox();
  await page.mouse.move(embed.x+100,embed.y+100);await page.mouse.down();
  await page.mouse.move(embed.x+150,embed.y+105);await page.mouse.up();
  await page.waitForFunction(()=>window.samples?.length>3);
  console.log(await page.evaluate(()=>{
    const gl=document.querySelector('canvas').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  }));
  for(const fps of [60,30]){
    await page.evaluate(fps=>{window.instance.setFPS(fps);window.samples=[];},fps);
    await page.waitForTimeout(hardware?5000:3000);
    console.log('Loop fps target',fps,'observed',await page.evaluate(()=>Math.round(10000*(samples.length-1)/(samples.at(-1).at-samples[0].at))/10));
  }
  await page.evaluate(()=>host.style.transform='translateY(200vh)');await page.waitForTimeout(200);
  const count=()=>page.evaluate(()=>samples.length);
  const off=await count();await page.waitForTimeout(300);assert.equal(await count(),off);
  await page.evaluate(()=>host.style.transform='none');await page.waitForFunction(n=>samples.length>n,off);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
  const hidden=await count();await page.waitForTimeout(300);assert.equal(await count(),hidden);
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
  await page.waitForFunction(n=>samples.length>n,hidden);
  await page.emulateMedia({reducedMotion:'reduce'});await page.evaluate(()=>{instance.play('orbit');window.samples=[];});
  await page.waitForTimeout(500);
  assert(await page.evaluate(()=>samples.length>1 && samples.every(s=>s.yaw===0 && s.bend===0 && s.phase===0) && samples[0].float!==samples.at(-1).float));
  await page.evaluate(()=>instance.destroy());assert.equal(await page.locator('canvas').count(),0);
  assert.deepEqual(errors,[]);console.log('PASS: preview, cold pointer drag, touch, locale, saver, pause/resume, reduced motion, destroy; zero HTTP/console/page errors.');
},{software:!hardware});
let total=0;
for(const f of ['index.html','page.css','page.js','trace.js','pet.js','motion.js','dynamics.js','assets/portrait.webp','assets/atlas-detail.webp','model.js','runtime/scene.js','assets/albedo.webp','assets/rig.gz']){
  const bytes=await readFile(join(root,f)), gz=gzipSync(bytes).length;
  const transfer=/\.(gz|webp)$/.test(f)?bytes.length:gz;
  total+=transfer;console.log(f,bytes.length,gz,transfer);
}
console.log('Transfer body budget:',total);

