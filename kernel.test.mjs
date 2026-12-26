import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as K from './kernel.mjs';

// ── 1 · WORK ────────────────────────────────────────────────────────────────
test('work: constant work passes', () => {
  const r = K.workCheck([{ work: 10 }, { work: 10 }, { work: 10 }]);
  assert.equal(r.ok, true);
});
test('work: moving work without dividing by it FAILS — the L06 fault exactly', () => {
  const r = K.workCheck([{ work: 9 }, { work: 18 }, { work: 27 }, { work: 36 }]);
  assert.equal(r.ok, false);
  assert.match(r.why, /9 → 18 → 27 → 36/);
  assert.match(r.why, /more work as more cost/);
});
test('work: moving work WITH perWork passes — the fix', () => {
  const r = K.workCheck([{ work: 9, perWork: true }, { work: 18, perWork: true }, { work: 36, perWork: true }]);
  assert.equal(r.ok, true);
});
test('work: nothing to check reports not-run, never a pass', () => {
  assert.equal(K.workCheck([]).ok, null);
  assert.equal(K.workCheck([{ work: 5 }]).ok, null);
});

// ── 2 · SATURATION ──────────────────────────────────────────────────────────
test('saturation: fully held passes', () => {
  assert.equal(K.saturationCheck([{ at: 'd0', capacity: 8, holding: 8 }, { at: 'd1', capacity: 72, holding: 72 }]).ok, true);
});
test('saturation: an unheld point FAILS — L06 depth 3, 4791 of 5832', () => {
  const r = K.saturationCheck([{ at: 'd3', capacity: 5832, holding: 4791 }]);
  assert.equal(r.ok, false);
  assert.match(r.why, /4791 of 5832 \(82\.2%\)/);
  assert.match(r.why, /empty air/);
});
test('saturation: no capacity given is not-run', () => {
  assert.equal(K.saturationCheck([{ at: 'd0' }]).ok, null);
});

// ── 3 · PRECONDITION ────────────────────────────────────────────────────────
test('precondition: quality holding passes', () => {
  assert.equal(K.preconditionCheck([{ quality: 0.5 }, { quality: 0.5 }, { quality: 0.7 }]).ok, true);
});
test('precondition: quality falling FAILS — recall 0.15 → 0.0625', () => {
  const r = K.preconditionCheck([{ quality: 0.15 }, { quality: 0.0625 }]);
  assert.equal(r.ok, false);
  assert.match(r.why, /worse at its job/);
});

// ── 4 · RIVALS ──────────────────────────────────────────────────────────────
test('rivals: a clear win passes', () => {
  const r = K.rivalCheck({ error: 0.05 }, [{ name: 'a', error: 0.9 }, { name: 'b', error: 1.2 }], 0.02, 0.5);
  assert.equal(r.ok, true);
});
test('rivals: everything clustered is the ABSENCE of a constant — ultraseed', () => {
  const r = K.rivalCheck({ error: 1.5905 }, [{ name: 'e/2', error: 1.5324 }, { name: '2', error: 1.76 }], 0.02, 0.5);
  assert.equal(r.ok, false);
  assert.match(r.why, /ABSENCE of a constant/);
});
test('rivals: a rival fitting better FAILS', () => {
  const r = K.rivalCheck({ error: 1.6 }, [{ name: 'e/2', error: 0.4 }], 0.02, 0.5);
  assert.equal(r.ok, false);
  assert.match(r.why, /e\/2/);
});
test('rivals: a lead under the sealed margin FAILS', () => {
  const r = K.rivalCheck({ error: 0.50 }, [{ name: 'x', error: 0.51 }, { name: 'y', error: 1.4 }], 0.02, 0.5);
  assert.equal(r.ok, false);
  assert.match(r.why, /under the sealed margin/);
});

// ── 5 · CONTROL ─────────────────────────────────────────────────────────────
test('control: clearing a plausible control passes', () => {
  const r = K.controlCheck(900, [{ name: 'absurd', score: 10, plausible: false }, { name: 'plausible', score: 100, plausible: true }], 1.5);
  assert.equal(r.ok, true);
});
test('control: losing to the plausible control FAILS — the binder, 611 against 837', () => {
  const r = K.controlCheck(611, [{ name: 'marine diesel', score: 1, plausible: false }, { name: 'generic software vocabulary', score: 837, plausible: true }], 1.5);
  assert.equal(r.ok, false);
  assert.match(r.why, /0\.73×/);
});
test('control: an absurd control ALONE is no bar', () => {
  const r = K.controlCheck(611, [{ name: 'marine diesel', score: 1, plausible: false }], 1.5);
  assert.equal(r.ok, false);
  assert.match(r.why, /absurd control alone is not a bar/);
});

