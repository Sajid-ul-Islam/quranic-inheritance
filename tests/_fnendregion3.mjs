function findClosingBraceOfFn(script) {
  const start = script.indexOf('function calculateFaraid');
  if (start === -1) return null;

  let depth = 0;
  let startedFn = false;
  for (let i = start; i < script.length; i++) {
    const c = script[i];
    if (c === '{') {
      if (!startedFn) {
        startedFn = true;
      }
      depth++;
    } else if (c === '}') {
      depth--;
      if (depth === 0 && startedFn) {
        return i;
      }
    }
  }
  return null;
}

console.log('findClosingBraceOfFn not implemented yet');
export { findClosingBraceOfFn };
