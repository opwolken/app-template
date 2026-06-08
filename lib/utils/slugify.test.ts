import { describe, it, expect } from "vitest";
import { slugify } from "./slugify";

describe("slugify", () => {
  it("strips diacritics and lowercases", () => {
    expect(slugify("Crème Brûlée!")).toBe("creme-brulee");
  });

  it("collapses runs of non-alphanumerics to a single hyphen and trims", () => {
    expect(slugify("  Pasta   al  Pomodoro  ")).toBe("pasta-al-pomodoro");
  });

  it("caps the result at 80 characters", () => {
    expect(slugify("a".repeat(120)).length).toBeLessThanOrEqual(80);
  });
});
