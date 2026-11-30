# CAS-001 — Illustrative execution

Date: 2026-11-30. SYNTHETIC_ILLUSTRATIVE. This is an actual execution of the deterministic model in a JavaScript authoring runtime, not independently reproduced or empirical. 45 authoring invariant checks passed. Node CI is configured; no CI outcome is asserted here.

24 seeds × 400 cases = 9,600 cases per policy/scenario. Positive delta C favors blind; positive delta false action means blind increased false interventions; positive delta loss favors blind. Exact counts and all controls in [illustrative.json](illustrative.json).

| Scenario | Ranked C | Blind C | C reduction | False-action change | Loss reduction |
|---|---:|---:|---:|---:|---:|
| independent | 44.09% | 38.95% | 5.14 pp | -16.89 pp | 0.1452 |
| status-skew | 69.18% | 38.95% | 30.23 pp | -29.66 pp | 0.6551 |
| common-mode | 42.19% | 41.45% | 0.75 pp | -7.80 pp | 0.0407 |
| captured | 49.16% | 50.06% | -0.89 pp | -25.27 pp | 0.0340 |

The experiment compares stipulated scoring rules, not actual institutions. A blind score is exactly invariant to changing the explicit label with observed evidence fixed; common-mode or status-contaminated review is not independent. Accept-all achieves C=0 by construction when warned hazards exist, but false interventions and late interventions still matter. The proposed confirmatory targets were authored after examining the illustrative simulation and must be frozen prospectively on a new independent holdout. No post-hoc pass declaration.
