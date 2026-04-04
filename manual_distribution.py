"""
Manual Weight Distribution Test 
Target:
Symptoms: 30
Suspicion: 20
Clinical: 50
"""
from tune_comprehensive import ALL_CASES, n_hr, n_resp, n_sbp, n_temp, n_sofa, n_lac, sf

def score_case(c):
    sym, susp, vit = c["sym"], c["susp"], c["vit"]
    
    # Symptoms max ~30
    matched_critical = len(set(sym) & {"altered mental status", "hypotension", "elevated lactate"})  # mapped basically
    # in test cases, the only critical symptom present explicitly is AMS, and Confusion is mapped to AMS
    has_ams = 1 if "AMS" in sym or "Confusion" in sym else 0
    has_tachy = 1 if "Tachycardia" in sym else 0
    has_fever = 1 if "Fever" in sym else 0
    has_cough = 1 if "Cough" in sym else 0
    has_fatigue = 1 if "Fatigue" in sym else 0
    
    sym_score = has_ams * 15 + has_tachy * 5 + has_fever * 5 + has_cough * 5 + has_fatigue * 5
    sym_score = min(30, sym_score)

    sc = susp.lower().strip() if susp else ""
    if "shock" in sc: sus_s = 20
    elif "severe" in sc: sus_s = 15
    elif "suspect" in sc: sus_s = 10
    else: sus_s = 0

    sofa = sf(vit.get("sofa"))
    lac = sf(vit.get("lactate"))
    hr = sf(vit.get("heart_rate"))
    rr = sf(vit.get("resp_rate"))
    sbp = sf(vit.get("sbp"))
    tmp = sf(vit.get("temperature"))

    # Vitals max ~ 20 (5 per vital)
    cb = (n_hr(hr)**1.5)*5 + (n_resp(rr)**1.5)*5 + (n_sbp(sbp)**1.5)*5 + (n_temp(tmp)**1.5)*5
    
    sp = 0
    if sofa is not None:
        sp = (min(sofa, 10) / 10.0)**1.5 * 10
        if sofa >= 5:
            sp += 10 # MUST significantly increase
        if sofa >= 10:
            sp += 5
            
    lp = 0
    if lac is not None:
        lp = min(lac / 6.0, 1.0)**1.2 * 10
        if lac >= 2:
            lp += 5
        if lac >= 4:
            lp += 5

    return min(100, sym_score + sus_s + cb + sp + lp)

p = 0
for i, c in enumerate(ALL_CASES):
    s = score_case(c)
    lo, hi = c["exp"]
    tag = "PASS" if lo<=s<=hi else "FAIL"
    print(f"[{i:2d}] [{tag}] Score={s:5.1f} Exp={lo}-{hi} | {c['sym']} | {c['susp']}")
    if tag == "PASS": p += 1

print(f"Passed: {p}/{len(ALL_CASES)}")
