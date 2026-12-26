// kernel.mjs — THE RULER. witness gates CODE; this gates MEASUREMENTS.
//
// Six reds in one day, one named cause each time: the structure held and the ruler lied.
//   L06        energy "rose 1.55x" — it divided by tokens while replies per question went 9→18→27→36
//   L06 d3     1,041 of 5,832 leaves EMPTY — it measured the cost of addressing nothing
//   L06 recall 0.15 → 0.0625 — the thing got WORSE at its job and no normalisation rescues that
//   ultraseed  phi scored 1.5905 — and every rival scored 1.53–1.76, so there was no constant at all
//   binder     611 bound by seed terms, 837 by generic software words — it measured "is this software"
//   sodor      the ninth node "gained" exactly 1.000000 — folding on a cycle commutes, so it is a detour
//   zod F1     phi·kappa = 1 held at 1.000000 — true by construction, an identity, never evidence
//
// So a measurement does not get to produce a verdict until it survives all seven. Pure, total, no deps,
// no clock, no network: the same input always gives the same verdict, here or in anyone else's copy.
export const V = 'konomi-ruler/2';
export const VERDICTS = Object.freeze(['MEASURED', 'INSUFFICIENT-EVIDENCE', 'RULER-FAULT', 'VOID', 'IDENTITY']);
export const KAPPA = 0.6180339887498949;

// EVERY CHECK IS THE SEED'S, NOT MINE. Where each one is already written:
export const PROVENANCE = Object.freeze({
  work:         'S8 coherence - C = agree(L1, kappa-weight): the measure must agree with what it is weighted by',
  saturation:   'S27 - "the all-high signature SATURATES (Kawasaki angle-sum != 0), cannot fold flat, cannot compress -> it BOUNCES"',
  precondition: 'S26 - "selection is by FOLDABILITY, not fitness - provably-fit != mintable"',
  rivals:       'S16 the field testifies - "same data - different lens - settles the ground"',
  control:      'S27 the therapy - "A/B remediation on/off - assert the weakest axis declines": the control IS the arm',
  commutes:     'S29 - the 13 is the CENTRE where all edges converge; if through it equals around it, it is not the centre doing work',
  identity:     'S1 CONSTANTS - phi^4~7, kappa^2+kappa=1, diamond-kappa=phi^4 are filed as CONSTANTS: the seed already calls them definitions, never findings',
});

export const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const arr = (x) => (Array.isArray(x) ? x : []);
export const str = (x) => { if (typeof x === 'string') return x; if (x == null) return ''; try { return String(x); } catch { return ''; } };
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const nums = (xs) => arr(xs).map(num).filter((x) => x !== null);
// A zero predecessor does not mean "no change" — it means the RATIO IS UNDEFINED while the value plainly
// moved. Reporting it as absent let 0 -> 5 read as constant work. (Nexus, 2026-12-26, finding 3.)
export const ratios = (xs) => { const o = []; for (let i = 1; i < xs.length; i++) { o.push(xs[i - 1] === 0 ? (xs[i] === 0 ? 1 : null) : xs[i] / xs[i - 1]); } return o; };
export const moved = (xs) => ratios(xs).some((r) => r === null || Math.abs(r - 1) > 1e-9);
export const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
export const near = (a, b, tol) => Math.abs(a - b) <= tol;

/** 1 · WORK — the denominator must be the unit of WORK, not an incidental count.
 *  If the work per item moves across the series and the measure does not divide by it, the measure is
 *  reading "it did more" as "it cost more". This is exactly what turned L06's flat 0.99 into a 1.55 red. */
export function workCheck(series) {
  const work = nums(arr(series).map((p) => (isObj(p) ? p.work : null)));
  if (work.length < 2) return { id: 'work', ok: null, why: 'no work count given per point, so the denominator cannot be checked' };
  const didMove = moved(work);
  const undef = ratios(work).includes(null);
  const divides = arr(series).every((p) => isObj(p) && p.perWork === true);
  if (didMove && !divides) {
    return { id: 'work', ok: false, asserted: [], why: `work per point is not constant (${work.join(' → ')})${undef ? ' — and at least one step is a ratio from zero, which is undefined rather than unchanged' : ''} and the measure does not divide by it: it reads more work as more cost` };
  }
  return { id: 'work', ok: true, asserted: didMove ? ['perWork'] : [], why: didMove ? 'work moves across the series and the measure is DECLARED to divide by it (perWork is the submitter\'s assertion, not verified here)' : 'work is constant across the series' };
}

