import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from fastapi.middleware.cors import CORSMiddleware
from server.sepsis_engine import evaluate_sepsis
from server.scoring_config import (
    DEMO_LOCK,
    SYMPTOM_WEIGHTS,
    CLASSIFICATION_RANGES,
    MAX_SYMPTOM_SCORE,
    MAX_VITAL_SCORE,
    MAX_LACTATE_SCORE,
    MAX_SOFA_SCORE,
    MAX_PENALTY,
)

app = FastAPI(title="Sepsis Scoring API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EvaluationRequest(BaseModel):
    symptoms: List[str] = []
    temperature: Optional[Any] = None
    heartRate: Optional[Any] = None
    respRate: Optional[Any] = None
    sbp: Optional[Any] = None
    sofaScore: Optional[Any] = None
    lactate: Optional[Any] = None


@app.post("/api/evaluate-sepsis")
def api_evaluate_sepsis(req: EvaluationRequest):
    try:
        payload = {
            "symptoms": req.symptoms,
            "temperature": req.temperature,
            "heartRate": req.heartRate,
            "respRate": req.respRate,
            "sbp": req.sbp,
            "sofaScore": req.sofaScore,
            "lactate": req.lactate,
        }
        result = evaluate_sepsis(payload)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/config")
def get_config():
    """Return scoring configuration for read-only display in the UI."""
    return {
        "demo_lock": DEMO_LOCK,
        "symptom_weights": SYMPTOM_WEIGHTS,
        "classification_ranges": [
            {"min": lo, "max": hi, "label": label, "band": band}
            for lo, hi, label, band in CLASSIFICATION_RANGES
        ],
        "caps": {
            "symptoms": MAX_SYMPTOM_SCORE,
            "vitals": MAX_VITAL_SCORE,
            "lactate": MAX_LACTATE_SCORE,
            "sofa": MAX_SOFA_SCORE,
            "penalty": MAX_PENALTY,
        },
    }


# ---------------------------------------------------------
# OPENENV ENDPOINTS
# ---------------------------------------------------------
from server.env import HealthEnv
from server.models import Action
import json

with open("dataset/patients_clean.json", "r") as f:
    eval_data = json.load(f)

env_instance = HealthEnv(eval_data)

@app.post("/api/openenv/reset")
def reset_env():
    try:
        obs = env_instance.reset()
        return {"message": "Environment reset", "observation": obs.model_dump()}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/openenv/step")
def step_env(action: Action):
    try:
        obs, reward, done, info = env_instance.step(action)
        return {
            "observation": obs.model_dump(),
            "reward": reward,
            "done": done,
            "info": info
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
