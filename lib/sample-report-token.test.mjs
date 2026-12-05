import assert from "node:assert/strict";
import { describe, it } from "node:test";
process.env.SAMPLE_REPORT_SECRET = "test-secret";
const { createSampleToken, verifySampleToken, SAMPLE_COOKIE_MAX_AGE } = await import("./sample-report-token.ts");

describe("sample report token", () => {
  it("accepts a fresh token", () => {
    assert.equal(verifySampleToken(createSampleToken()), true);
  });
  it("rejects missing, malformed and tampered tokens", () => {
    assert.equal(verifySampleToken(undefined), false);
    assert.equal(verifySampleToken("abc"), false);
    const t = createSampleToken();
    const [exp, sig] = t.split(".");
    assert.equal(verifySampleToken(`${Number(exp) + 1000}.${sig}`), false);
    const flipped = `${exp}.${sig.startsWith("a") ? "b" : "a"}${sig.slice(1)}`;
    assert.equal(verifySampleToken(flipped), false);
  });
  it("rejects an expired token", () => {
    const old = Date.now() - (SAMPLE_COOKIE_MAX_AGE + 5) * 1000;
    assert.equal(verifySampleToken(createSampleToken(old)), false);
  });
});
