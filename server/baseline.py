import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from server.env import HealthEnv
from server.models import Action
import json


def simple_agent(obs):
    # Tuned heuristic agent for all 10 diagnosis categories
    s = " ".join(obs.symptoms).lower()
    
    if "loss of taste" in s:
        return Action(predicted_disease="covid", treatment="isolation and rest")
    if "confusion" in s and "shortness of breath" in s:
        return Action(predicted_disease="sepsis", treatment="antibiotics and iv fluids")
    if "chest pain" in s and "shortness of breath" in s:
        return Action(predicted_disease="pneumonia", treatment="antibiotics")
    if "night sweats" in s and "weight loss" in s:
        return Action(predicted_disease="tuberculosis", treatment="long term antibiotics")
    if "swollen lymph nodes" in s:
        return Action(predicted_disease="strep throat", treatment="antibiotics")
    if "diarrhea" in s or "vomiting" in s:
        return Action(predicted_disease="gastroenteritis", treatment="hydration and rest")
    if "sensitivity to light" in s or "severe headache" in s:
        return Action(predicted_disease="migraine", treatment="pain relievers and rest in dark room")
    if "mucus" in s and "chest discomfort" in s:
        return Action(predicted_disease="bronchitis", treatment="rest and fluids")
    if "runny nose" in s and "fever" not in s:
        return Action(predicted_disease="cold", treatment="hydration")
    
    # Defaults / fallback
    return Action(predicted_disease="flu", treatment="rest")


def run():
    with open("dataset/patients_clean.json") as f:
        data = json.load(f)

    env = HealthEnv(data)

    total_score = 0
    episodes = 10

    for _ in range(episodes):
        obs = env.reset()
        action = simple_agent(obs)
        _, reward, _, info = env.step(action)

        total_score += reward
        print(f"Reward: {reward}, Info: {info}")

    print("Average Score:", total_score / episodes)


if __name__ == "__main__":
    run()
