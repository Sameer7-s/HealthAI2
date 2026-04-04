"""
Comprehensive test suite for the Sepsis AI scoring engine.
Tests: normalization, abbreviation expansion, synonym mapping, deduplication,
threshold edge cases, absence of suspicion bonus, reset isolation,
classification bands, component caps, penalty capping.

Run: python -m pytest server/test_scoring_engine.py -v
"""

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from server.sepsis_engine import (
    normalize_text,
    apply_abbreviation_map,
    canonicalize_symptoms,
    sanitize_value,
    score_symptoms,
    score_vitals,
    score_lactate,
    score_sofa,
    calculate_penalties,
    classify_score,
    evaluate_sepsis,
)


# ═══════════════════════════════════════════════════════════════════
# 1. NORMALIZATION TESTS
# ═══════════════════════════════════════════════════════════════════

class TestNormalization:
    def test_trim_and_lowercase(self):
        assert normalize_text("  FEVER  ") == "fever"

    def test_underscore_to_space(self):
        assert normalize_text("Low_BP") == "low bp"

    def test_hyphen_to_space(self):
        assert normalize_text("low-blood-pressure") == "low blood pressure"

    def test_punctuation_stripped(self):
        assert normalize_text("fever!") == "fever"
        assert normalize_text("fever,chills") == "feverchills"  # non-space punctuation stripped

    def test_whitespace_collapse(self):
        assert normalize_text("  altered   mental   status  ") == "altered mental status"

    def test_empty_string(self):
        assert normalize_text("") == ""
        assert normalize_text("   ") == ""


# ═══════════════════════════════════════════════════════════════════
# 2. ABBREVIATION EXPANSION TESTS
# ═══════════════════════════════════════════════════════════════════

class TestAbbreviationExpansion:
    def test_ams_expands(self):
        assert apply_abbreviation_map("ams") == "altered mental status"

    def test_low_bp_expands(self):
        assert apply_abbreviation_map("low bp") == "hypotension"

    def test_unknown_passthrough(self):
        assert apply_abbreviation_map("fever") == "fever"

    def test_uo_expands(self):
        assert apply_abbreviation_map("uo") == "decreased urine output"


# ═══════════════════════════════════════════════════════════════════
# 3. SYNONYM MAPPING TESTS
# ═══════════════════════════════════════════════════════════════════

class TestSynonymMapping:
    def test_confusion_maps_to_altered_mental_status(self):
        canonical, _ = canonicalize_symptoms(["confusion"])
        assert "altered mental status" in canonical

    def test_rapid_breathing_maps_to_tachypnea(self):
        canonical, _ = canonicalize_symptoms(["rapid breathing"])
        assert "tachypnea" in canonical

    def test_low_blood_pressure_maps_to_hypotension(self):
        canonical, _ = canonicalize_symptoms(["low blood pressure"])
        assert "hypotension" in canonical

    def test_delirium_maps_to_altered_mental_status(self):
        canonical, _ = canonicalize_symptoms(["delirium"])
        assert "altered mental status" in canonical

    def test_disorientation_maps_to_altered_mental_status(self):
        canonical, _ = canonicalize_symptoms(["disorientation"])
        assert "altered mental status" in canonical

    def test_high_fever_maps_to_fever(self):
        canonical, _ = canonicalize_symptoms(["high fever"])
        assert "fever" in canonical

    def test_fast_heart_rate_maps_to_tachycardia(self):
        canonical, _ = canonicalize_symptoms(["fast heart rate"])
        assert "tachycardia" in canonical

    def test_confused_maps_to_altered_mental_status(self):
        canonical, _ = canonicalize_symptoms(["confused"])
        assert "altered mental status" in canonical

    def test_fast_breathing_maps_to_tachypnea(self):
        canonical, _ = canonicalize_symptoms(["fast breathing"])
        assert "tachypnea" in canonical


# ═══════════════════════════════════════════════════════════════════
# 4. DEDUPLICATION TESTS
# ═══════════════════════════════════════════════════════════════════

