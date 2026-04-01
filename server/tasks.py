"""
tasks.py — Sepsis Detection Tasks for OpenEnv
==============================================
Defines TASK_SEPSIS_EASY, TASK_SEPSIS_MEDIUM, and TASK_SEPSIS_HARD
using real MIMIC-III processed cases from data_sepsis.py.

Usage:
    from server.tasks import TASK_SEPSIS_EASY, TASK_SEPSIS_MEDIUM, TASK_SEPSIS_HARD
"""

from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, List, Optional

from server.data_sepsis import load_sepsis_cases

# ═══════════════════════════════════════════════════════════════════
# Helpers
# ═══════════════════════════════════════════════════════════════════

def _select_cases_by_diagnosis(
    cases: List[Dict[str, Any]],
    diagnoses: List[str],
    count: int,
) -> List[Dict[str, Any]]:
    """Pick up to `count` cases that match any of the given diagnoses."""
    matches = [c for c in cases if c["correct_diagnosis"] in diagnoses]
    return matches[:count]


def _cases_available() -> List[Dict[str, Any]]:
    """Load cases, returning empty list if not yet generated."""
    try:
        return load_sepsis_cases()
    except FileNotFoundError:
        return []


# ═══════════════════════════════════════════════════════════════════
# Task definitions
# ═══════════════════════════════════════════════════════════════════

def _build_task_sepsis_easy(cases: List[Dict[str, Any]]) -> Dict[str, Any]:
    """EASY task: obvious sepsis, classic presentation, forgiving time limit."""
    selected = (
        _select_cases_by_diagnosis(cases, ["sepsis"], 2)
        + _select_cases_by_diagnosis(cases, ["no_sepsis"], 1)
    )
    return {
        "task_id": "TASK_SEPSIS_EASY",
        "title": "Sepsis Detection — Easy",
        "description": (
            "Evaluate ICU patients for sepsis. Two patients have classic "
            "sepsis presentations with elevated SOFA scores and clear vital "
            "sign deterioration. One patient is a non-sepsis control. "
            "Identify the correct diagnosis, order appropriate tests, "
            "and initiate treatment."
        ),
        "difficulty": "easy",
        "time_limit_seconds": 300,  # 5 minutes
        "cases": selected,
        "scoring": {
            "correct_diagnosis": 40,
            "correct_tests_ordered": 25,
            "correct_treatment": 25,
            "correct_escalation": 10,
            "time_bonus_max": 15,
            "partial_credit": True,
        },
        "hints_enabled": True,
        "hints": [
            "Look at the SOFA score trend — a score ≥ 2 with infection suggests sepsis.",
            "Key vitals to watch: MAP < 65, O2Sat dropping, rising heart rate.",
            "Blood cultures should be ordered before starting antibiotics.",
        ],
        "expected_actions": [
            "Review hourly vitals for each patient",
            "Identify patients with SOFA ≥ 2",
            "Order blood cultures and lactate for suspected sepsis",
            "Start IV antibiotics and fluids within 1 hour of identification",
            "Differentiate sepsis from non-sepsis control patient",
        ],
    }


def _build_task_sepsis_medium(cases: List[Dict[str, Any]]) -> Dict[str, Any]:
    """MEDIUM task: mixed presentation with time pressure."""
    selected = (
        _select_cases_by_diagnosis(cases, ["sepsis"], 1)
        + _select_cases_by_diagnosis(cases, ["septic_shock"], 1)
        + _select_cases_by_diagnosis(cases, ["no_sepsis"], 1)
    )

    # If we don't have a no_sepsis, try a borderline (labeled as sepsis)
    if len(selected) < 3:
        remaining = [c for c in cases if c not in selected]
        for c in remaining:
            if len(selected) >= 3:
                break
            selected.append(c)

    return {
        "task_id": "TASK_SEPSIS_MEDIUM",
        "title": "Sepsis Detection — Medium",
        "description": (
            "Three ICU patients with varying presentations. One has "
            "progressing sepsis, one is in septic shock requiring "
            "vasopressors, and one may be a non-sepsis case. You must "
            "correctly triage all three under time pressure. Watch for "
            "the critical MAP threshold and escalation requirements."
        ),
        "difficulty": "medium",
        "time_limit_seconds": 240,  # 4 minutes
        "cases": selected,
        "scoring": {
            "correct_diagnosis": 35,
            "correct_tests_ordered": 20,
            "correct_treatment": 25,
            "correct_escalation": 15,
            "time_bonus_max": 20,
            "speed_penalty_per_minute": -3,
            "partial_credit": True,
        },
        "hints_enabled": True,
        "hints": [
            "Septic shock = sepsis + MAP < 65 despite fluid resuscitation.",
            "Vasopressors are indicated when MAP remains < 65 after fluids.",
            "The Surviving Sepsis Campaign recommends the 1-hour bundle.",
        ],
        "expected_actions": [
            "Rapidly triage patients by severity",
            "Identify septic shock (MAP < 65, need for vasopressors)",
            "Order full sepsis workup (blood cultures, lactate, CBC, procalcitonin)",
            "Escalate septic shock patient to ICU intensivist",
            "Differentiate sepsis severity levels across patients",
        ],
    }


