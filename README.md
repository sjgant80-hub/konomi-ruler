# The Ruler

**Live: https://sjgant80-hub.github.io/konomi-ruler/**

A gate on measurements. Mutation testing gates your *code*; this gates your *numbers*.

Paste a measurement, get one of four verdicts — and a check with nothing to check says **not run**, never **passed**.

```
MEASURED      everything checkable passed; this may carry a verdict
RULER-FAULT   the apparatus is wrong, not the thing
VOID          it cannot tell its claim from a rival or a control
IDENTITY      true by construction, or the operation is a detour
```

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

## Proof

`node --test` · mutation gate via the vendored witness in `.witness/`.

---

> Powered by the Konomi architecture, created by Thomas Frumkin.

> DSI (Distributed Synthetic Intelligence) and GEP by Gary W. Floyd, Lumiea Systems Research Division — ThunderStruck Service LLC.

MIT.
