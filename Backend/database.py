# SQLAlchemy-free storage (no external DB drivers needed)
import json
import os
from pathlib import Path

DB_FILE = Path("privacyshield_docs.json")

def load_docs() -> dict:
    if not DB_FILE.exists():
        return {}
    try:
        return json.loads(DB_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}

def save_docs(docs: dict) -> None:
    DB_FILE.write_text(json.dumps(docs, indent=2), encoding="utf-8")