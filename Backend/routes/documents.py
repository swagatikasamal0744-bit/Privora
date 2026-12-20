from fastapi import APIRouter, HTTPException, status, Query
from typing import List

from schemas import (
    EncryptedDocCreate,
    EncryptedDocUpdate,
    EncryptedDocOut,
    EncryptedDocMeta,
    MessageResponse,
    DetectRequest,
    DetectResponse,
)
from services import storage, detection

router = APIRouter(prefix="/api/documents", tags=["documents"])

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

@router.post("/detect", response_model=DetectResponse)
def detect_sensitive(payload: DetectRequest):
    return DetectResponse(**detection.detect_all(payload.text))