// Acceptance checks for the prototypes. Usage: node scripts/check.mjs
// 1. builds everything into dist/
// 2. reports gzip size per prototype
// 3. fails on external resource loads (CDN, web fonts) in built HTML/CSS/JS
// 4. fails on personal data patterns anywhere in tracked source
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { gzipSync } from 'node:zlib';

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

execSync('node scripts/build-all.mjs', { stdio: 'inherit' });

let failed = false;
const ALLOWED = [/github\.com\/LunariaFlora/, /www\.w3\.org/, /threejs\.org/, /github\.com\/mrdoob/];
const EXTERNAL = /(?:src|href)\s*=\s*["'](https?:)?\/\/[^"']+|url\(\s*["']?(https?:)?\/\/[^)'"]+|@import\s+["'](https?:)?\/\//g;

for (const id of readdirSync('dist').filter((d) => statSync(join('dist', d)).isDirectory())) {
  const files = walk(join('dist', id));
  let gz = 0;
  for (const f of files) {
    const buf = readFileSync(f);
    if (['.js', '.css', '.html'].includes(extname(f))) {
      gz += gzipSync(buf).length;
      const text = buf.toString('utf8');
      for (const m of text.matchAll(EXTERNAL)) {
        if (!ALLOWED.some((a) => a.test(m[0]))) { console.log(`✗ ${id}: external resource ${m[0].slice(0, 90)} in ${f}`); failed = true; }
      }
    } else gz += buf.length;
  }
  console.log(`· ${id}: ${(gz / 1024).toFixed(0)} KB transferred (gzip for text assets)`);
}

const PII = [
  [/1[3-9]\d{9}/, 'phone number'],
  [/[\w.+-]+@(gmail|qq|163|126|outlook|hotmail|foxmail)\.com/i, 'personal email'],
  [/\b\d{17}[\dXx]\b/, 'ID number'],
];
// Extra private words (real name, school id...) live in a git-ignored file, one per line.
if (existsSync('_research/pii.local.txt')) for (const w of readFileSync('_research/pii.local.txt', 'utf8').split(/\r?\n/).filter(Boolean)) PII.push([new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), 'private word']);
const tracked = execSync('git ls-files --cached --others --exclude-standard', { encoding: 'utf8' }).split('\n').filter(Boolean)
  .filter((f) => /\.(js|mjs|html|css|md|json|txt)$/.test(f) && !f.includes('package-lock'));
for (const f of tracked) {
  const text = readFileSync(f, 'utf8');
  for (const [re, what] of PII) if (re.test(text)) { console.log(`✗ ${f}: looks like ${what}`); failed = true; }
}

console.log(failed ? '\nFAILED' : '\nall checks passed');
process.exitCode = failed ? 1 : 0;
