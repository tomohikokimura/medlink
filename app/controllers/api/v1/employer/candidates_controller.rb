module Api
  module V1
    module Employer
      class CandidatesController < Api::V1::BaseController
        before_action :require_employer!

        def index
          scope = SeekerProfile.scoutable.includes(:user, :primary_occupation)

          if params[:occupation_id].present?
            scope = scope.where(primary_occupation_id: params[:occupation_id])
          end

          if params[:prefecture].present?
            scope = scope.where("? = ANY(seeker_profiles.preferred_prefectures)", params[:prefecture])
          end

          if params[:min_experience].present? && params[:min_experience].to_i.positive?
            scope = scope.where("years_experience >= ?", params[:min_experience].to_i)
          end

          target_job = if params[:job_posting_id].present?
                         current_facility.job_postings.includes(:occupation).find_by(id: params[:job_posting_id])
                       end

          already_scouted_recipient_ids = if target_job
                                            current_facility.scouts.where(job_posting_id: target_job.id).pluck(:recipient_id).to_set
                                          else
                                            Set.new
                                          end

          candidates = scope.order(updated_at: :desc).map do |profile|
            match_result = target_job ? MatchScoringService.call(seeker_profile: profile, job_posting: target_job) : nil
            serialized = SeekerProfileSerializer.serialize(profile, anonymized: true, match_result: match_result)
            serialized[:already_scouted] = already_scouted_recipient_ids.include?(profile.user_id)
            serialized
          end

          if target_job
            candidates.sort_by! { |c| -(c[:match_score] || 0) }
          end

          render json: { candidates: candidates }
        end
      end
    end
  end
end
