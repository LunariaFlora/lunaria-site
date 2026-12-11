// Fixed 60 Hz simulation, paired steps per exported 30 Hz frame.
import {withBrowser,root} from './browser.mjs';
import {mkdir,writeFile,copyFile,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const mode=process.argv[2] || 'video';
const out=join(root,'out'), frames=join(out,'frames');
await withBrowser(async(browser,url)=>{
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(url+'?capture=1');
  await page.waitForSelector('body[data-ready]',{timeout:20000});
  if(mode==='portrait'){
    await page.addStyleTag({content:'.stage{inset:auto;width:640px;height:640px;}'});
    await page.waitForTimeout(150);
    const data=await page.evaluate(()=>{window.petStep(1/60);return document.querySelector('canvas').toDataURL('image/webp',.96);});
    await writeFile(join(root,'assets','portrait.webp'),Buffer.from(data.split(',')[1],'base64'));
    return;
  }
  await page.addStyleTag({content:`
    header,footer,.heading,.toolbar,.notes{display:none}
    main{padding:0;width:100%;height:100vh}
    .plate{position:fixed;inset:0;height:100vh;border:0;border-radius:0}
    .world{height:100%}
    .stage{inset:5% 0 8%}
  `});
  await page.evaluate(()=>{
    // Read the real WebGL backbuffer in the same task as draw(). A fixed 2D
    // composition avoids compositor tile seams and subpixel DOM text differences.
    const sheet=document.createElement('canvas');sheet.width=1280;sheet.height=720;
    const ctx=sheet.getContext('2d',{willReadFrequently:true});
    const grad=ctx.createLinearGradient(0,0,1280,720);
    grad.addColorStop(0,'#e5e8ef');grad.addColorStop(.55,'#d6dce9');grad.addColorStop(1,'#e7eaf0');
    ctx.fillStyle=grad;ctx.fillRect(0,0,1280,720);
    const dome=ctx.createRadialGradient(840,180,0,640,330,540);
    dome.addColorStop(0,'#e7e8f2');dome.addColorStop(1,'#c5cddf');
    ctx.fillStyle=dome;ctx.beginPath();ctx.arc(640,330,540,0,2*Math.PI);ctx.fill();
    for(const r of [497,410]){
      ctx.strokeStyle=r===497?'#eff1f677':'#aab4cd85';ctx.setLineDash(r===497?[]:[3,4]);
      ctx.beginPath();ctx.arc(640,330,r,0,2*Math.PI);ctx.stroke();
    }
    ctx.setLineDash([]);ctx.strokeStyle='#a6afc46b';ctx.beginPath();ctx.ellipse(640,620,301,24,0,0,2*Math.PI);ctx.stroke();
    ctx.fillStyle='#343950';ctx.font='italic 28px Georgia';ctx.fillText('Nuonota Pet',42,59);
    const film=document.createElement('canvas');film.width=1280;film.height=720;
    const ink=film.getContext('2d',{willReadFrequently:true});
    const scene=document.querySelector('#stage canvas');
    window.exportFrame=(t,x,y,pressed)=>{
      ink.drawImage(sheet,0,0);
      ink.save();ink.translate(640+window.petSample.x,618);ink.scale(200,18);
      const shadow=ink.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,'#8892ac59');shadow.addColorStop(1,'#8892ac00');
      ink.fillStyle=shadow;ink.fillRect(-1,-1,2,2);ink.restore();
      const rect=scene.getBoundingClientRect();
      ink.drawImage(scene,rect.x,rect.y,rect.width,rect.height);
      ink.fillStyle='#343950';ink.font='18px "Microsoft YaHei",sans-serif';
      ink.fillText(t<.4?'悬浮':t<1.26?'向右拖动':t<2.16?'反向 · 向左':t<3.15?'反向 · 向右':t<3.5?'再次反向':t<5.75?'松手 · 余摆':t<10.75?'轻旋一周':'回稳',42,690);
      if(pressed){ink.strokeStyle='#565789';ink.lineWidth=2;ink.beginPath();ink.arc(x,y,8,0,2*Math.PI);ink.stroke();}
      return film.toDataURL('image/png').split(',')[1];
    };
  });
  await page.waitForTimeout(100);
  if((await page.locator('#stage canvas').boundingBox()).height<600)throw Error('Recording canvas is too small');
  await mkdir(mode==='video'?frames:out,{recursive:true});
  const sample=[], keyFrames=[35,51,108,237], reviewFrames=[0,18,35,42,51,64,82,94,103,108,125,160,194,223,237,270,329,371];
  let pressed=false;
  // Piecewise-linear hand path. Sharp reversals expose the actual spring response.
  const path=[[0,0],[.4,0],[1.26,235],[2.16,-235],[3.15,165],[3.48,60]];
  function pos(t){
    for(let i=1;i<path.length;i++)if(t<=path[i][0]){
      const [a,x]=path[i-1],[b,y]=path[i];return x+(y-x)*(t-a)/(b-a);
    }
    return 60;
  }
  for(let frame=0;frame<372;frame++){
    let png;
    const capture=mode==='video' || reviewFrames.includes(frame);
    for(let sub=0;sub<2;sub++){
      const step=frame*2+sub,t=step/60,x=640+pos(t),y=340;
      if(step===24){await page.mouse.move(x,y);await page.mouse.down();pressed=true;}
      if(pressed)await page.mouse.move(x,y);
      if(step===210){await page.mouse.up();pressed=false;await page.mouse.move(12,2);}
      if(step===345)await page.evaluate(()=>document.querySelector('[data-act="orbit"]').click());
      png=await page.evaluate(({t,x,y,pressed,save})=>{
        window.petStep(1/60);
        if(save)return window.exportFrame(t,x,y,pressed);
      },{t,x,y,pressed,save:capture && sub===1});
    }
    sample.push(await page.evaluate(()=>window.petSample));
    if(capture){
      const file=mode==='video'?join(frames,String(frame).padStart(4,'0')+'.png'):join(out,'review-'+frame+'.png');
      await writeFile(file,Buffer.from(png,'base64'));
      if(mode==='video' && keyFrames.includes(frame))await copyFile(file,join(out,'key-'+String(frame).padStart(3,'0')+'.png'));
    }
  }
  if(errors.length)throw Error(errors.join('\n'));
  assert(sample[17].bend[0]>sample[17].bend[5]+2, 'root should react first');
  assert(sample[42].bend[0]<0 && sample[42].bend[5]>2, 'tip should lag across reversal');
  assert(sample[108].x===sample[125].x && sample[108].bend[5]>4 && sample[125].bend[5]<-2, 'release should overshoot at rest');
  assert(Math.abs(sample[237].twist[5])>5, 'spin should drive the ribbon ends');
  assert(sample.at(-1).twist.every(v=>Math.abs(v)<.1), 'twist should settle');
  if(mode==='verify'){
    assert.deepEqual(sample,JSON.parse(await readFile(join(out,'motion.json'),'utf8')));
    for(const n of reviewFrames){
      const reference=await readFile(join(frames,String(n).padStart(4,'0')+'.png'));
      assert(reference.equals(await readFile(join(out,'review-'+n+'.png'))),'different pixels in frame '+n);
    }
    console.log('Replay matched all 372 motion samples and 18 PNGs.');
  }
  console.log('Frames:',sample.length,'final twist',sample.at(-1).twist);
  if(mode==='video'){
    await writeFile(join(out,'motion.json'),JSON.stringify(sample));
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','30','-i',join(frames,'%04d.png'),'-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',join(out,'drag-demo.mp4')]);
  }
});