// ── 6 · COMMUTES ────────────────────────────────────────────────────────────
test('commutes: an operation that changes the result passes', () => {
  assert.equal(K.commuteCheck(1.618, 1.0, 1e-6).ok, true);
});
test('commutes: an operation that commutes FAILS — sodor, 1.000000 both ways', () => {
  const r = K.commuteCheck(1.000000, 1.000000, 1e-6);
  assert.equal(r.ok, false);
  assert.match(r.why, /detour/);
});

// ── 7 · IDENTITY ────────────────────────────────────────────────────────────
test('identity: a real claim passes', () => {
  assert.equal(K.identityCheck({ what: 'x falls at 0.618', byConstruction: false }).ok, true);
});
test('identity: true by construction FAILS — φ·κ = 1', () => {
  const r = K.identityCheck({ what: 'φ·κ = 1', byConstruction: true });
  assert.equal(r.ok, false);
  assert.match(r.why, /never a measurement/);
});

// ── the whole ruler ─────────────────────────────────────────────────────────
test('rule: everything checkable passing gives MEASURED', () => {
  const v = K.rule({
    name: 'clean', series: [{ at: 'a', work: 5, capacity: 10, holding: 10, quality: 0.8 }, { at: 'b', work: 5, capacity: 10, holding: 10, quality: 0.9 }],
    candidate: { error: 0.05 }, rivals: [{ name: 'r', error: 0.9 }], margin: 0.02, spread: 0.5,
    measured: 900, controls: [{ name: 'p', score: 100, plausible: true }], minRatio: 1.5,
    withOp: 2, withoutOp: 1, claim: { what: 'real', byConstruction: false },
  });
  assert.equal(v.verdict, 'MEASURED');
  assert.equal(v.failed.length, 0);
});
test('rule: a work fault gives RULER-FAULT', () => {
  const v = K.rule({ series: [{ work: 9 }, { work: 18 }], claim: { byConstruction: false } });
  assert.equal(v.verdict, 'RULER-FAULT');
});
test('rule: losing to a control gives VOID', () => {
  const v = K.rule({ measured: 611, controls: [{ name: 'p', score: 837, plausible: true }], minRatio: 1.5, claim: { byConstruction: false } });
  assert.equal(v.verdict, 'VOID');
});
test('rule: by-construction gives IDENTITY and outranks the rest', () => {
  const v = K.rule({ series: [{ work: 9 }, { work: 18 }], claim: { what: 'φ·κ=1', byConstruction: true } });
  assert.equal(v.verdict, 'IDENTITY');
});
test('rule: checks with nothing to check are notRun, never passed', () => {
  const v = K.rule({ claim: { byConstruction: false } });
  assert.ok(v.notRun.includes('work'));
  assert.ok(v.notRun.includes('control'));
  assert.ok(!v.passed.includes('work'));
});

// ── total on garbage: a pure kernel never throws ────────────────────────────
test('total: no shape of garbage throws', () => {
  const junk = [null, undefined, 0, '', NaN, Infinity, [], {}, 'x', true, { series: 'no' }, { series: [null, 1, 'a'] },
    { candidate: NaN, rivals: 'no', margin: 'x' }, { controls: [null] }, { withOp: 'a', withoutOp: {} },
    { claim: { toString() { throw new Error('hostile'); } } }];
  for (const j of junk) assert.doesNotThrow(() => K.rule(j), `threw on ${JSON.stringify(j)}`);
  for (const j of junk) {
    assert.doesNotThrow(() => K.workCheck(j));
    assert.doesNotThrow(() => K.saturationCheck(j));
    assert.doesNotThrow(() => K.preconditionCheck(j));
    assert.doesNotThrow(() => K.rivalCheck(j, j, j, j));
    assert.doesNotThrow(() => K.controlCheck(j, j, j));
    assert.doesNotThrow(() => K.commuteCheck(j, j, j));
    assert.doesNotThrow(() => K.identityCheck(j));
  }
});
test('total: a verdict is always one of the five', () => {
  for (const j of [null, {}, { claim: null }, 42, [], 'x']) assert.ok(K.VERDICTS.includes(K.rule(j).verdict), 'got ' + K.rule(j).verdict);
});

// ── THE BOUNDARY SUITE ──────────────────────────────────────────────────────
// The mutation gate killed 43 of 73 and left 30: every survivor was a threshold
// or a null-guard. The original suite tested obvious passes and obvious fails and
// never the knife edge, so <, <=, ===, !== and || all read the same. These pin it.

