import io
import os
import re
from typing import Any, Dict, List, Tuple

from services import extraction
from services.detection import redact_text

MASK = "[REDACTED]"

MEDIA_TYPES = {
    ".txt": "text/plain; charset=utf-8",
    ".csv": "text/csv; charset=utf-8",
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}


def _valid_ranges(items: List[Dict[str, Any]], text_length: int) -> List[Tuple[int, int]]:
    ranges: List[Tuple[int, int]] = []
    for item in items:
        try:
            start = int(item.get("start"))
            end = int(item.get("end"))
        except Exception:
            continue
        if 0 <= start < end <= text_length:
            ranges.append((start, end))
    return ranges


def _merge_ranges(ranges: List[Tuple[int, int]]) -> List[Tuple[int, int]]:
    if not ranges:
        return []
    merged: List[Tuple[int, int]] = []
    for start, end in sorted(ranges):
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], end))
        else:
            merged.append((start, end))
    return merged


def _redact_paragraph(paragraph: Any, ranges: List[Tuple[int, int]], mask: str) -> None:
    """Replace ranges in a python-docx Paragraph, keeping the first run's style."""
    runs = paragraph.runs
    if not runs:
        return

    edits = {index: [] for index in range(len(runs))}
    offset = 0

    for run_index, run in enumerate(runs):
        run_start = offset
        run_end = offset + len(run.text)
        offset = run_end

        for range_start, range_end in ranges:
            overlap_start = max(range_start, run_start)
            overlap_end = min(range_end, run_end)
            if overlap_start >= overlap_end:
                continue

            # One mask per detection: first overlapped run keeps the formatting.
            replacement = edits.get(f"first:{range_start}:{range_end}")
            if replacement is None:
                replacement = mask
                edits[f"first:{range_start}:{range_end}"] = mask
            else:
                replacement = ""

            edits[run_index].append(
                (overlap_start - run_start, overlap_end - run_start, replacement)
            )

    for run_index in sorted(index for index in edits if isinstance(index, int)):
        text = runs[run_index].text
        for start, end, replacement in sorted(edits[run_index], key=lambda e: e[0], reverse=True):
            text = text[:start] + replacement + text[end:]
        runs[run_index].text = text


def _redact_cell(cell: Any, ranges: List[Tuple[int, int]], mask: str) -> None:
    """Replace ranges in a table cell while preserving its paragraph styles.

    extraction.load_docx() uses ``cell.text.strip()`` as the unit text, so the
    paragraph offsets here must use that same stripped representation. Otherwise
    leading whitespace shifts every range and the tail of a value (e.g. a PIN)
    is left behind.
    """
    raw_cell_text = cell.text
    leading = len(raw_cell_text) - len(raw_cell_text.lstrip())
    trailing = len(raw_cell_text) - len(raw_cell_text.rstrip())
    per_paragraph: List[Tuple[Any, List[Tuple[int, int]]]] = []
    paragraphs = cell.paragraphs
    raw_offset = 0

    for index, paragraph in enumerate(paragraphs):
        paragraph_start = raw_offset
        paragraph_end = raw_offset + len(paragraph.text)
        raw_offset = paragraph_end + 1  # cell.text joins paragraphs with "\n"

        # Ranges use the stripped unit text from extraction.load_docx();
        # paragraph.text still contains the original leading whitespace.
        effective_start = max(0, paragraph_start - leading)
        effective_end = paragraph_end - leading
        if index == len(paragraphs) - 1:
            effective_end -= trailing

        local_ranges = []
        for range_start, range_end in ranges:
            overlap_start = max(range_start, effective_start)
            overlap_end = min(range_end, effective_end)
            if overlap_start < overlap_end:
                local_ranges.append(
                    (
                        overlap_start + leading - paragraph_start,
                        overlap_end + leading - paragraph_start,
                    )
                )

        if local_ranges:
            per_paragraph.append((paragraph, _merge_ranges(local_ranges)))

    for paragraph, local_ranges in per_paragraph:
        _redact_paragraph(paragraph, local_ranges, mask)


