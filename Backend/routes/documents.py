import json
import os
from typing import List

from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import Response
from pydantic import ValidationError

from schemas import (
    DetectRequest,
    DetectResponse,
    DetectedItem,
    EncryptedDocCreate,
    EncryptedDocMeta,
    EncryptedDocOut,
    EncryptedDocUpdate,
    ExtractResponse,
    MessageResponse,
    RedactRequest,
    RedactResponse,
)
from services import detection, extraction, redaction, storage

router = APIRouter(prefix="/api/documents", tags=["documents"])

MAX_UPLOAD_BYTES = 20 * 1024 * 1024  # 20 MB
MAX_TEXT_CHARS = 200_000


def _header_filename(name: str) -> str:
    return (
        os.path.basename(name or "document")
        .replace('"', "_")
        .replace("\r", "")
        .replace("\n", "")
    )


def _read_upload(file: UploadFile) -> bytes:
    content = file.file.read(MAX_UPLOAD_BYTES + 1)
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 20 MB.")
    return content


def _parse_items(items_json: str) -> List[DetectedItem]:
    try:
        raw = json.loads(items_json)
    except Exception:
        raise HTTPException(status_code=400, detail="items must be a JSON array.")
    if not isinstance(raw, list):
        raise HTTPException(status_code=400, detail="items must be a JSON array.")
    try:
        return [DetectedItem.model_validate(item) for item in raw]
    except ValidationError:
        raise HTTPException(status_code=400, detail="Invalid detection items.")


@router.post("/extract", response_model=ExtractResponse)
async def extract_document(file: UploadFile = File(...)):
    filename = file.filename or "document.txt"
    ext = os.path.splitext(filename.lower())[1]
    if ext not in extraction.SUPPORTED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Supported: PDF, DOCX, TXT, CSV.",
        )
    content = _read_upload(file)
    try:
        text, content_type = extraction.extract_document(filename, content)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    truncated = len(text) > MAX_TEXT_CHARS
    if truncated:
        text = text[:MAX_TEXT_CHARS]

    return ExtractResponse(
        filename=filename,
        content_type=content_type,
        text=text,
        char_count=len(text),
        truncated=truncated,
    )


@router.post("/redact/upload")
async def redact_upload(
    file: UploadFile = File(...),
    items_json: str = Form(...),
):
    """Redact the original uploaded file and return it in the same format.

    The file is processed in memory only; original unencrypted documents are
    never written to disk or stored.
    """
    filename = file.filename or "document.txt"
    ext = os.path.splitext(filename.lower())[1]
    if ext not in extraction.SUPPORTED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Supported: PDF, DOCX, TXT, CSV.",
        )
    content = _read_upload(file)
    items = [item.model_dump() for item in _parse_items(items_json)]

    try:
        data, media_type, out_name = redaction.redact_file(filename, content, items)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    headers = {
        "Content-Disposition": f'attachment; filename="{_header_filename(out_name)}"'
    }
    return Response(content=data, media_type=media_type, headers=headers)


@router.post("/detect", response_model=DetectResponse)
def detect_sensitive(payload: DetectRequest):
    # Do NOT log payload.text (sensitive).
    return DetectResponse(**detection.detect_all(payload.text))


@router.post("/redact", response_model=RedactResponse)
def redact_document(payload: RedactRequest):
    # Do NOT log payload.text or item values (sensitive).
    text = payload.text or ""
    items = [item.model_dump() for item in payload.items]
    redacted = detection.redact_text(text, items, mask=redaction.MASK)
    filename = payload.filename or "document.txt"
    base = os.path.splitext(filename)[0] or "document"
    out_name = f"{base}_redacted.txt"
    return RedactResponse(
        filename=out_name,
        content_type="text/plain; charset=utf-8",
        redacted_text=redacted,
        redaction_count=len(items),
    )


@router.post("/redact/download")
def redact_document_download(payload: RedactRequest):
    """Return redacted pasted text as a downloadable TXT file."""
    text = payload.text or ""
    items = [item.model_dump() for item in payload.items]
    redacted = detection.redact_text(text, items, mask=redaction.MASK)
    filename = payload.filename or "document.txt"
    base = os.path.splitext(filename)[0] or "document"
    out_name = f"{base}_redacted.txt"
    headers = {
        "Content-Disposition": f'attachment; filename="{_header_filename(out_name)}"'
    }
    return Response(
        content=redacted.encode("utf-8"),
        media_type="text/plain; charset=utf-8",
        headers=headers,
    )


@router.post("", response_model=EncryptedDocOut, status_code=status.HTTP_201_CREATED)
def create_encrypted_document(payload: EncryptedDocCreate):
    return storage.create_document(
        ciphertext_b64=payload.ciphertext_b64,
        nonce_b64=payload.nonce_b64,
        content_type=payload.content_type,
    )


@router.get("", response_model=List[EncryptedDocMeta])
def list_encrypted_documents(
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
):
    return storage.list_documents(limit=limit, offset=offset)


@router.get("/{doc_id}", response_model=EncryptedDocOut)
def get_encrypted_document(doc_id: str):
    doc = storage.get_document(doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail=f"Document '{doc_id}' not found")
    return doc


@router.put("/{doc_id}", response_model=EncryptedDocOut)
def update_encrypted_document(doc_id: str, payload: EncryptedDocUpdate):
    doc = storage.update_document(
        doc_id=doc_id,
        ciphertext_b64=payload.ciphertext_b64,
        nonce_b64=payload.nonce_b64,
    )
    if not doc:
        raise HTTPException(status_code=404, detail=f"Document '{doc_id}' not found")
    return doc


@router.delete("/{doc_id}", response_model=MessageResponse)
def delete_encrypted_document(doc_id: str):
    if not storage.delete_document(doc_id):
        raise HTTPException(status_code=404, detail=f"Document '{doc_id}' not found")
    return MessageResponse(message="Document deleted", detail=doc_id)
