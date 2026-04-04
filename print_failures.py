import json
d = json.load(open('test_output_60.json', encoding='utf-8'))
failures = []
for r in d['results']:
    if not r['ok']:
        failures.append({
            "id": r['id'],
            "expected": r['expected'],
            "actual": r['actual'],
            "score": r['score'],
            "details": f"Pen={r.get('penalty', 0)} | S:{r['symptom_score']} V:{r['vital_score']} L:{r['lactate_score']} SOFA:{r['sofa_score']}"
        })
with open('failures.json', 'w', encoding='utf-8') as f:
    json.dump(failures, f, indent=2)
