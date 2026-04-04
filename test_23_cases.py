import json
from server.sepsis_engine import calculate_sepsis_score

def run_tests():
    cases = [
        {"id": 1, "sym": [], "vit": {"temperature": 36.5, "heart_rate": 70, "resp_rate": 16, "sbp": 120, "sofa": 0, "lactate": 1}, "exp": (0, 5)},
        {"id": 2, "sym": ["Fever"], "vit": {"temperature": 37.8, "heart_rate": 80, "resp_rate": 18, "sbp": 118, "sofa": 1, "lactate": 1.2}, "exp": (5, 15)},
        {"id": 3, "sym": ["Cough"], "vit": {"temperature": 37, "heart_rate": 75, "resp_rate": 17, "sbp": 122, "sofa": 0, "lactate": 1}, "exp": (5, 10)},
        {"id": 4, "sym": ["Fever", "Cough"], "vit": {"temperature": 38, "heart_rate": 85, "resp_rate": 18, "sbp": 120, "sofa": 1, "lactate": 1.3}, "exp": (10, 20)},
        {"id": 5, "sym": ["AMS"], "vit": {"temperature": 37.5, "heart_rate": 88, "resp_rate": 18, "sbp": 120, "sofa": 2, "lactate": 1.2}, "exp": (10, 20)},
        {"id": 6, "sym": ["Fatigue"], "vit": {"temperature": 37, "heart_rate": 78, "resp_rate": 17, "sbp": 125, "sofa": 1, "lactate": 1}, "exp": (5, 15)},
        {"id": 7, "sym": ["Fever"], "vit": {"temperature": 37.6, "heart_rate": 90, "resp_rate": 18, "sbp": 115, "sofa": 1, "lactate": 1.3}, "exp": (10, 20)},
        {"id": 8, "sym": [], "vit": {"temperature": 37.2, "heart_rate": 85, "resp_rate": 18, "sbp": 120, "sofa": 0, "lactate": 1}, "exp": (0, 10)},
        {"id": 9, "sym": ["Cough"], "vit": {"temperature": 37.1, "heart_rate": 80, "resp_rate": 17, "sbp": 118, "sofa": 1, "lactate": 1}, "exp": (5, 15)},
        {"id": 10, "sym": ["Fever"], "vit": {"temperature": 38, "heart_rate": 92, "resp_rate": 19, "sbp": 110, "sofa": 1, "lactate": 1.4}, "exp": (10, 20)},
        {"id": 11, "sym": ["Fever", "Tachycardia"], "vit": {"temperature": 38.2, "heart_rate": 105, "resp_rate": 20, "sbp": 110, "sofa": 2, "lactate": 1.8}, "exp": (25, 40)},
        {"id": 12, "sym": ["Fever", "AMS"], "vit": {"temperature": 38.3, "heart_rate": 102, "resp_rate": 20, "sbp": 108, "sofa": 2, "lactate": 1.9}, "exp": (30, 45)},
        {"id": 13, "sym": ["Fever", "Confusion"], "vit": {"temperature": 38.4, "heart_rate": 100, "resp_rate": 21, "sbp": 105, "sofa": 3, "lactate": 2}, "exp": (30, 45)},
        {"id": 14, "sym": ["Fever", "Tachycardia", "AMS"], "vit": {"temperature": 38.5, "heart_rate": 110, "resp_rate": 22, "sbp": 100, "sofa": 3, "lactate": 2.2}, "exp": (35, 50)},
        {"id": 15, "sym": ["Fever", "Confusion", "AMS"], "vit": {"temperature": 38.6, "heart_rate": 108, "resp_rate": 22, "sbp": 100, "sofa": 3, "lactate": 2.3}, "exp": (35, 50)},
        {"id": 16, "sym": ["Fever", "Confusion"], "vit": {"temperature": 38.7, "heart_rate": 110, "resp_rate": 22, "sbp": 100, "sofa": 4, "lactate": 2.5}, "exp": (45, 60)},
        {"id": 17, "sym": ["Fever", "AMS"], "vit": {"temperature": 39, "heart_rate": 115, "resp_rate": 24, "sbp": 95, "sofa": 4, "lactate": 2.8}, "exp": (50, 65)},
        {"id": 18, "sym": ["Fever", "Tachycardia"], "vit": {"temperature": 39.1, "heart_rate": 120, "resp_rate": 25, "sbp": 95, "sofa": 4, "lactate": 3}, "exp": (50, 65)},
        {"id": 19, "sym": ["Fever", "AMS"], "vit": {"temperature": 39.5, "heart_rate": 125, "resp_rate": 28, "sbp": 90, "sofa": 6, "lactate": 3.5}, "exp": (70, 85)},
        {"id": 20, "sym": ["Fever", "Confusion"], "vit": {"temperature": 39.8, "heart_rate": 130, "resp_rate": 30, "sbp": 85, "sofa": 7, "lactate": 4}, "exp": (80, 95)},
        {"id": 21, "sym": ["Fever", "AMS"], "vit": {"temperature": 40, "heart_rate": 135, "resp_rate": 32, "sbp": 80, "sofa": 8, "lactate": 4.5}, "exp": (90, 100)},
        {"id": 22, "sym": ["Fever", "Confusion", "AMS"], "vit": {"temperature": 40.2, "heart_rate": 140, "resp_rate": 34, "sbp": 75, "sofa": 9, "lactate": 5}, "exp": (95, 100)},
        {"id": 23, "sym": ["Fever", "Confusion", "Tachycardia", "AMS"], "vit": {"temperature": 40.5, "heart_rate": 150, "resp_rate": 36, "sbp": 70, "sofa": 10, "lactate": 6}, "exp": (95, 100)},
    ]

    passed = 0
    failures = []
    
    for c in cases:
        res = calculate_sepsis_score(c["sym"], "Not Suspected", c["vit"])
        score = res["final_score"]
        l, h = c["exp"]
        if l <= score <= h:
            passed += 1
            print(f"[PASS] {c['id']}: Score={score} in {l}-{h}")
        else:
            print(f"[FAIL] {c['id']}: Score={score} expected {l}-{h}")
            failures.append(c)
            
    print(f"Total Passed: {passed}/23")

if __name__ == "__main__":
    run_tests()
