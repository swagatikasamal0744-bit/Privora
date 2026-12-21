import io
import os
from typing import Any, Dict, List, Tuple

SUPPORTED_EXTENSIONS = {".txt", ".csv", ".pdf", ".docx"}


def _read_plain(content: bytes) -> str:
    try:
        return content.decode("utf-8")
    except UnicodeDecodeError:
        return content.decode("latin-1", errors="ignore")


def load_docx(content: bytes) -> Tuple[Any, str, List[Dict[str, Any]]]:
    """Load a DOCX and return (document, joined_text, text_units).

    The joined text is identical to the text exposed by /extract, and each text
    unit points at the python-docx paragraph/cell it came from. This lets the
    redactor preserve styles while replacing only the selected offsets.
    """
    try:
        from docx import Document
    except Exception as exc:
        raise ValueError("DOCX support is not installed on the server (python-docx).") from exc

    try:
        doc = Document(io.BytesIO(content))
    except Exception as exc:
        raise ValueError("Unable to read this DOCX document.") from exc

    units: List[Dict[str, Any]] = []
    parts: List[str] = []

    def add_gap(gap: str) -> None:
        units.append({"kind": "gap", "text": gap})

    def add_text_unit(value: str, holder: Any) -> None:
        units.append({"kind": "text", "text": value, "holder": holder})

    for paragraph in doc.paragraphs:
        if not paragraph.text:
            continue
        if parts:
            add_gap("\n")
        parts.append(paragraph.text)
        add_text_unit(paragraph.text, paragraph)

    for table in doc.tables:
        for row in table.rows:
            cells = []
            for cell in row.cells:
                value = cell.text.strip()
                if value:
                    cells.append((cell, value))
            if not cells:
                continue
            if parts:
                add_gap("\n")
            for index, (cell, value) in enumerate(cells):
                if index:
                    add_gap("\t")
                add_text_unit(value, cell)
            parts.append("\t".join(value for _, value in cells))

    raw_text = "".join(unit["text"] for unit in units)
    text = raw_text.strip()
    leading = len(raw_text) - len(raw_text.lstrip())

    position = 0
    for unit in units:
        unit["start"] = position - leading
        unit["end"] = position + len(unit["text"]) - leading
        position += len(unit["text"])

    return doc, text, units


def extract_document(filename: str, content: bytes) -> Tuple[str, str]:
    """Return (text, content_type). Raises ValueError on unsupported/bad input."""
    name = (filename or "document.txt").strip()
    ext = os.path.splitext(name.lower())[1]
    if ext not in SUPPORTED_EXTENSIONS:
        raise ValueError("Unsupported file format. Supported: PDF, DOCX, TXT, CSV.")

    if ext in {".txt", ".csv"}:
        return _read_plain(content), "text/plain"

    if ext == ".pdf":
        try:
            from pypdf import PdfReader
        except Exception as exc:
            raise ValueError("PDF extraction dependency is not installed on the server (pypdf).") from exc
        try:
            reader = PdfReader(io.BytesIO(content))
            pages = [page.extract_text() or "" for page in reader.pages]
            text = "\n\n".join(pages).strip()
        except Exception as exc:
            raise ValueError("Unable to extract text from this PDF.") from exc
        if not text:
            raise ValueError(
                "No readable text was found in this PDF. It may be a scanned/image-only PDF."
            )
        return text, "application/pdf"

    if ext == ".docx":
        _, text, _ = load_docx(content)
        if not text:
            raise ValueError("No readable text was found in this DOCX file.")
        return text, "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

    raise ValueError("Unsupported file format.")
