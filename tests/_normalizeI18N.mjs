import { readFileSync, writeFileSync } from 'node:fs';
const u = readFileSync('tests/faraid.test.js', 'utf8');
const lines = u.split('\n');
const idx = lines.findIndex(l => l.trim() === 'const I18N = {');
if (!idx) throw new Error('no const I18N line found after line 380');
const target = lines.slice(idx).join('\n').indexOf('const I18N');
if (target !== 0) throw new Error('expected second const I18N at a detected index line');
const tail = lines.slice(idx + 1);
let depth = 0, endExcl = -1;
for (let i = 0; i < tail.length; i++) {
  const l = tail[i];
  for (const ch of l) {
    if (ch === '{') depth++;
    if (ch === '}') depth--;
    if (depth === 0 && ch === '}') { endExcl = i + 1; break; }
  }
  if (endExcl >= 0) break;
}
if (endExcl < 0) throw new Error('could not find end of second I18N object');
lines.splice(idx, endExcl + 1);
writeFileSync('tests/faraid.test.js', lines.join('\n'));
console.log({ ok: true, removedLines: endExcl + 1 });
