import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const script = html
  .replace(/<script[^>]*>([\s\S]*?)<\/script>/, '$1')
  .replace(/\r\s*\r/g, '\n')
  .replace(/\r\s*\n/g, '\n')
  .replace(/}\r?\n*$/, '}');

function findMarkerNoWS(s, marker) {
  const m = marker.replace(/\s/g, '');
  let i = 0;
  while (i < s.length) {
    if (s.slice(i).replace(/\s/g, '').startsWith(m)) {
      return i;
    }
    i++;
    if (i % 4000 === 0) console.log('scan report', i);
  }
  return -1;
}

console.log('script len', script.length);
console.log('marker idx direct', script.indexOf('return calculateFaraid;'));
console.log('fn start', script.indexOf('function calculateFaraid'));

// only scan within fn region (avoid full scan) 
const fnStart = script.indexOf('function calculateFaraid');
const fnRegion = script.slice(fnStart);
console.log('marker idx within fn region', fnRegion.indexOf('return calculateFaraid;'));
console.log('marker idx no-ws scan within fn region', findMarkerNoWS(fnRegion, 'return calculateFaraid;'));

// show region around expected end of fn (approx 33000 chars into fn)
console.log('fn end region text (3000..3200 chars of fn)', JSON.stringify(fnRegion.slice(3000, 3200)));
console.log('fn end region codes (3000..3200)', fnRegion.slice(3000, 3200).split('').map(c => c.charCodeAt(0)));