/** 2 · SATURATION — every point must still be held by its substrate. A point whose capacity exceeds what
 *  it actually holds is measuring empty air. L06 depth 3: 4,791 of 5,832 leaves holding. */
export function saturationCheck(series) {
  const bad = [], unusable = [];
  let comparable = 0;
  for (const p of arr(series)) {
    if (!isObj(p)) continue;
    const cap = num(p.capacity), held = num(p.holding);
    if (cap === null && held === null) continue;
    // capacity WITHOUT occupancy is missing evidence, not a pass. (Nexus, 2026-12-26, finding 4.)
    if (cap === null || held === null) { unusable.push(`${str(p.at) || '?'} gives ${cap === null ? 'occupancy but no capacity' : 'capacity but no occupancy'}`); continue; }
    if (cap <= 0) { unusable.push(`${str(p.at) || '?'} has a capacity of ${cap}, which cannot be a share`); continue; }
    comparable++;
    const share = held / cap;
    if (share < 1 - 1e-9) bad.push(`${str(p.at) || '?'} holds ${held} of ${cap} (${(share * 100).toFixed(1)}%)`);
  }
  if (unusable.length && !comparable) return { id: 'saturation', ok: null, why: `nothing comparable: ${unusable.join('; ')}` };
  if (!comparable) return { id: 'saturation', ok: null, why: 'no point gives both a capacity and an occupancy' };
  if (unusable.length) return { id: 'saturation', ok: null, why: `${comparable} point(s) comparable but evidence is incomplete: ${unusable.join('; ')} — a partial series cannot clear this check` };
  return bad.length
    ? { id: 'saturation', ok: false, why: `the substrate does not hold at every point: ${bad.join('; ')} — those points measure empty air` }
    : { id: 'saturation', ok: true, why: 'every point is fully held by its substrate' };
}

/** 3 · PRECONDITION — if the thing got WORSE at its job, no normalisation rescues it. A cheaper answer
 *  that is a worse answer is not a cheaper answer. L06 recall fell 0.15 → 0.0625 while energy was read. */
export function preconditionCheck(series) {
  const q = nums(arr(series).map((p) => (isObj(p) ? p.quality : null)));
  if (q.length < 2) return { id: 'precondition', ok: null, why: 'no quality measure given per point' };
  const first = q[0], worst = Math.min(...q);
  if (worst < first * (1 - 1e-9)) {
    return { id: 'precondition', ok: false, why: `quality fell across the series (${q.join(' → ')}): the thing got worse at its job, so the cost reading means nothing` };
  }
  return { id: 'precondition', ok: true, why: `quality held or rose across the series (${q.join(' → ')})` };
}

/** 4 · RIVALS — the candidate must beat every rival by a margin FIXED BEFORE the run, and the rivals must
 *  actually spread. If every candidate scores about the same, the finding is the ABSENCE of a constant,
 *  not a win for whichever came first. Ultraseed: phi 1.5905 and every rival 1.53–1.76. */
export function rivalCheck(candidate, rivals, margin, spread) {
  const c = num(candidate === null ? null : isObj(candidate) ? candidate.error : candidate);
  const rs = arr(rivals).map((r) => ({ name: str(isObj(r) ? r.name : ''), error: num(isObj(r) ? r.error : r) })).filter((r) => r.error !== null);
  const m = num(margin), sp = num(spread);
  if (c === null || !rs.length || m === null) return { id: 'rivals', ok: null, why: 'no candidate, rivals or sealed margin given' };
  const best = rs.reduce((a, b) => (b.error < a.error ? b : a));
  const all = [c, ...rs.map((r) => r.error)];
  const range = Math.max(...all) - Math.min(...all);
  if (sp !== null && range < sp) {
    return { id: 'rivals', ok: false, why: `every candidate scores within ${range.toFixed(4)} of every other (sealed spread floor ${sp}): the finding is the ABSENCE of a constant, not a win` };
  }
  if (c > best.error) return { id: 'rivals', ok: false, why: `a rival fits better: ${best.name || 'rival'} ${best.error.toFixed(4)} against the candidate's ${c.toFixed(4)}` };
  if (best.error - c < m) return { id: 'rivals', ok: false, why: `the candidate leads by ${(best.error - c).toFixed(4)}, under the sealed margin of ${m}` };
  return { id: 'rivals', ok: true, why: `the candidate beats the best rival (${best.name || 'rival'}) by ${(best.error - c).toFixed(4)}, over the sealed margin ${m}` };
}

