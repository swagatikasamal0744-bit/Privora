# SQLAlchemy-free model representation using plain dicts
from datetime import datetime, timezone
import uuid

def utcnow_iso() -> str:
    return datetime.now(timezone.utc).isoformat()

def make_document(ciphertext_b64: str, nonce_b64: str, content_type: str = "text/plain") -> dict:
    now = utcnow_iso()
    return {
        "id": str(uuid.uuid4()),
        "ciphertext_b64": ciphertext_b64,
        "nonce_b64": nonce_b64,
        "content_type": content_type,
        "byte_length": 0,
        "created_at": now,
        "updated_at": now,
    }