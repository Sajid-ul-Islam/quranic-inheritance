import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

// Index within rawScript of the marker we inserted in index.html.
const marker = 'return calculateFaraid;';
const markerIdx = rawScript.indexOf(marker);
console.log('markerIdx in rawScript', markerIdx);

// Print rawScript context around marker.
console.log('rawScript context around marker:', JSON.stringify(rawScript.slice(markerIdx - 60, markerIdx + 80)));

// The body we extract must end at markerIdx + marker.length.
const start = rawScript.indexOf('function calculateFaraid');
if (start === -1) {
  console.log('FAIL: function calculateFaraid not found');
  process.exit(1);
}
const body = rawScript.slice(start, markerIdx + marker.length);
console.log('body length', body.length);
console.log('body ends with marker?', body.endsWith(marker));
console.log('body last 120 codes ->', body.slice(-120).split('').map(c => c.charCodeAt(0)));
console.log('body last 120 text ->', JSON.stringify(body.slice(-120)));

// After marker in rawScript, find first non-ws char.
let p = markerIdx + marker.length;
while (p < rawScript.length && (rawScript[p] === ' ' || rawScript[p] === '\t' || rawScript[p] === '\n' || rawScript[p] === '\r')) {
  p++;
}
console.log('first non-ws char after marker in rawScript:', rawScript[p], 'code:', rawScript[p] ? rawScript[p].charCodeAt(0) : null);

// Drop the final ')' from body (the stray paren from the IIFE) only if present.
if (body.endsWith(')')) {
  const body2 = body.slice(0, -1);
  console.log('body2 ends with marker?', body2.endsWith(marker));
  console.log('body2 last 120 codes ->', body2.slice(-120).split('').map(c => c.charCodeAt(0)));
  console.log('body2 last 120 text ->', JSON.stringify(body2.slice(-120)));
  try {
    const fn = new Function('return ' + body2)();
    console.log('success with body2; fn name ->', fn.name);
    console.log('fn() keys ->', Object.keys(fn()));
  } catch (e) {
    console.log('body2 compilation failed; tail ->', JSON.stringify(body2.slice(-120)));
    throw e;
  }
}
