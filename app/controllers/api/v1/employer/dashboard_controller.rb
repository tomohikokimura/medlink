module Api
  module V1
    module Employer
      class DashboardController < Api::V1::BaseController
        before_action :require_employer!

        def show
          facility = current_facility
          return render json: { error: I18n.t("medlink.errors.facility_not_found") }, status: :not_found unless facility

          jobs = facility.job_postings
          applications = facility.applications.includes(:user, :conversation, job_posting: %i[facility occupation]).recent
          scouts = facility.scouts
          accepted_scouts = scouts.where(status: "accepted").count
          response_rate = scouts.count.positive? ? ((scouts.where.not(status: "sent").count.to_f / scouts.count) * 100).round : 0

          unread_messages = Message.where(conversation_id: facility.conversations.select(:id))
                                   .where.not(sender_id: current_user.id)
                                   .where(read_at: nil)
                                   .count

          render json: {
            facility: FacilitySerializer.serialize(facility),
            metrics: {
              published_jobs: jobs.where(status: "published").count,
              total_jobs: jobs.count,
              total_applications: applications.count,
              new_applications: applications.where(status: "submitted").count,
              sent_scouts: scouts.count,
              accepted_scouts: accepted_scouts,
              scout_response_rate: response_rate,
              unread_messages: unread_messages
            },
            recent_applications: applications.limit(5).map { |a| ApplicationSerializer.serialize(a, include_candidate: true) }
          }
        end
      end
    end
  end
end
