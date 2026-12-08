import { readFileSync } from 'node:fs';
const u = readFileSync('tests/faraid.test.js', 'utf8');
const lines = u.split('\n');
for (let i = 338; i < 410; i++) console.log(i + 1, JSON.stringify(lines[i]));
