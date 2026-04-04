import json
import traceback
from server.sepsis_engine import calculate_sepsis_score

cases = [
    # Case 1
    {"id": 1, "symptoms": [], "suspicion": "No", "vit": {"temperature": 37.0, "heart_rate": 82, "resp_rate": 16, "sbp": 118, "lactate": 1.1, "sofa": 0}, "exp_qsofa": 0, "exp_shock": False, "desc": "No sepsis pattern"},
    # Case 2
    {"id": 2, "symptoms": [], "suspicion": "Yes", "vit": {"temperature": 38.2, "heart_rate": 96, "resp_rate": 18, "sbp": 122, "lactate": 1.4, "sofa": 1}, "exp_qsofa": 0, "exp_shock": False, "desc": "Infection without clear sepsis"},
    # Case 3
    {"id": 3, "symptoms": [], "suspicion": "Yes", "vit": {"temperature": 36.8, "heart_rate": 88, "resp_rate": 20, "sbp": 110, "lactate": 1.2, "sofa": 1}, "exp_qsofa": 0, "exp_shock": False},
    # Case 4
    {"id": 4, "symptoms": [], "suspicion": "Yes", "vit": {"temperature": 39.0, "heart_rate": 108, "resp_rate": 20, "sbp": 126, "lactate": 1.6, "sofa": 1}, "exp_qsofa": 0, "exp_shock": False},
    # Case 5
    {"id": 5, "symptoms": [], "suspicion": "No", "vit": {"temperature": 35.8, "heart_rate": 92, "resp_rate": 18, "sbp": 130, "lactate": 1.0, "sofa": 0}, "exp_qsofa": 0, "exp_shock": False},

    # Case 6
    {"id": 6, "symptoms": [], "suspicion": "Yes", "vit": {"temperature": 38.5, "heart_rate": 112, "resp_rate": 24, "sbp": 108, "lactate": 1.9, "sofa": 2}, "exp_qsofa": 1, "exp_shock": False},
    # Case 7
    {"id": 7, "symptoms": [], "suspicion": "Yes", "vit": {"temperature": 39.1, "heart_rate": 118, "resp_rate": 23, "sbp": 98, "lactate": 1.8, "sofa": 2}, "exp_qsofa": 2, "exp_shock": False},
    # Case 8
    {"id": 8, "symptoms": ["altered"], "suspicion": "Yes", "vit": {"temperature": 37.9, "heart_rate": 104, "resp_rate": 26, "sbp": 116, "lactate": 1.7, "sofa": 3}, "exp_qsofa": 2, "exp_shock": False},
    # Case 9
    {"id": 9, "symptoms": ["altered"], "suspicion": "Yes", "vit": {"temperature": 36.0, "heart_rate": 110, "resp_rate": 24, "sbp": 102, "lactate": 2.1, "sofa": 3}, "exp_qsofa": 2, "exp_shock": False},
    # Case 10
    {"id": 10, "symptoms": ["altered"], "suspicion": "Yes", "vit": {"temperature": 38.7, "heart_rate": 125, "resp_rate": 28, "sbp": 95, "lactate": 2.4, "sofa": 4}, "exp_qsofa": 3, "exp_shock": False},

    # Case 11
    {"id": 11, "symptoms": ["altered"], "suspicion": "Yes", "vit": {"temperature": 38.3, "heart_rate": 122, "resp_rate": 30, "sbp": 86, "lactate": 3.4, "sofa": 5, "fluids_given": True, "vasopressors": True}, "exp_qsofa": 3, "exp_shock": True},
    # Case 12
    {"id": 12, "symptoms": ["altered"], "suspicion": "Yes", "vit": {"temperature": 37.8, "heart_rate": 128, "resp_rate": 32, "sbp": 88, "lactate": 2.8, "sofa": 6, "fluids_given": True, "vasopressors": True}, "exp_qsofa": 3, "exp_shock": True},
    # Case 13
    {"id": 13, "symptoms": [], "suspicion": "Yes", "vit": {"temperature": 39.0, "heart_rate": 120, "resp_rate": 27, "sbp": 90, "lactate": 3.1, "sofa": 4, "fluids_given": False, "vasopressors": False}, "exp_qsofa": 2, "exp_shock": False},
    # Case 14
    {"id": 14, "symptoms": ["altered"], "suspicion": "Yes", "vit": {"temperature": 38.4, "heart_rate": 118, "resp_rate": 24, "sbp": 84, "lactate": 1.9, "sofa": 5, "fluids_given": True, "vasopressors": True}, "exp_qsofa": 3, "exp_shock": False},
    # Case 15
    {"id": 15, "symptoms": ["altered"], "suspicion": "Yes", "vit": {"temperature": 38.0, "heart_rate": 110, "resp_rate": 22, "sbp": 102, "lactate": 3.0, "sofa": 3, "fluids_given": True, "vasopressors": False}, "exp_qsofa": 2, "exp_shock": False},
    
    # Case 16
    {"id": 16, "symptoms": [], "suspicion": "Yes", "vit": {"resp_rate": 21, "sbp": 101}, "exp_qsofa": 0, "exp_shock": False},
    # Case 17
    {"id": 17, "symptoms": [], "suspicion": "Yes", "vit": {"resp_rate": 22, "sbp": 101}, "exp_qsofa": 1, "exp_shock": False},
    # Case 18
    {"id": 18, "symptoms": [], "suspicion": "Yes", "vit": {"resp_rate": 21, "sbp": 100}, "exp_qsofa": 1, "exp_shock": False},
    # Case 19
    {"id": 19, "symptoms": ["altered"], "suspicion": "Yes", "vit": {"resp_rate": 22, "sbp": 100}, "exp_qsofa": 3, "exp_shock": False},
    # Case 20
    {"id": 20, "symptoms": [], "suspicion": "Yes", "vit": {"lactate": 2.0, "fluids_given": True, "vasopressors": True, "sofa": 2}, "exp_shock": False},
    # Case 21
    {"id": 21, "symptoms": [], "suspicion": "Yes", "vit": {"lactate": 2.1, "fluids_given": True, "vasopressors": True, "sofa": 2}, "exp_shock": True},
    
    # Case 22
    {"id": 22, "symptoms": ["altered"], "suspicion": "Yes", "vit": {"temperature": 35.2, "heart_rate": 118, "resp_rate": 26, "sbp": 94, "lactate": 2.7, "sofa": 4}, "exp_qsofa": 3, "exp_shock": False},
    # Case 23
    {"id": 23, "symptoms": [], "suspicion": "Yes", "vit": {"temperature": 35.9, "heart_rate": 102, "resp_rate": 22, "sbp": 104, "lactate": 1.8, "sofa": 2}, "exp_qsofa": 1, "exp_shock": False},
    
    # Case 24
    {"id": 24, "symptoms": ["anxious"], "suspicion": "No", "vit": {"temperature": 37.1, "heart_rate": 132, "resp_rate": 28, "sbp": 124, "lactate": 1.3, "sofa": 0}, "exp_qsofa": 1, "exp_shock": False}, # if RR counted, otherwise 0
    # Case 25
    {"id": 25, "symptoms": [], "suspicion": "No", "vit": {"temperature": 39.2, "heart_rate": 122, "resp_rate": 24, "sbp": 118, "lactate": 1.5, "sofa": 0}, "exp_qsofa": 1, "exp_shock": False},
    # Case 26
    {"id": 26, "symptoms": [], "suspicion": "No", "vit": {"temperature": 36.7, "heart_rate": 86, "resp_rate": 16, "sbp": 88, "lactate": 1.2, "sofa": 0}, "exp_qsofa": 1, "exp_shock": False},
    
    # Case 27
    {"id": 27, "symptoms": [], "suspicion": "Yes", "vit": {"temperature": 38.1, "heart_rate": 98, "resp_rate": 20, "sbp": 112, "lactate": 1.6, "sofa": 3}, "exp_qsofa": 0, "exp_shock": False},
    # Case 28
    {"id": 28, "symptoms": [], "suspicion": "Yes", "vit": {"temperature": 37.6, "heart_rate": 102, "resp_rate": 21, "sbp": 104, "lactate": 1.9, "sofa": 4}, "exp_qsofa": 0, "exp_shock": False},
    
    # Case 29
    {"id": 29, "symptoms": [], "suspicion": "Yes", "vit": {"temperature": -5, "heart_rate": 400, "resp_rate": "fast", "sbp": None, "lactate": "high"}, "exp_qsofa": 0, "exp_invalid_data": True},
    # Case 30
    {"id": 30, "symptoms": ["fever", "Fever", "FEVER", "tachycardia"], "suspicion": "Yes", "vit": {}, "exp_qsofa": 0}
]

failed = 0
for c in cases:
    try:
        res = calculate_sepsis_score(c["symptoms"], c["suspicion"], c["vit"])
        
        qsofa = res.get('qSOFA')
        shock = res.get('Septic shock')
        
        if c.get("exp_qsofa") is not None and qsofa != c.get("exp_qsofa"):
            print(f"CASE {c['id']}: FAIL qSOFA expected {c.get('exp_qsofa')} got {qsofa}")
            failed += 1
            
        if c.get("exp_shock") is not None and shock != ("Yes" if c.get("exp_shock") else "No"):
            print(f"CASE {c['id']}: FAIL Septic shock expected {c.get('exp_shock')} got {shock}")
            failed += 1
            
    except Exception as e:
        if c.get("exp_invalid_data"):
            pass # Expected
        else:
            print(f"CASE {c['id']}: FAIL with Exception {e}")
            traceback.print_exc()
            failed += 1

print(f"Total Failed: {failed}")
