require "rails_helper"

RSpec.describe MatchScoringService do
  let(:nurse_occ) { create(:occupation, slug: "nurse", name: "Registered Nurse", category: "medical") }
  let(:pharm_occ) { create(:occupation, slug: "pharmacist", name: "Pharmacist", category: "pharmacy") }
  let(:seeker) { create(:user, role: "seeker") }
  let(:facility) { create(:facility, prefecture: "Tokyo") }

  before do
    seeker.seeker_profile.update!(
      primary_occupation: nurse_occ,
      preferred_prefectures: %w[Tokyo Kanagawa],
      preferred_employment_types: %w[full_time],
      desired_salary_min: 5_500_000
    )
  end

  it "returns 100% score when occupation, prefecture, employment type, and salary all align" do
    job = create(:job_posting,
                 facility: facility,
                 occupation: nurse_occ,
                 prefecture: "Tokyo",
                 employment_type: "full_time",
                 salary_min: 5_200_000,
                 salary_max: 6_200_000)

    result = described_class.call(seeker_profile: seeker.seeker_profile, job_posting: job)

    expect(result.score).to eq(100)
    expect(result.reasons.length).to eq(4)
  end

  it "scores significantly lower when profession, region, and salary mismatch" do
    job = create(:job_posting,
                 facility: facility,
                 occupation: pharm_occ,
                 prefecture: "Osaka",
                 employment_type: "part_time",
                 salary_min: 2_500_000,
                 salary_max: 3_000_000)

    result = described_class.call(seeker_profile: seeker.seeker_profile, job_posting: job)

    expect(result.score).to eq(0)
    expect(result.reasons).to be_empty
  end
end
