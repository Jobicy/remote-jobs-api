import json
import requests

response = requests.get(
    "https://jobicy.com/api/jobs",
    params={
        "count": 10,
        "level": "senior",
        "type": "full-time",
        "tag": "python",
        "order": "match",
    },
    headers={"Accept": "application/json"},
    timeout=30,
)

response.raise_for_status()

data = response.json()
jobs = data["jobs"]

# Jobs include companySlug, expiryDate, jobLevelSlugs and jobTypeSlugs.
print(f"Found {len(jobs)} jobs")
print(json.dumps(jobs, ensure_ascii=True, indent=2))
print("Next cursor:", data.get("nextCursor"))