test('guards: ONE null on each side, not both — || must not read as &&', () => {
  // with both null, && and || agree; only one-sided inputs separate them
  assert.equal(K.commuteCheck(1, null, 1e-9).ok, null, 'withoutOp null alone');
  assert.equal(K.commuteCheck(null, 1, 1e-9).ok, null, 'withOp null alone');
  assert.equal(K.rivalCheck({ error: 0.1 }, [{ name: 'r', error: 0.9 }], null, 0.5).ok, null, 'margin null alone');
  assert.equal(K.rivalCheck(null, [{ name: 'r', error: 0.9 }], 0.02, 0.5).ok, null, 'candidate null alone');
  assert.equal(K.rivalCheck({ error: 0.1 }, [], 0.02, 0.5).ok, null, 'rivals empty alone');
  assert.equal(K.controlCheck(null, [{ name: 'c', score: 5, plausible: true }], 1.5).ok, null, 'measured null alone');
  assert.equal(K.controlCheck(900, [], 1.5).ok, null, 'controls empty alone');
  assert.equal(K.controlCheck(900, [{ name: 'c', score: 5, plausible: true }], null).ok, null, 'minRatio null alone');
});

test('work: EXACTLY two points is enough to check, one is not', () => {
  assert.equal(K.workCheck([{ work: 5 }]).ok, null, 'one point cannot be checked');
  assert.notEqual(K.workCheck([{ work: 5 }, { work: 5 }]).ok, null, 'two points can');
});

test('saturation: holding EXACTLY equal to capacity passes, one short fails', () => {
  assert.equal(K.saturationCheck([{ at: 'x', capacity: 100, holding: 100 }]).ok, true);
  assert.equal(K.saturationCheck([{ at: 'x', capacity: 100, holding: 99 }]).ok, false);
  // zero capacity cannot be a share, so it is unusable evidence rather than a silent pass
  assert.equal(K.saturationCheck([{ at: 'x', capacity: 0, holding: 0 }]).ok, null, 'zero capacity is unusable, not a pass');
  assert.equal(K.saturationCheck([{ at: 'x', capacity: -5, holding: 1 }]).ok, null, 'negative capacity is unusable');
  assert.equal(K.saturationCheck([{ at: 'x' }]).ok, null, 'no capacity at all is nothing to check');
  assert.equal(K.saturationCheck([{ at: 'a', capacity: 10, holding: 10 }, { at: 'b', capacity: 10 }]).ok, null,
    'one comparable point and one incomplete point cannot clear it either');
});

test('precondition: quality EXACTLY flat passes — only a fall fails', () => {
  assert.equal(K.preconditionCheck([{ quality: 0.5 }, { quality: 0.5 }]).ok, true, 'flat holds');
  assert.equal(K.preconditionCheck([{ quality: 0.5 }, { quality: 0.4999 }]).ok, false, 'any fall fails');
  assert.equal(K.preconditionCheck([{ quality: 0.5 }]).ok, null, 'one point cannot be checked');
});

test('rivals: spread EXACTLY at the floor passes, a hair under fails', () => {
  // range is max-min across candidate and rivals
  assert.equal(K.rivalCheck({ error: 0.0 }, [{ name: 'r', error: 0.5 }], 0.02, 0.5).ok, true, 'range 0.5 == floor 0.5');
  assert.equal(K.rivalCheck({ error: 0.0 }, [{ name: 'r', error: 0.4999 }], 0.02, 0.5).ok, false, 'range under floor');
});

test('rivals: margin EXACTLY met passes, under it fails — on binary-exact values', () => {
  // 0.52 - 0.50 is 0.020000000000000018 in float, so it is NOT a boundary case. Quarters are exact.
  assert.equal(0.5 - 0.25, 0.25, 'the arithmetic is exact, so this really is the boundary');
  assert.equal(K.rivalCheck({ error: 0.25 }, [{ name: 'x', error: 0.5 }, { name: 'y', error: 1.5 }], 0.25, 0.5).ok, true, 'lead == margin clears it');
  assert.equal(K.rivalCheck({ error: 0.25 }, [{ name: 'x', error: 0.5 }, { name: 'y', error: 1.5 }], 0.26, 0.5).ok, false, 'lead under margin fails');
});

test('rivals: candidate EXACTLY tying the best rival fails', () => {
  assert.equal(K.rivalCheck({ error: 0.4 }, [{ name: 'tie', error: 0.4 }, { name: 'far', error: 1.5 }], 0.02, 0.5).ok, false);
});

