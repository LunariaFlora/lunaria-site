// Builds every prototype into dist/<id>/ and writes dist/index.html linking them.
import { build } from 'vite';
import { readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const ids = readdirSync('prototypes').filter(d => existsSync(resolve('prototypes', d, 'index.html')));
mkdirSync('dist', { recursive: true });
for (const id of ids) {
  await build({ root: resolve('prototypes', id), base: './', logLevel: 'warn',
    build: { outDir: resolve('dist', id), emptyOutDir: true } });
}
const meta = {
  a: ['A · Archive OS', '复古桌面窗口，记忆区是像素化的 3D 房间'],
  b: ['B · 杂志方块', '杂志式排版，记忆区是可旋转的 3D 方块'],
  c: ['C · 手绘立体书', '手账风格，记忆区是可翻页的立体书'],
  pet: ['努昂诺塔 · 网页桌宠', '带惯性摆动的 3D 桌宠，可拖动'],
};
const item = id => {
  const [title, note] = meta[id] || [`原型 ${id.toUpperCase()}`, ''];
  return `<li><a href="./${id}/">${title}</a><span>${note}</span></li>`;
};
const protos = ids.filter(id => id !== 'pet'), extras = ids.filter(id => id === 'pet');
writeFileSync('dist/index.html', `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lunaria · 原型</title>
<style>body{font:16px/1.7 system-ui,"Microsoft YaHei",sans-serif;color:#26313f;background:#f4f2ec;max-width:620px;margin:12vh auto;padding:0 24px}h1{font-weight:600;font-size:26px;margin:0 0 4px}p{color:#6b7280;margin:0 0 28px}h2{font-size:14px;font-weight:600;color:#6b7280;margin:32px 0 8px;letter-spacing:.05em}ul{list-style:none;padding:0;margin:0}li{display:flex;flex-direction:column;padding:12px 0;border-top:1px solid #dcd8cd}a{color:#26313f;font-weight:600;text-decoration:none}a:hover{text-decoration:underline}span{font-size:14px;color:#6b7280}</style>
<h1>Lunaria 个人网站 · 原型</h1><p>三个视觉方向待选，内容是占位稿。</p>
<h2>方向</h2><ul>${protos.map(item).join('')}</ul>
${extras.length ? `<h2>作品</h2><ul>${extras.map(item).join('')}</ul>` : ''}</html>`);
console.log('built', ids.join(', '));