def redact_docx(content: bytes, items: List[Dict[str, Any]], mask: str = MASK) -> bytes:
    doc, text, units = extraction.load_docx(content)
    holder_ranges: Dict[int, Tuple[Any, List[Tuple[int, int]]]] = {}

    for start, end in _valid_ranges(items, len(text)):
        for unit in units:
            if unit.get("kind") != "text":
                continue
            overlap_start = max(start, unit["start"])
            overlap_end = min(end, unit["end"])
            if overlap_start >= overlap_end:
                continue

            holder = unit["holder"]
            key = id(holder)
            if key not in holder_ranges:
                holder_ranges[key] = (holder, [])
            holder_ranges[key][1].append(
                (overlap_start - unit["start"], overlap_end - unit["start"])
            )

    for holder, ranges in holder_ranges.values():
        merged = _merge_ranges(ranges)
        if hasattr(holder, "runs"):
            _redact_paragraph(holder, merged, mask)
        elif hasattr(holder, "paragraphs"):
            _redact_cell(holder, merged, mask)

    out = io.BytesIO()
    doc.save(out)
    return out.getvalue()


MIN_PDF_SEARCH_LEN = 4


def _pdf_search_values(value: str) -> List[str]:
    """Split a detected value into PDF-searchable fragments.

    PDF text is laid out line by line; a multi-line detection rarely matches as
    one string. Searching each line still redacts only the selected value.
    """
    value = value.strip()
    if not value:
        return []

    candidates: List[str] = []
    if "\n" in value or "\r" in value:
        for line in value.splitlines():
            line = line.strip()
            if len(line) >= MIN_PDF_SEARCH_LEN:
                candidates.append(line)

    normalized = re.sub(r"\s+", " ", value).strip()
    if len(normalized) >= MIN_PDF_SEARCH_LEN and normalized not in candidates:
        candidates.append(normalized)

    return candidates


def redact_pdf(content: bytes, items: List[Dict[str, Any]], mask: str = MASK) -> bytes:
    """Apply real PDF redactions so selected values are removed, not just covered."""
    try:
        import pymupdf
    except Exception as exc:
        raise ValueError("PDF redaction support is not installed on the server (pymupdf).") from exc

    try:
        doc = pymupdf.open(stream=content, filetype="pdf")
    except Exception as exc:
        raise ValueError("Unable to read this PDF for redaction.") from exc

    if doc.needs_pass:
        doc.close()
        raise ValueError("Password-protected PDFs cannot be redacted.")

    values: List[str] = []
    seen = set()
    for item in items:
        for candidate in _pdf_search_values(str(item.get("value") or "")):
            if candidate not in seen:
                seen.add(candidate)
                values.append(candidate)

    try:
        for page in doc:
            rects_seen = set()
            for value in values:
                for rect in page.search_for(value):
                    key = (round(rect.x0, 2), round(rect.y0, 2), round(rect.x1, 2), round(rect.y1, 2))
                    if key in rects_seen:
                        continue
                    rects_seen.add(key)
                    page.add_redact_annot(rect, fill=(0, 0, 0))
            page.apply_redactions()

        out = io.BytesIO()
        doc.save(out, garbage=4, deflate=True, clean=True)
    except Exception as exc:
        raise ValueError("Unable to redact this PDF.") from exc
    finally:
        doc.close()

    return out.getvalue()


def redact_file(
    filename: str,
    content: bytes,
    items: List[Dict[str, Any]],
    mask: str = MASK,
) -> Tuple[bytes, str, str]:
    """Return (redacted_bytes, media_type, download_filename)."""
    ext = os.path.splitext((filename or "document.txt").lower())[1]
    if ext not in extraction.SUPPORTED_EXTENSIONS:
        raise ValueError("Unsupported file format. Supported: PDF, DOCX, TXT, CSV.")

    if ext in {".txt", ".csv"}:
        text, _ = extraction.extract_document(filename, content)
        redacted = redact_text(text, items, mask)
        data = redacted.encode("utf-8")
    elif ext == ".docx":
        data = redact_docx(content, items, mask)
    elif ext == ".pdf":
        data = redact_pdf(content, items, mask)
    else:
        raise ValueError("Unsupported file format.")

    base = os.path.splitext(filename or "document")[0] or "document"
    out_name = f"{base}_redacted{ext}"
    return data, MEDIA_TYPES[ext], out_name
