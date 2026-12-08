import { readFileSync, writeFileSync } from 'node:fs';
let u = readFileSync('index.html', 'utf8');
const script = /<script>([\s\S]*)<\/script>/.exec(u);
if (!script) throw new Error('no script');
let body = script[1];
body = body.replace(/\r\r/g, '\r\n').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
while (body.endsWith('\n')) body = body.slice(0, -1);
const marker = 'return calculateFaraid;';
let off = -1, anchor = false;
for (let i = body.length - 1; i >= 0; i--) {
  if (i + marker.length <= body.length && body.slice(i, i + marker.length) === marker) { anchor = true; off = i; break; }
}
if (!anchor) throw new Error('no anchor');
const incl = body.slice(0, off + marker.length);
off = incl.lastIndexOf('}');
if (off < 0) throw new Error('no brace after anchor');
let raw = incl.slice(0, off + 1).trimStart();
raw = raw.replace(/^[ \t]+/gm, '');
while (raw.startsWith('\n')) raw = raw.slice(1);
const fnStart = raw.indexOf('function calculateFaraid(');
if (fnStart < 0) throw new Error('no fn start');
raw = raw.slice(fnStart);
console.log('post anchor len', raw.length);
const stripped = raw.slice(fRegistryStart(raw));
writeFileSync('tests/_body.mjs', `export const body = ${JSON.stringify(stripped)};\n`, 'utf8');
console.log('stripped len', stripped.length);

function fRegistryStart(body) {
  const tag = 'function calculateFaraid(';
  let s = -1;
  for (let i = 0; i < body.length; i++) {
    if (body.length - i >= tag.length && body.slice(i, i + tag.length) === tag) { s = i; break; }
  }
  if (s < 0) throw new Error('no fn start in body');
  let brace = -1;
  let depth = 0;
  let inStr = false, esc = false;
  for (let i = s; i < body.length; i++) {
    const c = body[i];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') { inStr = true; continue; }
    if (c === '{') { depth++; if (depth === 1) brace = i; continue; }
    if (c === '}') { depth--; if (depth === 0) return body.slice(0, brace); }
  }
  throw new Error('no closing brace in body');
}