test('control: ratio EXACTLY at the bar passes, a hair under fails', () => {
  assert.equal(K.controlCheck(150, [{ name: 'p', score: 100, plausible: true }], 1.5).ok, true, '1.50 == bar');
  assert.equal(K.controlCheck(149, [{ name: 'p', score: 100, plausible: true }], 1.5).ok, false, 'just under');
});

test('control: a zero-scoring control cannot fail the measure', () => {
  assert.equal(K.controlCheck(5, [{ name: 'p', score: 0, plausible: true }], 1.5).ok, true);
});

test('commutes: a difference EXACTLY at the tolerance still commutes', () => {
  assert.equal(K.commuteCheck(1.0, 1.0 + 1e-6, 1e-6).ok, false, 'exactly tol is within tol');
  assert.equal(K.commuteCheck(1.0, 1.0 + 2e-6, 1e-6).ok, true, 'over tol differs');
  assert.equal(K.commuteCheck(1, 1, null).ok, false, 'null tol defaults, still commutes');
});

test('κ band: every threshold pinned exactly — 0.25, κ, 0.8', () => {
  // build measurements with a known held/checkable ratio by choosing which checks can run
  const mk = (ok, bad) => {
    const m = { claim: { byConstruction: !ok } };
    return m;
  };
  // 1 of 1 held = 1.0 → gold
  let v = K.rule({ claim: { byConstruction: false } });
  assert.equal(v.kappa.of, 1); assert.equal(v.kappa.kappa, 1); assert.equal(v.kappa.band, 'gold');
  // 0 of 1 held = 0 → cold
  v = K.rule({ claim: { byConstruction: true } });
  assert.equal(v.kappa.kappa, 0); assert.equal(v.kappa.band, 'cold');
  // 1 of 2 = 0.5 → work (under κ, over 0.25)
  v = K.rule({ series: [{ work: 9 }, { work: 18 }], claim: { byConstruction: false } });
  assert.equal(v.kappa.held, 1); assert.equal(v.kappa.of, 2); assert.equal(v.kappa.kappa, 0.5);
  assert.equal(v.kappa.band, 'work'); assert.equal(v.kappa.atKappa, false);
  // identity ALWAYS has something to check (a missing claim is not by-construction), so rule() is never 0 of 0
  v = K.rule({});
  assert.equal(v.kappa.of, 1, 'identity always runs'); assert.equal(v.kappa.kappa, 1);
  assert.equal(v.notRun.length, 6, 'the other six had nothing to check');
});

test('κ band: 3 of 4 held is 0.75 — resonant, above κ, below gold', () => {
  const v = K.rule({
    series: [{ at: 'a', work: 5, perWork: true, capacity: 9, holding: 9, quality: 0.5 },
             { at: 'b', work: 7, perWork: true, capacity: 9, holding: 9, quality: 0.4 }],
    claim: { byConstruction: false },
  });
  assert.equal(v.kappa.held, 3); assert.equal(v.kappa.of, 4); assert.equal(v.kappa.kappa, 0.75);
  assert.equal(v.kappa.band, 'resonant'); assert.equal(v.kappa.atKappa, true);
});

test('verdict precedence is exact: IDENTITY over VOID over RULER-FAULT', () => {
  const base = { series: [{ work: 9 }, { work: 18 }] };                      // work fault
  const ctl = { measured: 1, controls: [{ name: 'p', score: 99, plausible: true }], minRatio: 1.5 };
  assert.equal(K.rule({ ...base, claim: { byConstruction: false } }).verdict, 'RULER-FAULT');
  assert.equal(K.rule({ ...base, ...ctl, claim: { byConstruction: false } }).verdict, 'VOID');
  assert.equal(K.rule({ ...base, ...ctl, claim: { byConstruction: true } }).verdict, 'IDENTITY');
  assert.equal(K.rule({ withOp: 1, withoutOp: 1, ...base, ...ctl, claim: { byConstruction: false } }).verdict, 'IDENTITY');
});

test('isObj: an array is not an object here — a claim array cannot declare an identity', () => {
  assert.equal(K.identityCheck([{ byConstruction: true }]).ok, true, 'an array claim declares nothing');
  assert.equal(K.identityCheck({ byConstruction: true }).ok, false);
});

test('work: 0 -> 5 MOVED, even though the ratio is undefined (Nexus finding 3)', () => {
  // the first version skipped zero predecessors, so this read as constant work and passed. It is not
  // constant: the work plainly changed and only the RATIO is undefined.
  const r = K.workCheck([{ work: 0 }, { work: 5 }]);
  assert.equal(r.ok, false, 'movement without division by it is a fault, undefined ratio or not');
  assert.match(r.why, /0 → 5/);
  assert.match(r.why, /undefined rather than unchanged/);
  assert.equal(K.workCheck([{ work: 0, perWork: true }, { work: 5, perWork: true }]).ok, true, 'declared per-work is fine');
});

