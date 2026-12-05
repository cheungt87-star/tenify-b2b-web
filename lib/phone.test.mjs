import assert from "node:assert/strict";
import { describe, it } from "node:test";
const {
  DEFAULT_DIAL_CODE,
  normalizeNationalNumber,
  isValidNationalNumber,
  toE164,
} = await import("./phone.ts");

describe("phone E.164", () => {
  it("strips spaces, dashes, parentheses and leading zeros", () => {
    assert.equal(normalizeNationalNumber("050 123 4567"), "501234567");
    assert.equal(normalizeNationalNumber("(050)-123-4567"), "501234567");
    assert.equal(normalizeNationalNumber("001234"), "1234");
  });

  it("accepts 6–12 national digits", () => {
    assert.equal(isValidNationalNumber("123456"), true);
    assert.equal(isValidNationalNumber("123456789012"), true);
    assert.equal(isValidNationalNumber("12345"), false);
    assert.equal(isValidNationalNumber("1234567890123"), false);
  });

  it("builds E.164 from dial + national", () => {
    assert.equal(toE164(DEFAULT_DIAL_CODE, "50 123 4567"), "+971501234567");
    assert.equal(toE164("+44", "07123 456789"), "+447123456789");
  });

  it("rejects unknown dial codes and bad national numbers", () => {
    assert.equal(toE164("+999", "501234567"), null);
    assert.equal(toE164("+971", "123"), null);
  });
});
