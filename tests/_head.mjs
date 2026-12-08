import { readFileSync } from 'node:fs';
const { body } = await import('./_body.mjs');
let i = 0;
while (i < body.length && (body[i] === ' ' || body[i] === '\t' || body[i] === '\n')) i++;
const head = body.slice(i, i + 240);
console.log(head);
