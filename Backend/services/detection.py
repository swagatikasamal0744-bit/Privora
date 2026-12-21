import re
from typing import Dict, List, Tuple

# -------------------------
# Patterns (Indian-focused + common)
# -------------------------
# A sentence-final "." must not invalidate an address; only a dot that starts
# another domain label may not end the match.
EMAIL_RE = re.compile(
    r"(?<![\w.+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?![\w+-]|\.[A-Za-z0-9])"
)

# Indian mobile numbers, optionally prefixed with +91. Allow spaces/dashes between digits.
PHONE_RE = re.compile(r"(?<!\d)(?:\+91[\s-]?)?[6-9](?:[\s-]?\d){9}(?!\d)")

AADHAAR_RE = re.compile(r"(?<!\d)(\d{4}[\s-]?\d{4}[\s-]?\d{4})(?!\d)")
PAN_RE = re.compile(r"(?<![A-Za-z0-9])([A-Z]{5}[0-9]{4}[A-Z])(?![A-Za-z0-9])", re.IGNORECASE)
PASSPORT_RE = re.compile(r"(?<![A-Za-z0-9])([A-PR-WYa-pr-wy][0-9]{7})(?![A-Za-z0-9])", re.IGNORECASE)
IFSC_RE = re.compile(r"(?<![A-Za-z0-9])([A-Z]{4}0[A-Z0-9]{6})(?![A-Za-z0-9])", re.IGNORECASE)
GSTIN_RE = re.compile(
    r"(?<![A-Za-z0-9])(\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z])(?![A-Za-z0-9])",
    re.IGNORECASE,
)
TAN_RE = re.compile(r"(?<![A-Za-z0-9])([A-Z]{4}\d{5}[A-Z])(?![A-Za-z0-9])", re.IGNORECASE)
# UPI handles have no dot; allow a trailing sentence period without consuming it.
UPI_RE = re.compile(
    r"(?<![\w.-])([a-zA-Z0-9._-]{2,}@[a-zA-Z][a-zA-Z0-9.-]*[a-zA-Z0-9])(?![A-Za-z0-9_-]|\.[A-Za-z0-9-])"
)
VEHICLE_RE = re.compile(
    r"(?<![A-Za-z0-9])([A-Z]{2}[ -]?\d{1,2}[ -]?[A-Z]{1,3}[ -]?\d{4})(?![A-Za-z0-9])",
    re.IGNORECASE,
)
DRIVING_LICENSE_RE = re.compile(
    r"(?<![A-Za-z0-9])([A-Z]{2}[- ]?\d{2}[- ]?\d{4}[- ]?\d{7})(?![A-Za-z0-9])",
    re.IGNORECASE,
)

DATE_RE = re.compile(
    r"(?<!\d)(?:\d{2}[/-]\d{2}[/-]\d{4}|\d{4}[/-]\d{2}[/-]\d{2})(?!\d)"
)
LABELLED_DOB_RE = re.compile(
    r"(?im)\b(?:date\s+of\s+birth|birth\s+date|dob)\s*[:\-#]\s*((?:\d{1,2}[/-]){2}\d{2,4}|\d{4}-\d{2}-\d{2})"
)

CARD_RE = re.compile(r"(?<!\d)((?:\d[ -]?){13,19})(?!\d)")
CVV_RE = re.compile(r"(?im)\b(?:cvv|cvc|cvv2|security\s+code|card\s+verification\s+code)\s*[:\-#]\s*([0-9]{3,4})\b")
EXPIRY_RE = re.compile(
    r"(?im)\b(?:expiry\s+date|expiration\s+date|expiry|expiration|valid\s+thru|exp\.?\s*date)\s*[:\-#]\s*((?:0[1-9]|1[0-2])[/-](?:\d{2}|\d{4}))\b"
)
BANK_ACCOUNT_RE = re.compile(
    r"(?im)\b(?:bank\s+)?(?:account(?:\s*(?:number|no\.?))?|a/c(?:\s*(?:number|no\.?))?)\s*[:\-#]?\s*((?:\d[ -]?){7,17}\d)\b"
)

