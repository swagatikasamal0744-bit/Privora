import base64
import io
import json

import pytest
from fastapi.testclient import TestClient

import database
from main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def isolated_store(tmp_path, monkeypatch):
    """Use an isolated vault file so tests never touch user data."""
    db = tmp_path / "docs.json"
    monkeypatch.setattr(database, "DB_FILE", db)
    yield
    if db.exists():
        db.unlink()


def make_pdf_with_text(text: str) -> bytes:
    """Create a minimal one-page PDF with a single text line (no extra deps)."""
    safe = (
        text.replace("\\", "\\\\")
        .replace("(", "\\(")
        .replace(")", "\\)")
    )
    stream = f"BT /F1 12 Tf 72 720 Td ({safe}) Tj ET\n".encode("latin-1")
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
        b"<< /Length " + str(len(stream)).encode() + b" >>\nstream\n" + stream + b"endstream",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    out = bytearray(b"%PDF-1.4\n")
    offsets = []
    for i, obj in enumerate(objects, start=1):
        offsets.append(len(out))
        out += f"{i} 0 obj\n".encode() + obj + b"\nendobj\n"
    xref = len(out)
    out += f"xref\n0 {len(objects) + 1}\n".encode()
    out += b"0000000000 65535 f \n"
    for off in offsets:
        out += f"{off:010d} 00000 n \n".encode()
    out += (
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\n"
        f"startxref\n{xref}\n%%EOF\n"
    ).encode()
    return bytes(out)


def make_multiline_pdf(lines: list[str]) -> bytes:
    """Create a PDF with one text line per entry using PyMuPDF."""
    import pymupdf

    doc = pymupdf.open()
    page = doc.new_page()
    y = 740
    for line in lines:
        if line:
            page.insert_text((72, y), line, fontsize=12)
        y -= 18
    out = io.BytesIO()
    doc.save(out)
    doc.close()
    return out.getvalue()


def make_docx_with_text(text: str) -> bytes:
    from docx import Document

    doc = Document()
    doc.add_paragraph(text)
    bio = io.BytesIO()
    doc.save(bio)
    return bio.getvalue()


def make_docx_with_lines(lines: list[str]) -> bytes:
    """Create a DOCX with one line per paragraph (multiline address layout)."""
    from docx import Document

    doc = Document()
    for line in lines:
        doc.add_paragraph(line)
    bio = io.BytesIO()
    doc.save(bio)
    return bio.getvalue()


def read_docx_text(content: bytes) -> str:
    from docx import Document

    doc = Document(io.BytesIO(content))
    parts = [p.text for p in doc.paragraphs]
    for table in doc.tables:
        for row in table.rows:
            parts.append("\t".join(cell.text for cell in row.cells))
    return "\n".join(parts)


def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"
    assert r.json()["app"] == "PRIVORA"


def test_txt_extract_detect_and_redact():
    text = "Email priya@example.com and mobile 9876543210. Aadhaar 1234 5678 9012."

    r = client.post(
        "/api/documents/extract",
        files={"file": ("sample.txt", text.encode(), "text/plain")},
    )
    assert r.status_code == 200, r.text
    assert r.json()["text"] == text

    d = client.post("/api/documents/detect", json={"text": text})
    assert d.status_code == 200, d.text
    items = d.json()["items"]
    types = [i["type"] for i in items]
    assert "EMAIL" in types and "PHONE" in types and "AADHAAR" in types

    for i in items:
        assert text[i["start"]:i["end"]] == i["value"]

    chosen = [i for i in items if i["type"] == "EMAIL"]
    rr = client.post(
        "/api/documents/redact",
        json={"text": text, "items": chosen, "filename": "sample.txt"},
    )
    assert rr.status_code == 200, rr.text
    body = rr.json()
    assert "[REDACTED]" in body["redacted_text"]
    assert "priya@example.com" not in body["redacted_text"]
    assert "9876543210" in body["redacted_text"]
    assert body["redaction_count"] == 1


def test_redact_download_endpoint():
    text = "Contact a@b.com or 9876543210"
    d = client.post("/api/documents/detect", json={"text": text})
    assert d.status_code == 200
    items = [i for i in d.json()["items"] if i["type"] == "EMAIL"]

    r = client.post(
        "/api/documents/redact/download",
        json={"text": text, "items": items, "filename": "sample.txt"},
    )
    assert r.status_code == 200, r.text
    assert "attachment" in r.headers.get("content-disposition", "")
    assert "sample_redacted.txt" in r.headers.get("content-disposition", "")
    assert "[REDACTED]" in r.text
    assert "a@b.com" not in r.text