test('ratios: the series is read forwards — later over earlier', () => {
  // work doubling must be SEEN as moving; if the index walked the other way it would read out of range
  const r = K.workCheck([{ work: 1 }, { work: 2 }, { work: 4 }]);
  assert.equal(r.ok, false);
  assert.match(r.why, /1 → 2 → 4/);
});

test('num: a non-finite number is not a number', () => {
  assert.equal(K.saturationCheck([{ at: 'x', capacity: Infinity, holding: 1 }]).ok, null);
  assert.equal(K.saturationCheck([{ at: 'x', capacity: NaN, holding: 1 }]).ok, null);
  assert.equal(K.preconditionCheck([{ quality: NaN }, { quality: NaN }]).ok, null);
});

test('ok is exactly true/false/null — never truthy', () => {
  const v = K.rule({ series: [{ work: 9 }, { work: 18 }], claim: { byConstruction: false } });
  for (const c of v.checks) assert.ok(c.ok === true || c.ok === false || c.ok === null, `${c.id} ok=${c.ok}`);
  assert.equal(v.passed.length + v.failed.length + v.notRun.length, v.checks.length);
});

test('every check carries its seed provenance', () => {
  const v = K.rule({ claim: { byConstruction: false } });
  for (const c of v.checks) assert.ok(typeof c.seed === 'string' && c.seed.length > 10, `${c.id} has no provenance`);
});

// ── THE HELPERS, PINNED DIRECTLY ────────────────────────────────────────────
// 19 mutants survived the boundary suite. Every one was in a pure helper or on a
// threshold no ratio reachable through rule() can land on exactly. A pure kernel's
// helpers are part of its contract, so they are exported and pinned here.

test('num: only a finite number is a number', () => {
  assert.equal(K.num(5), 5);
  assert.equal(K.num(0), 0, 'zero is a number');
  assert.equal(K.num(-1.5), -1.5);
  assert.equal(K.num('5'), null, 'a numeric string is not');
  assert.equal(K.num(NaN), null);
  assert.equal(K.num(Infinity), null);
  assert.equal(K.num(-Infinity), null);
  assert.equal(K.num(null), null);
  assert.equal(K.num(true), null, 'a boolean is not');
});

test('str: total, and null/undefined give the empty string', () => {
  assert.equal(K.str('x'), 'x');
  assert.equal(K.str(''), '');
  assert.equal(K.str(null), '', 'null');
  assert.equal(K.str(undefined), '', 'undefined');
  assert.equal(K.str(5), '5', 'a number renders');
  assert.equal(K.str(0), '0', 'zero renders, it is not nullish');
  assert.equal(K.str(false), 'false', 'false renders, it is not nullish');
  assert.equal(K.str({ toString() { throw new Error('hostile'); } }), '', 'a throwing toString yields empty');
});

test('ratios: later over earlier, zero predecessors skipped', () => {
  assert.deepEqual(K.ratios([2, 4, 8]), [2, 2], 'forwards, not backwards');
  assert.deepEqual(K.ratios([1, 3]), [3]);
  assert.deepEqual(K.ratios([4, 2]), [0.5], 'a fall is a ratio under one');
  assert.deepEqual(K.ratios([0, 5]), [null], 'a zero predecessor gives an UNDEFINED ratio, not an absent one');
  assert.deepEqual(K.ratios([0, 0]), [1], 'zero to zero did not move');
  assert.equal(K.moved([0, 5]), true, 'and an undefined ratio still counts as movement');
  assert.equal(K.moved([3, 3]), false);
  assert.deepEqual(K.ratios([5, 0]), [0], 'a zero successor does');
  assert.deepEqual(K.ratios([7]), [], 'one point, no ratios');
  assert.deepEqual(K.ratios([]), []);
});

test('near: the tolerance is inclusive', () => {
  assert.equal(K.near(1, 1, 0), true, 'identical at zero tolerance');
  assert.equal(K.near(1, 1.25, 0.25), true, 'exactly at tolerance is within it');
  assert.equal(K.near(1, 1.5, 0.25), false, 'over tolerance is not');
  assert.equal(K.near(1.25, 1, 0.25), true, 'symmetric');
});

test('mean: empty is null, not zero', () => {
  assert.equal(K.mean([]), null, 'no points has no mean');
  assert.equal(K.mean([2, 4]), 3);
  assert.equal(K.mean([5]), 5);
});

