def grade(action, ground_truth):
    score = 0.0
    reason = []

    # Disease match
    if action.predicted_disease == ground_truth["disease"]:
        score += 0.6
        reason.append("Correct disease")
    else:
        reason.append("Wrong disease")

    # Symptom overlap (soft scoring)
    overlap = len(set(ground_truth["symptoms"]) & set(ground_truth["symptoms"]))
    score += min(overlap / 10, 0.3)

    # Treatment correctness
    if action.treatment == ground_truth["treatment"]:
        score += 0.1
        reason.append("Correct treatment")
    else:
        score -= 0.1
        reason.append("Wrong treatment")

    return max(0.0, min(score, 1.0)), ", ".join(reason)
