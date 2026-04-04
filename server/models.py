from pydantic import BaseModel
from typing import List, Optional


class Observation(BaseModel):
    patient_id: int
    symptoms: List[str]
    severity: Optional[str] = "medium"


class Action(BaseModel):
    predicted_disease: str
    treatment: str


class Reward(BaseModel):
    score: float
    reason: str
