import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const script = html
  .replace(/<script[^>]*>([\s\S]*?)<\/script>/, '$1')
  .replace(/\r\s*\r/g, '\n')
  .replace(/\r\s*\n/g, '\n')
  .replace(/}\r?\n*$/, '}');

console.log('script tail codes after strip', script.slice(-30).split('').map(c => c.charCodeAt(0)));

const script2 = script;
console.log('script2 tail codes after strip', script2.slice(-30).split('').map(c => c.charCodeAt(0)));
console.log('script2 marker idx', script2.indexOf('return calculateFaraid;'));
console.log('script2 fn start', script2.indexOf('function calculateFaraid'));

// search ignoring whitespace
function containsMarkerNoWS(s, marker) {
  s = s.replace(/\s+/g, '');
  return s.includes(marker.replace(/\s+/g, ''));
}
console.log('contains marker ignoring whitespace', containsMarkerNoWS(script2, 'return calculateFaraid;'));
const markerPos = script2.replace(/\s+/g,'').indexOf('returncalculateFaraid;');
console.log('marker position ignoring whitespace', markerPos);

// token-by-token scan with backspacing on whitespace
function findMarkerScanBackspace(s, marker) {
  const m = marker.replace(/\s+/g, '');
  let i = 0;
  let buf = '';
  while (i < s.length) {
    const c = s[i];
    if (c === '\r' || c === '\n' || c === ' ' || c === '\t') {
      // treat whitespace as eraser: drop last buffered non-whitespace if present
      if (buf.length > 0 && /\S/.test(buf[buf.length - 1])) {
        buf = buf.slice(0, -1);
      }
    } else {
      buf += c;
    }
    if (buf.endsWith(m)) {
      return i - m.length + 1;
    }
    if (buf.length > m.length * 2) {
      buf = buf.slice(-m.length);
    }
    i++;
    if (i % 2000 === 0) console.log('scan step', i);
  }
  return -1;
}

console.log('marker scan pos backspace', findMarkerScanBackspace(script2, 'return calculateFaraid;'));
console.log('script length', script.length);
console.log('marker idx', script.indexOf('return calculateFaraid;'));
console.log('fn start', script.indexOf('function calculateFaraid'));
