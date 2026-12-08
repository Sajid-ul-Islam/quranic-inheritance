import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

const marker = 'return calculateFaraid;';
const markerIdx = rawScript.indexOf(marker);
console.log('markerIdx', markerIdx);
console.log('rawScript marker context:', JSON.stringify(rawScript.slice(markerIdx - 30, markerIdx + 60)));

// Find the end of the calculateFaraid function body: the closing brace that matches
// the opening brace of the function. We know from prior analysis that the body ends at
// rawScript index 21929 (inclusive) before any normalization. Confirm by searching
// for the '}' that follows the marker within a small window.
const afterMarker = markerIdx + marker.length;
let closeBraceIdx = -1;
let depth = 0;
for (let i = afterMarker; i < rawScript.length && i < afterMarker + 200; i++) {
  const ch = rawScript[i];
  if (ch === '{') depth++;
  else if (ch === '}') {
    if (depth === 0) {
      closeBraceIdx = i;
      break;
    }
  }
}
console.log('closeBraceIdx within 200 of marker:', closeBraceIdx);
console.log('rawScript around closeBraceIdx:', closeBraceIdx !== -1 ? JSON.stringify(rawScript.slice(closeBraceIdx - 30, closeBraceIdx + 30)) : 'not found');

// If we found the close brace, slice body to include everything up to and including it.
if (closeBraceIdx !== -1) {
  const body = rawScript.slice(startIdx, closeBraceIdx + 1);
  console.log('body length', body.length);
  console.log('body ends with }', body.endsWith('}'));
  console.log('body last 120 codes ->', body.slice(-120).split('').map(c => c.charCodeAt(0)));
  console.log('body last 120 text ->', JSON.stringify(body.slice(-120)));
  try {
    const fn = new Function('return ' + body)();
    console.log('success; fn name ->', fn.name);
    console.log('fn() keys ->', Object.keys(fn()));
  } catch (e) {
    console.log('compilation failed; tail ->', JSON.stringify(body.slice(-120)));
    throw e;
  }
}

function startIdx() {
  const s = rawScript.indexOf('function calculateFaraid');
  if (s === -1) throw new Error('calculateFaraid start not found');
  return s;
}
