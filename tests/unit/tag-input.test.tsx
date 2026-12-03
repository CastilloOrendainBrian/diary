import { describe, expect, it } from "vitest";
import { applySuggestion, currentFragment } from "../../src/client/components/TagInput";

describe("tag input helpers", () => {
  it("uses the text after the last comma as the tag being typed", () => {
    expect(currentFragment("")).toBe("");
    expect(currentFragment("casa")).toBe("casa");
    expect(currentFragment("casa, tra")).toBe("tra");
    expect(currentFragment("casa,  ")).toBe("");
  });

  it("replaces only the tag being typed and starts the next one", () => {
    expect(applySuggestion("", "trabajo")).toBe("trabajo, ");
    expect(applySuggestion("casa", "trabajo")).toBe("trabajo, ");
    expect(applySuggestion("casa, tra", "trabajo")).toBe("casa, trabajo, ");
    expect(applySuggestion("casa, ", "viajes")).toBe("casa, viajes, ");
  });
});
