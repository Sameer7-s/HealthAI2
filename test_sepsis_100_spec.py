"""
Regression: 100 deterministic Sepsis AI agent cases (user spec).
Run: python -m pytest test_sepsis_100_spec.py -v
"""
import pytest

from server.sepsis_engine import evaluate_sepsis
from server.sepsis_spec_100_cases import SEPSIS_SPEC_100_CASES, build_spec_payload


@pytest.mark.parametrize(
    "case_id,symptoms,vitals,expected_label",
    [
        (cid, syms, vit, exp)
        for cid, syms, vit, exp in SEPSIS_SPEC_100_CASES
    ],
)
def test_sepsis_agent_100_spec(case_id, symptoms, vitals, expected_label):
    result = evaluate_sepsis(build_spec_payload(symptoms, vitals))
    assert result["label"] == expected_label, (
        f"Case {case_id}: expected {expected_label!r}, got {result['label']!r} "
        f"(score={result['score']}, canonical={result.get('canonicalSymptoms')}, "
        f"warnings={result.get('warnings')})"
    )
