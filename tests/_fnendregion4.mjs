import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const script = html
  .replace(/<script[^>]*>([\s\S]*?)<\/script>/, '$1')
  .replace(/\r\s*\r/g, '\n')
  .replace(/\r\s*\n/g, '\n')
  .replace(/}\r?\n*$/, '}');

function findBodyEnd(script) {
  const start = script.indexOf('function calculateFaraid');
  if (start === -1) return null;

  let depth = 0;
  let startedFn = false;
  for (let i = start; i < script.length; i++) {
    const c = script[i];
    if (c === '{') {
      if (!startedFn) {
        startedFn = true;
      }
      depth++;
    } else if (c === '}') {
      depth--;
      if (depth === 0 && startedFn) {
        return i;
      }
    }
  }
  return null;
}

const bodyEnd = findBodyEnd(script);
console.log('script length', script.length);
console.log('bodyEnd idx', bodyEnd);
console.log('bodyEnd region text', bodyEnd !== null ? JSON.stringify(script.slice(Math.max(0,bodyEnd-60), bodyEnd+60)) : 'n/a');
console.log('bodyEnd region codes', bodyEnd !== null ? script.slice(Math.max(0,bodyEnd-60), bodyEnd+60).split('').map(c => c.charCodeAt(0)) : []);

console.log('marker idx from bodyEnd+', bodyEnd !== null ? script.indexOf('return calculateFaraid;', bodyEnd) : 'n/a');
console.log('marker idx from bodyEnd+10', bodyEnd !== null ? script.indexOf('return calculateFaraid;', bodyEnd + 10) : 'n/a');
console.log('marker present after bodyEnd?', bodyEnd !== null && script.slice(bodyEnd).includes('return calculateFaraid;'));

console.log('script tail after bodyEnd', bodyEnd !== null ? JSON.stringify(script.slice(bodyEnd, bodyEnd + 2000)) : 'n/a');

// Now search within function calculateFaraid for return calculateFaraid; using bodyEnd as limit
console.log('marker idx within fn region (start..bodyEnd) ->', bodyEnd !== null ? script.indexOf('return calculateFaraid;', 31968, bodyEnd) : 'n/a');
console.log('fn region (start..bodyEnd) length ->', bodyEnd !== null ? bodyEnd - 31968 : 'n/a');
console.log('fn region (start..bodyEnd) text tail ->', bodyEnd !== null ? JSON.stringify(script.slice(31968, bodyEnd).slice(-200)) : 'n/a');

// Also search in fn region with whitespace normalization by chunk of 300 chars
const fnRegion = script.slice(31968, bodyEnd);

function normIndexOf(s, needle, from, step) {
  const n = needle.replace(/\s+/g,'');
  if (n.length === 0) return -1;
  for (let i=from; i<s.length; i+=step) {
    const window = s.slice(i, i+step*2).replace(/\s+/g,'');
    const p = window.indexOf(n);
    if (p >= 0) return i + p;
  }
  // last chunk: step 1 walk within remainder
  const remainderStart = Math.max(0, s.length - step*2);
  for (let j=remainderStart; j<s.length; j++) {
    const remaining = s.slice(j);
    const r = remaining.replace(/\s+/g,'');
    if (r.indexOf(n) === 0) return j;
  }
  return -1;
}

const normalizedIdx = normIndexOf(fnRegion, 'return calculateFaraid;', 0, 300);
console.log('marker normalized idx within fn region (step 300) ->', normalizedIdx);
console.log('marker normalized region text ->', normalizedIdx >= 0 ? JSON.stringify(fnRegion.slice(Math.max(0,normalizedIdx-60), normalizedIdx+60)) : 'n/a');

// fallback: direct search for return calculateFaraid inside fnRegion (no whitespace normalization)
console.log('marker direct within fnRegion ->', fnRegion.indexOf('return calculateFaraid;'));
console.log('marker with trailing space within fnRegion ->', fnRegion.indexOf('return calculateFaraid; '));
console.log('marker with newline after within fnRegion ->', fnRegion.indexOf('return calculateFaraid;\n'));
console.log('fnRegion tail as raw codes (last 200 chars) ->', fnRegion.slice(-200).split('').map(c => c.charCodeAt(0)));
console.log('fnRegion tail text (last 600 chars) ->', JSON.stringify(fnRegion.slice(-600)));
console.log('fnRegion char codes (last 200) ->', fnRegion.slice(-200).split('').map(c => c.charCodeAt(0)));



