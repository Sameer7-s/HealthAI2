import os

base = r"c:\Users\owais\Desktop\mimic-iii-clinical-database-demo-1.4"
files = ["DIAGNOSES_ICD.csv", "CHARTEVENTS.csv", "ICUSTAYS.csv", 
         "ADMISSIONS.csv", "LABEVENTS.csv", "PATIENTS.csv"]

for fname in files:
    path = os.path.join(base, fname)
    with open(path, "r") as f:
        header = f.readline().strip()
        row1 = f.readline().strip()
    print(f"\n=== {fname} ===")
    print(f"Headers: {header}")
    print(f"Row 1:   {row1}")

# Count sepsis diagnoses
import csv
sepsis_codes = {"99592", "99591", "78552", "03810", "03811"}
count = 0
patients = set()
with open(os.path.join(base, "DIAGNOSES_ICD.csv"), "r") as f:
    reader = csv.DictReader(f)
    for row in reader:
        code = row.get("ICD9_CODE", "").strip().replace(".", "")
        if code in sepsis_codes:
            count += 1
            patients.add(row.get("SUBJECT_ID", ""))

print(f"\n=== Sepsis Summary ===")
print(f"Total sepsis diagnosis rows: {count}")
print(f"Unique sepsis patients: {len(patients)}")
print(f"Patient IDs: {patients}")

# Check ICU stays count
with open(os.path.join(base, "ICUSTAYS.csv"), "r") as f:
    reader = csv.DictReader(f)
    rows = list(reader)
print(f"\nTotal ICU stays: {len(rows)}")

# Check total patients
with open(os.path.join(base, "PATIENTS.csv"), "r") as f:
    reader = csv.DictReader(f)
    rows = list(reader)
print(f"Total patients: {len(rows)}")
