from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator
import base64
import re

B64_RE = re.compile(r"^[A-Za-z0-9+/=\s]+$")


def _validate_b64(value: str, field_name: str) -> str:
    if not value or not B64_RE.match(value):
        raise ValueError(f"{field_name} must be valid base64")
    try:
        base64.b64decode(value, validate=True)
    except Exception:
        raise ValueError(f"{field_name} is not decodable base64")
    return value


class EncryptedDocCreate(BaseModel):
    ciphertext_b64: str = Field(..., description="Base64 AES-256-GCM ciphertext (tag appended)")
    nonce_b64: str = Field(..., description="Base64 12-byte nonce/IV")
    content_type: str = Field(default="text/plain", max_length=64)

    @field_validator("ciphertext_b64")
    @classmethod
    def v_cipher(cls, v):
        return _validate_b64(v, "ciphertext_b64")

    @field_validator("nonce_b64")
    @classmethod
    def v_nonce(cls, v):
        v = _validate_b64(v, "nonce_b64")
        raw = base64.b64decode(v)
        if len(raw) != 12:
            raise ValueError("nonce_b64 must decode to exactly 12 bytes (AES-GCM IV)")
        return v


class EncryptedDocUpdate(BaseModel):
    ciphertext_b64: str
    nonce_b64: str

    @field_validator("ciphertext_b64")
    @classmethod
    def v_cipher(cls, v):
        return _validate_b64(v, "ciphertext_b64")

    @field_validator("nonce_b64")
    @classmethod
    def v_nonce(cls, v):
        v = _validate_b64(v, "nonce_b64")
        raw = base64.b64decode(v)
        if len(raw) != 12:
            raise ValueError("nonce_b64 must decode to exactly 12 bytes (AES-GCM IV)")
        return v


class EncryptedDocOut(BaseModel):
    id: str
    ciphertext_b64: str
    nonce_b64: str
    content_type: str
    byte_length: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class EncryptedDocMeta(BaseModel):
    id: str
    content_type: str
    byte_length: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class MessageResponse(BaseModel):
    message: str
    detail: Optional[str] = None


class DetectRequest(BaseModel):
    text: str = Field(..., max_length=200_000)


class DetectedItem(BaseModel):
    type: str
    value: str
    start: int
    end: int


class DetectResponse(BaseModel):
    emails: List[DetectedItem]
    phones: List[DetectedItem]
    counts: dict