module Api
  module V1
    module Seeker
      class ApplicationsController < Api::V1::BaseController
        before_action :require_seeker!

        def index
          apps = current_user.applications.includes(:conversation, job_posting: %i[facility occupation]).recent

          render json: {
            applications: apps.map { |app| ApplicationSerializer.serialize(app) }
          }
        end

        def create
          job = JobPosting.published.find(params.require(:job_posting_id))

          result = ApplicationCreationService.call(
            user: current_user,
            job_posting: job,
            cover_message: params[:cover_message],
            desired_start_date: params[:desired_start_date]
          )

          if result.success?
            render json: {
              application: ApplicationSerializer.serialize(result.application),
              conversation_id: result.conversation.id
            }, status: :created
          else
            render json: { error: I18n.t("medlink.errors.apply_failed"), details: result.errors }, status: :unprocessable_entity
          end
        end

        def update
          application = current_user.applications.find(params[:id])
          if params[:status] == "withdrawn"
            application.update!(status: "withdrawn")
            render json: { application: ApplicationSerializer.serialize(application) }
          else
            render json: { error: I18n.t("medlink.errors.withdraw_only") }, status: :unprocessable_entity
          end
        end
      end
    end
  end
end
