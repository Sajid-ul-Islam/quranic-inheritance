import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

// locate sentinel and print chars around and after it
const sentinel = 'return calculateFaraid;';
const idx = rawScript.indexOf(sentinel);
console.log('sentinel idx in rawScript:', idx);
console.log('rawScript around sentinel (idx-60..idx+120):', JSON.stringify(rawScript.slice(Math.max(0,idx-60), idx+120)));
console.log('rawScript after sentinel (idx..idx+120) codes:', rawScript.slice(idx, idx+120).split('').map(c => c.charCodeAt(0)));
console.log('rawScript after sentinel (idx..idx+120) text:', JSON.stringify(rawScript.slice(idx, idx+120)));

// find the first ')' after sentinel
const afterSentinel = rawScript.slice(idx + sentinel.length);
const firstParenAfter = afterSentinel.indexOf(')');
console.log('first ) after sentinel at offset', firstParenAfter);
console.log('context around that ) :', JSON.stringify(afterSentinel.slice(Math.max(0,firstParenAfter-40), firstParenAfter+40)));