class TestDeduplication:
    def test_fever_case_variants(self):
        canonical, _ = canonicalize_symptoms(["fever", "FEVER", "Fever"])
        assert canonical.count("fever") == 1

    def test_confusion_and_ams_dedup(self):
        canonical, _ = canonicalize_symptoms(["confusion", "AMS"])
        assert canonical.count("altered mental status") == 1
        assert len([c for c in canonical if c == "altered mental status"]) == 1

    def test_hypotension_and_low_bp_dedup(self):
        canonical, _ = canonicalize_symptoms(["hypotension", "low BP", "low blood pressure"])
        assert canonical.count("hypotension") == 1

    def test_tachypnea_variants_dedup(self):
        canonical, _ = canonicalize_symptoms(["tachypnea", "rapid breathing"])
        assert canonical.count("tachypnea") == 1

    def test_no_double_counting_score(self):
        """fever + FEVER should score as one fever (4 pts), not two."""
        score, _ = score_symptoms(canonicalize_symptoms(["fever", "FEVER"])[0])
        assert score == 4  # single fever weight


# ═══════════════════════════════════════════════════════════════════
# 5. THRESHOLD EDGE CASE TESTS
# ═══════════════════════════════════════════════════════════════════

class TestThresholdEdgeCases:
    def test_rr_22_scores_7(self):
        """RR=22 is the boundary of tier 22-29 → 7 pts."""
        score, breakdown = score_vitals(None, None, 22, None)
        assert score == 7

    def test_rr_21_scores_3(self):
        """RR=21 is in tier 18-21 → 3 pts."""
        score, _ = score_vitals(None, None, 21, None)
        assert score == 3

    def test_sbp_100_scores_7(self):
        """SBP=100 is in tier 91-100 → 7 pts."""
        score, _ = score_vitals(None, None, None, 100)
        assert score == 7

    def test_sbp_90_scores_10(self):
        """SBP=90 is in tier <=90 → 10 pts."""
        score, _ = score_vitals(None, None, None, 90)
        assert score == 10

    def test_sbp_101_scores_3(self):
        """SBP=101 is in tier 101-110 → 3 pts."""
        score, _ = score_vitals(None, None, None, 101)
        assert score == 3

    def test_temp_39_scores_6(self):
        """Temp=39 is in tier >=39 → 6 pts."""
        score, _ = score_vitals(39, None, None, None)
        assert score == 6

    def test_temp_38_scores_4(self):
        """Temp=38 is in tier 38-38.9 → 4 pts."""
        score, _ = score_vitals(38, None, None, None)
        assert score == 4

    def test_hr_130_scores_8(self):
        """HR=130 is in tier >=130 → 8 pts."""
        score, _ = score_vitals(None, 130, None, None)
        assert score == 8

    def test_lactate_4_scores_15(self):
        """Lactate=4.0 → 15 pts (max tier)."""
        score, _ = score_lactate(4.0)
        assert score == 15

    def test_lactate_2_scores_10(self):
        """Lactate=2.0 → 10 pts."""
        score, _ = score_lactate(2.0)
        assert score == 10

    def test_lactate_3_scores_12(self):
        """Lactate in 3.0–3.9 → 12 pts."""
        score, _ = score_lactate(3.2)
        assert score == 12

    def test_sofa_6_scores_20(self):
        """SOFA 6–7 → 20 pts (same band)."""
        score, _ = score_sofa(6)
        assert score == 20

    def test_sofa_8_scores_20(self):
        """SOFA=8 → 20 pts (max tier)."""
        score, _ = score_sofa(8)
        assert score == 20

    def test_sofa_1_scores_5(self):
        """SOFA=1 → 5 pts."""
        score, _ = score_sofa(1)
        assert score == 5


# ═══════════════════════════════════════════════════════════════════
# 6. NO SUSPICION BONUS TESTS
# ═══════════════════════════════════════════════════════════════════

class TestNoSuspicionBonus:
    def test_same_score_regardless_of_suspicion_field(self):
        """Even if a suspicion field is passed, it should be ignored."""
        payload = {
            "symptoms": ["fever", "hypotension"],
            "temperature": 39,
            "heartRate": 120,
            "respRate": 28,
            "sbp": 85,
        }
        result1 = evaluate_sepsis(payload)

        # Even adding a rogue suspicion field shouldn't change anything
        payload2 = {**payload, "suspicion": "Septic Shock"}
        result2 = evaluate_sepsis(payload2)

        assert result1["score"] == result2["score"]

    def test_no_suspicion_in_breakdown(self):
        """Breakdown should never mention 'suspicion'."""
        result = evaluate_sepsis({
            "symptoms": ["fever"],
            "temperature": 39,
        })
        for line in result["breakdown"]:
            assert "suspicion" not in line.lower()