ADDRESS_LABEL_RE = re.compile(
    r"(?im)\b(?:home\s+address|residential\s+address|permanent\s+address|current\s+address|address|residing\s+at|addr)\b(?:[ \t]*[:\-#][ \t]*|[ \t]*(?=\r?$))"
)
# Only known field labels end an address. A generic "Word - value" line is a
# normal address continuation (e.g. "Mumbai - 400001"), so it must not stop it.
FIELD_LABEL_RE = re.compile(
    r"(?i)^\s*(?:"
    r"(?:home|residential|permanent|current)?\s*address|residing\s+at|addr|"
    r"aadhaar|adhaar|pan(?:\s+(?:number|no\.?))?|passport(?:\s+(?:number|no\.?))?|"
    r"ifsc|gstin|upi|email(?:\s+(?:address|id))?|"
    r"mobile(?:\s+(?:number|no\.?))?|phone(?:\s+(?:number|no\.?))?|"
    r"vehicle(?:\s+(?:number|no\.?))?|name|full\s+name|dob|date\s+of\s+birth|"
    r"blood\s+group|salary|account(?:\s+(?:number|no\.?))?|a/c|"
    r"insurance|policy(?:\s+(?:number|id))?|driving\s+licen[cs]e|"
    r"student\s+id|employee\s+id|transaction(?:\s+(?:id|number|no\.?))?|"
    r"instagram|facebook|linkedin|twitter|cvv|password|api[_\ -]?key"
    r")\s*[:\-#]|"
    r"(?:aadhaar|pan|passport|ifsc|gstin|upi|email|mobile|phone|vehicle|dob|date\s+of\s+birth)\b"
)
MAX_ADDRESS_LINES = 6
MAX_ADDRESS_CHARS = 250
UNLABELLED_ADDRESS_RE = re.compile(
    r"\b\d{1,5}\s+[A-Za-z][A-Za-z0-9.'-]*(?:\s+[A-Za-z][A-Za-z0-9.'-]*){0,5}\s+(?:Street|St\.?|Road|Rd\.?|Lane|Ln\.?|Avenue|Ave\.?|Sector|Nagar|Colony|Society|Marg|Boulevard|Blvd\.?|Highway|Hwy\.?|Park|Layout|Drive|Dr\.?)\b(?:\s*,?\s*[A-Za-z][A-Za-z0-9.'-]*){0,6}(?:\s*[,\-]?\s*\d{6}(?!\d))?",
    re.IGNORECASE,
)
NAME_RE = re.compile(r"(?im)\b(?:name|full\s+name|applicant\s+name|patient\s+name)\s*[:\-#]\s*([A-Za-z][A-Za-z .]{1,60})\b")
DRIVING_LICENSE_LABEL_RE = re.compile(
    r"(?im)\b(?:driving\s+licen[cs]e(?:\s+number)?|dl\s+number)\s*[:\-#]\s*([A-Z0-9 -]{8,20})"
)
STUDENT_ID_RE = re.compile(
    r"(?im)\b(?:student\s+id|student\s+number|roll\s+number|roll\s+no\.?)\s*[:\-#]\s*([A-Z0-9-]{4,20})"
)
EMPLOYEE_ID_RE = re.compile(
    r"(?im)\b(?:employee\s+id|employee\s+number|staff\s+id|staff\s+number)\s*[:\-#]\s*([A-Z0-9-]{4,20})"
)
STUDENT_PREFIX_RE = re.compile(r"(?<![A-Za-z0-9])(STU[A-Z0-9]{6,})(?![A-Za-z0-9])", re.IGNORECASE)
EMPLOYEE_PREFIX_RE = re.compile(r"(?<![A-Za-z0-9])(EMP[A-Z0-9]{6,})(?![A-Za-z0-9])", re.IGNORECASE)

