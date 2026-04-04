import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent))

from server.sepsis_engine import calculate_sepsis_score

def run_tests():
    print("Running Regression Tests for Locked Scoring Algorithm...")
    # Case A — Low case
    case_a = calculate_sepsis_score(
        symptoms=["fatigue", "weakness"],
        suspicion="Suspected Sepsis",
        clinical_data={"temperature": 37, "heart_rate": 82}
    )
    assert case_a["final_score"] == 4, f"Case A failed: expected 4, got {case_a['final_score']}"

    # Case B — Moderate case
    case_b = calculate_sepsis_score(
        symptoms=["fever", "rapid breathing", "hypotension", "confusion"],
        suspicion="Suspected Sepsis",
        clinical_data={
            "temperature": 39, "heart_rate": 120, "resp_rate": 28,
            "sbp": 80, "sofa": 4, "lactate": 2.1
        }
    )
    assert case_b["final_score"] == 60, f"Case B failed: expected 60, got {case_b['final_score']}"

    # Case C — Critical case
    case_c = calculate_sepsis_score(
        symptoms=["fever", "tachycardia", "rapid breathing", "hypotension", "confusion", "high lactate"],
        suspicion="Suspected Sepsis",
        clinical_data={
            "temperature": 39, "heart_rate": 125, "resp_rate": 30,
            "sbp": 85, "sofa": 4, "lactate": 3.2
        }
    )
    assert case_c["final_score"] == 99, f"Case C failed: expected 99, got {case_c['final_score']}"

    # Case D — Duplicate/synonym case
    case_d = calculate_sepsis_score(
        symptoms=["hypotension", "low blood pressure", "confusion", "AMS"],
        suspicion="Suspected Sepsis",
        clinical_data={}
    )
    # confusion and AMS -> altered mental status (1 item)
    # hypotension and low blood pressure -> hypotension (1 item)
    # duplicates removed
    assert "altered mental status" in case_d["normalized_indicators"]
    assert "hypotension" in case_d["normalized_indicators"]
    assert len(case_d["matched_critical"]) == 2
    # Base 15 + 16 (matches) + 24 (bonus) - 29 (penalty) = 26 points!
    assert case_d["final_score"] == 26, f"Case D duplicate protection failed: expected 26, got {case_d['final_score']}"

    print("All required locked validation cases PASSED ✅")

if __name__ == "__main__":
    run_tests()
