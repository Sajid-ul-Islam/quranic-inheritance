import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

// search for "return calculateFaraid" with forgiveness: optional spaces before semicolon, any newline continuation
const lenientMarker = 'returncalculateFaraid'.replace('calculateFaraid','calculateFaraid;');
// use normalized search
const normalized = rawScript.replace(/\s+/g,'');

// find any 'return' followed by 'calculateFaraid' within normalized script
const returnIdx = normalized.indexOf('return');
console.log('first return idx in normalized', returnIdx);
const nextCalc = normalized.indexOf('calculateFaraid', returnIdx);
console.log('first calculateFaraid after first return', nextCalc);
const snippet = normalized.slice(returnIdx, nextCalc + 16).slice(0, 200);
console.log('snippet between first return and calculateFaraid', JSON.stringify(snippet));

const markerNorm = 'returncalculateFaraid;';

// Also try just the function name in the return statement context: 'returncalculateFaraid'
const patReturnCalc = 'returncalculateFaraid';
console.log('normalized includes returncalculateFaraid?', normalized.includes(patReturnCalc));
console.log('normalized idx of returncalculateFaraid ->', normalized.indexOf(patReturnCalc));

// Maybe the function is wrapped in parentheses or called differently: search for 'calculateFaraid' near a 'return'
// find all occurrences of 'calculateFaraid' in normalized
const occ = [];
let o = normalized.indexOf('calculateFaraid');
while (o !== -1) {
  occ.push(o);
  o = normalized.indexOf('calculateFaraid', o + 1);
}
console.log('all calculateFaraid occurrences:', occ);

// for each occurrence, show 60 chars after (normalized) to see context
occ.forEach((pos, i) => {
  const ctx = normalized.slice(pos, pos + 80);
  console.log(`occurrence ${i} context:`, JSON.stringify(ctx));
});


console.log('lenient marker (return calculateFaraid; with spaces collapsed) ->', markerNorm);
console.log('normalized script includes marker?', normalized.includes(markerNorm));
const idxNorm = normalized.indexOf(markerNorm);
console.log('normalized idx ->', idxNorm);

if (idxNorm === -1) {
  // fallback: search for 'calculateFaraid' return pattern: 'returncalculateFaraid'
  const pat = 'returncalculateFaraid';
  console.log('normalized includes returncalculateFaraid?', normalized.includes(pat));
  console.log('normalized idx of returncalculateFaraid ->', normalized.indexOf(pat));
}
