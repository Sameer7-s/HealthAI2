import json
from server.sepsis_engine import calculate_sepsis_score

def test_engine():
    cases = [
        {
            "name": "Validation Case (Fever, AMS, Severe Sepsis, SOFA 6, Lactate 3)",
            "symptoms": ["Fever", "AMS"],
            "suspicion": "Severe Sepsis",
            "clinical_data": {
                "sofa": 6,
                "lactate": 3
            }
        },
        {
            "name": "No input (Empty)",
            "symptoms": [],
            "suspicion": "",
            "clinical_data": {}
        },
        {
            "name": "Only symptoms",
            "symptoms": ["fever", "tachycardia", "hypotension"],
            "suspicion": "Not suspected",
            "clinical_data": {}
        },
        {
            "name": "Only vitals (High)",
            "symptoms": [],
            "suspicion": "Not suspected",
            "clinical_data": {
                "sofa": 4,
                "lactate": 4,
                "temperature": 39.0,
                "heart_rate": 115,
                "resp_rate": 26,
                "sbp": 85
            }
        },
        {
            "name": "All severe inputs (Max out)",
            "symptoms": ["hypotension", "ams", "elevated lactate", "fever", "fatigue"],
            "suspicion": "Septic Shock",
            "clinical_data": {
                "sofa": 10,
                "lactate": 8,
                "temperature": 40.0,
                "heart_rate": 130,
                "resp_rate": 30,
                "sbp": 70
            }
        }
    ]

    for c in cases:
        print(f"--- {c['name']} ---")
        res = calculate_sepsis_score(c["symptoms"], c["suspicion"], c["clinical_data"])
        print(json.dumps({
            "Score": res["final_score"],
            "Label": res["label"],
            "Breakdown": {
                "Symptoms": res.get("indicator_score", res.get("symptom_score", 0)),
                "Suspicion": res.get("suspicion_bonus", res.get("suspicion_score", 0)),
                "ClinicalBase": res.get("clinical_base", 0),
                "Boosts": res.get("boosts", 0),
                "Penalty": res.get("penalty", 0)
            }
        }, indent=2))

if __name__ == "__main__":
    test_engine()