# ═══════════════════════════════════════════════════════════════════
# 7. RESET ISOLATION / SEQUENTIAL INDEPENDENCE TESTS
# ═══════════════════════════════════════════════════════════════════

class TestSequentialIndependence:
    def test_two_different_cases_produce_independent_scores(self):
        """Two sequential calls with different inputs should be independent."""
        r1 = evaluate_sepsis({
            "symptoms": ["fever", "hypotension", "confusion"],
            "temperature": 39, "sbp": 85, "lactate": 4.0, "sofaScore": 8,
            "heartRate": 130, "respRate": 30,
        })
        r2 = evaluate_sepsis({
            "symptoms": ["fatigue"],
        })
        # r2 should be a low score regardless of r1
        assert r2["score"] < 20
        # r1 should be a high score
        assert r1["score"] > 60

    def test_empty_case_after_full_case(self):
        """Empty input after a full case should produce score near 0."""
        # Full case first
        evaluate_sepsis({
            "symptoms": ["fever", "hypotension", "confusion"],
            "temperature": 39, "lactate": 4.0, "sofaScore": 8,
            "heartRate": 130, "respRate": 30, "sbp": 85,
        })
        # Empty case
        result = evaluate_sepsis({"symptoms": []})
        assert result["score"] == 0
        assert result["label"] == "Not Suspected"


# ═══════════════════════════════════════════════════════════════════
# 8. CLASSIFICATION BAND TESTS
# ═══════════════════════════════════════════════════════════════════

class TestClassificationBands:
    def test_score_0_is_not_suspected(self):
        c = classify_score(0)
        assert c["label"] == "Not Suspected"
        assert c["band"] == "Low"

    def test_score_20_is_not_suspected(self):
        c = classify_score(20)
        assert c["label"] == "Not Suspected"

    def test_score_21_is_not_suspected(self):
        c = classify_score(21)
        assert c["label"] == "Not Suspected"

    def test_score_23_is_suspected(self):
        c = classify_score(23)
        assert c["label"] == "Suspected Sepsis"

    def test_score_45_is_suspected(self):
        c = classify_score(45)
        assert c["label"] == "Suspected Sepsis"

    def test_score_46_is_moderate(self):
        c = classify_score(46)
        assert c["label"] == "Moderate/Early Sepsis"

    def test_score_69_is_moderate(self):
        c = classify_score(69)
        assert c["label"] == "Moderate/Early Sepsis"

    def test_score_70_is_severe(self):
        c = classify_score(70)
        assert c["label"] == "Severe Sepsis"

    def test_score_85_is_severe(self):
        c = classify_score(85)
        assert c["label"] == "Severe Sepsis"

    def test_score_86_is_shock(self):
        c = classify_score(86)
        assert c["label"] == "Septic Shock Pattern"

    def test_score_100_is_shock(self):
        c = classify_score(100)
        assert c["label"] == "Septic Shock Pattern"


# ═══════════════════════════════════════════════════════════════════
# 9. COMPONENT CAP TESTS
# ═══════════════════════════════════════════════════════════════════

class TestComponentCaps:
    def test_symptom_cap_at_25(self):
        """Even with all symptoms, cap at 25."""
        all_symptoms = list({
            "altered mental status", "hypotension", "tachycardia",
            "fever", "hypothermia", "chills", "fatigue", "infection signs",
            "tachypnea", "decreased urine output", "diaphoresis", "rigors",
            "nausea", "weak pulse", "pallor",
        })
        score, _ = score_symptoms(all_symptoms)
        assert score == 25  # capped

    def test_vital_cap_at_30(self):
        """Max vitals across all tiers should cap at 30."""
        score, _ = score_vitals(39, 130, 30, 90)  # 6+8+10+10=34 → cap 30
        assert score == 30

    def test_lactate_cap_at_15(self):
        score, _ = score_lactate(10.0)
        assert score == 15

    def test_sofa_cap_at_20(self):
        score, _ = score_sofa(15)
        assert score == 20


# ═══════════════════════════════════════════════════════════════════
# 10. PENALTY CAPPING TESTS
# ═══════════════════════════════════════════════════════════════════

