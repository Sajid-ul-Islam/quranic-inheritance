import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

const start = rawScript.indexOf('function calculateFaraid');
if (start === -1) {
  console.log('FAIL: function calculateFaraid not found in raw script');
  process.exit(1);
}
const endMarker = 'return calculateFaraid;';
const endIdx = rawScript.indexOf(endMarker, start);
if (endIdx === -1) {
  console.log('FAIL: sentinel not found after fn start');
  process.exit(1);
}

const body = rawScript.slice(start, endIdx + endMarker.length);
console.log('body length', body.length);
console.log('body ends with sentinel?', body.endsWith(endMarker));
console.log('body last 120 codes ->', body.slice(-120).split('').map(c => c.charCodeAt(0)));
console.log('body last 120 text ->', JSON.stringify(body.slice(-120)));

// After sentinel in rawScript, find first non-ws char.
const afterStart = endIdx + endMarker.length;
let afterPos = afterStart;
while (afterPos < rawScript.length) {
  const ch = rawScript[afterPos];
  if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
    afterPos++;
    continue;
  }
  break;
}
console.log('first non-ws char after sentinel in rawScript:', rawScript[afterPos], 'code:', rawScript[afterPos] ? rawScript[afterPos].charCodeAt(0) : null);

// Drop trailing ')' if present.
if (body.endsWith(')') && rawScript[afterPos] === ')') {
  console.log('Dropping trailing )');
  const body2 = body.slice(0, -1);
  console.log('body2 ends with sentinel?', body2.endsWith(endMarker));
  console.log('body2 last 120 codes ->', body2.slice(-120).split('').map(c => c.charCodeAt(0)));
  console.log('body2 last 120 text ->', JSON.stringify(body2.slice(-120)));
  try {
    const fn = new Function('return ' + body2)();
    console.log('success with body2; fn name ->', fn.name);
    console.log('fn() keys ->', Object.keys(fn()));
  } catch (e) {
    console.log('body2 compilation failed; tail ->', JSON.stringify(body2.slice(-120)));
  }
}

// Also try dropping the final ')' regardless of rawScript context.
if (body.endsWith(')')) {
  const body3 = body.slice(0, -1);
  console.log('Trying body3 (drop final ) unconditionally):');
  console.log('body3 ends with sentinel?', body3.endsWith(endMarker));
  console.log('body3 last 120 codes ->', body3.slice(-120).split('').map(c => c.charCodeAt(0)));
  console.log('body3 last 120 text ->', JSON.stringify(body3.slice(-120)));
  try {
    const fn = new Function('return ' + body3)();
    console.log('success with body3; fn name ->', fn.name);
    console.log('fn() keys ->', Object.keys(fn()));
  } catch (e) {
    console.log('body3 compilation failed; tail ->', JSON.stringify(body3.slice(-120)));
  }
}
