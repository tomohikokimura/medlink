module Api
  module V1
    module Employer
      class ScoutsController < Api::V1::BaseController
        before_action :require_employer!

        def index
          scouts = current_facility.scouts.includes(
            :facility,
            :conversation,
            job_posting: :occupation,
            recipient: { seeker_profile: :primary_occupation }
          ).recent

          render json: {
            scouts: scouts.map { |s| ScoutSerializer.serialize(s, perspective: :employer) }
          }
        end

        def create
          job = current_facility.job_postings.published.find(params.require(:job_posting_id))
          recipient = User.where(role: "seeker").joins(:seeker_profile).where(seeker_profiles: { scoutable: true }).find(params.require(:recipient_id))

          scout = current_facility.scouts.create!(
            sender: current_user,
            recipient: recipient,
            job_posting: job,
            message: params.require(:message),
            status: "sent"
          )

          ScoutNotificationJob.perform_later(scout.id, "sent")

          render json: {
            scout: ScoutSerializer.serialize(scout, perspective: :employer)
          }, status: :created
        end
      end
    end
  end
end
