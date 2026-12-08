import { readFileSync } from 'node:fs';
const u = readFileSync('tests/faraid.test.js', 'utf8');
const lines = u.split('\n');
console.log({ lines: lines.length });
lines.forEach((l, i) => {
  if (/^(const|let|var|function)\s+(I18N|state|BN|eps|localizeDigits|fmtMoney|fmtCountLabel)\b/.test(l)) console.log(i + 1, JSON.stringify(l));
});
