import { readFileSync, writeFileSync } from 'node:fs';
let u = readFileSync('tests/faraid.test.js', 'utf8');
const needle = `const calculateFaraid = new Function('I18N', 'state', 'BN', 'eps', 'localizeDigits', 'fmtMoney', 'fmtCountLabel', 'return ' + body)();`;
const eol = '\r\n';
let before = u;
let n = 0;
while (true) {
  const idx = before.indexOf(needle);
  if (idx < 0) break;
  const afterIdx = before.indexOf(needle, idx + needle.length);
  if (afterIdx < 0) break;
  before = before.slice(0, idx) + needle + eol + before.slice(afterIdx + needle.length);
  n++;
  continue;
}
writeFileSync('tests/faraid.test.js', before, 'utf8');
console.log('dedup runs', n);