PASSWORD_RE = re.compile(r"(?im)\b(?:password|passwd|passcode|secret)\s*[=:]\s*[\"']?([^\s\"',;]{4,})")
API_KEY_RE = re.compile(
    r"(?im)\b(?:api[_\ -]?key|access[_\ -]?key|client[_\ -]?secret|secret[_\ -]?key)\s*[=:]\s*[\"']?([A-Za-z0-9_./+=-]{8,})"
)
JWT_RE = re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b")
AWS_RE = re.compile(r"\bAKIA[0-9A-Z]{16}\b")
GITHUB_RE = re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b")
GOOGLE_RE = re.compile(r"\bAIza[0-9A-Za-z_-]{30,}\b")
BEARER_RE = re.compile(r"\bBearer\s+[A-Za-z0-9._~+/=-]{12,}", re.IGNORECASE)
PRIVATE_KEY_RE = re.compile(
    r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----"
)
IPV4_RE = re.compile(r"\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b")
IPV6_RE = re.compile(r"\b(?:(?:[A-F0-9]{1,4}:){2,7}[A-F0-9]{0,4}|::1|::)\b", re.IGNORECASE)
SENSITIVE_URL_RE = re.compile(
    r"\bhttps?:\/\/[^\s<>\"']*(?:token|access_token|api_key|apikey|password|secret|auth|session|reset_token|verification_code)=[^&\s<>\"']+[^\s<>\"']*",
    re.IGNORECASE,
)
GPS_RE = re.compile(
    r"(?<![\d.])[-+]?(?:90(?:\.0+)?|[1-8]?\d(?:\.\d+)?),\s*[-+]?(?:180(?:\.0+)?|1[0-7]\d(?:\.\d+)?|[1-9]?\d(?:\.\d+)?)(?![\d.])"
)

MEDICAL_RE = re.compile(
    r"(?im)\b(?:medical\s+condition|diagnosis|medical\s+history|health\s+condition|prescribed\s+medication|medication|blood\s+group)\s*[:\-#]\s*([^\r\n,;]{2,150})"
)
SALARY_RE = re.compile(
    r"(?im)\b(?:salary|annual\s+income|monthly\s+income|gross\s+income|CTC|compensation)\s*[:\-#]?\s*((?:₹|Rs\.?|INR|\$)?\s*[\d,]+(?:\.\d{1,2})?(?:\s*(?:per\s+month|per\s+annum|/month|/year|LPA|lakhs?))?)"
)
INSURANCE_RE = re.compile(
    r"(?im)\b(?:insurance\s+(?:number|policy|policy\s+number)|policy\s+number|policy\s+id)\s*[:\-#]\s*([A-Z0-9-]{5,30})"
)
TRANSACTION_RE = re.compile(
    r"(?im)\b(?:transaction\s*(?:id|number|no\.?)|txn\s*(?:id|number|no\.?)|reference\s*(?:id|number|no\.?)|payment\s*reference)\s*[:\-#]\s*([A-Z0-9-]{6,40})"
)
SOCIAL_MEDIA_RE = re.compile(
    r"(?im)\b(?:instagram|facebook|linkedin|twitter|x|snapchat|telegram|social\s+media)\s*(?:username|handle|id|profile)?\s*[:\-#]\s*@?([A-Za-z0-9._-]{3,40})"
)
SOCIAL_URL_RE = re.compile(
    r"https?:\/\/(?:www\.)?(?:instagram\.com|facebook\.com|linkedin\.com\/in|x\.com|twitter\.com|tiktok\.com)\/[A-Za-z0-9._-]+\/?",
    re.IGNORECASE,
)

