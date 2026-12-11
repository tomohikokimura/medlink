require "rails_helper"

RSpec.describe JobSearchService do
  let!(:nurse_occ) { create(:occupation, slug: "nurse", name: "Registered Nurse", category: "medical") }
  let!(:doctor_occ) { create(:occupation, slug: "physician", name: "Physician", category: "medical") }
  let!(:tokyo_hospital) { create(:facility, prefecture: "Tokyo", facility_type: "hospital") }
  let!(:osaka_clinic) { create(:facility, prefecture: "Osaka", facility_type: "clinic") }

  let!(:icu_nurse_job) do
    create(:job_posting,
           facility: tokyo_hospital,
           occupation: nurse_occ,
           title: "ICU Nurse Tokyo",
           prefecture: "Tokyo",
           employment_type: "full_time",
           salary_min: 5_500_000,
           salary_max: 6_800_000,
           feature_tags: %w[near_station childcare_support])
  end

  let!(:osaka_md_job) do
    create(:job_posting,
           facility: osaka_clinic,
           occupation: doctor_occ,
           title: "Internal Medicine Physician",
           prefecture: "Osaka",
           employment_type: "part_time",
           salary_min: 12_000_000,
           salary_max: 16_000_000,
           feature_tags: %w[weekends_off high_salary])
  end

  let!(:draft_job) do
    create(:job_posting, facility: tokyo_hospital, occupation: nurse_occ, status: "draft", title: "Hidden Draft")
  end

  it "excludes draft jobs and filters by occupation, prefecture, tags, and keyword" do
    all_published = described_class.call({})
    expect(all_published.records.map(&:id)).to contain_exactly(icu_nurse_job.id, osaka_md_job.id)

    nurse_tokyo = described_class.call(occupation: "nurse", prefecture: "Tokyo", tags: [ "childcare_support" ])
    expect(nurse_tokyo.records).to eq([ icu_nurse_job ])

    high_sal = described_class.call(min_salary: 10_000_000, q: "Internal")
    expect(high_sal.records).to eq([ osaka_md_job ])
  end
end
