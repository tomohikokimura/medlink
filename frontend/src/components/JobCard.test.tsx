import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "@/context/I18nContext";
import type { JobPosting } from "@/types/models";
import { JobCard } from "./JobCard";

const sampleJob: JobPosting = {
  id: 42,
  title: "ICU・急性期病棟 看護師（看護配置7対1）",
  status: "published",
  employment_type: "full_time",
  employment_type_label: "正職員",
  salary_min: 5_400_000,
  salary_max: 6_800_000,
  salary_unit: "annual",
  prefecture: "Tokyo",
  prefecture_label: "東京都",
  city: "港区",
  nearest_station: "御成門駅 徒歩3分",
  description: "急性期ICU病棟での看護業務です。",
  requirements: "正看護師免許",
  working_hours: "08:30〜17:00",
  holidays: "年間休日124日",
  benefits: "住宅手当あり",
  feature_tags: ["near_station", "housing_allowance"],
  feature_tag_labels: ["駅徒歩5分以内", "住宅手当・寮あり"],
  views_count: 100,
  applications_count: 4,
  published_at: "2026-12-01T00:00:00Z",
  created_at: "2026-12-01T00:00:00Z",
  occupation: { id: 2, slug: "nurse", name: "看護師", category: "medical" },
  facility: {
    id: 1,
    name: "港区総合医療センター",
    facility_type: "hospital",
    facility_type_label: "総合病院・急性期病院",
    prefecture: "Tokyo",
    prefecture_label: "東京都",
    city: "港区",
    verified: true,
  },
  match_score: 95,
  match_reasons: ["ご希望の職種に一致"],
  saved: false,
  applied: false,
};

describe("JobCard", () => {
  it("renders title, facility, Japanese 万円 salary, match score, and feature tags by default", () => {
    render(
      <I18nProvider>
        <MemoryRouter>
          <JobCard job={sampleJob} />
        </MemoryRouter>
      </I18nProvider>
    );

    expect(screen.getByText("ICU・急性期病棟 看護師（看護配置7対1）")).toBeInTheDocument();
    expect(screen.getByText("港区総合医療センター")).toBeInTheDocument();
    expect(screen.getByText("年収 540万〜680万円")).toBeInTheDocument();
    expect(screen.getByText("マッチ度 95%")).toBeInTheDocument();
    expect(screen.getByText("住宅手当・寮あり")).toBeInTheDocument();
  });
});
