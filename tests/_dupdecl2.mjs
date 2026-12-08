import { readFileSync } from 'node:fs';
const src = readFileSync('tests/faraid.test.js', 'utf8');
for (const m of src.matchAll(/^(?:const|let|var|function)\s+([\w$]+)\b/gm)) {
  console.log(m.index + 1, m[1]);
}
