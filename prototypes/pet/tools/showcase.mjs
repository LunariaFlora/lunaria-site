// Run after node scripts/check.mjs; exercise the actual sibling deployment paths.
import assert from 'node:assert/strict';
import {join, resolve} from 'node:path';
import {withBrowser, root} from './browser.mjs';

const errors = [];
function watch(page) {
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {if (m.type() === 'error') errors.push(m.text());});
  page.on('response', r => {if (r.status() >= 400) errors.push(r.status()+' '+r.url());});
}
await withBrowser(async (browser, url) => {
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  watch(page);
  for (const id of ['a','b','c']) {
    await page.goto(url + id + '/#/work');
    const list = page.locator(id === 'a' ? '.records' : '.project-list');
    assert.equal(await list.locator(':scope > article').count(), 3);
    const link = list.locator('a');
    assert.equal(await link.count(), 1);
    assert.equal(await link.getAttribute('href'), '../pet/');
    await link.focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('body[data-ready]');
    assert.equal(page.url(), url+'pet/');
    const timing = await page.evaluate(() => ({
      paint:performance.getEntriesByName('first-contentful-paint')[0].startTime,
      heavy:performance.getEntriesByType('resource').filter(r => /\/(scene-|rig-|model-|albedo-)/.test(r.name)).map(r=>r.startTime)
    }));
    assert.equal(timing.heavy.length, 4);
    assert(timing.heavy.every(start => start >= timing.paint));
    console.log(id, '→ pet, paint and 3D request times (ms)', timing);
  }

  // Fixed clock, real pointer events, production renderer and spring integrator.
  await page.goto(url+'pet/?capture=1');
  await page.waitForSelector('body[data-ready]');
  const box = await page.locator('#stage').boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  const advance = frames => page.evaluate(count => {
    for (let i=0; i<count; i++) window.petStep(1/30);
  }, frames);
  await page.mouse.move(x+200,y);
  await advance(24);
  assert(await page.evaluate(()=>window.petSample.yaw>25));
  await page.mouse.move(x,y);
  await advance(20);
  await page.mouse.down();
  const samples = [];
  let dx = 0;
  for (const target of [185,-200,155,-120]) {
    const from = dx;
    for (let n=1; n<=21; n++) {
      dx = from + (target-from)*n/21;
      await page.mouse.move(x+dx,y);
      samples.push(await page.evaluate(() => {
        window.petStep(1/30);
        return [petSample.bend[0],petSample.bend[5]];
      }));
    }
  }
  assert(samples.some(([a,b]) => a>2 && b< -2));
  assert(samples.some(([a,b]) => a< -2 && b>2));
  assert.equal(await page.locator('.trace-state').getAttribute('data-key'), 'dragging');
  await page.screenshot({path:join(root,'shots','desktop-drag-trace-zh.png')});
  await page.mouse.up();
  await advance(1);
  assert.equal(await page.locator('.trace-state').getAttribute('data-key'), 'settling');
  await advance(150);
  assert.equal(await page.locator('.trace-state').getAttribute('data-key'), 'held');
  const plot = () => page.locator('#trace').evaluate(c => c.toDataURL());
  const saved = await plot();
  await advance(20);
  assert.equal(await plot(),saved);

  // Drag against each pair of stage boundaries. Inspect alpha immediately after
  // drawing, before the compositor clears the default WebGL backbuffer.
  for (const [sx,sy] of [[1,1],[-1,-1],[-1,1],[1,-1]]) {
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+sx*(box.width/2-1),y+sy*(box.height/2-1));
    await advance(6);
    const clear = await page.evaluate(() => {
      petStep(1/30);
      const gl=document.querySelector('#stage canvas').getContext('webgl2');
      const w=gl.drawingBufferWidth, h=gl.drawingBufferHeight;
      return [[0,0,w,3],[0,h-3,w,3],[0,0,3,h],[w-3,0,3,h]].every(([x,y,w,h]) => {
        const buf=new Uint8Array(w*h*4);
        gl.readPixels(x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf);
        for (let i=3;i<buf.length;i+=4) if(buf[i]>8) return false;
        return true;
      });
    });
    assert(clear,'visible geometry at a stage border');
    await page.mouse.up();
  }

  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForSelector('.trace-state[data-key="paused"]');
  const paused=await plot();
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+70,y+20);
  await advance(10);await page.mouse.up();
  assert.equal(await plot(),paused);
  const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  watch(mobile);
  await mobile.goto(url+'pet/?capture=1');
  await mobile.waitForSelector('body[data-ready]');
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert(await mobile.locator('nav button,.actionbar button,.power,footer a').evaluateAll(els=>els.every(el=>el.getBoundingClientRect().height>=44 && el.getBoundingClientRect().width>=44)));
  const touch=await mobile.context().newCDPSession(mobile);
  const stage=await mobile.locator('#stage').boundingBox();
  const finger={x:stage.x+stage.width/2,y:stage.y+stage.height/2};
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]});
  let lastX=finger.x;
  for(const offset of [65,-65,65,-65]){
    const target=finger.x+offset;
    for(let i=1;i<=10;i++){
      await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:lastX+(target-lastX)*i/10,y:finger.y}]});
      await mobile.evaluate(()=>petStep(1/30));
    }
    lastX=target;
  }
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await mobile.evaluate(()=>{for(let i=0;i<150;i++)petStep(1/30);});
  assert.equal(await mobile.locator('.trace-state').getAttribute('data-key'),'held');
  await mobile.locator('.intro').evaluate(el=>window.scrollTo(0,el.offsetTop-20));
  await mobile.screenshot({path:join(root,'shots','mobile-project-zh.png')});
  await mobile.locator('#en').click();
  assert.match(await mobile.locator('.drawings').innerText(),/73-cell/);
  assert.match(await mobile.locator('footer').innerText(),/frame-by-frame/);
  assert.deepEqual(errors,[]);
  console.log('PASS: keyboard navigation, post-paint load, hover, real lag, settle, retained and reduced-motion plots, stage edges, mobile layout and English copy. Zero HTTP, page and console errors.');
}, {siteRoot:resolve(root,'../../dist')});

