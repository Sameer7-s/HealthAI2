# OpenEnv Healthcare Decision Simulation

This project serves as a fully compliant **OpenEnv** simulation specifically formatted for healthcare decision agents. It trains and tests diagnostic inference logic against various symptomatic and overlapping tasks (from easy flu deductions to ambiguous, multiple-disease conditions).

## Structure
- `dataset/patients_clean.json`: Synthetic dataset of normalized symptoms handling varying diagnostic cases.
- `server/models.py`: Rigid Pydantic classes verifying IO and action spacing constraints.
- `server/tasks.py`: Task definitions categorizing difficulty boundaries (`Easy`, `Medium`, `Hard`).
- `server/grader.py`: Evaluator administering scalar rewards scaled `0.0` -> `1.0`.
- `server/env.py`: The `HealthEnv` class yielding identical RL step mechanics (`reset`, `step`, `state`).
- `server/baseline.py`: A native baseline heuristic algorithm to test loop mechanics.
- `openenv.yaml`: Declarative architecture standards file.

## Execution
To immediately test the environment using the naive embedded agent, simply run:

```bash
python server/baseline.py
```