class TestPenaltyCapping:
    def test_penalty_capped_at_minus_10(self):
        """All penalties combined should not exceed -10."""
        # No symptoms, no values → max missing penalties
        total, _, _ = calculate_penalties([], {})
        assert total >= -10

    def test_penalty_with_all_data_is_minimal(self):
        """With all data provided and mental status, penalty should be just -0 or small."""
        total, _, _ = calculate_penalties(
            ["altered mental status"],
            {"temperature": 39, "heartRate": 120, "respRate": 28,
             "sbp": 85, "sofaScore": 4, "lactate": 2.0},
        )
        assert total == 0  # all data present, mental status present


# ═══════════════════════════════════════════════════════════════════
# 11. VALUE SANITIZATION TESTS
# ═══════════════════════════════════════════════════════════════════

class TestSanitization:
    def test_none_returns_none(self):
        val, warn = sanitize_value("temperature", None)
        assert val is None
        assert warn is None

    def test_empty_string_returns_none(self):
        val, warn = sanitize_value("temperature", "")
        assert val is None

    def test_valid_value(self):
        val, warn = sanitize_value("temperature", 38.5)
        assert val == 38.5
        assert warn is None

    def test_out_of_range_rejected(self):
        val, warn = sanitize_value("temperature", 100)
        assert val is None
        assert "ignored" in warn

    def test_non_numeric_rejected(self):
        val, warn = sanitize_value("temperature", "abc")
        assert val is None
        assert "non-numeric" in warn

    def test_string_number_parsed(self):
        val, warn = sanitize_value("heartRate", "120")
        assert val == 120.0


# ═══════════════════════════════════════════════════════════════════
# 12. END-TO-END INTEGRATION TESTS
# ═══════════════════════════════════════════════════════════════════

class TestEndToEnd:
    def test_minimal_input(self):
        """Just fatigue → low score."""
        result = evaluate_sepsis({"symptoms": ["fatigue"]})
        assert result["score"] <= 20
        assert result["label"] == "Not Suspected"

    def test_moderate_case(self):
        """Fever + hypotension + tachycardia + clinical values."""
        result = evaluate_sepsis({
            "symptoms": ["fever", "hypotension", "tachycardia"],
            "temperature": 39,
            "heartRate": 120,
            "respRate": 28,
            "sbp": 85,
            "sofaScore": 4,
            "lactate": 2.1,
        })
        assert 40 <= result["score"] <= 80
        assert result["label"] in ("Suspected Sepsis", "Moderate/Early Sepsis", "Severe Sepsis")

    def test_critical_case(self):
        """Full critical case → high score."""
        result = evaluate_sepsis({
            "symptoms": ["fever", "tachycardia", "hypotension", "confusion"],
            "temperature": 39,
            "heartRate": 130,
            "respRate": 30,
            "sbp": 85,
            "sofaScore": 8,
            "lactate": 4.0,
        })
        assert result["score"] >= 70

    def test_duplicate_synonyms_handled(self):
        """Duplicated synonyms should not inflate score."""
        result = evaluate_sepsis({
            "symptoms": ["hypotension", "low blood pressure", "confusion", "AMS"],
        })
        assert "altered mental status" in result["canonicalSymptoms"]
        assert "hypotension" in result["canonicalSymptoms"]
        # Should only count each once
        assert result["canonicalSymptoms"].count("altered mental status") == 1
        assert result["canonicalSymptoms"].count("hypotension") == 1

    def test_breakdown_is_list_of_strings(self):
        result = evaluate_sepsis({
            "symptoms": ["fever"],
            "temperature": 39,
        })
        assert isinstance(result["breakdown"], list)
        for item in result["breakdown"]:
            assert isinstance(item, str)

    def test_component_scores_present(self):
        result = evaluate_sepsis({
            "symptoms": ["fever"],
            "temperature": 39,
            "lactate": 3.0,
            "sofaScore": 5,
        })
        cs = result["componentScores"]
        assert "symptoms" in cs
        assert "vitals" in cs
        assert "lactate" in cs
        assert "sofa" in cs

    def test_warnings_for_unmapped_symptom(self):
        result = evaluate_sepsis({
            "symptoms": ["xyzzy_unknown_symptom"],
        })
        assert any("Unmapped" in w for w in result["warnings"])

    def test_empty_symptoms_zero_score(self):
        result = evaluate_sepsis({"symptoms": []})
        assert result["score"] == 0


if __name__ == "__main__":
    import subprocess
    subprocess.run([sys.executable, "-m", "pytest", __file__, "-v"])
