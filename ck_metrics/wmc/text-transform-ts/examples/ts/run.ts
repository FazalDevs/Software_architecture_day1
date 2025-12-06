// examples/ts/run.ts
import { BadTextProcessor, TextTransformer } from './text-transformer';

// Input
const lines = [
  '  Hello, World!  ',
  'This is a test.',
  'Replace me please.'
];

const opts = {
  trim: true,
  removePunctuation: true,
  replacements: { 'Replace': 'Change', 'please': 'now' },
  toLower: true
};

// RUN BOTH PROCESSORS
console.log('=== BAD PROCESSOR OUTPUT ===');
const bad = new BadTextProcessor();
console.log(bad.processAll(lines, opts));

console.log('\n=== CLEAN PROCESSOR OUTPUT ===');
const clean = new TextTransformer();
console.log(clean.processAll(lines, opts));

// -------------------------------------------------
// CREATIVE WMC EXPLANATION
// -------------------------------------------------
console.log('\n');
console.log('===========================================');
console.log('         WMC (Weighted Methods per Class) Report');
console.log('===========================================\n');

//  BAD PROCESSOR — explains HIGH WMC
console.log(' BadTextProcessor');
console.log('- Contains ONE giant method: processAll()');
console.log('- Many branching decisions (if/else, try/catch, loops)');
console.log('- Complexity (CC) is concentrated in a single method');
console.log('- Result: HIGH WMC → Hard to maintain, hard to test\n');

//  CLEAN PROCESSOR — explains LOWER WMC
console.log(' TextTransformer');
console.log('- Breaks logic into MANY small methods:');
console.log('   maybeTrim(), maybeRemovePunctuation(), applyReplacements(), applyCase(), persistSafely()');
console.log('- Each method has CC ≈ 1');
console.log('- Complexity is distributed, not concentrated');
console.log('- Result: LOWER WMC → Easier to maintain, easier to test\n');

console.log('===========================================');
console.log('This example demonstrates how refactoring reduces WMC');
console.log('and makes a system more modular and maintainable.');
console.log('===========================================\n');
