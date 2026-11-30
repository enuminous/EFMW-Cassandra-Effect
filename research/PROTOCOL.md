# EFMW-CAS-001 — Proposed confirmatory protocol

Status: DRAFT / NOT FROZEN / NOT RUN as a confirmatory study. The default simulation is illustrative and already executed; it is NOT held out.

## Question and estimands
Can a policy that ignores the direct identity label reduce nonintervention after warranted warnings without increasing false interventions or overall decision loss? The matched primary comparison is ranked versus blind, both receiving the same e,r,W,s fields and two-tick latency. The only rule difference is beta*s. This demonstrates consequences of explicit status weighting in a specified synthetic environment; not learned bias or institutional causal effect.

Y0 is the untreated hazard indicator; W the warning; A the decision to intervene; T timely action. C = Pr(A=0 | W=1,Y0=1); Ceff = Pr(T=0 | W=1,Y0=1). False intervention = Pr(A=1 | W=1,Y0=0). Controlled direct identity flip = Pr(A(s) differs from A(-s) | W=1,e,r fixed). Report no-warning hazards separately. In capture, holding r fixed does not estimate the total effect of changing the upstream status label.

## Generation
Default 24 seeds x 400 cases per scenario, seed 1701..1724. Mulberry32-like deterministic 32-bit generator. Six independent uniforms per case, consumed in identical order for each scenario. Y0~Bernoulli(.35); W sensitivity .80 and false-warning .25. Conditional on hazard, evidence e and independent review r each uniform [.30,1]; conditional on no hazard each uniform [0,.70]. Status s=+1 with probability .5 independently except status-skew (.2 for hazard, .8 for no hazard). Common-mode r=e. Captured r=.9 for high status and .1 for low status. Deadline uniformly integer 1..5. These are chosen parameters, not empirical estimates.

ranked: q=.65e+.35r+.22s; blind: q=.65e+.35r; signal-only: q=e; accept-all: act iff W=1. Other arms act iff W=1 and q>=.60. Matched first two latency=2; others latency=1. Action prevents a generated hazard iff timely; no other mitigation modeled. Loss=10*unprevented hazard + 1*action. The truth and deadline are not policy inputs; deadline is used only to evaluate outcome. The docket exercise gives the human reader deadline information and lets them request review; it is NOT part of the policy benchmark.

## Frozen-confirmatory design to be approved before execution
1. Independent reviewer approves generator families, resource assumptions, plausible status/evidence dependencies, endpoint denominators, sample sizes and power/simulation precision, and numerical tolerances. Separate development and concealed holdout seeds; independent custody. No tuning on confirmatory output.
2. Primary stable scenario: candidate gate absolute C improvement >= 5 percentage points versus ranked AND false intervention increase <= 2 percentage points AND mean loss not increased. These numerical targets are proposed, NOT validated, and may be infeasible. Freeze or amend prospectively with written rationale; never reclassify this illustrative run.
3. Adverse regimes must be reported individually. Pre-specify failure thresholds, uncertainty calculation by paired seed resampling, and multiplicity handling. Publish paired differences and full denominators. Never drop adverse results. No all-scenario robustness claim without matching gates.
4. Test zero status weight equality, swapped identity, no warnings, no hazards, accept-all, common dependence, captured review, and equal-information control. Review cost and benefit assumptions get separate sensitivity analysis.
5. Independent reproduction from pinned commit and configuration. Synthetic PASS does not warrant deployment. Actual institutional efficacy requires a separately authorized, ethically designed prospective study.

## Record
Each claim: id, statement, exact source revision, assumptions, policy, config, endpoint, denominator, effect, uncertainty, adverse cases, reviewer, status, supersession. FAIL and UNRESOLVED are first-class states. Historical cases are source-backed narrative context only and not training, calibration or evaluation data.
