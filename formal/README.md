# Cassandra Lean submodel

Build from this directory with:

```sh
lake build
```

The project pins Lean 4.19.0 and has no Mathlib dependency.

## What is formalized

`Cassandra/Model.lean` gives an exact integer-score model of the CAS-001 policy layer:

- evidence and review are represented on a 0–100 whole-percentage-point grid;
- scores are scaled by 10,000, so the default threshold 0.60 is 6000 and the status coefficient 0.22 is 2200;
- the ranked, identity-blind, signal-only, and accept-all decision rules are defined;
- Lean proves that the blind score and action are invariant to a change in the explicit status label;
- Lean proves that ranked and blind policies agree when the status coefficient is zero;
- a concrete default-parameter case proves that the ranked rule can flip its decision when only the status label changes.

## Scope

This is a fixed-point formalization of the policy kernel, not a bit-for-bit proof of JavaScript floating-point behavior. It does not formalize the random generator, simulated case distribution, aggregate estimators, deadlines, costs, historical narratives, or any empirical claim about institutions. The proofs establish properties of the definitions in this file only. They do not establish that identity-blind review reduces harm in real settings.
