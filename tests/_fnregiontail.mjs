import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const script = html
  .replace(/<script[^>]*>([\s\S]*?)<\/script>/, '$1')
  .replace(/\r\s*\r/g, '\n')
  .replace(/\r\s*\n/g, '\n')
  .replace(/}\r?\n*$/, '}');

const start = script.indexOf('function calculateFaraid');

function findBodyEndFn(script) {
  const start = script.indexOf('function calculateFaraid');
  if (start === -1) return -1;
  let depth = 0, startedFn = false;
  for (let i = start; i < script.length; i++) {
    const c = script[i];
    if (c === '{') {
      if (!startedFn) startedFn = true;
      depth++;
    } else if (c === '}') {
      depth--;
      if (depth === 0 && startedFn) return i;
    }
  }
  return -1;
}

const bodyEnd = findBodyEndFn(script);
console.log('bodyEnd idx', bodyEnd);
console.log('fnRegion length', bodyEnd === -1 ? -1 : bodyEnd - start);
if (bodyEnd !== -1) {
  const fnRegion = script.slice(start, bodyEnd + 1);
  console.log('fnRegion tail (last 200 chars) codes ->', fnRegion.slice(-200).split('').map(c => c.charCodeAt(0)));
  console.log('fnRegion tail text (last 200 chars) ->', JSON.stringify(fnRegion.slice(-200)));
  console.log('return calculateFaraid present?', fnRegion.includes('return calculateFaraid;'));
  console.log('full script marker idx ->', script.indexOf('return calculateFaraid;'));
  console.log('script contains html tail?', script.includes('</html>'));
  console.log('script length', script.length, 'html length', html.length);

  // search within fnRegion for return.calculateFaraid; pattern with whitespace relaxed
  const fnNorm = fnRegion.replace(/\s+/g,'');
  const markerNorm = 'returncalculateFaraid;';
  console.log('fnRegion normalized includes marker?', fnNorm.includes(markerNorm));
  console.log('fnRegion normalized marker idx ->', fnNorm.indexOf(markerNorm));
  if (fnNorm.indexOf(markerNorm) !== -1) {
    const pos = fnNorm.indexOf(markerNorm);
    console.log('fnRegion normalized context around marker ->', JSON.stringify(fnNorm.slice(Math.max(0,pos-60), pos+60)));
  }
  
  // search for occurrences of 'calculateFaraid' in fnRegion normalized to see if return-calculateFaraid pattern exists
  const calcOcc = [];
  let pos = fnNorm.indexOf('calculateFaraid');
  while (pos !== -1) {
    calcOcc.push(pos);
    pos = fnNorm.indexOf('calculateFaraid', pos + 1);
  }
  console.log('all calculateFaraid occurrences in fnRegion normalized:', calcOcc);
  calcOcc.forEach((p, i) => {
    console.log(`fnRegion normalized occurrence ${i} context (60 before, 60 after):`, JSON.stringify(fnNorm.slice(Math.max(0,p-60), p+60)));
  });
}