/** 5 · CONTROL — the measure must beat a matched, plausible-but-wrong control. An absurd control is no
 *  bar. The binder beat marine diesel and lost to ordinary software words, 611 against 837. */
export function controlCheck(measured, controls, minRatio) {
  const m = num(measured), min = num(minRatio);
  const cs = arr(controls).map((c) => ({ name: str(isObj(c) ? c.name : ''), score: num(isObj(c) ? c.score : c), plausible: isObj(c) ? c.plausible === true : false }))
    .filter((c) => c.score !== null);
  if (m === null || !cs.length || min === null) return { id: 'control', ok: null, why: 'no measure, controls or sealed ratio given' };
  if (!cs.some((c) => c.plausible)) return { id: 'control', ok: false, why: 'no plausible-but-wrong control was run: an absurd control alone is not a bar' };
  const bad = cs.filter((c) => c.score === 0 ? false : m / c.score < min);
  return bad.length
    ? { id: 'control', ok: false, why: `the measure does not clear a control by ${min}×: ${bad.map((c) => `${c.name} ${c.score} against ${m} (${(m / c.score).toFixed(2)}×)`).join('; ')}` }
    : { id: 'control', ok: true, why: `the measure clears every control by at least ${min}×, including a plausible one` };
}

/** 6 · COMMUTES — if the operation being measured gives the same answer as the path that skips it, the
 *  operation is a detour and any "gain" is zero. Sodor: through the centre and around it agreed exactly. */
export function commuteCheck(withOp, withoutOp, tol) {
  const a = num(withOp), b = num(withoutOp), t = num(tol) === null ? 1e-9 : num(tol);
  if (a === null || b === null) return { id: 'commutes', ok: null, why: 'the with-operation and without-operation paths were not both measured' };
  if (near(a, b, t)) return { id: 'commutes', ok: false, why: `the operation commutes: with it ${a}, without it ${b} — it is a detour, and its gain is zero` };
  return { id: 'commutes', ok: true, why: `the operation changes the result: with it ${a}, without it ${b}` };
}

/** 7 · IDENTITY — a quantity true by construction is never evidence. phi·kappa = 1 because kappa = 1/phi. */
export function identityCheck(claim) {
  const c = isObj(claim) ? claim : {};
  if (c.byConstruction === true) return { id: 'identity', ok: false, why: `"${str(c.what) || 'the result'}" is true by construction and is an identity, never a measurement` };
  return { id: 'identity', ok: true, why: 'the claim is not true by construction' };
}

/** rule(m) — the whole ruler. A verdict is issued only when nothing failed.
 *  MEASURED      everything that was checkable passed
 *  RULER-FAULT   the measurement apparatus is wrong (work, saturation, precondition)
 *  VOID          it cannot discriminate (rivals, control)
 *  IDENTITY      it is true by construction, or the operation commutes
 *  Checks with nothing to check return ok:null and are reported as not run, never as passed. */
/** bandOf(k) — S8's coherence bands, read against kappa. Exported so each threshold can be pinned:
 *  a ratio reachable through rule() never lands exactly on 0.8, kappa or 0.25, so the boundaries
 *  are only testable here. gold at 0.8 and up, resonant at kappa and up, work at 0.25 and up, else cold. */
export const bandOf = (k) => (k >= 0.8 ? 'gold' : k >= KAPPA ? 'resonant' : k >= 0.25 ? 'work' : 'cold');

