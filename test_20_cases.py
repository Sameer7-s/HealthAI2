import json
from server.sepsis_engine import calculate_sepsis_score

def run_20_cases():
    cases = [
        {"id": 1, "name": "No input (baseline)", "sym": [], "susp": "Not Suspected", "vit": {}, "exp": (0, 5)},
        {"id": 2, "name": "Single symptom only", "sym": ["Fever"], "susp": "Not Suspected", "vit": {}, "exp": (5, 15)},
        {"id": 3, "name": "Weak symptom combo", "sym": ["Fever", "Cough"], "susp": "Not Suspected", "vit": {}, "exp": (10, 20)},
        {"id": 4, "name": "AMS only", "sym": ["Altered Mental Status"], "susp": "Not Suspected", "vit": {}, "exp": (10, 20)},
        {"id": 5, "name": "Your current case (important)", "sym": ["Fever", "Confusion", "Tachycardia", "Altered Mental Status"], "susp": "Not Suspected", "vit": {}, "exp": (25, 45)},
        {"id": 6, "name": "Add suspicion only", "sym": ["Fever", "Confusion", "Tachycardia", "AMS"], "susp": "Suspected Sepsis", "vit": {}, "exp": (35, 50)},
        {"id": 7, "name": "Moderate symptoms + 1 vital", "sym": ["Fever", "Tachycardia"], "susp": "Suspected Sepsis", "vit": {"heart_rate": 105}, "exp": (30, 45)},
        {"id": 8, "name": "Fever + AMS + temp", "sym": ["Fever", "AMS"], "susp": "Suspected Sepsis", "vit": {"temperature": 38.0}, "exp": (30, 45)},
        {"id": 9, "name": "Symptoms + strong vitals", "sym": ["Fever", "Confusion"], "susp": "Suspected Sepsis", "vit": {"temperature": 38.5, "heart_rate": 110}, "exp": (45, 60)},
        {"id": 10, "name": "Add respiratory stress", "sym": ["Fever", "Tachycardia"], "susp": "Severe Sepsis", "vit": {"heart_rate": 115, "resp_rate": 24}, "exp": (50, 65)},
        {"id": 11, "name": "Hypotension case", "sym": ["Fever", "Confusion"], "susp": "Severe Sepsis", "vit": {"sbp": 90, "heart_rate": 110}, "exp": (55, 70)},
        {"id": 12, "name": "Lactate elevated", "sym": ["Fever", "AMS"], "susp": "Severe Sepsis", "vit": {"lactate": 2.5}, "exp": (50, 65)},
        {"id": 13, "name": "SOFA CASE (CRITICAL TEST)", "sym": ["Fever", "AMS"], "susp": "Severe Sepsis", "vit": {"sofa": 6, "lactate": 3}, "exp": (50, 70)},
        {"id": 14, "name": "Higher SOFA", "sym": ["Fever", "AMS"], "susp": "Severe Sepsis", "vit": {"sofa": 8, "lactate": 4}, "exp": (65, 85)},
        {"id": 15, "name": "Multiple abnormal vitals", "sym": ["Fever", "Confusion", "AMS"], "susp": "Severe Sepsis", "vit": {"heart_rate": 120, "resp_rate": 26, "sbp": 90}, "exp": (60, 80)},
        {"id": 16, "name": "Septic shock baseline", "sym": ["Fever", "AMS"], "susp": "Septic Shock", "vit": {"sbp": 85, "lactate": 4}, "exp": (80, 95)},
        {"id": 17, "name": "Full critical case", "sym": ["Fever", "Confusion", "AMS"], "susp": "Septic Shock", "vit": {"sofa": 8, "lactate": 5, "heart_rate": 130}, "exp": (90, 100)},
        {"id": 18, "name": "Extreme case", "sym": ["Fever", "Confusion", "Tachycardia", "AMS"], "susp": "Septic Shock", "vit": {"temperature": 40.0, "heart_rate": 140, "resp_rate": 34, "sbp": 70}, "exp": (95, 100)},
        {"id": 19, "name": "Only vitals (no symptoms)", "sym": [], "susp": "Not Suspected", "vit": {"temperature": 39.0, "heart_rate": 120}, "exp": (25, 45)},
        {"id": 20, "name": "Conflicting input", "sym": [], "susp": "Septic Shock", "vit": {}, "exp": (20, 40)}
    ]
    
    passed = 0
    failures = []
    
    for c in cases:
        res = calculate_sepsis_score(c["sym"], c["susp"], c["vit"])
        score = res["final_score"]
        low, high = c["exp"]
        
        status = "[PASS]" if low <= score <= high else "[FAIL]"
        if status == "[PASS]":
            passed += 1
        else:
            failures.append({
                "id": c["id"],
                "name": c["name"],
                "score": score,
                "expected": f"{low}-{high}",
                "sym": c["sym"],
                "vit": c["vit"]
            })
            
        print(f"[{c['id']}] {status} - Score: {score} (Exp: {low}-{high}) -> {c['name']}")
        
    print(f"\nTotal Passed: {passed}/20")
    if failures:
        import json
        with open("val_failures.json", "w", encoding="utf-8") as f:
            json.dump(failures, f, indent=2)
        print("Failures dumped to val_failures.json")

if __name__ == "__main__":
    run_20_cases()
