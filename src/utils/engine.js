const PATTERNS = {
  email: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g,
  id: /(?<![\w-])(?:\d{3}-\d{2}-\d{4}|\d{4}[ -]\d{4}[ -]\d{4}|[A-Z]{5}\d{4}[A-Z])(?![\w-])/g,
  phone: /(?<![\w@.])\+?\(?\d[\d\s().-]{7,17}\d(?![\w@])/g,
};

const PRIORITY = ["email", "id", "keyword", "phone"];

const TAGS = { email: "[EMAIL]", phone: "[PHONE]", id: "[ID]", keyword: "[KEYWORD]" };

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function detect(text, options = {}) {
  if (typeof text !== "string" || text.length === 0) return [];
  const found = [];

  for (const type of ["email", "id", "phone"]) {
    const re = new RegExp(PATTERNS[type].source, "g");
    for (const m of text.matchAll(re)) {
      const value = m[0];
      if (type === "phone") {
        const digits = value.replace(/\D/g, "").length;
        if (digits < 10 || digits > 15) continue;
      }
      found.push({ type, start: m.index, end: m.index + value.length, text: value });
    }
  }

  for (const kw of options.keywords || []) {
    const k = String(kw).trim();
    if (!k) continue;
    const re = new RegExp(escapeRegex(k), "gi");
    for (const m of text.matchAll(re)) {
      found.push({ type: "keyword", start: m.index, end: m.index + m[0].length, text: m[0] });
    }
  }

  found.sort(
    (a, b) => PRIORITY.indexOf(a.type) - PRIORITY.indexOf(b.type) || a.start - b.start
  );
  const kept = [];
  for (const f of found) {
    const clash = kept.some((k) => f.start < k.end && f.end > k.start);
    if (!clash) kept.push(f);
  }

  kept.sort((a, b) => a.start - b.start);
  return kept.map((d, i) => ({ id: i + 1, ...d }));
}

export function countByType(detections) {
  const counts = {};
  for (const d of detections) counts[d.type] = (counts[d.type] || 0) + 1;
  return counts;
}

export function redact(text, detections, selectedIds = [], mode = "label") {
  const selected = new Set(selectedIds);
  const chosen = detections
    .filter((d) => selected.has(d.id))
    .sort((a, b) => a.start - b.start);

  const parts = [];
  let pos = 0;
  for (const d of chosen) {
    const label = mode === "typed" ? TAGS[d.type] || "[REDACTED]" : "[REDACTED]";
    parts.push(text.slice(pos, d.start), label);
    pos = d.end;
  }
  parts.push(text.slice(pos));
  return parts.join("");
}

export function summarize(detections, selectedIds = []) {
  const selected = new Set(selectedIds);
  const chosen = detections.filter((d) => selected.has(d.id));
  return { total: chosen.length, byType: countByType(chosen) };
}