PRIORITY = {
    "PRIVATE_KEY": 1,
    "CARD": 2,
    "CVV": 3,
    "CARD_EXPIRY": 4,
    "JWT": 5,
    "GITHUB_TOKEN": 6,
    "AWS_KEY": 7,
    "GOOGLE_API_KEY": 8,
    "BEARER_TOKEN": 9,
    "SENSITIVE_URL": 10,
    "EMAIL": 11,
    "UPI": 12,
    "PAN": 13,
    "GSTIN": 14,
    "TAN": 15,
    "PASSPORT": 16,
    "IFSC": 17,
    "AADHAAR": 18,
    "PHONE": 19,
    "PASSWORD": 20,
    "API_KEY": 21,
    "BANK_ACCOUNT": 22,
    "DATE_OF_BIRTH": 23,
    "ADDRESS": 24,
    "DRIVING_LICENSE": 25,
    "STUDENT_ID": 26,
    "EMPLOYEE_ID": 27,
    "MEDICAL_INFO": 28,
    "SALARY": 29,
    "INSURANCE": 30,
    "VEHICLE_REGISTRATION": 31,
    "TRANSACTION_ID": 32,
    "SOCIAL_MEDIA_ID": 33,
    "GPS_COORDINATES": 34,
    "IPV4": 35,
    "IPV6": 36,
    "PERSON": 37,
}


def _luhn_ok(number: str) -> bool:
    digits = [int(c) for c in re.sub(r"\D", "", number)]
    if len(digits) < 13 or len(digits) > 19:
        return False
    checksum = 0
    parity = (len(digits) - 2) % 2
    for i, d in enumerate(digits):
        if i % 2 == parity:
            d *= 2
            if d > 9:
                d -= 9
        checksum += d
    return checksum % 10 == 0


def _make(type_: str, value: str, start: int, end: int, confidence: str = "high") -> Dict:
    return {
        "id": "",
        "type": type_,
        "value": value,
        "start": start,
        "end": end,
        "confidence": confidence,
    }


def _trimmed(raw: str, raw_start: int) -> Tuple[str, int, int]:
    """Return trimmed value and its adjusted absolute offsets."""
    value = raw.strip()
    leading = len(raw) - len(raw.lstrip())
    start = raw_start + leading
    return value, start, start + len(value)


def _overlaps(a: Dict, b: Dict) -> bool:
    return not (a["end"] <= b["start"] or b["end"] <= a["start"])


def _context_items(text: str, regex, type_: str, confidence: str = "high") -> List[Dict]:
    out: List[Dict] = []
    for m in regex.finditer(text):
        raw = m.group(1)
        if not raw:
            continue
        value, start, end = _trimmed(raw, m.start(1))
        if not value:
            continue
        out.append(_make(type_, value, start, end, confidence))
    return out


def _pattern_items(text: str, regex, type_: str, confidence: str = "high") -> List[Dict]:
    out: List[Dict] = []
    for m in regex.finditer(text):
        value, start, end = _trimmed(m.group(0), m.start())
        if value:
            out.append(_make(type_, value, start, end, confidence))
    return out


def detect_addresses(text: str) -> List[Dict]:
    """Detect labelled addresses, including values spanning several lines.

    Stops at blank lines or the next labelled field so nearby PII is not
    swallowed into the address.
    """
    out: List[Dict] = []

    for label_match in ADDRESS_LABEL_RE.finditer(text):
        cursor = label_match.end()
        # A bare label ("Address" on its own line) ends before the line break;
        # start consuming from the following line.
        if cursor < len(text) and text[cursor] == "\r":
            cursor += 1
        if cursor < len(text) and text[cursor] == "\n":
            cursor += 1
        end = cursor
        lines_added = 0

        while lines_added < MAX_ADDRESS_LINES and cursor <= len(text):
            line_end = text.find("\n", cursor)
            if line_end == -1:
                line_end = len(text)
            line = text[cursor:line_end]

            if not line.strip() or FIELD_LABEL_RE.match(line):
                break

            lines_added += 1
            end = line_end
            if end >= len(text):
                break
            cursor = end + 1

        raw = text[label_match.end():end]
        value, start, value_end = _trimmed(raw, label_match.end())
        if not value:
            continue

        if len(value) > MAX_ADDRESS_CHARS:
            value = value[:MAX_ADDRESS_CHARS].rstrip()
            value_end = start + len(value)

        if len(value) >= 5:
            out.append(_make("ADDRESS", value, start, value_end, "high"))

    return out


