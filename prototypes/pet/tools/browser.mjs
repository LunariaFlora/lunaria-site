import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
export const root=fileURLToPath(new URL('../',import.meta.url));
export async function withBrowser(run,{software=true,siteRoot=root}={}){
  const server=http.createServer(async(req,res)=>{
    try{
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const file=path.resolve(siteRoot,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
      if(!file.startsWith(path.resolve(siteRoot)+path.sep))throw Error();
      const ext=path.extname(file),data=await readFile(file);
      const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.gz':'application/gzip'};
      const zip=['.html','.js','.css'].includes(ext);
      res.writeHead(200,{'content-type':mime[ext] || 'application/octet-stream',...(zip?{'content-encoding':'gzip'}:{})});
      res.end(zip?gzipSync(data):data);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    const args=software?['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']:[];
    browser=await chromium.launch({channel:'msedge',headless:true,args});
    const url='http://127.0.0.1:'+server.address().port+'/';
    await run(browser,url);
  }finally{await browser?.close();await new Promise(r=>server.close(r));}
}

