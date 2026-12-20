from typing import Optional, List
import base64
from database import load_docs, save_docs
from models import make_document, utcnow_iso

def create_document(ciphertext_b64: str, nonce_b64: str, content_type: str = "text/plain") -> dict:
    docs = load_docs()
    doc = make_document(ciphertext_b64, nonce_b64, content_type)
    doc["byte_length"] = len(base64.b64decode(ciphertext_b64))
    docs[doc["id"]] = doc
    save_docs(docs)
    return doc

def get_document(doc_id: str) -> Optional[dict]:
    return load_docs().get(doc_id)

def list_documents(limit: int = 100, offset: int = 0) -> List[dict]:
    docs = list(load_docs().values())
    docs.sort(key=lambda d: d["created_at"], reverse=True)
    return docs[offset:offset + limit]

def update_document(doc_id: str, ciphertext_b64: str, nonce_b64: str) -> Optional[dict]:
    docs = load_docs()
    if doc_id not in docs:
        return None
    docs[doc_id]["ciphertext_b64"] = ciphertext_b64
    docs[doc_id]["nonce_b64"] = nonce_b64
    docs[doc_id]["byte_length"] = len(base64.b64decode(ciphertext_b64))
    docs[doc_id]["updated_at"] = utcnow_iso()
    save_docs(docs)
    return docs[doc_id]

def delete_document(doc_id: str) -> bool:
    docs = load_docs()
    if doc_id not in docs:
        return False
    del docs[doc_id]
    save_docs(docs)
    return True