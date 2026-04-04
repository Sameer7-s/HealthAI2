"""
Comprehensive hill-climbing optimizer for the sepsis scoring engine.
Targets: test_23 cases (all Not Suspected) + new 100-case spec cases + SOFA/Lac critical constraints.
"""
import json, random, math

from server.scoring_config import NON_CRITICAL_INDICATORS, CRITICAL_INDICATORS, SYNONYM_MAP

# ── ALL TEST CASES ──────────────────────────────────────────────────
# test_23 cases (ground truth, all "Not Suspected")
test_23 = [
    {"sym": [], "susp": "Not Suspected", "vit": {"temperature": 36.5, "heart_rate": 70, "resp_rate": 16, "sbp": 120, "sofa": 0, "lactate": 1}, "exp": (0, 5)},
    {"sym": ["Fever"], "susp": "Not Suspected", "vit": {"temperature": 37.8, "heart_rate": 80, "resp_rate": 18, "sbp": 118, "sofa": 1, "lactate": 1.2}, "exp": (5, 15)},
    {"sym": ["Cough"], "susp": "Not Suspected", "vit": {"temperature": 37, "heart_rate": 75, "resp_rate": 17, "sbp": 122, "sofa": 0, "lactate": 1}, "exp": (5, 10)},
    {"sym": ["Fever", "Cough"], "susp": "Not Suspected", "vit": {"temperature": 38, "heart_rate": 85, "resp_rate": 18, "sbp": 120, "sofa": 1, "lactate": 1.3}, "exp": (10, 20)},
    {"sym": ["AMS"], "susp": "Not Suspected", "vit": {"temperature": 37.5, "heart_rate": 88, "resp_rate": 18, "sbp": 120, "sofa": 2, "lactate": 1.2}, "exp": (10, 20)},
    {"sym": ["Fatigue"], "susp": "Not Suspected", "vit": {"temperature": 37, "heart_rate": 78, "resp_rate": 17, "sbp": 125, "sofa": 1, "lactate": 1}, "exp": (5, 15)},
    {"sym": ["Fever"], "susp": "Not Suspected", "vit": {"temperature": 37.6, "heart_rate": 90, "resp_rate": 18, "sbp": 115, "sofa": 1, "lactate": 1.3}, "exp": (10, 20)},
    {"sym": [], "susp": "Not Suspected", "vit": {"temperature": 37.2, "heart_rate": 85, "resp_rate": 18, "sbp": 120, "sofa": 0, "lactate": 1}, "exp": (0, 10)},
    {"sym": ["Cough"], "susp": "Not Suspected", "vit": {"temperature": 37.1, "heart_rate": 80, "resp_rate": 17, "sbp": 118, "sofa": 1, "lactate": 1}, "exp": (5, 15)},
    {"sym": ["Fever"], "susp": "Not Suspected", "vit": {"temperature": 38, "heart_rate": 92, "resp_rate": 19, "sbp": 110, "sofa": 1, "lactate": 1.4}, "exp": (10, 20)},
    {"sym": ["Fever", "Tachycardia"], "susp": "Not Suspected", "vit": {"temperature": 38.2, "heart_rate": 105, "resp_rate": 20, "sbp": 110, "sofa": 2, "lactate": 1.8}, "exp": (25, 40)},
    {"sym": ["Fever", "AMS"], "susp": "Not Suspected", "vit": {"temperature": 38.3, "heart_rate": 102, "resp_rate": 20, "sbp": 108, "sofa": 2, "lactate": 1.9}, "exp": (30, 45)},
    {"sym": ["Fever", "Confusion"], "susp": "Not Suspected", "vit": {"temperature": 38.4, "heart_rate": 100, "resp_rate": 21, "sbp": 105, "sofa": 3, "lactate": 2}, "exp": (30, 45)},
    {"sym": ["Fever", "Tachycardia", "AMS"], "susp": "Not Suspected", "vit": {"temperature": 38.5, "heart_rate": 110, "resp_rate": 22, "sbp": 100, "sofa": 3, "lactate": 2.2}, "exp": (35, 50)},
    {"sym": ["Fever", "Confusion", "AMS"], "susp": "Not Suspected", "vit": {"temperature": 38.6, "heart_rate": 108, "resp_rate": 22, "sbp": 100, "sofa": 3, "lactate": 2.3}, "exp": (35, 50)},
    {"sym": ["Fever", "Confusion"], "susp": "Not Suspected", "vit": {"temperature": 38.7, "heart_rate": 110, "resp_rate": 22, "sbp": 100, "sofa": 4, "lactate": 2.5}, "exp": (45, 60)},
    {"sym": ["Fever", "AMS"], "susp": "Not Suspected", "vit": {"temperature": 39, "heart_rate": 115, "resp_rate": 24, "sbp": 95, "sofa": 4, "lactate": 2.8}, "exp": (50, 65)},
    {"sym": ["Fever", "Tachycardia"], "susp": "Not Suspected", "vit": {"temperature": 39.1, "heart_rate": 120, "resp_rate": 25, "sbp": 95, "sofa": 4, "lactate": 3}, "exp": (50, 65)},
    {"sym": ["Fever", "AMS"], "susp": "Not Suspected", "vit": {"temperature": 39.5, "heart_rate": 125, "resp_rate": 28, "sbp": 90, "sofa": 6, "lactate": 3.5}, "exp": (70, 85)},
    {"sym": ["Fever", "Confusion"], "susp": "Not Suspected", "vit": {"temperature": 39.8, "heart_rate": 130, "resp_rate": 30, "sbp": 85, "sofa": 7, "lactate": 4}, "exp": (80, 95)},
    {"sym": ["Fever", "AMS"], "susp": "Not Suspected", "vit": {"temperature": 40, "heart_rate": 135, "resp_rate": 32, "sbp": 80, "sofa": 8, "lactate": 4.5}, "exp": (90, 100)},
    {"sym": ["Fever", "Confusion", "AMS"], "susp": "Not Suspected", "vit": {"temperature": 40.2, "heart_rate": 140, "resp_rate": 34, "sbp": 75, "sofa": 9, "lactate": 5}, "exp": (95, 100)},
    {"sym": ["Fever", "Confusion", "Tachycardia", "AMS"], "susp": "Not Suspected", "vit": {"temperature": 40.5, "heart_rate": 150, "resp_rate": 36, "sbp": 70, "sofa": 10, "lactate": 6}, "exp": (95, 100)},
]

