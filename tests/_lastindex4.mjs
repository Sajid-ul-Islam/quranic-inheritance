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

function debug() {
  const start = script.indexOf('function calculateFaraid');
  const endMarker = 'return calculateFaraid;';
  let end = script.indexOf(endMarker, start);
  if (end === -1) {
    end = script.lastIndexOf(endMarker);
  }
  console.log('script length', script.length);
  console.log('start', start, 'end', end);
  console.log('end region', JSON.stringify(script.slice(Math.max(0,end-20), end+endMarker.length+20)), 'endCharCode', script.charCodeAt(end));
  for (let i=Math.max(0,end-40); i<Math.min(script.length,end+endMarker.length+40); i++) {
    console.log('idx', i, 'char', JSON.stringify(script[i]), 'code', script.charCodeAt(i));
  }
}

debug();
