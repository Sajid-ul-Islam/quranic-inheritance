import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

// Show what globals calculateFaraid references beyond its parameters.
const start = rawScript.indexOf('function calculateFaraid');
if (start === -1) throw new Error('function calculateFaraid not found');

// Find the closing brace of the function body.
const marker = 'return calculateFaraid;';
const markerIdx = rawScript.indexOf(marker, start);
if (markerIdx === -1) throw new Error('sentinel not found');

let depth = 0;
let closeBraceIdx = -1;
for (let i = markerIdx + marker.length; i < rawScript.length && i < markerIdx + marker.length + 200; i++) {
  const ch = rawScript[i];
  if (ch === '{') depth++;
  else if (ch === '}') {
    if (depth === 0) {
      closeBraceIdx = i;
      break;
    }
  }
}
if (closeBraceIdx === -1) throw new Error('could not locate function close brace');

const body = rawScript.slice(start, closeBraceIdx + 1);
console.log('body length', body.length);

// Extract identifiers used in the body (rough: sequence of /[A-Za-z_$][A-Za-z0-9_$]*/g), then report which are not params or locals.
const identRe = /[A-Za-z_$][A-Za-z0-9_$]*/g;
const ids = [];
let m;
while ((m = identRe.exec(body)) !== null) {
  ids.push(m[0]);
}
const set = new Set(ids);
// Heuristic parameters/locals: words after 'function calculateFaraid(' up to ')' and variables declared with const/let/var.
const paramSection = body.slice(body.indexOf('('), body.indexOf(')') + 1);
const paramIds = new Set();
const paramRe = /[A-Za-z_$][A-Za-z0-9_$]*/g;
let pm;
while ((pm = paramRe.exec(paramSection)) !== null) {
  paramIds.add(pm[0]);
}
// remove 'function', 'calculateFaraid', 'return'
paramIds.delete('function');
paramIds.delete('calculateFaraid');
paramIds.delete('return');

const declared = new Set();
const declRe = /(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g;
let dm;
while ((dm = declRe.exec(body)) !== null) {
  declared.add(dm[1]);
}

const usedButNotDeclaredOrParam = [...set].filter((id) =>
  !paramIds.has(id) && !declared.has(id) && id !== 'calculateFaraid' && id !== 'function' && id !== 'return' && id !== 'eps' && id !== 'true' && id !== 'false'
);

console.log('identifiers used:', usedButNotDeclaredOrParam);
console.log('body tail (last 200 chars):', JSON.stringify(body.slice(-200)));