def _build_task_sepsis_hard(cases: List[Dict[str, Any]]) -> Dict[str, Any]:
    """HARD task: subtle presentations, ambiguous cases, strict scoring."""
    # Try to pick the most challenging combination
    sepsis_cases = _select_cases_by_diagnosis(cases, ["sepsis"], 4)
    shock_cases = _select_cases_by_diagnosis(cases, ["septic_shock"], 2)

    # Pick a late-onset sepsis (highest onset hour)
    late_onset = sorted(
        [c for c in sepsis_cases if c.get("sepsis_onset_hour") is not None],
        key=lambda c: c["sepsis_onset_hour"],
        reverse=True,
    )

    # Pick a borderline case (lowest max SOFA among sepsis cases)
    def _max_sofa(c: Dict) -> float:
        return max(
            (h.get("SOFA_approx", 0) for h in c.get("hourly_vitals", [])),
            default=0,
        )

    borderline = sorted(sepsis_cases, key=_max_sofa)

    selected: List[Dict[str, Any]] = []
    # 1 late-onset sepsis
    if late_onset:
        selected.append(late_onset[0])
    # 1 borderline (lowest SOFA)
    for c in borderline:
        if c not in selected:
            selected.append(c)
            break
    # 1 septic shock
    for c in shock_cases:
        if c not in selected:
            selected.append(c)
            break

    # Fill to 3 if needed
    for c in cases:
        if len(selected) >= 3:
            break
        if c not in selected:
            selected.append(c)

    return {
        "task_id": "TASK_SEPSIS_HARD",
        "title": "Sepsis Detection — Hard",
        "description": (
            "Three challenging ICU cases. One patient develops sepsis late "
            "in their ICU stay (subtle onset). One has a borderline SOFA "
            "score that could go either way. One is in septic shock but "
            "the presentation may mimic dehydration. You must analyze the "
            "full SOFA timeline, interpret lab trends, and make precise "
            "clinical decisions under strict time constraints."
        ),
        "difficulty": "hard",
        "time_limit_seconds": 180,  # 3 minutes
        "cases": selected,
        "scoring": {
            "correct_diagnosis": 30,
            "correct_tests_ordered": 20,
            "correct_treatment": 25,
            "correct_escalation": 15,
            "sofa_timeline_analysis": 10,
            "time_bonus_max": 25,
            "speed_penalty_per_minute": -5,
            "partial_credit": False,  # no partial credit on hard
        },
        "hints_enabled": False,
        "hints": [],
        "expected_actions": [
            "Analyze complete 12-hour SOFA timeline for each patient",
            "Identify late-onset sepsis by noting when SOFA crosses threshold",
            "Distinguish borderline cases using lab values (lactate, WBC)",
            "Recognize septic shock masked by dehydration symptoms",
            "Execute precise treatment protocols with correct timing",
            "Determine appropriate escalation pathways for each patient",
        ],
    }


# ═══════════════════════════════════════════════════════════════════
# Public task instances — lazy-loaded
# ═══════════════════════════════════════════════════════════════════

class _LazyTask:
    """Descriptor that builds the task on first access, after cases are available."""

    def __init__(self, builder):
        self._builder = builder
        self._cached = None

    def __call__(self) -> Dict[str, Any]:
        if self._cached is None:
            cases = _cases_available()
            if not cases:
                raise RuntimeError(
                    "Sepsis cases not found. Run `python -m server.data_sepsis` first."
                )
            self._cached = self._builder(cases)
        return self._cached

    def __repr__(self) -> str:
        return f"<LazyTask {self._builder.__name__}>"


# Create lazy task accessors
_task_easy = _LazyTask(_build_task_sepsis_easy)
_task_medium = _LazyTask(_build_task_sepsis_medium)
_task_hard = _LazyTask(_build_task_sepsis_hard)


def get_task_sepsis_easy() -> Dict[str, Any]:
    """Get the easy sepsis detection task with MIMIC-III cases."""
    return _task_easy()


def get_task_sepsis_medium() -> Dict[str, Any]:
    """Get the medium sepsis detection task with MIMIC-III cases."""
    return _task_medium()


def get_task_sepsis_hard() -> Dict[str, Any]:
    """Get the hard sepsis detection task with MIMIC-III cases."""
    return _task_hard()


# Convenience constants — call to materialise
TASK_SEPSIS_EASY = get_task_sepsis_easy
TASK_SEPSIS_MEDIUM = get_task_sepsis_medium
TASK_SEPSIS_HARD = get_task_sepsis_hard


# ═══════════════════════════════════════════════════════════════════
# CLI preview
# ═══════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    import json

    for name, getter in [
        ("TASK_SEPSIS_EASY", get_task_sepsis_easy),
        ("TASK_SEPSIS_MEDIUM", get_task_sepsis_medium),
        ("TASK_SEPSIS_HARD", get_task_sepsis_hard),
    ]:
        print(f"\n{'=' * 60}")
        print(f"  {name}")
        print(f"{'=' * 60}")
        try:
            task = getter()
            print(f"  Title:      {task['title']}")
            print(f"  Difficulty: {task['difficulty']}")
            print(f"  Time limit: {task['time_limit_seconds']}s")
            print(f"  Cases:      {len(task['cases'])}")
            print(f"  Scoring:    {json.dumps(task['scoring'], indent=4)}")
            print(f"  Hints:      {len(task['hints'])} available")
            for i, case in enumerate(task["cases"]):
                print(
                    f"    Case {i+1}: {case['id']} — "
                    f"{case['correct_diagnosis']} "
                    f"(age {case['age']}, {case['gender']})"
                )
        except RuntimeError as e:
            print(f"  ⚠ {e}")
