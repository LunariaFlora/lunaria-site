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
const links = ids.map(id => `<li><a href="./${id}/">原型 ${id.toUpperCase()}</a></li>`).join('');
writeFileSync('dist/index.html', `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Lunaria · prototypes</title><body style="font:16px/1.7 system-ui;max-width:560px;margin:12vh auto;padding:0 24px"><h1 style="font-weight:600">三个方向原型</h1><ul>${links}</ul></body>`);
console.log('built', ids.join(', '));