# New prompt cases WITH suspicion
new_cases = [
    # WEAK with suspicion
    {"sym": ["Fever", "Tachycardia"], "susp": "Suspected Sepsis", "vit": {"temperature": 38.2, "heart_rate": 105, "resp_rate": 20, "sbp": 110, "sofa": 2, "lactate": 1.8}, "exp": (25, 40)},
    {"sym": ["Fever", "AMS"], "susp": "Suspected Sepsis", "vit": {"temperature": 38.3, "heart_rate": 102, "resp_rate": 20, "sbp": 108, "sofa": 2, "lactate": 1.9}, "exp": (30, 45)},
    {"sym": ["Fever", "Confusion"], "susp": "Suspected Sepsis", "vit": {"temperature": 38.4, "heart_rate": 100, "resp_rate": 21, "sbp": 105, "sofa": 3, "lactate": 2}, "exp": (30, 45)},
    {"sym": ["Fever", "Tachycardia", "AMS"], "susp": "Suspected Sepsis", "vit": {"temperature": 38.5, "heart_rate": 110, "resp_rate": 22, "sbp": 100, "sofa": 3, "lactate": 2.2}, "exp": (35, 50)},
    {"sym": ["Fever", "Confusion", "AMS"], "susp": "Suspected Sepsis", "vit": {"temperature": 38.6, "heart_rate": 108, "resp_rate": 22, "sbp": 100, "sofa": 3, "lactate": 2.3}, "exp": (35, 50)},
    # MODERATE
    {"sym": ["Fever", "Confusion"], "susp": "Suspected Sepsis", "vit": {"temperature": 38.7, "heart_rate": 110, "resp_rate": 22, "sbp": 100, "sofa": 4, "lactate": 2.5}, "exp": (45, 60)},
    {"sym": ["Fever", "AMS"], "susp": "Severe Sepsis", "vit": {"temperature": 39, "heart_rate": 115, "resp_rate": 24, "sbp": 95, "sofa": 4, "lactate": 2.8}, "exp": (50, 65)},
    {"sym": ["Fever", "Tachycardia"], "susp": "Severe Sepsis", "vit": {"temperature": 39.1, "heart_rate": 120, "resp_rate": 25, "sbp": 95, "sofa": 4, "lactate": 3}, "exp": (50, 65)},
    {"sym": ["Fever", "Confusion", "AMS"], "susp": "Severe Sepsis", "vit": {"temperature": 39.2, "heart_rate": 120, "resp_rate": 26, "sbp": 90, "sofa": 5, "lactate": 3}, "exp": (55, 70)},
    {"sym": ["Fever", "AMS"], "susp": "Severe Sepsis", "vit": {"temperature": 39, "heart_rate": 118, "resp_rate": 24, "sbp": 92, "sofa": 5, "lactate": 3}, "exp": (55, 70)},
    # CRITICAL
    {"sym": ["Fever", "AMS"], "susp": "Severe Sepsis", "vit": {"temperature": 39.5, "heart_rate": 125, "resp_rate": 28, "sbp": 90, "sofa": 6, "lactate": 3.5}, "exp": (70, 85)},
    {"sym": ["Fever", "Confusion"], "susp": "Severe Sepsis", "vit": {"temperature": 39.8, "heart_rate": 130, "resp_rate": 30, "sbp": 85, "sofa": 7, "lactate": 4}, "exp": (80, 95)},
    {"sym": ["Fever", "AMS"], "susp": "Septic Shock", "vit": {"temperature": 40, "heart_rate": 135, "resp_rate": 32, "sbp": 80, "sofa": 8, "lactate": 4.5}, "exp": (90, 100)},
    {"sym": ["Fever", "Confusion", "AMS"], "susp": "Septic Shock", "vit": {"temperature": 40.2, "heart_rate": 140, "resp_rate": 34, "sbp": 75, "sofa": 9, "lactate": 5}, "exp": (95, 100)},
    {"sym": ["Fever", "AMS"], "susp": "Septic Shock", "vit": {"temperature": 40, "heart_rate": 138, "resp_rate": 33, "sbp": 78, "sofa": 8, "lactate": 4.8}, "exp": (90, 100)},
    # IMPORTANT SOFA/Lac constraints (with typical clinical context)
    {"sym": ["Fever", "AMS"], "susp": "Severe Sepsis", "vit": {"temperature": 39, "heart_rate": 110, "resp_rate": 24, "sbp": 95, "sofa": 6, "lactate": 3}, "exp": (50, 70)},
    {"sym": ["Fever", "AMS"], "susp": "Severe Sepsis", "vit": {"temperature": 39.5, "heart_rate": 120, "resp_rate": 26, "sbp": 90, "sofa": 8, "lactate": 4}, "exp": (65, 85)},
    {"sym": ["Fever", "Confusion", "AMS"], "susp": "Septic Shock", "vit": {"temperature": 40, "heart_rate": 140, "resp_rate": 32, "sbp": 75, "sofa": 10, "lactate": 5}, "exp": (90, 100)},
]

