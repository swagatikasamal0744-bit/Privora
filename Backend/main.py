from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from routes import documents

app = FastAPI(
    title="PrivacyShield",
    version="1.0.0",
    description="SQLAlchemy-free encrypted document storage backend.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health", tags=["health"])
def health():
    return {"status": "ok", "app": "PrivacyShield", "version": "1.0.0"}

app.include_router(documents.router)

@app.exception_handler(ValueError)
def value_error_handler(request, exc):
    return JSONResponse(status_code=400, content={"detail": str(exc)})