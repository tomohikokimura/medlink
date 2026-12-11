import { describe, expect, it } from "vitest";
import { formatSalaryRange, formatStatusLabel } from "./format";

describe("formatSalaryRange", () => {
  it("formats annual JPY ranges in Japanese 万円 by default", () => {
    expect(formatSalaryRange(5_400_000, 6_800_000)).toBe("年収 540万〜680万円");
    expect(formatSalaryRange(15_000_000, 20_000_000, "ja")).toBe("年収 1,500万〜2,000万円");
    expect(formatSalaryRange(5_000_000, null, "ja")).toBe("年収 500万円〜");
    expect(formatSalaryRange(null, null, "ja")).toBe("応相談");
  });

  it("formats annual JPY million ranges cleanly in English", () => {
    expect(formatSalaryRange(5_400_000, 6_800_000, "en")).toBe("¥5.4M – ¥6.8M / yr");
    expect(formatSalaryRange(15_000_000, 20_000_000, "en")).toBe("¥15M – ¥20M / yr");
    expect(formatSalaryRange(5_000_000, null, "en")).toBe("¥5M+ / yr");
    expect(formatSalaryRange(null, 4_500_000, "en")).toBe("Up to ¥4.5M / yr");
    expect(formatSalaryRange(null, null, "en")).toBe("Negotiable");
  });
});

describe("formatStatusLabel", () => {
  it("title-cases snake_case statuses", () => {
    expect(formatStatusLabel("full_time")).toBe("Full Time");
    expect(formatStatusLabel("interview")).toBe("Interview");
  });
});