test('bandOf: all three thresholds are inclusive, pinned exactly', () => {
  // these ratios are unreachable through rule(), so this is the only place they can be pinned
  assert.equal(K.bandOf(0.8), 'gold', '0.8 exactly is gold');
  assert.equal(K.bandOf(0.7999), 'resonant', 'a hair under 0.8 is not gold');
  assert.equal(K.bandOf(K.KAPPA), 'resonant', 'kappa exactly is resonant');
  assert.equal(K.bandOf(K.KAPPA - 1e-12), 'work', 'a hair under kappa is not resonant');
  assert.equal(K.bandOf(0.25), 'work', '0.25 exactly is work');
  assert.equal(K.bandOf(0.2499), 'cold', 'a hair under 0.25 is cold');
  assert.equal(K.bandOf(0), 'cold');
  assert.equal(K.bandOf(1), 'gold');
});

test('kappa: 0.618 is the target and the fixed point, to the digit', () => {
  assert.equal(+K.KAPPA.toFixed(4), 0.618);
  assert.ok(Math.abs(K.KAPPA * (1 + K.KAPPA) - 1) < 1e-15, 'kappa squared plus kappa is one');
});

test('saturation: share EXACTLY at the epsilon boundary is still held', () => {
  // 1e9-1 over 1e9 is exactly 1 - 1e-9, the comparison's own boundary
  assert.equal(K.saturationCheck([{ at: 'x', capacity: 1e9, holding: 1e9 - 1 }]).ok, true, '1 - 1e-9 is not under it');
  assert.equal(K.saturationCheck([{ at: 'x', capacity: 1e8, holding: 1e8 - 1 }]).ok, false, '1 - 1e-8 is');
  assert.equal(K.saturationCheck([{ at: 'x', capacity: 10, holding: 11 }]).ok, true, 'holding over capacity is not unheld');
  assert.equal(K.saturationCheck([{ capacity: null, holding: 5 }]).ok, null, 'occupancy without capacity is also missing evidence');
  // capacity without occupancy is MISSING EVIDENCE, never a pass (Nexus finding 4)
  assert.equal(K.saturationCheck([{ capacity: 5, holding: null }]).ok, null, 'capacity alone cannot clear this check');
});

test('precondition: a fall EXACTLY at the epsilon boundary still holds', () => {
  assert.equal(K.preconditionCheck([{ quality: 1e9 }, { quality: 1e9 - 1 }]).ok, true, '1 - 1e-9 of the first is not a fall');
  assert.equal(K.preconditionCheck([{ quality: 1e8 }, { quality: 1e8 - 1 }]).ok, false, '1 - 1e-8 is');
});

test('rivals: the FIRST of two equal-error rivals is the one reported', () => {
  const r = K.rivalCheck({ error: 0.01 }, [{ name: 'first', error: 0.5 }, { name: 'second', error: 0.5 }, { name: 'far', error: 1.5 }], 0.02, 0.5);
  assert.equal(r.ok, true);
  assert.match(r.why, /first/, 'the reduce keeps the earlier on a tie');
  assert.ok(!/second/.test(r.why));
});

test('rivals: a tie fails on the MARGIN, not on "a rival fits better"', () => {
  const r = K.rivalCheck({ error: 0.4 }, [{ name: 'tie', error: 0.4 }, { name: 'far', error: 1.5 }], 0.02, 0.5);
  assert.equal(r.ok, false);
  assert.match(r.why, /under the sealed margin/, 'equal is not greater');
  assert.ok(!/fits better/.test(r.why));
});

test('rivals: an unnamed rival is still reported, as "rival"', () => {
  const win = K.rivalCheck({ error: 0.01 }, [{ error: 0.9 }], 0.02, 0.5);
  assert.equal(win.ok, true); assert.match(win.why, /rival/);
  const lose = K.rivalCheck({ error: 1.9 }, [{ error: 0.9 }], 0.02, 0.5);
  assert.equal(lose.ok, false); assert.match(lose.why, /rival 0\.9000/);
});

test('identity: a by-construction claim with no "what" still names something', () => {
  const r = K.identityCheck({ byConstruction: true });
  assert.equal(r.ok, false);
  assert.match(r.why, /the result/, 'falls back rather than printing empty quotes');
  assert.match(K.identityCheck({ byConstruction: true, what: 'phi times kappa' }).why, /phi times kappa/);
});

