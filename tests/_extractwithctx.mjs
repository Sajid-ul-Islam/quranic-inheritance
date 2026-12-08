// Diagnostic: extract I18N, state, BN, fmtMoney, fmtCountLabel, localizeDigits, eps from index.html
// and print whether calculateFaraid runs with them injected in Node.
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const rawScript = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

// Extract the I18N constant assignment (const I18N = { ... };).
const i18nStart = rawScript.indexOf('const I18N =');
if (i18nStart === -1) throw new Error('I18N declaration not found');
const i18nEnd = rawScript.indexOf('};', i18nStart);
if (i18nEnd === -1) throw new Error('I18N end not found');
const i18nCode = rawScript.slice(i18nStart, i18nEnd + 2);

// Extract the initial state (let state = { ... };).
const stateStart = rawScript.indexOf('let state =');
if (stateStart === -1) throw new Error('state declaration not found');
const stateEnd = rawScript.indexOf('};', stateStart);
if (stateEnd === -1) throw new Error('state end not found');
const stateCode = rawScript.slice(stateStart, stateEnd + 2);

// Extract BN (BigNumber) declaration if present.
let bnCode = '';
const bnStart = rawScript.indexOf('const BN =');
if (bnStart !== -1) {
  const bnEnd = rawScript.indexOf(');', bnStart);
  if (bnEnd !== -1) bnCode = rawScript.slice(bnStart, bnEnd + 2);
}

// Extract eps if present.
let epsCode = '';
const epsStart = rawScript.indexOf('const eps =');
if (epsStart !== -1) {
  const epsEnd = rawScript.indexOf(';', epsStart);
  if (epsEnd !== -1) epsCode = rawScript.slice(epsStart, epsEnd + 1);
}

// Extract helper functions needed by calculateFaraid: localizeDigits, fmtMoney, fmtCountLabel.
function extractFunction(src, name) {
  const start = src.indexOf(`function ${name}`);
  if (start === -1) return null;
  let depth = 0;
  let started = false;
  let end = -1;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') {
      if (!started) started = true;
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0 && started) {
        end = i;
        break;
      }
    }
  }
  if (end === -1) return null;
  return src.slice(start, end + 1);
}

const localizeDigitsCode = extractFunction(rawScript, 'localizeDigits');
const fmtMoneyCode = extractFunction(rawScript, 'fmtMoney');
const fmtCountLabelCode = extractFunction(rawScript, 'fmtCountLabel');

// Extract calculateFaraid body up to and including the closing brace after the sentinel.
const marker = 'return calculateFaraid;';
const markerIdx = rawScript.indexOf(marker);
if (markerIdx === -1) throw new Error('sentinel not found');
let depth = 0;
let closeBraceIdx = -1;
const afterMarker = markerIdx + marker.length;
for (let i = afterMarker; i < rawScript.length && i < afterMarker + 200; i++) {
  const ch = rawScript[i];
  if (ch === '{') depth++;
  else if (ch === '}') {
    if (depth === 0) {
      closeBraceIdx = i;
      break;
    }
  }
}
if (closeBraceIdx === -1) throw new Error('could not locate calculateFaraid closing brace');
const fnStart = rawScript.indexOf('function calculateFaraid');
if (fnStart === -1) throw new Error('function calculateFaraid not found');
const fnBody = rawScript.slice(fnStart, closeBraceIdx + 1);

// Build a context module that declares all needed globals, then run the function.
const contextCode = `
${i18nCode}
${stateCode}
${bnCode}
${epsCode}
${localizeDigitsCode ? localizeDigitsCode : ''}
${fmtMoneyCode ? fmtMoneyCode : ''}
${fmtCountLabelCode ? fmtCountLabelCode : ''}
`;
const wrapped = contextCode + '\nreturn ' + fnBody + '\n';

console.log('wrapped tail ->', JSON.stringify(wrapped.slice(-400)));


try {
  const fn = new Function(wrapped)();
  console.log('function created; name ->', fn.name);
  console.log('fn() sample ->', fn());
  console.log('fn().rows ->', fn().rows.length);
} catch (e) {
  console.log('run failed; error ->', e.message);
  console.log('wrapped tail ->', JSON.stringify(wrapped.slice(-400)));
  throw e;
}
