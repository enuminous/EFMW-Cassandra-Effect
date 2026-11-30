import Std

namespace EFMW.Cassandra

/--
A model input in integer percentage points: 50 represents 0.50.
This finite grid is a fixed-point abstraction of the JavaScript simulator.
-/
abbrev Percent := Fin 101

inductive Status where
  | low
  | high
  deriving DecidableEq, Repr

def statusSign : Status → Int
  | .low => -1
  | .high => 1

structure Observation where
  warned : Bool
  evidence : Percent
  review : Percent
  status : Status
  deriving DecidableEq, Repr

inductive Policy where
  | ranked
  | blind
  | signalOnly
  | acceptAll
  deriving DecidableEq, Repr

/--
Scores are scaled by 10,000. With evidence and review expressed as whole
percentage points, this is 0.65 * evidence + 0.35 * review.
-/
def baseScore (evidence review : Percent) : Int :=
  Int.ofNat (65 * evidence.val + 35 * review.val)

/--
Policy score corresponding to src/cassandra.js at the level of its scoring
rule. statusWeight is also scaled by 10,000 (the default 0.22 is 2200).
-/
def score (policy : Policy) (statusWeight : Int) (o : Observation) : Int :=
  let base := baseScore o.evidence o.review
  match policy with
  | .ranked => base + statusWeight * statusSign o.status
  | .blind => base
  | .signalOnly => Int.ofNat (100 * o.evidence.val)
  | .acceptAll => 10000

/-- The default 0.60 action threshold, scaled by 10,000. -/
def defaultThreshold : Int := 6000

/-- The default 0.22 direct-status coefficient, scaled by 10,000. -/
def defaultStatusWeight : Int := 2200

/--
Act only when warned and the policy score meets the threshold. The accept-all
control acts on every warning, matching the synthetic control arm.
-/
def action (policy : Policy) (statusWeight threshold : Int) (o : Observation) : Bool :=
  match policy with
  | .acceptAll => o.warned
  | .ranked => o.warned && decide (threshold ≤ score .ranked statusWeight o)
  | .blind => o.warned && decide (threshold ≤ score .blind statusWeight o)
  | .signalOnly => o.warned && decide (threshold ≤ score .signalOnly statusWeight o)

/-- The identity-blind score does not depend on the explicit status label. -/
theorem blind_score_identity_invariant
    (statusWeight : Int) (o : Observation) (left right : Status) :
    score .blind statusWeight { o with status := left } =
      score .blind statusWeight { o with status := right } := by
  rfl

/-- The identity-blind policy makes the same decision after a label swap. -/
theorem blind_action_identity_invariant
    (statusWeight threshold : Int) (o : Observation) (left right : Status) :
    action .blind statusWeight threshold { o with status := left } =
      action .blind statusWeight threshold { o with status := right } := by
  rfl

/-- At zero status weight, ranked and blind scores coincide. -/
theorem zero_weight_score_agreement
    (o : Observation) :
    score .ranked 0 o = score .blind 0 o := by
  simp [score, baseScore]

/-- At zero status weight, ranked and blind actions coincide. -/
theorem zero_weight_action_agreement
    (threshold : Int) (o : Observation) :
    action .ranked 0 threshold o = action .blind 0 threshold o := by
  simp [action, score, baseScore]

/-- No policy in CAS-001 acts when no warning was issued. -/
theorem no_warning_no_action
    (policy : Policy) (statusWeight threshold : Int)
    (o : Observation) (h : o.warned = false) :
    action policy statusWeight threshold o = false := by
  cases policy <;> simp [action, h]

/-- The accept-all control acts exactly when a warning was issued. -/
theorem accept_all_follows_warning
    (statusWeight threshold : Int) (o : Observation) :
    action .acceptAll statusWeight threshold o = o.warned := by
  rfl

def midpointCase (status : Status) : Observation :=
  { warned := true, evidence := 50, review := 50, status := status }

/--
A concrete default-parameter case where the ranked policy changes its action
when only the direct status label changes. This establishes possibility in the
specified scoring rule; it is not an estimate of real-world bias.
-/
theorem ranked_default_accepts_high_status :
    action .ranked defaultStatusWeight defaultThreshold (midpointCase .high) = true := by
  decide

theorem ranked_default_rejects_low_status :
    action .ranked defaultStatusWeight defaultThreshold (midpointCase .low) = false := by
  decide

theorem ranked_default_identity_flip :
    action .ranked defaultStatusWeight defaultThreshold (midpointCase .high) ≠
      action .ranked defaultStatusWeight defaultThreshold (midpointCase .low) := by
  decide

end EFMW.Cassandra
