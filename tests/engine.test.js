import assert from "node:assert/strict";
import { detect, countByType, redact, summarize } from "../src/utils/engine.js";

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log("PASS ", name); }
  catch (e) { console.log("FAIL ", name, "\n     ", e.message); process.exitCode = 1; }
}
const ids = (d) => d.map((x) => x.id);

test("ek email aur ek phone milte hain", () => {
  const d = detect("Mail priya@gmail.com ya call 98765 43210");
  assert.deepEqual(d.map((x) => x.type), ["email", "phone"]);
  assert.equal(d[0].text, "priya@gmail.com");
  assert.equal(d[1].text, "98765 43210");
});

test("positions sahi hain (start/end)", () => {
  const t = "Hi a@b.com bye";
  const [d] = detect(t);
  assert.equal(t.slice(d.start, d.end), "a@b.com");
});

test("same email 3 baar: teeno alag detection", () => {
  const d = detect("a@b.com, a@b.com aur a@b.com");
  assert.equal(d.length, 3);
  assert.equal(new Set(ids(d)).size, 3);
});

test("3 me se sirf 1 select: baaki 2 waise hi", () => {
  const t = "a@b.com, a@b.com aur a@b.com";
  const d = detect(t);
  const out = redact(t, d, [d[1].id]);
  assert.equal(out, "a@b.com, [REDACTED] aur a@b.com");
});

test("phone ke alag formats", () => {
  const samples = ["+91 98765 43210", "9876543210", "98765-43210", "(415) 555-0132", "+1 (415) 555-0132"];
  for (const s of samples) {
    const d = detect("Call " + s + " now");
    assert.equal(d.length, 1, s);
    assert.equal(d[0].text, s, s);
  }
});

test("date, saal, pin code phone nahi maane jaate", () => {
  const d = detect("Date 2024-01-15, saal 2026, pin 410206, price 1,500 rupees");
  assert.equal(d.length, 0);
});

test("email aur phone bilkul paas paas", () => {
  const d = detect("a@b.com 9876543210");
  assert.deepEqual(d.map((x) => x.type), ["email", "phone"]);
});

test("email text ke bilkul start aur end par", () => {
  const t = "a@b.com middle c@d.org";
  const d = detect(t);
  assert.equal(d.length, 2);
  assert.equal(redact(t, d, ids(d)), "[REDACTED] middle [REDACTED]");
});

test("khaali text, bina match, non-string", () => {
  assert.deepEqual(detect(""), []);
  assert.deepEqual(detect("kuch nahi yahan"), []);
  assert.deepEqual(detect(null), []);
});

test("poora text hi ek email hai", () => {
  const t = "a@b.com";
  const d = detect(t);
  assert.equal(redact(t, d, ids(d)), "[REDACTED]");
});

test("kuch select nahi: text bilkul same", () => {
  const t = "a@b.com 9876543210";
  assert.equal(redact(t, detect(t), []), t);
});

test("sab select: koi selected cheez bachi nahi", () => {
  const t = "x@y.in aur 98765 43210 aur p@q.com";
  const d = detect(t);
  const out = redact(t, d, ids(d));
  for (const item of d) assert.ok(!out.includes(item.text), item.text);
});

test("input text badalta nahi (immutable)", () => {
  const t = "a@b.com";
  const copy = t;
  redact(t, detect(t), [1]);
  assert.equal(t, copy);
});

test("Aadhaar phone nahi, ID maana jaata hai (overlap)", () => {
  const d = detect("ID 1234 5678 9012 hai");
  assert.equal(d.length, 1);
  assert.equal(d[0].type, "id");
});

test("email ke andar ke digits phone nahi bante", () => {
  const d = detect("mail 9876543210@gmail.com");
  assert.equal(d.length, 1);
  assert.equal(d[0].type, "email");
});

test("custom keyword (case-insensitive, special chars)", () => {
  const t = "Project Falcon aur dr. rao";
  const d = detect(t, { keywords: ["project falcon", "Dr. Rao"] });
  assert.equal(d.length, 2);
});

test("countByType", () => {
  const d = detect("a@b.com c@d.com 9876543210");
  assert.deepEqual(countByType(d), { email: 2, phone: 1 });
});

test("typed labels mode", () => {
  const t = "a@b.com 9876543210";
  const d = detect(t);
  assert.equal(redact(t, d, ids(d), "typed"), "[EMAIL] [PHONE]");
});

test("summarize", () => {
  const d = detect("a@b.com c@d.com 9876543210");
  assert.deepEqual(summarize(d, [1, 3]), { total: 2, byType: { email: 1, phone: 1 } });
});

test("ids unique aur position se sorted", () => {
  const d = detect("9876543210 a@b.com c@d.com");
  assert.deepEqual(ids(d), [1, 2, 3]);
  assert.ok(d.every((x, i) => i === 0 || d[i - 1].start < x.start));
});

console.log(`\n${passed} tests passed`);
