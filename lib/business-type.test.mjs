import assert from "node:assert/strict";
import { describe, it } from "node:test";
const { validateBusinessType, isBusinessType } = await import("./business-type.ts");

describe("business type", () => {
  it("accepts known types", () => {
    assert.equal(isBusinessType("property_management"), true);
    assert.equal(validateBusinessType("real_estate_agency", ""), null);
  });

  it("requires a description for Other", () => {
    assert.match(validateBusinessType("other", "") ?? "", /briefly/i);
    assert.equal(validateBusinessType("other", "Serviced apartments"), null);
  });
});
