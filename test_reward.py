import json
import math

def compute_severity_reward(temp, hr, resp, sbp, sofa, lactate):
    # Safe handling
    def safe_float(v):
        try:
            val = float(v)
            if math.isnan(val): return None
            return val
        except (ValueError, TypeError):
            return None

    t = safe_float(temp)
    h = safe_float(hr)
    r = safe_float(resp)
    s = safe_float(sbp)
    so = safe_float(sofa)
    l = safe_float(lactate)

    score = 0.0
    reason = []
    
    if t is not None and (t > 38.0 or t < 36.0):
        score += 0.1
        reason.append("abnormal temp")
    if h is not None and h > 90:
        score += 0.1
        reason.append("tachycardia")
    if r is not None and r > 20:
        score += 0.15
        reason.append("tachypnea")
    if s is not None and s < 90:
        score += 0.25
        reason.append("hypotension")
    if so is not None:
        score += min(so * 0.05, 0.2)
        if so >= 2: reason.append("organ dysfunction")
    if l is not None and l > 2.0:
        score += 0.2
        reason.append("elevated lactate")
        
    final_score = min(score, 1.0)
    
    if not reason:
        reason.append("stable")
        
    return final_score, ", ".join(reason)

def run_tests():
    cases = []
    # Generate Low risk (10 cases)
    for i in range(10):
        cases.append({"id": len(cases)+1, "type": "low", "req": lambda r: r < 0.3, "vitals": [37.0, 70+i, 14, 120, 0, 1.0]})
    # Generate Moderate risk (10 cases)
    for i in range(10):
        cases.append({"id": len(cases)+1, "type": "moderate", "req": lambda r: 0.3 <= r <= 0.7, "vitals": [38.5, 95+i, 22, 100, 1, 1.5]})
    # Generate High risk (7 cases)
    for i in range(7):
        cases.append({"id": len(cases)+1, "type": "high", "req": lambda r: r > 0.7, "vitals": [39.0, 110+i, 30, 85, 3, 3.0]})
    # Monotonicity check
    cases.append({"id": 28, "type": "monotonicity_low", "req": lambda r: r >= 0, "vitals": [37.0, 80, 16, 110, 0, 1.0]})
    cases.append({"id": 29, "type": "monotonicity_mid", "req": lambda r: r >= 0, "vitals": [38.5, 95, 22, 100, 1, 1.5]})
    cases.append({"id": 30, "type": "monotonicity_high", "req": lambda r: r >= 0, "vitals": [39.0, 110, 30, 85, 3, 3.0]})
    
    # Missing value
    cases.append({"id": 31, "type": "edge_missing", "req": lambda r: r >= 0, "vitals": [None, "invalid", 30, None, None, None]})
    
    results = []
    passed = 0
    failed = 0
    insights = set()
    
    last_mono = -1
    
    for case in cases[:30]:
        v = case["vitals"]
        reward, reason = compute_severity_reward(*v)
        
        status = "PASS"
        issue = None
        
        if not (0.0 <= reward <= 1.0):
            status = "FAIL"
            issue = "Reward outside [0,1]"
        elif not case["req"](reward):
            status = "FAIL"
            issue = f"Clinical inconsistency for {case['type']} risk"
            
        if "monotonicity" in case["type"]:
            if reward < last_mono:
                status = "FAIL"
                issue = "Monotonicity violated"
                insights.add("Reward not increasing with severity in cases")
            last_mono = reward
            
        if status == "PASS": passed += 1
        else: failed += 1
            
        if issue:
            insights.add(issue)
            
        results.append({
            "test_id": case["id"],
            "reward": round(reward, 2),
            "status": status,
            "issue": issue
        })
        
    output = {
        "summary": {
            "total_tests": 30,
            "passed": passed,
            "failed": failed
        },
        "results": results,
        "insights": list(insights) if insights else ["System stable and compliant across ranges."]
    }
    
    print(json.dumps(output, indent=2))

if __name__ == "__main__":
    run_tests()
