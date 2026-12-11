module Api
  module V1
    module Seeker
      class ScoutsController < Api::V1::BaseController
        before_action :require_seeker!

        def index
          scouts = current_user.received_scouts.includes(:facility, :conversation, job_posting: :occupation).recent

          render json: {
            scouts: scouts.map { |s| ScoutSerializer.serialize(s, perspective: :seeker) }
          }
        end

        def accept
          scout = current_user.received_scouts.find(params[:id])
          result = ScoutAcceptanceService.call(scout: scout, reply_message: params[:reply_message])

          if result.success?
            render json: {
              scout: ScoutSerializer.serialize(result.scout.reload, perspective: :seeker),
              application: ApplicationSerializer.serialize(result.application),
              conversation_id: result.conversation.id
            }
          else
            render json: { error: I18n.t("medlink.errors.scout_accept_failed"), details: result.errors }, status: :unprocessable_entity
          end
        end

        def decline
          scout = current_user.received_scouts.find(params[:id])
          unless scout.status == "sent"
            return render json: { error: I18n.t("medlink.errors.scout_already_responded") }, status: :unprocessable_entity
          end

          scout.update!(status: "declined", responded_at: Time.current)
          ScoutNotificationJob.perform_later(scout.id, "declined")

          render json: { scout: ScoutSerializer.serialize(scout, perspective: :seeker) }
        end
      end
    end
  end
end