def detect_all(text: str) -> Dict:
    """Detect PII in text; offsets always refer to the original text.

    Never log `text` or match values.
    """
    if not text:
        return {"items": [], "emails": [], "phones": [], "counts": {}}

    found: List[Dict] = []

    # Structured identifiers
    found.extend(_pattern_items(text, EMAIL_RE, "EMAIL"))

    for m in PHONE_RE.finditer(text):
        raw = m.group(0)
        digits = re.sub(r"\D", "", raw)
        if digits.startswith("91") and len(digits) == 12:
            digits = digits[2:]
        if len(digits) == 10 and digits[0] in "6789":
            value, start, end = _trimmed(raw, m.start())
            found.append(_make("PHONE", value, start, end))

    for m in AADHAAR_RE.finditer(text):
        raw = m.group(1)
        if len(re.sub(r"\D", "", raw)) == 12:
            value, start, end = _trimmed(raw, m.start(1))
            found.append(_make("AADHAAR", value, start, end))

    for m in PAN_RE.finditer(text):
        value, start, end = _trimmed(m.group(1), m.start(1))
        found.append(_make("PAN", value.upper(), start, end))

    for m in PASSPORT_RE.finditer(text):
        value, start, end = _trimmed(m.group(1), m.start(1))
        found.append(_make("PASSPORT", value.upper(), start, end, "medium"))

    for m in IFSC_RE.finditer(text):
        value, start, end = _trimmed(m.group(1), m.start(1))
        found.append(_make("IFSC", value.upper(), start, end))

    for m in GSTIN_RE.finditer(text):
        value, start, end = _trimmed(m.group(1), m.start(1))
        found.append(_make("GSTIN", value.upper(), start, end))

    for m in TAN_RE.finditer(text):
        value, start, end = _trimmed(m.group(1), m.start(1))
        found.append(_make("TAN", value.upper(), start, end))

    for m in UPI_RE.finditer(text):
        raw = m.group(1)
        domain = raw.split("@", 1)[1]
        if "." in domain:
            continue
        value, start, end = _trimmed(raw, m.start(1))
        found.append(_make("UPI", value, start, end))

    for m in VEHICLE_RE.finditer(text):
        value, start, end = _trimmed(m.group(1), m.start(1))
        found.append(_make("VEHICLE_REGISTRATION", value.upper(), start, end, "medium"))

    for m in DRIVING_LICENSE_RE.finditer(text):
        value, start, end = _trimmed(m.group(1), m.start(1))
        found.append(_make("DRIVING_LICENSE", value.upper(), start, end))

    for m in CARD_RE.finditer(text):
        raw = m.group(1)
        digits = re.sub(r"\D", "", raw)
        if 13 <= len(digits) <= 19 and _luhn_ok(digits):
            value, start, end = _trimmed(raw, m.start(1))
            found.append(_make("CARD", value, start, end))

    # Dates
    found.extend(_pattern_items(text, DATE_RE, "DATE_OF_BIRTH", "medium"))
    found.extend(_context_items(text, LABELLED_DOB_RE, "DATE_OF_BIRTH"))

    # Contextual identity / financial / secret patterns
    found.extend(detect_addresses(text))
    found.extend(_pattern_items(text, UNLABELLED_ADDRESS_RE, "ADDRESS", "medium"))
    found.extend(_context_items(text, NAME_RE, "PERSON", "medium"))
    found.extend(_context_items(text, BANK_ACCOUNT_RE, "BANK_ACCOUNT"))
    found.extend(_context_items(text, CVV_RE, "CVV"))
    found.extend(_context_items(text, EXPIRY_RE, "CARD_EXPIRY"))
    found.extend(_context_items(text, PASSWORD_RE, "PASSWORD"))
    found.extend(_context_items(text, API_KEY_RE, "API_KEY"))
    found.extend(_context_items(text, DRIVING_LICENSE_LABEL_RE, "DRIVING_LICENSE"))
    found.extend(_context_items(text, STUDENT_ID_RE, "STUDENT_ID"))
    found.extend(_context_items(text, EMPLOYEE_ID_RE, "EMPLOYEE_ID"))
    found.extend(_pattern_items(text, STUDENT_PREFIX_RE, "STUDENT_ID"))
    found.extend(_pattern_items(text, EMPLOYEE_PREFIX_RE, "EMPLOYEE_ID"))
    found.extend(_context_items(text, MEDICAL_RE, "MEDICAL_INFO", "medium"))
    found.extend(_context_items(text, SALARY_RE, "SALARY", "medium"))
    found.extend(_context_items(text, INSURANCE_RE, "INSURANCE"))
    found.extend(_context_items(text, TRANSACTION_RE, "TRANSACTION_ID"))
    found.extend(_context_items(text, SOCIAL_MEDIA_RE, "SOCIAL_MEDIA_ID", "medium"))

    for regex, typ in [
        (JWT_RE, "JWT"),
        (AWS_RE, "AWS_KEY"),
        (GITHUB_RE, "GITHUB_TOKEN"),
        (GOOGLE_RE, "GOOGLE_API_KEY"),
        (BEARER_RE, "BEARER_TOKEN"),
        (PRIVATE_KEY_RE, "PRIVATE_KEY"),
        (IPV4_RE, "IPV4"),
        (IPV6_RE, "IPV6"),
        (SENSITIVE_URL_RE, "SENSITIVE_URL"),
        (SOCIAL_URL_RE, "SOCIAL_MEDIA_ID"),
        (GPS_RE, "GPS_COORDINATES"),
    ]:
        found.extend(_pattern_items(text, regex, typ))

    # Resolve overlaps deterministically: earlier position, then longer, then priority.
    conf_rank = {"high": 0, "medium": 1, "low": 2}
    found.sort(
        key=lambda x: (
            x["start"],
            -(x["end"] - x["start"]),
            PRIORITY.get(x["type"], 999),
            conf_rank.get(x["confidence"], 9),
        )
    )
    resolved: List[Dict] = []
    for item in found:
        if any(_overlaps(item, kept) for kept in resolved):
            continue
        resolved.append(item)

    resolved.sort(key=lambda x: (x["start"], x["end"]))
    for i, item in enumerate(resolved, start=1):
        item["id"] = str(i)

    counts: Dict[str, int] = {}
    for item in resolved:
        counts[item["type"]] = counts.get(item["type"], 0) + 1

    emails = [i for i in resolved if i["type"] == "EMAIL"]
    phones = [i for i in resolved if i["type"] == "PHONE"]

    return {"items": resolved, "emails": emails, "phones": phones, "counts": counts}


def redact_text(text: str, items: List[Dict], mask: str = "[REDACTED]") -> str:
    """Redact selected items from text using offsets into the original text."""
    if not text or not items:
        return text
    valid = []
    for it in items:
        try:
            s = int(it.get("start"))
            e = int(it.get("end"))
        except Exception:
            continue
        if 0 <= s < e <= len(text):
            valid.append((s, e))
    # Merge overlapping ranges first: replacing a nested range before its
    # enclosing one would otherwise shift offsets and leave value fragments.
    valid.sort()
    merged: List[Tuple[int, int]] = []
    for s, e in valid:
        if merged and s < merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], e))
        else:
            merged.append((s, e))

    out = text
    for s, e in reversed(merged):
        out = out[:s] + mask + out[e:]
    return out
