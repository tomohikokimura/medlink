import { describe, expect, it } from "vitest";
import { formatSalaryRange, formatStatusLabel } from "./format";

describe("formatSalaryRange", () => {
  it("formats annual JPY million ranges cleanly", () => {
    expect(formatSalaryRange(5_400_000, 6_800_000)).toBe("¥5.4M – ¥6.8M / yr");
    expect(formatSalaryRange(15_000_000, 20_000_000)).toBe("¥15M – ¥20M / yr");
  });

  it("handles open-ended and negotiable ranges", () => {
    expect(formatSalaryRange(5_000_000, null)).toBe("¥5M+ / yr");
    expect(formatSalaryRange(null, 4_500_000)).toBe("Up to ¥4.5M / yr");
    expect(formatSalaryRange(null, null)).toBe("Negotiable");
  });
});

describe("formatStatusLabel", () => {
  it("title-cases snake_case statuses", () => {
    expect(formatStatusLabel("full_time")).toBe("Full Time");
    expect(formatStatusLabel("interview")).toBe("Interview");
  });
});
