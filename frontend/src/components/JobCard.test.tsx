import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import type { JobPosting } from "@/types/models";
import { JobCard } from "./JobCard";

const sampleJob: JobPosting = {
  id: 42,
  title: "ICU Registered Nurse (7:1 Staffing)",
  status: "published",
  employment_type: "full_time",
  employment_type_label: "Full-Time",
  salary_min: 5_400_000,
  salary_max: 6_800_000,
  salary_unit: "annual",
  prefecture: "Tokyo",
  city: "Minato-ku",
  nearest_station: "Onarimon Station (3 min walk)",
  description: "Acute ICU ward nursing opportunity.",
  requirements: "RN License",
  working_hours: "08:30-17:00",
  holidays: "124 days/year",
  benefits: "Housing subsidy",
  feature_tags: ["near_station", "housing_allowance"],
  feature_tag_labels: ["≤ 5 min from Station", "Housing Allowance"],
  views_count: 100,
  applications_count: 4,
  published_at: "2026-12-01T00:00:00Z",
  created_at: "2026-12-01T00:00:00Z",
  occupation: { id: 2, slug: "nurse", name: "Registered Nurse (RN)", category: "medical" },
  facility: {
    id: 1,
    name: "Minato General Medical Center",
    facility_type: "hospital",
    facility_type_label: "General / Acute Hospital",
    prefecture: "Tokyo",
    city: "Minato-ku",
    verified: true,
  },
  match_score: 95,
  match_reasons: ["Matches your primary profession"],
  saved: false,
  applied: false,
};

describe("JobCard", () => {
  it("renders title, facility, salary, match score, and feature tags", () => {
    render(
      <MemoryRouter>
        <JobCard job={sampleJob} />
      </MemoryRouter>
    );

    expect(screen.getByText("ICU Registered Nurse (7:1 Staffing)")).toBeInTheDocument();
    expect(screen.getByText("Minato General Medical Center")).toBeInTheDocument();
    expect(screen.getByText("¥5.4M – ¥6.8M / yr")).toBeInTheDocument();
    expect(screen.getByText("95% Match")).toBeInTheDocument();
    expect(screen.getByText("Housing Allowance")).toBeInTheDocument();
  });
});