export function rule(m) {
  const o = isObj(m) ? m : {};
  const checks = [
    workCheck(o.series),
    saturationCheck(o.series),
    preconditionCheck(o.series),
    rivalCheck(o.candidate, o.rivals, o.margin, o.spread),
    controlCheck(o.measured, o.controls, o.minRatio),
    commuteCheck(o.withOp, o.withoutOp, o.commuteTol),
    identityCheck(o.claim),
  ].map((c) => ({ ...c, seed: PROVENANCE[c.id] }));
  const failed = checks.filter((c) => c.ok === false);
  const ids = failed.map((c) => c.id);

  // ── EVIDENCE COVERAGE, separate from validation success. (Nexus, 2026-12-26, findings 1 and 2.)
  // The first version of this kernel gave {} a verdict of MEASURED at kappa 1.000, band gold: one check
  // passed, six never ran, and the ratio was taken over the ones that ran. A tool whose whole purpose is
  // "missing evidence is not evidence of success" awarded gold to an empty measurement — and a test in
  // this repository asserted that behaviour was correct, which is why 72 of 73 mutants died on a kernel
  // with a logic hole. Mutation coverage proves the tests notice changes, not that the behaviour is right.
  //
  // So the two are now measured apart:
  //   validation = passed / executed      how much of what ran, held
  //   coverage   = executed / applicable  how much of what matters, ran
  // and MEASURED requires coverage of 1: every applicable check actually executed. Anything less is
  // INSUFFICIENT-EVIDENCE, which names the gap instead of scoring around it.
  //
  // `applicable` defaults to ALL SEVEN, so silence costs you. An experiment may narrow it — some checks
  // genuinely do not apply, a partially-utilised system being a valid subject when utilisation is the
  // thing under study — but narrowing is the submitter's ASSERTION and is reported as one, never as a
  // property this kernel verified.
  const ALL = checks.map((c) => c.id);
  const declared = arr(o.applicable).map(str).filter((x) => ALL.includes(x));
  const applicable = declared.length ? declared : ALL;
  const notApplicable = ALL.filter((x) => !applicable.includes(x));
  const relevant = checks.filter((c) => applicable.includes(c.id));
  const notRun = relevant.filter((c) => c.ok === null);
  const executed = relevant.filter((c) => c.ok !== null);
  const cov = applicable.length === 0 ? 0 : executed.length / applicable.length;
  const evidence = {
    applicable: applicable.length, executed: executed.length, missing: notRun.map((c) => c.id),
    coverage: +cov.toFixed(4), complete: cov >= 1 - 1e-9,
    narrowedBySubmitter: declared.length > 0, notApplicable,
  };

  // S26 THE MATURITY RULE, applied to a measurement instead of to the five solids:
  //   heldSolids = count( phase[s] >= kappa )  ·  matured <=> heldSolids = 5
  // How much of this measurement is HELD, read against kappa. The seed does not grade all-or-nothing
  // and neither does this: a measurement sits somewhere on the kappa band.
  const heldRelevant = relevant.filter((c) => c.ok === true);
  const kv = executed.length === 0 ? 0 : heldRelevant.length / executed.length;
  // kappa is a READING of what ran, never the verdict, and it is explicitly not a validated acceptance
  // threshold: 0.618 is a convention of this architecture and has not been calibrated against known-valid
  // and known-invalid experiments. (Nexus, 2026-12-26, finding 8.) Reported, labelled, not relied on.
  const kappa = { held: heldRelevant.length, of: executed.length, kappa: +kv.toFixed(4), target: +KAPPA.toFixed(4),
    band: bandOf(kv), atKappa: kv >= KAPPA, isAcceptanceThreshold: false,
    note: 'a reading of the checks that RAN, not a verdict; 0.618 is this architecture\'s convention and is not calibrated as an acceptance threshold' };
  let verdict = 'MEASURED';
  if (ids.includes('identity') || ids.includes('commutes')) verdict = 'IDENTITY';
  else if (ids.includes('rivals') || ids.includes('control')) verdict = 'VOID';
  else if (ids.length) verdict = 'RULER-FAULT';
  else if (!evidence.complete) verdict = 'INSUFFICIENT-EVIDENCE';
  return {
    v: V, verdict, name: str(o.name), evidence, kappa,
    asserted: checks.flatMap((c) => arr(c.asserted).map((a) => ({ check: c.id, flag: a }))),
    passed: checks.filter((c) => c.ok === true).map((c) => c.id),
    failed: failed.map((c) => ({ id: c.id, why: c.why })),
    notRun: notRun.map((c) => c.id),
    checks,
    says: verdict === 'INSUFFICIENT-EVIDENCE'
      ? `only ${executed.length} of ${applicable.length} applicable checks ran (missing: ${evidence.missing.join(', ') || 'none'}): missing evidence is not a successful measurement`
      : verdict === 'MEASURED'
      ? 'every applicable check ran and passed: this measurement may carry a verdict'
      : verdict === 'RULER-FAULT' ? 'the apparatus is wrong, not the thing: fix the ruler and measure again'
      : verdict === 'VOID' ? 'this measurement cannot tell its claim from a rival or a control'
      : 'this is true by construction or the operation is a detour: it is not evidence',
  };
}

export default { V, KAPPA, PROVENANCE, rule, bandOf, num, str, ratios, near, mean, workCheck, saturationCheck, preconditionCheck, rivalCheck, controlCheck, commuteCheck, identityCheck };
