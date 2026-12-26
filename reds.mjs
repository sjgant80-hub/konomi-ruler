// reds.mjs — the ruler earns its existence or it does not: run it over the six reds of 2026-12-26.
// Every number here is read from the build that produced it, not typed from memory.
import { rule } from './kernel.mjs';

const REDS = [
  {
    name: 'L06 konomi-energy-proof · "energy rose 1.55× where 0.618 was predicted"',
    // data/fold.json curve: whPerThousand per depth, replies per question 9→18→27→36,
    // leaves 8/72/648/5832 against leavesHolding 8/72/648/4791, recall 0.15/0.0625/0.075/0.0625
    series: [
      { at: 'd0', work: 9,  perWork: false, capacity: 8,    holding: 8,    quality: 0.15 },
      { at: 'd1', work: 18, perWork: false, capacity: 72,   holding: 72,   quality: 0.0625 },
      { at: 'd2', work: 27, perWork: false, capacity: 648,  holding: 648,  quality: 0.075 },
      { at: 'd3', work: 36, perWork: false, capacity: 5832, holding: 4791, quality: 0.0625 },
    ],
    claim: { what: 'energy per unit of work falls at 0.618 per fold', byConstruction: false },
  },
  {
    name: 'L06 round 2 · the same data, per REPLY, depths 0–2 only',
    series: [
      { at: 'd0', work: 9,  perWork: true, capacity: 8,   holding: 8,   quality: 0.15 },
      { at: 'd1', work: 18, perWork: true, capacity: 72,  holding: 72,  quality: 0.0625 },
      { at: 'd2', work: 27, perWork: true, capacity: 648, holding: 648, quality: 0.075 },
    ],
    claim: { what: 'energy per reply falls at 0.618 per fold', byConstruction: false },
  },
  {
    name: 'konomi-ultraseed r2 · "φ spacing 1.5905, 5th of 8"',
    // every candidate landed 1.53–1.76: phi 1.5905, e/2 1.5324, and six more inside that band
    candidate: { error: 1.5905 },
    rivals: [{ name: 'e/2', error: 1.5324 }, { name: '√2', error: 1.61 }, { name: '3/2', error: 1.55 },
             { name: '2', error: 1.76 }, { name: 'π/2', error: 1.58 }, { name: '√3', error: 1.60 }, { name: 'e', error: 1.74 }],
    margin: 0.02, spread: 0.5,
    claim: { what: 'the lineage is φ-spaced', byConstruction: false },
  },
  {
    name: 'the binder · "123 of 127, 611 repos bound"',
    measured: 611,
    controls: [{ name: 'marine diesel', score: 1, plausible: false },
               { name: 'generic software vocabulary', score: 837, plausible: true }],
    minRatio: 1.5,
    claim: { what: 'the estate binds to the seven shields', byConstruction: false },
  },
  {
    name: 'ultraseed slotting · "127, then 4, then 0"',
    measured: 139,                        // S3, the one that survived the sealed bars
    controls: [{ name: 'marine diesel', score: 1, plausible: false },
               { name: 'devotional', score: 12, plausible: true },
               { name: 'body-touch decoy', score: 105, plausible: true }],
    minRatio: 1.5,
    claim: { what: 'the corpus carries the seven prime sockets', byConstruction: false },
  },
  {
    name: 'sodor-proof L10 · "the ninth node earns its place"',
    withOp: 1.000000, withoutOp: 1.000000, commuteTol: 1e-6,
    claim: { what: 'the centre node adds density', byConstruction: false },
  },
  {
    name: 'zod-rune F1 · "φ·κ = 1 held at exactly 1.000000"',
    claim: { what: 'φ·κ = 1 across every real fold', byConstruction: true },
  },
];

const PAD = 62;
console.log('='.repeat(96));
console.log('THE RULER, run over the six reds of 2026-12-26');
console.log('='.repeat(96));
const tally = {};
for (const r of REDS) {
  const v = rule(r);
  tally[v.verdict] = (tally[v.verdict] || 0) + 1;
  console.log(`\n${v.verdict.padEnd(12)} ${r.name}`);
  for (const f of v.failed) console.log(`   ✗ ${f.id.padEnd(13)} ${f.why}`);
  if (v.passed.length) console.log(`   ✓ passed      ${v.passed.join(', ')}`);
  if (v.notRun.length) console.log(`   · not run     ${v.notRun.join(', ')}`);
}
console.log('\n' + '='.repeat(96));
console.log('TALLY  ' + Object.entries(tally).map(([k, n]) => `${k} ${n}`).join('  ·  '));
console.log('='.repeat(96));
