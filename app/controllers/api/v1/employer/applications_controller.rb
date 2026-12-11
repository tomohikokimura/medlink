module Api
  module V1
    module Employer
      class ApplicationsController < Api::V1::BaseController
        before_action :require_employer!

        def index
          scope = current_facility.applications.includes(:conversation, user: { seeker_profile: :primary_occupation }, job_posting: %i[facility occupation]).recent
          scope = scope.where(job_posting_id: params[:job_posting_id]) if params[:job_posting_id].present?
          scope = scope.where(status: params[:status]) if params[:status].present?

          render json: {
            applications: scope.map { |a| ApplicationSerializer.serialize(a, include_candidate: true) }
          }
        end

        def update
          application = current_facility.applications.find(params[:id])
          application.update!(status: params.require(:status))

          render json: {
            application: ApplicationSerializer.serialize(application.reload, include_candidate: true)
          }
        end
      end
    end
  end
end
