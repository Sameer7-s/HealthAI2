import random
from server.models import Observation
from server.grader import grade
from server.tasks import TASKS


class HealthEnv:
    def __init__(self, dataset):
        self.dataset = dataset
        self.current_case = None
        self.done = False

    def reset(self):
        self.current_case = random.choice(self.dataset)
        self.done = False

        return Observation(
            patient_id=self.current_case["id"],
            symptoms=self.current_case["symptoms"],
            severity=self.current_case.get("severity", "medium")
        )

    def step(self, action):
        if self.done:
            raise Exception("Episode already finished")

        score, reason = grade(action, self.current_case)

        self.done = True

        observation = Observation(
            patient_id=self.current_case["id"],
            symptoms=self.current_case["symptoms"]
        )

        reward = score
        info = {"reason": reason}

        return observation, reward, self.done, info

    def state(self):
        return self.current_case