def test_redact_text_merges_overlapping_selected_ranges():
    text = "Email priya@example.com mobile 9876543210"
    items = [
        {"type": "EMAIL", "start": 6, "end": 23, "value": "priya@example.com"},
        {"type": "OTHER", "start": 10, "end": 18, "value": "example"},
        {"type": "PHONE", "start": 31, "end": 41, "value": "9876543210"},
    ]
    r = client.post(
        "/api/documents/redact",
        json={"text": text, "items": items, "filename": "a.txt"},
    )
    assert r.status_code == 200, r.text
    output = r.json()["redacted_text"]
    assert output == "Email [REDACTED] mobile [REDACTED]"
    assert "Email" in output and "mobile" in output


def test_pdf_extract():
    text = "Email rahul@example.com phone 9876543210"
    content = make_pdf_with_text(text)
    r = client.post(
        "/api/documents/extract",
        files={"file": ("sample.pdf", content, "application/pdf")},
    )
    assert r.status_code == 200, r.text
    assert "rahul@example.com" in r.json()["text"]


def test_docx_extract():
    text = "Name: Rahul Sharma\nPAN ABCDE1234F"
    content = make_docx_with_text(text)
    r = client.post(
        "/api/documents/extract",
        files={
            "file": (
                "sample.docx",
                content,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert r.status_code == 200, r.text
    assert "ABCDE1234F" in r.json()["text"]


def test_invalid_and_empty_uploads_rejected():
    bad = client.post(
        "/api/documents/extract",
        files={"file": ("bad.exe", b"MZ", "application/octet-stream")},
    )
    assert bad.status_code == 400

    empty = client.post(
        "/api/documents/extract",
        files={"file": ("empty.txt", b"", "text/plain")},
    )
    assert empty.status_code == 400


def test_indian_pii_categories():
    text = (
        "Aadhaar 1234 5678 9012, PAN ABCDE1234F, passport P1234567, "
        "IFSC HDFC0001234, UPI rahul@okhdfcbank, GSTIN 27AAPFU0939F1ZV, "
        "mobile 9876543210, vehicle MH12AB1234"
    )
    d = client.post("/api/documents/detect", json={"text": text})
    assert d.status_code == 200, d.text
    types = {i["type"] for i in d.json()["items"]}
    for expected in [
        "AADHAAR",
        "PAN",
        "PASSPORT",
        "IFSC",
        "UPI",
        "GSTIN",
        "PHONE",
        "VEHICLE_REGISTRATION",
    ]:
        assert expected in types, expected


def test_email_and_upi_at_sentence_end_have_no_duplicate_or_overlap():
    text = (
        "Please email priya@example.com. Pay rahul@paytm. "
        "Also mail rahul@example.com, UPI test@ybl."
    )
    d = client.post("/api/documents/detect", json={"text": text})
    assert d.status_code == 200, d.text
    items = d.json()["items"]

    for item in items:
        assert text[item["start"]:item["end"]] == item["value"], item

    pairs = [(i["type"], i["value"]) for i in items if i["type"] in {"EMAIL", "UPI"}]
    assert ("EMAIL", "priya@example.com") in pairs
    assert ("UPI", "rahul@paytm") in pairs
    assert ("EMAIL", "rahul@example.com") in pairs
    assert ("UPI", "test@ybl") in pairs
    assert len(pairs) == len(set(pairs)), "EMAIL/UPI detected more than once"

    ordered = sorted(items, key=lambda i: i["start"])
    for previous, current in zip(ordered, ordered[1:]):
        assert previous["end"] <= current["start"], (previous, current)

    chosen = [i for i in items if i["value"] == "priya@example.com"]
    rr = client.post(
        "/api/documents/redact",
        json={"text": text, "items": chosen, "filename": "note.txt"},
    )
    assert rr.status_code == 200, rr.text
    redacted = rr.json()["redacted_text"]
    assert "priya@example.com" not in redacted
    assert "rahul@paytm" in redacted
    assert "rahul@example.com" in redacted
    assert "test@ybl" in redacted


def test_upload_redact_txt():
    text = "Contact priya@example.com or 9876543210"
    detected = client.post("/api/documents/detect", json={"text": text}).json()
    items = [i for i in detected["items"] if i["type"] == "EMAIL"]

    r = client.post(
        "/api/documents/redact/upload",
        data={"items_json": json.dumps(items)},
        files={"file": ("sample.txt", text.encode(), "text/plain")},
    )
    assert r.status_code == 200, r.text
    assert "sample_redacted.txt" in r.headers.get("content-disposition", "")
    assert "[REDACTED]" in r.text
    assert "priya@example.com" not in r.text
    assert "9876543210" in r.text


def test_upload_redact_docx_preserves_format():
    from docx import Document

    text = "Name: Rahul Sharma\nEmail rahul@example.com"
    content = make_docx_with_text(text)
    detected = client.post("/api/documents/detect", json={"text": text}).json()
    items = [i for i in detected["items"] if i["type"] == "EMAIL"]
    assert items, "email should be detected"

    r = client.post(
        "/api/documents/redact/upload",
        data={"items_json": json.dumps(items)},
        files={
            "file": (
                "sample.docx",
                content,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert r.status_code == 200, r.text
    assert "sample_redacted.docx" in r.headers.get("content-disposition", "")

    doc = Document(io.BytesIO(r.content))
    result_text = "\n".join(p.text for p in doc.paragraphs)
    assert "rahul@example.com" not in result_text
    assert "Rahul Sharma" in result_text


def test_upload_redact_docx_removes_multiline_address_pin():
    from docx import Document

    lines = [
        "Address",
        "12, Marine Drive",
        "Churchgate, Mumbai",
        "Maharashtra 400001",
        "Email: keep@example.com",
        "Mobile: 9876543210",
    ]
    content = make_docx_with_lines(lines)
    media = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

    extracted = client.post(
        "/api/documents/extract",
        files={"file": ("address.docx", content, media)},
    )
    assert extracted.status_code == 200, extracted.text
    text = extracted.json()["text"]
    assert "400001" in text

    detected = client.post("/api/documents/detect", json={"text": text})
    assert detected.status_code == 200, detected.text
    address_items = [
        i for i in detected.json()["items"] if i["type"] == "ADDRESS"
    ]
    assert address_items, "multiline DOCX address should be detected"
    item = address_items[0]
    assert "400001" in item["value"], item["value"]
    assert "keep@example.com" not in item["value"]
    assert "9876543210" not in item["value"]
    assert text[item["start"]:item["end"]] == item["value"]

    # Only the address is selected; the email and mobile below must survive.
    r = client.post(
        "/api/documents/redact/upload",
        data={"items_json": json.dumps(address_items)},
        files={"file": ("address.docx", content, media)},
    )
    assert r.status_code == 200, r.text
    assert "address_redacted.docx" in r.headers.get("content-disposition", "")

    result_text = read_docx_text(r.content)
    for fragment in [
        "12, Marine Drive",
        "Churchgate, Mumbai",
        "Maharashtra",
        "400001",
    ]:
        assert fragment not in result_text, fragment
    assert "[REDACTED]" in result_text
    assert "Email: keep@example.com" in result_text
    assert "Mobile: 9876543210" in result_text
    assert len(Document(io.BytesIO(r.content)).paragraphs) == len(lines)


def test_upload_redact_docx_table_cell_address_leaves_no_pin_fragment():
    from docx import Document

    doc = Document()
    doc.add_table(rows=1, cols=1).cell(0, 0).text = (
        "  Address\n  12, Marine Drive\n  Churchgate, Mumbai\n  Maharashtra 400001"
    )
    doc.add_paragraph("Email: keep@example.com")
    bio = io.BytesIO()
    doc.save(bio)
    content = bio.getvalue()
    media = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

    text = client.post(
        "/api/documents/extract",
        files={"file": ("cell_address.docx", content, media)},
    ).json()["text"]
    address_items = [
        i
        for i in client.post("/api/documents/detect", json={"text": text}).json()[
            "items"
        ]
        if i["type"] == "ADDRESS"
    ]
    assert address_items, "table-cell address should be detected"
    assert "400001" in address_items[0]["value"]

    r = client.post(
        "/api/documents/redact/upload",
        data={"items_json": json.dumps(address_items)},
        files={"file": ("cell_address.docx", content, media)},
    )
    assert r.status_code == 200, r.text

    result_text = read_docx_text(r.content)
    for fragment in [
        "12, Marine Drive",
        "Churchgate, Mumbai",
        "Maharashtra",
        "400001",
        "00001",
        "0001",
        "001",
        "01",
    ]:
        assert fragment not in result_text, fragment
    assert "Email: keep@example.com" in result_text


def test_upload_redact_pdf_removes_text():
    from pypdf import PdfReader

    text = "Email pdfuser@example.com phone 9876543210"
    content = make_pdf_with_text(text)
    detected = client.post("/api/documents/detect", json={"text": text}).json()
    items = [i for i in detected["items"] if i["type"] == "EMAIL"]
    assert items, "email should be detected"

    r = client.post(
        "/api/documents/redact/upload",
        data={"items_json": json.dumps(items)},
        files={"file": ("sample.pdf", content, "application/pdf")},
    )
    assert r.status_code == 200, r.text
    assert "sample_redacted.pdf" in r.headers.get("content-disposition", "")

    reader = PdfReader(io.BytesIO(r.content))
    result_text = "\n".join(page.extract_text() or "" for page in reader.pages)
    assert "pdfuser@example.com" not in result_text
    assert "9876543210" in result_text


def test_upload_redact_pdf_removes_multiline_address_pin():
    from pypdf import PdfReader

    content = make_multiline_pdf(
        [
            "Address:",
            "12, Marine Drive",
            "Churchgate, Mumbai",
            "Maharashtra 400001",
            "",
            "Email: keep@example.com",
        ]
    )

    extracted = client.post(
        "/api/documents/extract",
        files={"file": ("address.pdf", content, "application/pdf")},
    )
    assert extracted.status_code == 200, extracted.text
    text = extracted.json()["text"]
    assert "400001" in text

    detected = client.post("/api/documents/detect", json={"text": text})
    assert detected.status_code == 200, detected.text
    address_items = [
        i for i in detected.json()["items"] if i["type"] == "ADDRESS"
    ]
    assert address_items, "multi-line address should be detected"
    address = address_items[0]["value"]
    assert "400001" in address
    assert "keep@example.com" not in address
    assert text[address_items[0]["start"]:address_items[0]["end"]] == address

    r = client.post(
        "/api/documents/redact/upload",
        data={"items_json": json.dumps(address_items)},
        files={"file": ("address.pdf", content, "application/pdf")},
    )
    assert r.status_code == 200, r.text
    assert "address_redacted.pdf" in r.headers.get("content-disposition", "")

    reader = PdfReader(io.BytesIO(r.content))
    result_text = "\n".join(page.extract_text() or "" for page in reader.pages)
    assert "400001" not in result_text
    assert "Marine Drive" not in result_text
    assert "Churchgate, Mumbai" not in result_text
    assert "keep@example.com" in result_text


def test_additional_existing_categories():
    text = (
        "Driving License DL1420110012345, Student ID STU123456, "
        "Employee ID EMP123456, TAN ABCD12345E, Blood Group: O+, "
        "Salary: ₹75,000 per month, Policy Number: POL123456, "
        "Transaction ID: TXN123456789, Instagram: @rahul_sharma, "
        "GPS 19.0760,72.8777"
    )
    d = client.post("/api/documents/detect", json={"text": text})
    assert d.status_code == 200, d.text
    types = {i["type"] for i in d.json()["items"]}
    for expected in [
        "DRIVING_LICENSE",
        "STUDENT_ID",
        "EMPLOYEE_ID",
        "TAN",
        "MEDICAL_INFO",
        "SALARY",
        "INSURANCE",
        "TRANSACTION_ID",
        "SOCIAL_MEDIA_ID",
        "GPS_COORDINATES",
    ]:
        assert expected in types, expected


def test_vault_crud():
    ct = base64.b64encode(b"ciphertext").decode()
    nonce = base64.b64encode(b"0123456789ab").decode()

    r = client.post(
        "/api/documents",
        json={
            "ciphertext_b64": ct,
            "nonce_b64": nonce,
            "content_type": "text/plain",
        },
    )
    assert r.status_code == 201, r.text
    doc_id = r.json()["id"]

    assert client.get("/api/documents").status_code == 200
    g = client.get(f"/api/documents/{doc_id}")
    assert g.status_code == 200
    assert g.json()["ciphertext_b64"] == ct

    u = client.put(
        f"/api/documents/{doc_id}",
        json={"ciphertext_b64": ct, "nonce_b64": nonce},
    )
    assert u.status_code == 200

    d = client.delete(f"/api/documents/{doc_id}")
    assert d.status_code == 200
    assert client.get(f"/api/documents/{doc_id}").status_code == 404
