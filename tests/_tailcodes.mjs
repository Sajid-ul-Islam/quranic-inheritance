import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const script = html
  .replace(/<script[^>]*>([\s\S]*?)<\/script>/, '$1')
  .replace(/\r\s*\r/g, '\n')
  .replace(/\r\s*\n/g, '\n')
  .replace(/}\r?\n*$/, '}');

// extra guard: trim triple trailing newlines after closing brace
const rawTail = script.slice(-50);
console.log('raw tail codes', Array.from(rawTail).map(c => c.charCodeAt(0)));

console.log('script tail codes after strip', script.slice(-50).split('').map(c => c.charCodeAt(0)));
console.log('script length', script.length);
console.log('marker idx', script.indexOf('return calculateFaraid;'));
