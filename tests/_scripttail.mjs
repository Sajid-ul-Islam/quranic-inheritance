import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

console.log('rawScript length', rawScript.length);
console.log('rawScript tail codes (last 60) ->', rawScript.slice(-60).split('').map(c => c.charCodeAt(0)));
console.log('rawScript tail text (last 60) ->', JSON.stringify(rawScript.slice(-60)));
console.log('rawScript ends with )', rawScript.endsWith(')'));
console.log('rawScript ends with ) followed by newline', rawScript.endsWith(')\n'));
console.log('rawScript last 200 codes', rawScript.slice(-200).split('').map(c => c.charCodeAt(0)));