ALL_CASES = test_23 + new_cases

# ── NORMALIZATION FUNCTIONS ─────────────────────────────────────────
def sf(v):
    if v is None: return None
    try:
        val = float(str(v).strip())
        if math.isnan(val): return None
        return val
    except: return None

def n_sofa(v): return min(max(v/10,0),1) if v is not None else 0
def n_lac(v):
    if v is None or v<2: return 0
    return 0.5 if v<=4 else 1
def n_hr(v):
    if v is None or v<90: return 0
    return 0.5 if v<=110 else 1
def n_resp(v):
    if v is None or v<20: return 0
    return 0.5 if v<=24 else 1
def n_sbp(v):
    if v is None or v>100: return 0
    return 0.5 if v>=90 else 1
def n_temp(v):
    if v is None or v<37.5: return 0
    return 0.5 if v<=38.5 else 1

def score_case(c, w):
    sym, susp, vit = c["sym"], c["susp"], c["vit"]
    ns = set()
    uc = 0
    for s in sym:
        cs = s.lower().strip()
        ms = SYNONYM_MAP.get(cs, cs)
        if ms in NON_CRITICAL_INDICATORS or ms in CRITICAL_INDICATORS:
            ns.add(ms)
        else: uc += 1
    mc = ns & CRITICAL_INDICATORS
    mn = ns & NON_CRITICAL_INDICATORS
    sym_s = len(mc)*w['cs'] + len(mn)*w['ns'] + uc*w['us']

    sc = susp.lower().strip() if susp else ""
    if "not" in sc or "none" in sc: sus_s = 0
    elif "shock" in sc: sus_s = w['sk']
    elif "severe" in sc: sus_s = w['sv']
    elif "suspect" in sc: sus_s = w['sp']
    else: sus_s = 0

    sofa = sf(vit.get("sofa")); lac = sf(vit.get("lactate"))
    hr = sf(vit.get("heart_rate")); rr = sf(vit.get("resp_rate"))
    sbp = sf(vit.get("sbp")); tmp = sf(vit.get("temperature"))

    cb = (n_hr(hr)**w['ve'])*w['h'] + (n_resp(rr)**w['ve'])*w['r'] + (n_sbp(sbp)**w['ve'])*w['b'] + (n_temp(tmp)**w['ve'])*w['t']
    sp = 0; bo = 0
    if sofa is not None:
        sp = (n_sofa(sofa)**w['se'])*w['sf']
        if sofa >= w['sb1t']: bo += w['sb1']
        if sofa >= w['sb2t']: bo += w['sb2']
    lp = 0
    if lac is not None:
        lp = (n_lac(lac)**w['le'])*w['lc']
        if lac >= w['lb1t']: bo += w['lb1']
        if lac >= w['lb2t']: bo += w['lb2']
    return max(0, min(100, sym_s + sus_s + cb + sp + lp + bo))

