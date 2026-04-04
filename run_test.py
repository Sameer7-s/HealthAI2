import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from test_all_60_cases import CASES, build_clinical_data
from server.sepsis_engine import calculate_sepsis_score

results = []
passed = 0
failed = 0

for case in CASES:
    cid = str(case["id"])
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
        ok = actual_band == expected_band
        if ok:
            passed += 1
        else:
            failed += 1
        results.append({
            "id": cid, "ok": ok, "score": score,
            "expected": expected_band, "actual": actual_band,
            "desc": case["desc"],
            "symptom_score": result["symptom_score"],
            "vital_score": result["vital_score"],
            "lactate_score": result["lactate_score"],
            "sofa_score": result["sofa_score"],
            "penalty": result["penalty"],
        })
    except Exception as e:
        failed += 1
        results.append({"id": cid, "ok": False, "error": str(e)})

output = {"passed": passed, "failed": failed, "total": passed+failed, "results": results}
with open("test_output_60.json", "w") as f:
    json.dump(output, f, indent=2)

# Print summary without unicode
print("Passed: %d  Failed: %d  Total: %d" % (passed, failed, passed+failed))
if failed > 0:
    print("\nFAILURES:")
    for r in results:
        if not r["ok"]:
            if "error" in r:
                print("  Case %s: ERROR %s" % (r["id"], r["error"]))
            else:
                print("  Case %s: score=%d expected=%s got=%s [S:%d V:%d L:%d SOFA:%d Pen:%d] %s" % (
                    r["id"], r["score"], r["expected"], r["actual"],
                    r["symptom_score"], r["vital_score"], r["lactate_score"],
                    r["sofa_score"], r["penalty"], r["desc"]
                ))
