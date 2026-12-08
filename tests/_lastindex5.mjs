function lastIndexOf(hay, needle, from) {
  if (from < 0) from = 0;
  let i = hay.length;
  while (true) {
    i = hay.lastIndexOf(needle, i - 1);
    if (i <= from) break;
  }
  return i;
}

const script = `function calculateFaraid() {
  return calculateFaraid;
 }
 `;

const start = script.indexOf('function calculateFaraid');
const endMarker = 'return calculateFaraid;';
let end = script.indexOf(endMarker, start);
if (end === -1) {
  end = script.lastIndexOf(endMarker);
}
console.log('end', end, 'script length', script.length);
console.log('lastIndexOf } after end', lastIndexOf(script, '}', end));
const fn = script.slice(start, lastIndexOf(script, '}', end) + 1);
console.log('sliceLen', fn.length);
console.log('fn slice around end', JSON.stringify(fn.slice(-20)));
