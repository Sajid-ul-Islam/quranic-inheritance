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
console.log('start', start, 'end', end, 'endMarker', endMarker);
console.log('script chars around end region', JSON.stringify(script.slice(Math.max(0,end-20), end+endMarker.length+20)));
console.log('fn slice len', (end === -1 ? -1 : (script.indexOf('}', end) + 1) - start));
