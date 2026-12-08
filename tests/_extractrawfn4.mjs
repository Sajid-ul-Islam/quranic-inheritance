import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

const marker = 'return calculateFaraid;';
const markerIdx = rawScript.indexOf(marker);
console.log('markerIdx', markerIdx);

// The function body ends at the closing brace that follows the marker.
// We search for the first '}' after the marker within a tight window.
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
console.log('closeBraceIdx', closeBraceIdx);

// Slice body to include function start up to and including the closing brace.
const start = rawScript.indexOf('function calculateFaraid');
if (start === -1) throw new Error('function calculateFaraid not found in raw script');

const body = rawScript.slice(start, closeBraceIdx + 1);
console.log('body length', body.length);
console.log('body ends with }', body.endsWith('}'));
console.log('body last 160 codes ->', body.slice(-160).split('').map(c => c.charCodeAt(0)));
console.log('body last 160 text ->', JSON.stringify(body.slice(-160)));

// Try compiling.
try {
  const fn = new Function('return ' + body)();
  console.log('success; fn name ->', fn.name);
  console.log('fn() keys ->', Object.keys(fn()));
  console.log('fn() sample ->', fn());
} catch (e) {
  console.log('run failed; full body tail ->', JSON.stringify(body.slice(-400)));
  console.log('body char codes from 5800..5990 ->', body.slice(5800, 5990).split('').map(c => c.charCodeAt(0)));
  throw e;
}
  console.log('success; fn name ->', fn.name);
  console.log('fn() keys ->', Object.keys(fn()));
} catch (e) {
  console.log('compilation failed; full body tail ->', JSON.stringify(body.slice(-400)));
  console.log('body char codes from 5800..5990 ->', body.slice(5800, 5990).split('').map(c => c.charCodeAt(0)));
  throw e;
}
