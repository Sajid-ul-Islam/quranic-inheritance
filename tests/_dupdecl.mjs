import * as fs from 'node:fs';
const u = fs.readFileSync('tests/faraid.test.js', 'utf8');
const lines = u.split('\n');
lines.forEach((l, i) => {
  if (/^(const|let|var|function)\s+(I18N|state|BN|eps|BN_DIGITS|AR_DIGITS|localizeDigits|fmtMoney|fmtCountLabel|dropTrailingParenIfFollowsBodyEnd|rowOf)\b/.test(l)) console.log(i + 1, JSON.stringify(l));
});