test('says: each verdict carries its own sentence, and they differ', () => {
  const says = {};
  says.MEASURED = K.rule({ applicable: ['identity'], claim: { byConstruction: false } }).says;
  says['RULER-FAULT'] = K.rule({ applicable: ['work', 'identity'], series: [{ work: 9 }, { work: 18 }], claim: { byConstruction: false } }).says;
  says.VOID = K.rule({ applicable: ['control', 'identity'], measured: 1, controls: [{ name: 'p', score: 99, plausible: true }], minRatio: 1.5, claim: { byConstruction: false } }).says;
  says.IDENTITY = K.rule({ applicable: ['identity'], claim: { byConstruction: true } }).says;
  assert.match(says.MEASURED, /may carry a verdict/);
  assert.match(says['RULER-FAULT'], /apparatus is wrong/);
  assert.match(says.VOID, /cannot tell its claim/);
  assert.match(says.IDENTITY, /not evidence/);
  says['INSUFFICIENT-EVIDENCE'] = K.rule({}).says;
  assert.match(says['INSUFFICIENT-EVIDENCE'], /missing evidence is not a successful measurement/);
  assert.equal(new Set(Object.values(says)).size, 5, 'five distinct sentences');
});

test('saturation: an unheld point with no name is reported as "?"', () => {
  const r = K.saturationCheck([{ capacity: 100, holding: 99 }]);   // no `at`
  assert.equal(r.ok, false);
  assert.match(r.why, /\? holds 99 of 100/, 'a nameless point still names itself');
});

// ── NEXUS'S FINDINGS, PINNED ────────────────────────────────────────────────
// Found by Nexus (Gary W. Floyd's system) on 2026-12-26, against the live page.
// Every one reproduced exactly here before it was fixed. These tests exist so the
// same hole cannot reopen — and because the earlier tests ASSERTED the holes were
// correct, which is how 72 of 73 mutants died on a kernel with a logic fault.

test('NEXUS 1: an empty measurement is INSUFFICIENT-EVIDENCE, never gold', () => {
  const v = K.rule({});
  assert.equal(v.verdict, 'INSUFFICIENT-EVIDENCE', 'the first version returned MEASURED at kappa 1.000, band gold');
  assert.equal(v.evidence.executed, 1);
  assert.equal(v.evidence.applicable, 7, 'silence does not narrow what applies');
  assert.equal(v.evidence.coverage, 0.1429);
  assert.equal(v.evidence.complete, false);
  assert.equal(v.evidence.missing.length, 6);
  assert.match(v.says, /missing evidence is not a successful measurement/);
});

test('NEXUS 2: coverage and validation are separate numbers', () => {
  // everything that ran, passed — but only two of seven ran
  const v = K.rule({ series: [{ at: 'a', work: 5, capacity: 9, holding: 9, quality: 0.5 }, { at: 'b', work: 5, capacity: 9, holding: 9, quality: 0.6 }], claim: { byConstruction: false } });
  assert.equal(v.kappa.kappa, 1, 'validation: all four that ran, held');
  assert.ok(v.evidence.coverage < 1, 'coverage: not everything applicable ran');
  assert.equal(v.verdict, 'INSUFFICIENT-EVIDENCE', 'a perfect validation rate over partial evidence is not MEASURED');
});

test('NEXUS 2b: MEASURED needs EVERY applicable check to have run', () => {
  const full = K.rule({
    series: [{ at: 'a', work: 5, perWork: true, capacity: 9, holding: 9, quality: 0.5 }, { at: 'b', work: 5, perWork: true, capacity: 9, holding: 9, quality: 0.6 }],
    candidate: { error: 0.02 }, rivals: [{ name: 'r', error: 0.9 }], margin: 0.02, spread: 0.5,
    measured: 900, controls: [{ name: 'p', score: 100, plausible: true }], minRatio: 1.5,
    withOp: 2, withoutOp: 1, claim: { what: 'real', byConstruction: false },
  });
  assert.equal(full.evidence.coverage, 1);
  assert.equal(full.evidence.complete, true);
  assert.equal(full.verdict, 'MEASURED');
});

test('NEXUS 2c: narrowing what applies is recorded as the SUBMITTER\'s assertion', () => {
  const v = K.rule({ applicable: ['identity'], claim: { byConstruction: false } });
  assert.equal(v.verdict, 'MEASURED', 'one applicable check, and it ran');
  assert.equal(v.evidence.narrowedBySubmitter, true, 'and the narrowing is on the record');
  assert.equal(v.evidence.notApplicable.length, 6);
  assert.equal(K.rule({ claim: { byConstruction: false } }).evidence.narrowedBySubmitter, false);
  // a bogus narrowing cannot smuggle in checks that do not exist
  assert.equal(K.rule({ applicable: ['nonsense'], claim: { byConstruction: false } }).evidence.applicable, 7);
});

