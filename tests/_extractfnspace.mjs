import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

// No \r normalization yet — extract the exact script block and find the fn.
const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

const start = rawScript.indexOf('function calculateFaraid');
if (start === -1) {
  console.log('FAIL: function calculateFaraid not found in raw script');
  process.exit(1);
}

// Find the sentinel as inserted in index.html (with exact \r\n line endings).
const sentinel = 'return calculateFaraid;';
const sentinelIdx = rawScript.indexOf(sentinel, start);
if (sentinelIdx === -1) {
  console.log('FAIL: sentinel not found after fn start');
  process.exit(1);
}

// Slice from function start to just after the sentinel.
let body = rawScript.slice(start, sentinelIdx + sentinel.length);
console.log('body length', body.length);
console.log('body ends with sentinel', body.endsWith(sentinel));
console.log('body char codes last 120 ->', body.slice(-120).split('').map(c => c.charCodeAt(0)));
console.log('body text last 120 ->', JSON.stringify(body.slice(-120)));

// Now strip any trailing ')' that is outside the function body but present in rawScript
// because the function was defined inside an IIFE: `function calculateFaraid(){...})`.
// In rawScript, the body we sliced may end with `return calculateFaraid;`, and the next
// character in rawScript may be ')', '}', whitespace, newline, or the comment we inserted.
const nextChars = rawScript.slice(sentinelIdx + sentinel.length, sentinelIdx + sentinel.length + 10);
console.log('nextChars (rawScript after sentinel) codes ->', nextChars.split('').map(c => c.charCodeAt(0)));
console.log('nextChars text ->', JSON.stringify(nextChars));

// If the next non-whitespace char in rawScript after the sentinel is ')', drop it.
const trimmedEnd = sentinelIdx + sentinel.length;
let i = trimmedEnd;
while (i < rawScript.length && (rawScript[i] === ' ' || rawScript[i] === '\t' || rawScript[i] === '\n' || rawScript[i] === '\r')) {
  i++;
}
const firstNonWsAfter = i < rawScript.length ? rawScript[i] : null;
console.log('first non-whitespace after sentinel (rawScript):', firstNonWsAfter, 'code:', firstNonWsAfter ? firstNonWsAfter.charCodeAt(0) : null);

if (firstNonWsAfter === ')') {
  console.log('Dropping trailing ) from body because it is outside the function body.');
  body = body.slice(0, -1);
  console.log('body now ends with sentinel?', body.endsWith(sentinel));
  console.log('body char codes last 120 ->', body.slice(-120).split('').map(c => c.charCodeAt(0)));
}

// Verify the body compiles as the function.
try {
  const fn = new Function('return ' + body)();
  console.log('function created successfully; name ->', fn.name);
  console.log('function() returns shape ->', Object.keys(fn()));
} catch (e) {
  console.log('function creation failed; body tail ->', JSON.stringify(body.slice(-120)));
  throw e;
}
