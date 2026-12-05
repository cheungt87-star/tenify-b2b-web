import assert from "node:assert/strict";
import { describe, it } from "node:test";

process.env.SIGNUP_PROOF_SECRET = "test-signup-proof-secret";
const {
  createSignupProof,
  verifySignupProof,
  SIGNUP_PROOF_TTL_MS,
} = await import("./signup-proof.ts");

describe("signup proof", () => {
  it("mints a proof that verifies for the same email", () => {
    const proof = createSignupProof("Admin@Company.com");
    assert.equal(verifySignupProof(proof, "admin@company.com"), "admin@company.com");
    assert.equal(verifySignupProof(proof, "Admin@Company.com"), "admin@company.com");
  });

  it("rejects missing, malformed, wrong-email and tampered proofs", () => {
    assert.equal(verifySignupProof(undefined, "a@b.co"), null);
    assert.equal(verifySignupProof("abc", "a@b.co"), null);
    assert.equal(verifySignupProof(createSignupProof("a@b.co")), null);
    const proof = createSignupProof("a@b.co");
    const [exp, sig] = proof.split(".");
    assert.equal(verifySignupProof(`${Number(exp) + 1}.${sig}`, "a@b.co"), null);
    const flipped = `${exp}.${sig.startsWith("a") ? "b" : "a"}${sig.slice(1)}`;
    assert.equal(verifySignupProof(flipped, "a@b.co"), null);
    assert.equal(verifySignupProof(proof, "other@b.co"), null);
  });

  it("rejects an expired proof", () => {
    const old = Date.now() - (SIGNUP_PROOF_TTL_MS + 5_000);
    assert.equal(verifySignupProof(createSignupProof("a@b.co", old), "a@b.co"), null);
  });
});

describe("unverified create rejection", () => {
  it("treats a missing proof as unverified (signup gate)", () => {
    // Mirrors app/api/b2b/signup/route.ts: create requires verifySignupProof(proof, email).
    assert.equal(verifySignupProof("", "user@company.com"), null);
    assert.equal(verifySignupProof(undefined, "user@company.com"), null);
  });
});