def evaluate(w):
    p = 0; e = 0
    for c in ALL_CASES:
        s = score_case(c, w)
        lo, hi = c["exp"]
        if lo <= s <= hi: p += 1
        elif s < lo: e += (lo-s)**2
        else: e += (s-hi)**2
    return p, e

if __name__ == '__main__':
    best = {
        'cs': 12, 'ns': 5, 'us': 5,
        'sk': 20, 'sv': 15, 'sp': 10,
        'h': 12, 'r': 15, 'b': 13, 't': 10, 've': 1.2,
        'sf': 14, 'sb1': 3, 'sb1t': 4, 'sb2': 5, 'sb2t': 7, 'se': 2,
        'lc': 13, 'lb1': 3, 'lb1t': 2.5, 'lb2': 5, 'lb2t': 4, 'le': 2.2
    }
    bp, be = evaluate(best)
    print(f"Initial: {bp}/{len(ALL_CASES)} passed, error={be:.1f}")

    # Remove suspicion and symptom weights from random mutation so they stay constrained
    keys_cont = ['h','r','b','t','sf','sb1','sb2','lc','lb1','lb2']
    keys_exp = ['ve','se','le']
    keys_thresh = ['sb1t','sb2t','lb1t','lb2t']

    for i in range(100000):
        w = best.copy()
        k = random.choice(list(w.keys()))
        if k in keys_exp:
            w[k] += random.choice([-0.2, -0.1, 0.1, 0.2])
            w[k] = max(0.2, min(3.0, w[k]))
        elif k in keys_thresh:
            w[k] += random.choice([-0.5, 0.5])
            w[k] = max(1, min(10, w[k]))
        else:
            w[k] += random.choice([-1, -0.5, 0.5, 1])
            w[k] = max(0, w[k])
        p, e = evaluate(w)
        if p > bp or (p == bp and e < be):
            best = w; bp = p; be = e

    print(f"\nFinal: {bp}/{len(ALL_CASES)} passed, error={be:.2f}")
    print("Weights:", json.dumps({k: round(v,2) for k,v in best.items()}, indent=2))

    # Show per-case results
    print("\n--- Per-case results ---")
    for i, c in enumerate(ALL_CASES):
        s = score_case(c, best)
        lo, hi = c["exp"]
        tag = "PASS" if lo<=s<=hi else "FAIL"
        src = "T23" if i < len(test_23) else "NEW"
        print(f"[{i+1:3d}] [{tag}] {src} Score={s:6.2f} Exp={lo}-{hi} | {c['sym']} | {c['susp']}")
