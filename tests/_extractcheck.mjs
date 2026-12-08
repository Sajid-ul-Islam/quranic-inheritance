import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = html
  .replace(/<script[^>]*>([\s\S]*?)<\/script>/, '$1')
  .replace(/\r\s*\r/g, '\n')
  .replace(/\r\s*\n/g, '\n')
  .replace(/}\r?\n*$/, '}');

const start = script.indexOf('function calculateFaraid');
const end = script.indexOf('return calculateFaraid;', start);
if (start === -1 || end === -1) {
  console.log('FAIL: calculateFaraid not found in index.html');
  process.exit(1);
}
const fn = script.slice(start, end + 'return calculateFaraid;'.length);
console.log('fn length', fn.length);
console.log('fn tail text', JSON.stringify(fn.slice(-120)));
const fnFn = new Function('return ' + fn)();
console.log('typeof calculateFaraid', typeof fnFn);
console.log('calculateFaraid.name', fnFn.name);
console.log('calculateFaraid() shape', Object.keys(fnFn()));
