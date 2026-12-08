import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

console.log('rawScript length', rawScript.length);
console.log('rawScript tail codes (last 120) ->', rawScript.slice(-120).split('').map(c => c.charCodeAt(0)));
console.log('rawScript tail text (last 120) ->', JSON.stringify(rawScript.slice(-120)));

// find where 'return calculateFaraid;' should be (we inserted it in index.html after the function body)
const calcBodyStart = rawScript.indexOf('function calculateFaraid');
const calcBodyEnd = calcBodyStart + 6027; // from earlier analysis
console.log('calcBodyStart', calcBodyStart, 'calcBodyEnd', calcBodyEnd);
console.log('rawScript tail after calcBodyEnd (chars 37839..37995+40) ->', JSON.stringify(rawScript.slice(37839, 37995 + 40)));

// search for ')' following 'return calculateFaraid;' in rawScript with normalization
const normalized = rawScript.replace(/\s+/g, '');
const idx = normalized.indexOf('returncalculateFaraid;');
console.log('normalized marker idx', idx);
if (idx !== -1) {
  const after = normalized.slice(idx, idx + 40);
  console.log('normalized after sentinel', JSON.stringify(after));
}
