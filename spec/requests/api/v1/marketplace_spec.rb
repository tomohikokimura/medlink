require "rails_helper"

RSpec.describe "API v1 Marketplace Flows", type: :request do
  let!(:nurse_occ) { create(:occupation, slug: "nurse", name: "Registered Nurse", category: "medical") }
  let!(:employer) { create(:user, :employer, email: "hr@hospital.jp") }
  let!(:facility) { create(:facility, user: employer, name: "Shiba Hospital", prefecture: "Tokyo") }
  let!(:job) { create(:job_posting, facility: facility, occupation: nurse_occ, title: "Ward RN", prefecture: "Tokyo") }
  let!(:seeker) { create(:user, role: "seeker", email: "rn@example.com", full_name: "Aoi Tanaka") }

  before do
    seeker.seeker_profile.update!(
      primary_occupation: nurse_occ,
      preferred_prefectures: [ "Tokyo" ],
      preferred_employment_types: [ "full_time" ],
      desired_salary_min: 5_000_000,
      scoutable: true
    )
  end

  def login_as(user)
    post "/api/v1/session", params: { email: user.email, password: "password123" }
    expect(response).to have_http_status(:ok)
  end

  describe "Public metadata & job search" do
    it "returns Japanese-localized metadata by default and supports X-Locale switching (en / jp / jn)" do
      get "/api/v1/meta"
      expect(response).to have_http_status(:ok)
      body = JSON.parse(response.body)
      expect(body["locale"]).to eq("ja")
      expect(body.dig("stats", "total_published_jobs")).to eq(1)
      expect(body["occupations"].first["slug"]).to eq("nurse")
      expect(body["occupations"].first["name"]).to eq("看護師")
      expect(body["prefectures"].first).to include("value" => "Tokyo", "label" => "東京都")

      get "/api/v1/meta", headers: { "X-Locale" => "en" }
      expect(response).to have_http_status(:ok)
      en_body = JSON.parse(response.body)
      expect(en_body["locale"]).to eq("en")
      expect(en_body["occupations"].first["name"]).to eq("Registered Nurse (RN)")
      expect(en_body["prefectures"].first).to include("value" => "Tokyo", "label" => "Tokyo")

      get "/api/v1/meta", headers: { "X-Locale" => "jp" }
      expect(JSON.parse(response.body)["locale"]).to eq("ja")
    end

    it "returns paginated published jobs and match score for logged-in seekers" do
      login_as(seeker)
      get "/api/v1/jobs", params: { prefecture: "Tokyo" }
      expect(response).to have_http_status(:ok)
      body = JSON.parse(response.body)
      expect(body["jobs"].size).to eq(1)
      expect(body["jobs"].first["match_score"]).to eq(100)
      expect(body["jobs"].first["match_reasons"]).to include("ご希望の職種に一致")
    end
  end

  describe "Seeker bookmark, direct application, and messaging" do
    it "allows saving a job, applying, and exchanging messages with the facility" do
      login_as(seeker)

      post "/api/v1/seeker/saved_jobs", params: { job_posting_id: job.id }
      expect(response).to have_http_status(:created)

      post "/api/v1/seeker/applications", params: {
        job_posting_id: job.id,
        cover_message: "Excited to join Shiba Hospital!",
        desired_start_date: "Next month"
      }
      expect(response).to have_http_status(:created)
      app_body = JSON.parse(response.body)
      conversation_id = app_body["conversation_id"]
      expect(conversation_id).to be_present

      # Employer logs in, reviews application, updates status, and replies in thread
      login_as(employer)
      get "/api/v1/employer/applications"
      expect(response).to have_http_status(:ok)
      apps = JSON.parse(response.body)["applications"]
      expect(apps.size).to eq(1)

      patch "/api/v1/employer/applications/#{apps.first['id']}", params: { status: "interview" }
      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body).dig("application", "status")).to eq("interview")

      post "/api/v1/conversations/#{conversation_id}/messages", params: { body: "Can we meet Friday at 14:00?" }
      expect(response).to have_http_status(:created)

      get "/api/v1/conversations/#{conversation_id}"
      expect(response).to have_http_status(:ok)
      messages = JSON.parse(response.body).dig("conversation", "messages")
      expect(messages.size).to eq(2)
      expect(messages.last["body"]).to include("Friday at 14:00")
    end
  end

  describe "Bidirectional Scout Matching Flow" do
    it "allows employer to search anonymized candidates, send a scout, and seeker to accept into a conversation" do
      login_as(employer)

      get "/api/v1/employer/candidates", params: { occupation_id: nurse_occ.id, job_posting_id: job.id }
      expect(response).to have_http_status(:ok)
      candidates = JSON.parse(response.body)["candidates"]
      expect(candidates.size).to eq(1)
      expect(candidates.first["full_name"]).to be_nil # Anonymized before acceptance!
      expect(candidates.first["anonymized_code"]).to start_with("ML-")
      expect(candidates.first["match_score"]).to eq(100)

      post "/api/v1/employer/scouts", params: {
        recipient_id: seeker.id,
        job_posting_id: job.id,
        message: "We would love to invite you for a ward tour!"
      }
      expect(response).to have_http_status(:created)
      scout_id = JSON.parse(response.body).dig("scout", "id")

      # Seeker logs in and accepts the scout
      login_as(seeker)
      get "/api/v1/seeker/scouts"
      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["scouts"].size).to eq(1)

      post "/api/v1/seeker/scouts/#{scout_id}/accept", params: { reply_message: "Happy to visit!" }
      expect(response).to have_http_status(:ok)
      accepted = JSON.parse(response.body)
      expect(accepted.dig("scout", "status")).to eq("accepted")
      expect(accepted.dig("application", "source")).to eq("scout")
      expect(accepted["conversation_id"]).to be_present
    end
  end
end
