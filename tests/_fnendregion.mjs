import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const script = html
  .replace(/<script[^>]*>([\s\S]*?)<\/script>/, '$1')
  .replace(/\r\s*\r/g, '\n')
  .replace(/\r\s*\n/g, '\n')
  .replace(/}\r?\n*$/, '}');

console.log('script tail codes after strip', script.slice(-40).split('').map(c => c.charCodeAt(0)));
console.log('script length', script.length);

console.log('script tail text', JSON.stringify(script.slice(-120)));
console.log('script head after script tag', JSON.stringify(script.slice(0, 60)));
console.log('script includes <script?', script.includes('<script'));
console.log('script includes </html>?', script.includes('</html>'));
console.log('script length vs html length', script.length, html.length);

const start = script.indexOf('function calculateFaraid');
const region = script.slice(start, start + 50000);
console.log('fn start', start, 'fn len', region.length);

// search marker with whitespace normalization every 1000 chars of fn region
function searchWhitespaceNormalized(s, marker, from, step) {
  const m = marker.replace(/\s+/g, '');
  for (let i = from; i < s.length; i += step) {
    const window = s.slice(i, i + step * 2).replace(/\s+/g, '');
    const pos = window.indexOf(m);
    if (pos >= 0) return i + pos;
  }
  // final pass with step 1 on last chunk
  const last = s.slice(Math.max(0, s.length - step * 2)).replace(/\s+/g, '');
  const p = last.indexOf(m);
  if (p >= 0) return s.length - step * 2 + p;
  return -1;
}

const markerIdx = searchWhitespaceNormalized(region, 'return calculateFaraid;', 0, 1000);
console.log('marker whitespace-normalized pos within fn ->', markerIdx);
console.log('marker region text:', markerIdx >= 0 ? JSON.stringify(region.slice(Math.max(0,markerIdx-60), markerIdx+60)) : 'n/a');

// compare with full script:
console.log('full script marker idx ->', script.indexOf('return calculateFaraid;'));
console.log('fn start', script.indexOf('function calculateFaraid'));
console.log('script length', script.length);

// search in raw script until end of file
console.log('raw script tail codes', script.slice(-60).split('').map(c => c.charCodeAt(0)));
console.log('raw script tail text', JSON.stringify(script.slice(-60)));

console.log('marker direct within fn', region.indexOf('return calculateFaraid;'));
console.log('marker direct within fn from idx 2000..40000 by 2000 region each:', Array.from({length: 20}, (_, i) => {
  const from = 2000 + i*2000;
  const to = from + 2000;
  return from + ':' + region.slice(from, to).includes('return calculateFaraid;');
}).join(' | '));

// print code points around the reported index 22000..22120
console.log('region 22000..22120 codes:', region.slice(22000,22120).split('').map(c => c.charCodeAt(0)));
console.log('region 22000..22120 text:', JSON.stringify(region.slice(22000,22120)));
console.log('region 20000..20120 codes:', region.slice(20000,20120).split('').map(c => c.charCodeAt(0)));
console.log('region 20000..20120 text:', JSON.stringify(region.slice(20000,20120)));

// find the closing brace after the function body by scanning '{' count and '}' count from start
let depth = 0;
let bodyEnd = -1;
for (let i = 0; i < region.length; i++) {
  if (region[i] === '{') depth++;
  else if (region[i] === '}') {
    depth--;
    if (depth === 0) {
      bodyEnd = i;
      break;
    }
  }
}
console.log('bodyEnd (closing brace index within fn) ->', bodyEnd);
console.log('bodyEnd region text', JSON.stringify(region.slice(Math.max(0,bodyEnd-40), bodyEnd + 40)));
console.log('bodyEnd region codes', region.slice(Math.max(0,bodyEnd-40), bodyEnd + 40).split('').map(c => c.charCodeAt(0)));
