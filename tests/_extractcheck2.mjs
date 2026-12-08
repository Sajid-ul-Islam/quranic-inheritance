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
console.log('fn bodyCharCodes (last 30) ->', fn.slice(-30).split('').map(c => c.charCodeAt(0)));
console.log('fn ends with return calculateFaraid;', fn.endsWith('return calculateFaraid;'));
console.log('fn ends with return calculateFaraid;\\n', fn.endsWith('return calculateFaraid;\n'));
console.log('fn ends char codes:', fn.slice(-10).split('').map(c => c.charCodeAt(0)));
