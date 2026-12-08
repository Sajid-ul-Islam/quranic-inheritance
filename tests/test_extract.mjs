const script = `function calculateFaraid() {
  return calculateFaraid;
 }
`;

function lastIndexOf(hay, needle, from) {
  if (from < 0) from = 0;
  let i = hay.length;
  while (true) {
    i = hay.lastIndexOf(needle, i - 1);
    if (i <= from) break;
  }
  return i;
}

const start = script.indexOf('function calculateFaraid');
const endMarker = 'return calculateFaraid;';
let end = script.indexOf(endMarker, start);
if (end === -1) {
  end = script.lastIndexOf(endMarker);
}
if (start === -1 || end === -1) {
  throw new Error('calculateFaraid not found');
}
const fn = script.slice(start, lastIndexOf(script, '}', end) + 1);
console.log('found fn slice, start', start, 'end', end, 'sliceLen', fn.length);