test('NEXUS 5: trusted flags are reported as asserted, not as verified', () => {
  const v = K.rule({ series: [{ work: 1, perWork: true }, { work: 9, perWork: true }], claim: { byConstruction: false } });
  assert.ok(v.asserted.some((a) => a.flag === 'perWork' && a.check === 'work'), 'perWork was trusted and says so');
  const none = K.rule({ series: [{ work: 5 }, { work: 5 }], claim: { byConstruction: false } });
  assert.equal(none.asserted.length, 0, 'nothing was trusted when nothing moved');
});

test('NEXUS 8: kappa declares it is not an acceptance threshold', () => {
  const v = K.rule({});
  assert.equal(v.kappa.isAcceptanceThreshold, false);
  assert.match(v.kappa.note, /not calibrated as an acceptance threshold/);
  assert.equal(v.kappa.target, 0.618, 'still reported, just not relied on');
});

test('NEXUS: the three reported inputs, exactly as sent', () => {
  assert.equal(K.rule({}).verdict, 'INSUFFICIENT-EVIDENCE');
  assert.equal(K.rule({ series: [{ work: 0 }, { work: 5 }] }).verdict, 'RULER-FAULT');
  assert.equal(K.rule({ series: [{ capacity: 5, holding: null }] }).verdict, 'INSUFFICIENT-EVIDENCE');
});

// ── THE v2 BOUNDARY SUITE ───────────────────────────────────────────────────
// The coverage rewrite added 7 mutants and left 9 alive. Same lesson as the first
// time: thresholds and one-sided guards need inputs that sit exactly on them.

test('moved: the epsilon boundary, as close to it as a double allows', () => {
  // The EXACT boundary |r-1| === 1e-9 is unreachable: doubles near 1.0 are spaced by 2^-52 and r-1 is
  // exact there, so hitting it needs r === 1+1e-9 exactly, which rounds to a double whose difference is
  // 1.0000000827e-9. So the two sides are tested as close as the format permits.
  assert.equal(Math.abs((1 + 1e-9) - 1) > 1e-9, true, 'the nearest double above lands just over');
  assert.equal(K.moved([1, 1 + 1e-9]), true, 'just over epsilon is movement');
  assert.equal(K.moved([1, 1 + 5e-10]), false, 'half an epsilon is not');
  assert.equal(K.moved([1e8, 1e8 + 1]), true, '1e-8 is');
  assert.equal(K.moved([5, 5]), false);
  assert.equal(K.moved([0, 0]), false, 'zero to zero did not move');
  assert.equal(K.moved([0, 1]), true, 'an undefined ratio is movement');
});

test('saturation: a point giving NEITHER capacity nor occupancy is skipped entirely', () => {
  const r = K.saturationCheck([{ at: 'empty' }]);
  assert.equal(r.ok, null);
  assert.match(r.why, /no point gives both/, 'skipped, not counted as unusable evidence');
  assert.ok(!/empty/.test(r.why), 'and it is not named as a problem');
});

test('saturation: each one-sided point is named for WHICH half is missing', () => {
  const noHold = K.saturationCheck([{ at: 'a', capacity: 5, holding: null }]);
  assert.equal(noHold.ok, null);
  assert.match(noHold.why, /capacity but no occupancy/);
  const noCap = K.saturationCheck([{ at: 'b', capacity: null, holding: 5 }]);
  assert.equal(noCap.ok, null);
  assert.match(noCap.why, /occupancy but no capacity/);
});

test('saturation: an unusable point with no name is reported as "?"', () => {
  const r = K.saturationCheck([{ capacity: 0, holding: 3 }]);
  assert.equal(r.ok, null);
  assert.match(r.why, /\? has a capacity of 0/);
});

test('saturation: comparable AND unusable together is "incomplete", not "nothing comparable"', () => {
  const r = K.saturationCheck([{ at: 'good', capacity: 10, holding: 10 }, { at: 'half', capacity: 10 }]);
  assert.equal(r.ok, null);
  assert.match(r.why, /1 point\(s\) comparable but evidence is incomplete/);
  assert.ok(!/nothing comparable/.test(r.why), 'one good point means something WAS comparable');
  const none = K.saturationCheck([{ at: 'half', capacity: 10 }]);
  assert.match(none.why, /nothing comparable/);
});

test('saturation: a ONE-SIDED point with no name is also reported as "?"', () => {
  // line 66's branch, not line 67's: capacity present, occupancy missing, no label
  const r = K.saturationCheck([{ capacity: 5, holding: null }]);
  assert.equal(r.ok, null);
  assert.match(r.why, /\? gives capacity but no occupancy/);
  const r2 = K.saturationCheck([{ capacity: null, holding: 5 }]);
  assert.match(r2.why, /\? gives occupancy but no capacity/);
});
