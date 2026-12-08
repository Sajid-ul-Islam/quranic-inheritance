import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

console.log('rawScript length', rawScript.length);
console.log('rawScript tail codes (last 80) ->', rawScript.slice(-80).split('').map(c => c.charCodeAt(0)));
console.log('rawScript tail text (last 80) ->', JSON.stringify(rawScript.slice(-80)));

// search for marker in rawScript
console.log('marker direct in rawScript?', rawScript.includes('return calculateFaraid;'));
console.log('marker idx in rawScript ->', rawScript.indexOf('return calculateFaraid;'));
console.log('marker idx in rawScript (last find) ->', rawScript.lastIndexOf('return calculateFaraid;'));
