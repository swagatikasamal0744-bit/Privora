const API_BASE = import.meta.env.VITE_API_BASE || "";

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {}),
    },
    ...options,
  });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      detail = data?.detail || detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }
  return res;
}

export async function detectSensitiveInfoApi(text) {
  const res = await apiFetch("/api/documents/detect", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
  return res.json();
}

export async function redactDocumentApi({ text, items, filename }) {
  const res = await apiFetch("/api/documents/redact", {
    method: "POST",
    body: JSON.stringify({ text, items, filename, output_format: "txt" }),
  });
  return res.json();
}

async function downloadFromResponse(res, fallbackName) {
  const disposition = res.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="([^"]+)"/i);
  return {
    blob: await res.blob(),
    downloadName: match ? match[1] : fallbackName,
  };
}

export async function redactDocumentDownloadApi({ text, items, filename }) {
  const res = await apiFetch("/api/documents/redact/download", {
    method: "POST",
    body: JSON.stringify({ text, items, filename, output_format: "txt" }),
  });
  return await downloadFromResponse(res, "redacted.txt");
}

export async function redactFileDownloadApi({ file, items, filename }) {
  const form = new FormData();
  form.append("file", file);
  form.append("items_json", JSON.stringify(items));
  const res = await apiFetch("/api/documents/redact/upload", {
    method: "POST",
    body: form,
  });
  return await downloadFromResponse(res, filename || "redacted.txt");
}

export async function extractDocumentApi(file) {
  const form = new FormData();
  form.append("file", file);
  const res = await apiFetch("/api/documents/extract", {
    method: "POST",
    body: form,
  });
  return res.json();
}

export async function healthApi() {
  const res = await apiFetch("/api/health");
  return res.json();
}
