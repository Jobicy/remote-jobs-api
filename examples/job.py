import json
import re
import sys
import requests

if len(sys.argv) != 2 or not re.fullmatch(r"[1-9][0-9]{0,15}", sys.argv[1]) or int(sys.argv[1]) > 9007199254740991:
    raise SystemExit("Usage: python examples/job.py JOB_ID (1–9007199254740991)")

job_id = int(sys.argv[1])
response = requests.get(
    "https://jobicy.com/api/jobs", params={"jobId": job_id},
    headers={"Accept": "application/json"}, timeout=30,
)
if response.status_code in (404, 410):
    print(json.dumps({"id": job_id, "status": "closed" if response.status_code == 410 else "unknown", "error": response.json().get("error")}))
else:
    response.raise_for_status()
    data = response.json()
    if data.get("success") is not True or len(data.get("jobs", [])) != 1 or data["jobs"][0].get("id") != job_id:
        raise ValueError("Invalid single-job response")
    print(json.dumps(data["jobs"][0], ensure_ascii=True, indent=2))
