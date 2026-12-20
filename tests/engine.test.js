// Run with: node tests/engine.test.js  (Node 18+)
import assert from "node:assert/strict";
import { detect, countByType, redact, summarize } from "../src/utils/engine.js";

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log("PASS ", name);
  } catch (e) {
    console.log("FAIL ", name, "\n     ", e.message);
    process.exitCode = 1;
  }
}
const ids = (d) => d.map((x) => x.id);

test("detects one email and one phone number", () => {
  const d = detect("Mail priya@gmail.com or call 98765 43210");
  assert.deepEqual(d.map((x) => x.type), ["email", "phone"]);
  assert.equal(d[0].text, "priya@gmail.com");
  assert.equal(d[1].text, "98765 43210");
});

test("start and end positions are correct", () => {
  const t = "Hi a@b.com bye";
  const [d] = detect(t);
  assert.equal(t.slice(d.start, d.end), "a@b.com");
});

test("same email repeated 3 times gives 3 separate detections", () => {
  const d = detect("a@b.com, a@b.com and a@b.com");
  assert.equal(d.length, 3);
  assert.equal(new Set(ids(d)).size, 3);
});

test("only the selected one of 3 repeated emails is redacted", () => {
  const t = "a@b.com, a@b.com and a@b.com";
  const d = detect(t);
  const out = redact(t, d, [d[1].id]);
  assert.equal(out, "a@b.com, [REDACTED] and a@b.com");
});

test("different phone number formats", () => {
  const samples = ["+91 98765 43210", "9876543210", "98765-43210", "(415) 555-0132", "+1 (415) 555-0132"];
  for (const s of samples) {
    const d = detect("Call " + s + " now");
    assert.equal(d.length, 1, s);
    assert.equal(d[0].text, s, s);
  }
});

test("dates, years, PIN codes and prices are not phone numbers", () => {
  const d = detect("Date 2024-01-15, year 2026, pin 410206, price 1,500 rupees");
  assert.equal(d.length, 0);
});

test("email and phone right next to each other", () => {
  const d = detect("a@b.com 9876543210");
  assert.deepEqual(d.map((x) => x.type), ["email", "phone"]);
});

test("emails at the very start and end of the text", () => {
  const t = "a@b.com middle c@d.org";
  const d = detect(t);
  assert.equal(d.length, 2);
  assert.equal(redact(t, d, ids(d)), "[REDACTED] middle [REDACTED]");
});

test("empty text, no matches and non-string input", () => {
  assert.deepEqual(detect(""), []);
  assert.deepEqual(detect("nothing to find here"), []);
  assert.deepEqual(detect(null), []);
});

test("the whole text is a single email", () => {
  const t = "a@b.com";
  const d = detect(t);
  assert.equal(redact(t, d, ids(d)), "[REDACTED]");
});

test("nothing selected leaves the text unchanged", () => {
  const t = "a@b.com 9876543210";
  assert.equal(redact(t, detect(t), []), t);
});

test("everything selected leaves no selected item in the output", () => {
  const t = "x@y.in and 98765 43210 and p@q.com";
  const d = detect(t);
  const out = redact(t, d, ids(d));
  for (const item of d) assert.ok(!out.includes(item.text), item.text);
});

test("redact does not modify the input text", () => {
  const t = "a@b.com";
  const copy = t;
  redact(t, detect(t), [1]);
  assert.equal(t, copy);
});

test("an Aadhaar number is an ID, not a phone number (overlap)", () => {
  const d = detect("ID 1234 5678 9012 here");
  assert.equal(d.length, 1);
  assert.equal(d[0].type, "id");
});

test("digits inside an email do not become a phone number", () => {
  const d = detect("mail 9876543210@gmail.com");
  assert.equal(d.length, 1);
  assert.equal(d[0].type, "email");
});

test("custom keywords (case-insensitive, special characters)", () => {
  const t = "Project Falcon and dr. rao";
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

test("ids are unique and sorted by position", () => {
  const d = detect("9876543210 a@b.com c@d.com");
  assert.deepEqual(ids(d), [1, 2, 3]);
  assert.ok(d.every((x, i) => i === 0 || d[i - 1].start < x.start));
});

console.log(`\n${passed} tests passed`);
