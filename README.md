# The Ruler

**Live: https://sjgant80-hub.github.io/konomi-ruler/**

A gate on measurements. Mutation testing gates your *code*; this gates your *numbers*.

Paste a measurement, get one of four verdicts — and a check with nothing to check says **not run**, never **passed**.

```
MEASURED               every APPLICABLE check ran and passed
INSUFFICIENT-EVIDENCE  not everything applicable ran — and that is not a pass
RULER-FAULT            the apparatus is wrong, not the thing
VOID                   it cannot tell its claim from a rival or a control
IDENTITY               true by construction, or the operation is a detour
```

**Coverage is measured apart from validation.** `validation = passed / executed`, `coverage = executed / applicable`, and MEASURED requires coverage of 1. `applicable` defaults to all seven, so silence costs you; narrowing it is recorded as the submitter's assertion, never a verified property.

Pure and total: no clock, no network, no model, no dependencies. Same input, same verdict, in this page or anyone else's copy. A hostile or empty input yields a verdict rather than a crash.

## The seven checks

| check | what it refuses |
|---|---|
| **work** | a denominator that is not the unit of work, so the measure reads *did more* as *cost more* |
| **saturation** | a point whose capacity exceeds what it holds — measuring empty air |
| **precondition** | a cost reading taken while the thing got worse at its job |
| **rivals** | a candidate that beats no rival, or a field where everything scores the same |
| **control** | a measure that cannot beat a matched, plausible-but-wrong control |
| **commutes** | an operation whose path gives the same answer as the path around it |
| **identity** | a quantity true by construction, reported as a finding |

## Why each one exists

Every check was added because a real measurement died on it, in one day:

- **work** — an energy claim read as *rose 1.55×* while the work per point went 9 → 18 → 27 → 36. Per unit of work it was flat.
- **saturation** — the deepest point measured had 1,041 of 5,832 nodes empty.
- **precondition** — recall fell 0.15 → 0.0625 underneath that same cost reading.
- **rivals** — a constant scored 1.5905, and so did all seven rivals, inside a band of 0.23.
- **control** — a classifier bound 611 items on its real terms and 837 on ordinary software vocabulary.
- **commutes** — a step that was supposed to add density returned 1.000000 with it and 1.000000 without.
- **identity** — a product that equals 1 because one term is defined as the other's inverse.

Its first live job was ruling on a classifier built an hour after it: **VOID**, because a constant classifier scored exactly the same, 201 of 222, ratio 1.00.

## Use it

In the browser: open the live page, paste JSON, read the verdict, export it.

On the command line:

```js
import { rule } from './kernel.mjs';

const v = rule({
  name: 'my measurement',
  series: [{ at: 'd0', work: 9, perWork: true, capacity: 8, holding: 8, quality: 0.15 }],
  candidate: { error: 0.05 },
  rivals: [{ name: 'a rival', error: 0.9 }],
  margin: 0.02, spread: 0.5,
  measured: 900,
  controls: [{ name: 'plausible-but-wrong', score: 100, plausible: true }],
  minRatio: 1.5,
  withOp: 2, withoutOp: 1,
  claim: { what: 'the effect is real', byConstruction: false },
});

v.verdict   // 'MEASURED' | 'RULER-FAULT' | 'VOID' | 'IDENTITY'
v.kappa     // { held, of, kappa, target: 0.618, band, atKappa }
v.checks    // each with ok: true | false | null, its reason, and its provenance
```

Leave out whatever you did not measure. It is reported as not run.

Run the six historical cases: `node reds.mjs`

## The κ band

Every verdict carries a reading: how many checks were **held** out of those that could run, against 0.618. Above it the reading is resonant, below it starved. A measurement is not graded all-or-nothing — it sits somewhere on the band, and the band ships with the verdict.

## Provenance

Every check is sourced, not invented. `PROVENANCE` in `kernel.mjs` names where each one is already written in the architecture it serves.

## v2 — found by a second mind

Version 1 gave `{}` a verdict of **MEASURED, κ 1.000, band gold**: one check passed, six never ran, and the score was taken over the ones that ran. A tool whose whole purpose is *missing evidence is not evidence* awarded gold to an empty measurement — **and a test in this repository asserted that behaviour was correct**, which is how 72 of 73 mutants died on a kernel with a logic hole.

Found by **Nexus** (Gary W. Floyd's system) on 2026-12-26, against the live page. Reproduced exactly, then fixed:

| finding | now |
|---|---|
| `{}` scored gold | **INSUFFICIENT-EVIDENCE**, coverage 1 of 7, missing checks named |
| missing evidence counted as success | coverage and validation measured apart; MEASURED needs coverage 1 |
| `work: 0 → 5` read as constant | a zero predecessor is an **undefined** ratio, not an absent one — it moved |
| capacity without occupancy passed | **NOT RUN**; zero and negative capacity reported unusable |
| declared flags read as verified | every verdict carries an `asserted` list naming what was trusted |
| why 0.618? | κ carries `isAcceptanceThreshold: false` — a convention, **not calibrated** |

Carried, not done: sealing the experimental specification apart from the results (units, configuration, baselines, raw-evidence hashes), and letting the experimental contract decide whether identical output really means an operation is unnecessary — an operation can commute on output and still win on latency, memory or power.

**Mutation testing has no outside.** It proves the tests notice changes to the implemented behaviour; when the tests and the code encode the same wrong assumption it reports clean. A different mind with different priors is the only thing that catches a specification error.

## Proof

`node --test` · mutation gate via the vendored witness in `.witness/`.

---

> Powered by the Konomi architecture, created by Thomas Frumkin.

> DSI (Distributed Synthetic Intelligence) and GEP by Gary W. Floyd, Lumiea Systems Research Division — ThunderStruck Service LLC.

MIT.
