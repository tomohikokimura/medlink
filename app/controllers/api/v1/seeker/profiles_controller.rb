module Api
  module V1
    module Seeker
      class ProfilesController < Api::V1::BaseController
        before_action :require_seeker!

        def show
          render json: {
            profile: SeekerProfileSerializer.serialize(current_user.seeker_profile, anonymized: false)
          }
        end

        def update
          profile = current_user.seeker_profile
          profile.update!(profile_params)
          CandidateRecommendationCacheJob.perform_later(current_user.id)

          render json: {
            profile: SeekerProfileSerializer.serialize(profile.reload, anonymized: false)
          }
        end

        private

        def profile_params
          params.permit(
            :primary_occupation_id,
            :headline,
            :bio,
            :years_experience,
            :desired_salary_min,
            :scoutable,
            :available_from,
            preferred_prefectures: [],
            preferred_employment_types: [],
            licenses: %i[name year],
            work_history: %i[facility role period summary]
          )
        end
      end
    end
  end
end
