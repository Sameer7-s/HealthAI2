"""
SEPSIS AI AGENT — Complete Test Suite (60 cases)
50 main clinical cases + 10 edge cases
Tests the data-driven scoring engine for correct band classification.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from server.sepsis_engine import calculate_sepsis_score

# ═══════════════════════════════════════════════════════════════════════════════
# TEST CASES — Format:
#   id, indicators[], temp, hr, rr, sbp, sofa, lactate, expected_band, description
#   Optional: extra clinical_data keys (fluids_given, vasopressors, mentation)
# ═══════════════════════════════════════════════════════════════════════════════

CASES = [
    # ─── CASES 1-10: Not Suspected ─────────────────────────────────────────
    {"id": 1,  "indicators": [],                                          "temp": 37.0, "hr": 82,  "rr": 16, "sbp": 120, "sofa": 0, "lactate": 1.0, "band": "Low",      "desc": "No sepsis pattern"},
    {"id": 2,  "indicators": ["fever"],                                   "temp": 38.1, "hr": 88,  "rr": 18, "sbp": 124, "sofa": 0, "lactate": 1.2, "band": "Low",      "desc": "Fever only"},
    {"id": 3,  "indicators": ["tachycardia"],                             "temp": 36.9, "hr": 112, "rr": 18, "sbp": 118, "sofa": 0, "lactate": 1.1, "band": "Low",      "desc": "Tachycardia only"},
    {"id": 4,  "indicators": ["abnormal temperature"],                    "temp": 35.8, "hr": 90,  "rr": 17, "sbp": 122, "sofa": 0, "lactate": 1.0, "band": "Low",      "desc": "Mild hypothermia only"},
    {"id": 5,  "indicators": ["confusion"],                               "temp": 37.2, "hr": 84,  "rr": 16, "sbp": 126, "sofa": 0, "lactate": 1.1, "band": "Low",      "desc": "Confusion without sepsis evidence"},
    {"id": 6,  "indicators": ["hypotension"],                             "temp": 36.8, "hr": 86,  "rr": 18, "sbp": 98,  "sofa": 0, "lactate": 1.2, "band": "Low",     "desc": "Isolated hypotension"},
    {"id": 7,  "indicators": ["fever", "tachycardia"],                    "temp": 38.5, "hr": 110, "rr": 19, "sbp": 122, "sofa": 1, "lactate": 1.4, "band": "Weak",     "desc": "Febrile illness, no strong sepsis"},
    {"id": 8,  "indicators": ["fever", "chills"],                         "temp": 39.0, "hr": 96,  "rr": 18, "sbp": 120, "sofa": 0, "lactate": 1.3, "band": "Low",     "desc": "Infection possible, no sepsis pattern"},
    {"id": 9,  "indicators": ["abnormal temperature", "tachycardia"],     "temp": 35.9, "hr": 108, "rr": 20, "sbp": 116, "sofa": 1, "lactate": 1.5, "band": "Weak",     "desc": "Stress response"},
    {"id": 10, "indicators": ["fever", "confusion"],                      "temp": 38.4, "hr": 98,  "rr": 18, "sbp": 118, "sofa": 1, "lactate": 1.3, "band": "Weak",     "desc": "Some concern, not sepsis-heavy"},

    # ─── CASES 11-25: Suspected Sepsis ─────────────────────────────────────
    {"id": 11, "indicators": ["fever", "tachycardia"],                                       "temp": 38.7, "hr": 114, "rr": 20, "sbp": 118, "sofa": 1, "lactate": 1.6, "band": "Weak",     "desc": "Early sepsis suspicion"},
    {"id": 12, "indicators": ["fever", "tachycardia", "chills"],                             "temp": 39.1, "hr": 120, "rr": 21, "sbp": 116, "sofa": 1, "lactate": 1.7, "band": "Weak",     "desc": "Infection with systemic response"},
    {"id": 13, "indicators": ["fever", "tachycardia", "hypotension"],                        "temp": 38.5, "hr": 118, "rr": 20, "sbp": 96,  "sofa": 2, "lactate": 1.8, "band": "Moderate", "desc": "Likely sepsis concern"},
    {"id": 14, "indicators": ["fever", "confusion", "tachycardia"],                          "temp": 38.3, "hr": 116, "rr": 21, "sbp": 110, "sofa": 2, "lactate": 1.7, "band": "Moderate", "desc": "Altered mentation adds concern"},
    {"id": 15, "indicators": ["confusion", "hypotension"],                                   "temp": 37.5, "hr": 102, "rr": 22, "sbp": 94,  "sofa": 2, "lactate": 1.8, "band": "Moderate", "desc": "qSOFA-style concern"},
    {"id": 16, "indicators": ["abnormal temperature", "tachycardia", "hypotension"],         "temp": 35.6, "hr": 112, "rr": 22, "sbp": 92,  "sofa": 2, "lactate": 1.9, "band": "Moderate", "desc": "Hypothermic sepsis pattern"},
    {"id": 17, "indicators": ["fever", "tachycardia", "confusion", "chills"],                "temp": 38.8, "hr": 122, "rr": 22, "sbp": 108, "sofa": 2, "lactate": 1.9, "band": "Moderate", "desc": "Multi-indicator suspected sepsis"},
    {"id": 18, "indicators": ["fever", "tachycardia", "resp distress"],                      "temp": 38.9, "hr": 118, "rr": 24, "sbp": 112, "sofa": 2, "lactate": 1.8, "band": "Weak", "desc": "Moderate concern"},
    {"id": 19, "indicators": ["confusion", "tachycardia", "hypotension"],                    "temp": 37.9, "hr": 120, "rr": 23, "sbp": 98,  "sofa": 3, "lactate": 2.0, "band": "Moderate", "desc": "Organ dysfunction concern"},
    {"id": 20, "indicators": ["fever", "confusion", "hypotension", "tachycardia"],           "temp": 38.6, "hr": 124, "rr": 24, "sbp": 96,  "sofa": 3, "lactate": 2.1, "band": "Moderate", "desc": "Strong sepsis suspicion"},

    # ─── CASES 21-25: Suspected Sepsis (continued) ────────────────────────
    {"id": 21, "indicators": ["fever", "tachycardia", "confusion", "hypotension"],           "temp": 38.4, "hr": 121, "rr": 25, "sbp": 94,  "sofa": 3, "lactate": 2.2, "band": "Moderate", "desc": "Likely sepsis"},
    {"id": 22, "indicators": ["abnormal temperature", "confusion", "hypotension"],           "temp": 35.4, "hr": 110, "rr": 24, "sbp": 90,  "sofa": 3, "lactate": 2.3, "band": "Moderate", "desc": "Strong concern"},
    {"id": 23, "indicators": ["fever", "tachycardia", "elevated lactate"],                   "temp": 38.7, "hr": 125, "rr": 23, "sbp": 104, "sofa": 3, "lactate": 2.5, "band": "Moderate", "desc": "Elevated metabolic stress"},
    {"id": 24, "indicators": ["fever", "confusion", "elevated lactate"],                     "temp": 38.2, "hr": 108, "rr": 24, "sbp": 106, "sofa": 3, "lactate": 2.6, "band": "Moderate", "desc": "Altered mentation plus lactate"},
    {"id": 25, "indicators": ["hypotension", "confusion", "elevated lactate"],               "temp": 37.4, "hr": 112, "rr": 25, "sbp": 92,  "sofa": 4, "lactate": 2.7, "band": "Moderate", "desc": "Organ dysfunction concern"},

    # ─── CASES 26-40: Severe Sepsis ────────────────────────────────────────
    {"id": 26, "indicators": ["fever", "tachycardia", "confusion", "hypotension"],                        "temp": 38.9, "hr": 126, "rr": 26, "sbp": 90,  "sofa": 4, "lactate": 2.4, "band": "Strong",   "desc": "Severe sepsis pattern"},
    {"id": 27, "indicators": ["abnormal temperature", "tachycardia", "hypotension", "elevated lactate"],  "temp": 35.3, "hr": 118, "rr": 26, "sbp": 88,  "sofa": 4, "lactate": 2.8, "band": "Moderate",   "desc": "Severe sepsis likely"},
    {"id": 28, "indicators": ["fever", "confusion", "hypotension", "elevated lactate"],                   "temp": 38.5, "hr": 122, "rr": 27, "sbp": 86,  "sofa": 4, "lactate": 2.9, "band": "Moderate",   "desc": "Significant organ dysfunction"},
    {"id": 29, "indicators": ["fever", "tachycardia", "confusion", "elevated lactate"],                   "temp": 39.0, "hr": 128, "rr": 26, "sbp": 102, "sofa": 4, "lactate": 3.0, "band": "Moderate",   "desc": "High-risk severe sepsis"},
    {"id": 30, "indicators": ["fever", "tachycardia", "confusion", "hypotension", "chills"],              "temp": 38.8, "hr": 130, "rr": 27, "sbp": 88,  "sofa": 4, "lactate": 2.6, "band": "Strong",   "desc": "Severe systemic response"},
    {"id": 31, "indicators": ["fever", "tachycardia", "confusion", "hypotension", "elevated lactate"],    "temp": 38.9, "hr": 132, "rr": 28, "sbp": 84,  "sofa": 5, "lactate": 3.1, "band": "Strong",   "desc": "Severe sepsis, very high concern"},
    {"id": 32, "indicators": ["abnormal temperature", "confusion", "hypotension", "elevated lactate"],    "temp": 35.1, "hr": 116, "rr": 28, "sbp": 82,  "sofa": 5, "lactate": 3.3, "band": "Strong",   "desc": "Severe sepsis, hypothermic"},
    {"id": 33, "indicators": ["fever", "tachycardia", "hypotension", "elevated lactate", "chills"],       "temp": 39.2, "hr": 134, "rr": 29, "sbp": 80,  "sofa": 5, "lactate": 3.0, "band": "Strong",   "desc": "Severe systemic collapse risk"},
    {"id": 34, "indicators": ["fever", "confusion", "hypotension", "elevated lactate", "fatigue"],        "temp": 38.6, "hr": 124, "rr": 28, "sbp": 84,  "sofa": 5, "lactate": 3.4, "band": "Strong",   "desc": "Strong severe sepsis alignment"},
    {"id": 35, "indicators": ["confusion", "tachycardia", "hypotension", "elevated lactate"],             "temp": 37.8, "hr": 126, "rr": 30, "sbp": 86,  "sofa": 5, "lactate": 3.5, "band": "Strong",   "desc": "Advanced sepsis concern"},
    {"id": 36, "indicators": ["fever", "tachycardia", "confusion", "hypotension", "elevated lactate", "chills"], "temp": 39.0, "hr": 136, "rr": 30, "sbp": 82, "sofa": 6, "lactate": 3.6, "band": "Strong", "desc": "Near-shock clinical pattern"},
    {"id": 37, "indicators": ["abnormal temperature", "tachycardia", "confusion", "hypotension", "elevated lactate"], "temp": 35.0, "hr": 120, "rr": 31, "sbp": 78, "sofa": 6, "lactate": 3.7, "band": "Strong", "desc": "Severe sepsis poor perfusion"},
    {"id": 38, "indicators": ["fever", "confusion", "hypotension", "elevated lactate", "resp distress"],  "temp": 38.7, "hr": 128, "rr": 31, "sbp": 80,  "sofa": 6, "lactate": 3.8, "band": "Strong",   "desc": "High-end severe sepsis"},
    {"id": 39, "indicators": ["fever", "tachycardia", "hypotension", "elevated lactate", "altered mental status"], "temp": 39.1, "hr": 138, "rr": 32, "sbp": 76, "sofa": 6, "lactate": 3.9, "band": "Strong", "desc": "Very strong alignment"},
    {"id": 40, "indicators": ["abnormal temperature", "tachycardia", "hypotension", "confusion", "elevated lactate"], "temp": 35.2, "hr": 122, "rr": 30, "sbp": 74, "sofa": 6, "lactate": 4.0, "band": "Strong", "desc": "Very strong alignment"},

    # ─── CASES 41-50: Septic Shock ─────────────────────────────────────────
    {"id": 41, "indicators": ["fever", "tachycardia", "confusion", "hypotension", "elevated lactate"],                          "temp": 39.0, "hr": 140, "rr": 32, "sbp": 72,  "sofa": 6, "lactate": 4.2, "band": "Strong", "desc": "Septic shock pattern"},
    {"id": 42, "indicators": ["abnormal temperature", "confusion", "hypotension", "elevated lactate"],                          "temp": 34.9, "hr": 124, "rr": 30, "sbp": 70,  "sofa": 6, "lactate": 4.4, "band": "Strong", "desc": "Septic shock pattern"},
    {"id": 43, "indicators": ["fever", "tachycardia", "hypotension", "elevated lactate", "chills"],                             "temp": 39.3, "hr": 142, "rr": 33, "sbp": 68,  "sofa": 7, "lactate": 4.5, "band": "Strong", "desc": "Critical shock concern"},
    {"id": 44, "indicators": ["fever", "confusion", "hypotension", "elevated lactate", "altered mental status"],                "temp": 38.8, "hr": 130, "rr": 34, "sbp": 66,  "sofa": 7, "lactate": 4.7, "band": "Strong", "desc": "Critical shock concern"},
    {"id": 45, "indicators": ["abnormal temperature", "tachycardia", "confusion", "hypotension", "elevated lactate"],           "temp": 34.8, "hr": 126, "rr": 35, "sbp": 64,  "sofa": 7, "lactate": 4.8, "band": "Strong", "desc": "Critical alignment"},
    {"id": 46, "indicators": ["fever", "tachycardia", "confusion", "hypotension", "elevated lactate", "chills"],                "temp": 39.4, "hr": 145, "rr": 34, "sbp": 62,  "sofa": 7, "lactate": 5.0, "band": "Strong", "desc": "Classic severe shock picture"},
    {"id": 47, "indicators": ["abnormal temperature", "tachycardia", "confusion", "hypotension", "elevated lactate", "fatigue"],"temp": 34.7, "hr": 128, "rr": 36, "sbp": 60,  "sofa": 8, "lactate": 5.2, "band": "Critical", "desc": "Critical alignment"},
    {"id": 48, "indicators": ["fever", "confusion", "hypotension", "elevated lactate", "tachycardia"],                          "temp": 39.1, "hr": 144, "rr": 35, "sbp": 58,  "sofa": 8, "lactate": 5.4, "band": "Critical", "desc": "Critical alignment"},
    {"id": 49, "indicators": ["abnormal temperature", "tachycardia", "confusion", "hypotension", "elevated lactate", "chills"], "temp": 34.6, "hr": 132, "rr": 36, "sbp": 56,  "sofa": 8, "lactate": 5.6, "band": "Critical", "desc": "Very severe shock pattern"},
    {"id": 50, "indicators": ["fever", "tachycardia", "confusion", "hypotension", "elevated lactate", "chills", "altered mental status"], "temp": 39.5, "hr": 148, "rr": 38, "sbp": 54, "sofa": 9, "lactate": 6.0, "band": "Critical", "desc": "Extreme critical shock"},

    # ─── EDGE CASES E1-E10 ─────────────────────────────────────────────────
    {"id": "E1",  "indicators": ["fever", "tachycardia"],                                   "temp": 38.0, "hr": 100, "rr": 21, "sbp": 101, "sofa": 1, "lactate": 1.9, "band": "Weak",     "desc": "Just below RR/SBP threshold"},
    {"id": "E2",  "indicators": ["fever", "tachycardia"],                                   "temp": 38.0, "hr": 100, "rr": 22, "sbp": 101, "sofa": 1, "lactate": 1.9, "band": "Weak",     "desc": "RR threshold hit"},
    {"id": "E3",  "indicators": ["fever", "tachycardia"],                                   "temp": 38.0, "hr": 100, "rr": 21, "sbp": 100, "sofa": 1, "lactate": 1.9, "band": "Weak",     "desc": "SBP threshold hit"},
    {"id": "E4",  "indicators": ["fever", "tachycardia"],                                   "temp": 38.0, "hr": 100, "rr": 22, "sbp": 100, "sofa": 2, "lactate": 2.0, "band": "Moderate", "desc": "Borderline everything"},
    {"id": "E5",  "indicators": ["abnormal temperature", "tachycardia", "hypotension"],      "temp": 35.9, "hr": 110, "rr": 24, "sbp": 95,  "sofa": 3, "lactate": 2.0, "band": "Moderate", "desc": "Lactate exactly 2.0"},
    {"id": "E6",  "indicators": ["abnormal temperature", "tachycardia", "hypotension"],      "temp": 35.9, "hr": 110, "rr": 24, "sbp": 95,  "sofa": 3, "lactate": 2.1, "band": "Moderate", "desc": "Lactate just above threshold"},
    {"id": "E7",  "indicators": ["fever", "tachycardia", "hypotension"],                     "temp": 39.0, "hr": 130, "rr": 30, "sbp": 65,  "sofa": 5, "lactate": 2.1, "band": "Moderate",   "desc": "Very low SBP + elevated lactate"},
    {"id": "E8",  "indicators": ["tachycardia"],                                             "temp": 36.8, "hr": 140, "rr": 30, "sbp": 118, "sofa": 0, "lactate": 1.0, "band": "Low",     "desc": "Panic-like vitals without infection"},
    {"id": "E9",  "indicators": ["fever", "tachycardia"],                                    "temp": 39.0, "hr": 120, "rr": 20, "sbp": 120, "sofa": 4, "lactate": 1.7, "band": "Weak",     "desc": "High SOFA but less bedside alarm"},
    {"id": "E10", "indicators": ["abnormal temperature", "tachycardia", "confusion", "hypotension"], "temp": 35.0, "hr": 118, "rr": 28, "sbp": 88, "sofa": 5, "lactate": 3.0, "band": "Strong", "desc": "Hypothermic severe sepsis"},
]


def build_clinical_data(case):
    """Build clinical_data dict from test case."""
    cd = {}
    if "temp" in case and case["temp"] is not None:
        cd["temperature"] = case["temp"]
    if "hr" in case and case["hr"] is not None:
        cd["heart_rate"] = case["hr"]
    if "rr" in case and case["rr"] is not None:
        cd["resp_rate"] = case["rr"]
    if "sbp" in case and case["sbp"] is not None:
        cd["sbp"] = case["sbp"]
    if "sofa" in case and case["sofa"] is not None:
        cd["sofa"] = case["sofa"]
    if "lactate" in case and case["lactate"] is not None:
        cd["lactate"] = case["lactate"]
    if "fluids_given" in case:
        cd["fluids_given"] = case["fluids_given"]
    if "vasopressors" in case:
        cd["vasopressors"] = case["vasopressors"]
    if "mentation" in case:
        cd["mentation"] = case["mentation"]
    return cd


def run_tests():
    """Run all test cases and report results."""
    passed = 0
    failed = 0
    failures = []

    print("=" * 80)
    print("  SEPSIS AI AGENT — COMPLETE TEST SUITE (60 Cases)")
    print("=" * 80)

    for case in CASES:
        cid = case["id"]
        clinical_data = build_clinical_data(case)
        suspicion = case.get("suspicion", "Not Suspected")

        try:
            result = calculate_sepsis_score(
                symptoms=case["indicators"],
                suspicion=suspicion,
                clinical_data=clinical_data
            )

            actual_band = result["band"]
            expected_band = case["band"]
            score = result["final_score"]

            if actual_band == expected_band:
                passed += 1
                status = "PASS"
            else:
                failed += 1
                status = "FAIL"
                failures.append({
                    "id": cid,
                    "desc": case["desc"],
                    "expected_band": expected_band,
                    "actual_band": actual_band,
                    "score": score,
                    "breakdown": result["breakdown"],
                })

            print(f"  Case {str(cid):>3s}: {status}  Score={score:3d}  Band={actual_band:<12s}  "
                  f"Expected={expected_band:<12s}  {case['desc']}")

        except Exception as e:
            failed += 1
            failures.append({"id": cid, "error": str(e)})
            print(f"  Case {str(cid):>3s}: ERROR  {e}")

    print("=" * 80)
    print(f"  RESULTS: {passed} passed, {failed} failed, {passed+failed} total")
    print(f"  Pass Rate: {passed/(passed+failed)*100:.1f}%")
    print("=" * 80)

    if failures:
        print("\n  DETAILED FAILURES:\n")
        for f in failures:
            cid = f["id"]
            if "error" in f:
                print(f"  Case {cid}: ERROR — {f['error']}")
            else:
                print(f"  Case {cid}: '{f['desc']}'")
                print(f"    Score: {f['score']}")
                print(f"    Expected: {f['expected_band']}, Got: {f['actual_band']}")
                for line in f["breakdown"]:
                    print(f"      {line}")
                print()

    return failed == 0


if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
