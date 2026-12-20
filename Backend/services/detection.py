import re
from typing import List, Dict

EMAIL_RE = re.compile(
    r"(?<![\w.+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?![\w.-])"
)

PHONE_RE = re.compile(
    r"(?<!\w)(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}(?!\w)"
)


def detect_emails(text: str) -> List[Dict]:
    return [
        {"type": "email", "value": m.group(0), "start": m.start(), "end": m.end()}
        for m in EMAIL_RE.finditer(text)
    ]


def detect_phones(text: str) -> List[Dict]:
    results = []
    for m in PHONE_RE.finditer(text):
        raw = m.group(0).strip()
        digits = re.sub(r"\D", "", raw)
        if 7 <= len(digits) <= 15:
            results.append(
                {"type": "phone", "value": raw, "start": m.start(), "end": m.end()}
            )
    return results


def detect_all(text: str) -> Dict:
    emails = detect_emails(text)
    phones = detect_phones(text)
    return {
        "emails": emails,
        "phones": phones,
        "counts": {"email": len(emails), "phone": len(phones)},
    }