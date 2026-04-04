import json

def run_tests():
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

    NON_CRITICAL_INDICATORS = {"fever", "hypothermia", "tachycardia", "rapid breathing", "chills", "fatigue", "weakness"}
    CRITICAL_INDICATORS = {"hypotension", "altered mental status", "elevated lactate"}
    SYNONYM_MAP = {
        "confusion": "altered mental status",
        "ams": "altered mental status",
        "altered mentation": "altered mental status",
        "low bp": "hypotension",
        "low blood pressure": "hypotension",
        "decreased blood pressure": "hypotension",
        "high lactate": "elevated lactate",
        "raised lactate": "elevated lactate",
    }

    def calc(c):
        syms = c["sym"]
        susp = c["susp"]
        vit = c["vit"]

        normalized_set = set()
        unmapped_count = 0
        for s in syms:
            clean_s = s.lower().strip()
            mapped = SYNONYM_MAP.get(clean_s, clean_s)
            if mapped in NON_CRITICAL_INDICATORS or mapped in CRITICAL_INDICATORS:
                normalized_set.add(mapped)
            else:
                unmapped_count += 1
                
        mc = len(normalized_set & CRITICAL_INDICATORS)
        mnc = len(normalized_set & NON_CRITICAL_INDICATORS)

        sym_score = min(30.0, mc * 12.0 + mnc * 6.0 + unmapped_count * 5.0)

        susp_score = 0.0
        sc = susp.lower().strip() if susp else ""
        if "not" in sc or "none" in sc: susp_score = 0.0
        elif "shock" in sc: susp_score = 25.0
        elif "severe" in sc: susp_score = 20.0
        elif "suspect" in sc: susp_score = 15.0
        elif "low" in sc: susp_score = 5.0

        sofa = vit.get("sofa")
        lac = vit.get("lactate")
        hr = vit.get("heart_rate")
        resp = vit.get("resp_rate")
        sbp = vit.get("sbp")
        temp = vit.get("temperature")

        return 0

    import random
    
    def evaluate(params):
        passed = 0
        for c in cases:
            syms = c["sym"]
            susp = c["susp"]
            vit = c["vit"]

            normalized_set = set()
            uc = 0
            for s in syms:
                mapped = SYNONYM_MAP.get(s.lower().strip(), s.lower().strip())
                if mapped in NON_CRITICAL_INDICATORS or mapped in CRITICAL_INDICATORS:
                    normalized_set.add(mapped)
                else: uc += 1
                    
            mc = len(normalized_set & CRITICAL_INDICATORS)
            mnc = len(normalized_set & NON_CRITICAL_INDICATORS)

            sym_score = min(params["sym_max"], mc * params["sym_c"] + mnc * params["sym_nc"] + uc * params["sym_u"])

            susp_score = 0.0
            sc = susp.lower().strip() if susp else ""
            if "not" in sc or "none" in sc: susp_score = 0.0
            elif "shock" in sc: susp_score = params["susp_shock"]
            elif "severe" in sc: susp_score = params["susp_sev"]
            elif "suspect" in sc: susp_score = params["susp_susp"]

            sofa = vit.get("sofa")
            lac = vit.get("lactate")
            hr = vit.get("heart_rate")
            resp = vit.get("resp_rate")
            sbp = vit.get("sbp")
            temp = vit.get("temperature")
            
            def nhr(v):
                if v is None: return 0.0
                if v < 90: return 0.0
                if v <= 110: return 0.5
                return 1.0
            def nresp(v):
                if v is None: return 0.0
                if v < 20: return 0.0
                if v <= 24: return 0.5
                return 1.0
            def nsbp(v):
                if v is None: return 0.0
                if v > 100: return 0.0
                if v >= 90: return 0.5
                return 1.0
            def ntemp(v):
                if v is None: return 0.0
                if v < 37.5: return 0.0
                if v <= 38.5: return 0.5
                return 1.0

            vit_base = nhr(hr)*params["vit_reg"] + nresp(resp)*params["vit_reg"] + nsbp(sbp)*params["vit_reg"] + ntemp(temp)*params["vit_reg"]
            
            sofa_pts = 0
            if sofa is not None:
                sofa_pts = min(sofa/10.0 * params["sofa_b"], params["sofa_b"])
                if sofa >= 5: sofa_pts += params["sofa_bst"]

            lac_pts = 0
            if lac is not None:
                nl = 0.0
                if lac > 4: nl = 1.0
                elif lac >= 2: nl = 0.5
                lac_pts = nl * params["lac_b"]
                if lac >= 2: lac_pts += params["lac_bst"]

            syn = params["syn"] if (sofa is not None and sofa>=5 and lac is not None and lac>=2) else 0.0

            clinical_score = min(params["clin_max"], vit_base + sofa_pts + lac_pts + syn)

            pen = (3 - mc) * params["pen_c"] + (7 - mnc) * params["pen_nc"]
            if pen < 0: pen = 0
            if pen > params["pen_max"]: pen = params["pen_max"]
            
            if not syms and susp_score == 0 and not vit:
                pen = params["pen_empty"]

            total = sym_score + susp_score + clinical_score - pen
            final = max(0.0, min(100.0, total))
            
            if c["exp"][0] <= final <= c["exp"][1]:
                passed += 1
            else:
                break
        return passed

    best = 0
    best_p = None
    for i in range(200000):
        p = {
            "sym_max": random.choice([25, 30, 35]),
            "sym_c": random.choice([10, 15, 20]),
            "sym_nc": random.choice([5, 8, 10]),
            "sym_u": random.choice([0, 5, 8]),
            
            "susp_shock": random.choice([20, 25, 30, 35]),
            "susp_sev": random.choice([15, 20, 25]),
            "susp_susp": random.choice([10, 15, 20]),
            
            "vit_reg": random.choice([5, 8, 10, 12.5]),
            
            "sofa_b": random.choice([5, 10, 15, 20]),
            "sofa_bst": random.choice([10, 15, 20, 25]),
            
            "lac_b": random.choice([5, 10, 15, 20]),
            "lac_bst": random.choice([5, 10, 15, 20]),
            "syn": random.choice([0, 5, 10]),
            
            "clin_max": random.choice([50, 60, 70, 80]),
            
            "pen_c": random.choice([0, 2, 5]),
            "pen_nc": random.choice([0, 1, 2]),
            "pen_max": random.choice([0, 10, 15]),
            "pen_empty": random.choice([0, 5])
        }
        
        score = evaluate(p)
        if score > best:
            best = score
            best_p = p
            print(f"New best: {best}/20")
        if best == 20:
            print("FOUND PERFECT PARAMS!")
            break
            
    with open("sweep_out.json", "w") as f:
        import json
        json.dump({"best_score": best, "params": best_p}, f, indent=2)

if __name__ == "__main__":
    run_tests()
