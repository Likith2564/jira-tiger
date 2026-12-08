"""Turn the example board and saved agent output into docs/data.json. Usage: python docs/build_data.py"""
import csv
import json
import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPORT_DAY = date(2025, 2, 25)


def plain(text):
    """Slack markup to plain text."""
    return re.sub(r":[a-z_]+:\s*", "", text).replace("*", "").strip()


board = next((ROOT / "examples" / "jira-weekly-data-example").glob("*.csv"))
with board.open(encoding="utf-8") as f:
    issues = [{"key": r["key"], "title": r["summary"], "team": r["teams"], "status": r["status"],
               "workstream": r["workstream"], "quiet": (REPORT_DAY - date.fromisoformat(r["last_update"][:10])).days}
              for r in csv.DictReader(f)]
week = next((ROOT / "examples" / "teams-json-example").iterdir())
followups = []
for path in sorted(week.glob("*_Team.json")):
    team = json.loads(path.read_text(encoding="utf-8"))
    followups += [{"key": i["id"], "title": i["title"], "text": i["fup"]}
                  for i in team["no_update_issues"] if i.get("fup")]
report = json.loads((week / "report_summary.json").read_text(encoding="utf-8"))
data = {"issues": issues, "followups": followups, "evolution": report["work_evolution"],
        "summary": plain(report["workstreams_summary"])}
(ROOT / "docs" / "data.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
print(len(issues), "issues,", len(followups), "follow-ups")
