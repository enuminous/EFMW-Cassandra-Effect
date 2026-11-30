# Cassandra — The City That Would Not Listen

**Monolithic LLC / EFMW-CAS-001 · November 30, 2026**

Cassandra is a literary and computational laboratory for the gap between detecting a hazard and acting on warranted evidence. A correct warning can be ignored; an incorrect warning can be accepted; intervention can change the outcome. Disbelief is not evidence of truth.

## Enter
- [index.html](index.html) — standalone offline-capable literary site, paired identity lab, sealed-outcome council docket, deterministic matched experiment, and five historical/literary vignettes. Open locally in a browser.
- [Protocol](research/PROTOCOL.md) — confirmatory DRAFT, NOT FROZEN / NOT RUN.
- [Illustrative execution](results/REPORT.md) and [JSON](results/illustrative.json).
- [Historical source register](research/HISTORICALS.json) — sources, counterfactual limits, and fictional negative control.
- [Model](src/cassandra.js), [tests](tests/test.js), [CLI](scripts/run.js).
- [Lean submodel](formal/README.md) — fixed-point formalization of the decision rules and identity-invariance claims; build with `cd formal && lake build`.

## Reproduce
Requires Node.js 22 (standard library only).
```sh
node tests/test.js
node scripts/run.js > replay.json
cmp replay.json results/illustrative.json
```
The inline engine is identical to src/cassandra.js; the test checks this relationship. No external data, API keys, analytics or network calls are needed to run the labs. Source links intentionally navigate away. The model is synthetic; no historical outcome is encoded in its generator.

## Claims
C=Pr(A=0|W=1,Y0=1). Evidence-identical ranked and identity-blind policies receive matched cases. The model exposes the direct label effect, false interventions, time-to-action, common-mode and captured-review boundaries. It does not establish institutional efficacy or actual bias magnitude. See [claims](research/CLAIMS.json).

## Related research
[EFMW](https://github.com/enuminous/EFMW) · [EXP-001–003](https://github.com/enuminous/EFMW-EXP-001/blob/main/EVIDENCE_INDEX.md) · [Imperium](https://github.com/enuminous/Imperium) · [Autonomy](https://github.com/enuminous/Autonomy) · [Orion](https://github.com/enuminous/Coordination). These are thematic connections, not proofs of equivalence.
