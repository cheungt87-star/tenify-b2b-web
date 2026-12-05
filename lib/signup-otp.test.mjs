import assert from "node:assert/strict";
import { describe, it } from "node:test";
const {
  generateSignupOtp,
  hashSignupOtp,
  otpHashesMatch,
  isValidOtpShape,
  SIGNUP_OTP_LENGTH,
} = await import("./signup-otp.ts");

describe("signup OTP", () => {
  it("generates a fixed-length numeric code", () => {
    for (let i = 0; i < 20; i++) {
      const code = generateSignupOtp();
      assert.equal(code.length, SIGNUP_OTP_LENGTH);
      assert.equal(isValidOtpShape(code), true);
    }
  });

  it("hashes and compares codes timing-safe", () => {
    const code = "123456";
    const hash = hashSignupOtp(code);
    assert.equal(otpHashesMatch(hash, hashSignupOtp(code)), true);
    assert.equal(otpHashesMatch(hash, hashSignupOtp("000000")), false);
  });

  it("rejects non-digit or wrong-length shapes", () => {
    assert.equal(isValidOtpShape("12345"), false);
    assert.equal(isValidOtpShape("1234567"), false);
    assert.equal(isValidOtpShape("12ab56"), false);
  });
});
