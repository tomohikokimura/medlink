module Api
  module V1
    class ConversationsController < BaseController
      before_action :require_login!

      def index
        conversations = accessible_conversations.includes(:facility, :seeker, :job_posting, :application, :messages).recent

        render json: {
          conversations: conversations.map { |c| ConversationSerializer.serialize(c, current_user: current_user) }
        }
      end

      def show
        conversation = accessible_conversations.includes(:facility, :seeker, :job_posting, :application, messages: :sender).find(params[:id])

        conversation.messages.where.not(sender_id: current_user.id).where(read_at: nil).update_all(read_at: Time.current)

        render json: {
          conversation: ConversationSerializer.serialize(conversation, current_user: current_user, include_messages: true)
        }
      end

      def create_message
        conversation = accessible_conversations.find(params[:id])
        message = conversation.messages.create!(
          sender: current_user,
          body: params.require(:body)
        )

        render json: {
          message: {
            id: message.id,
            sender_id: message.sender_id,
            sender_name: current_user.full_name,
            sender_role: current_user.role,
            body: message.body,
            read_at: nil,
            created_at: message.created_at.iso8601
          }
        }, status: :created
      end

      private

      def accessible_conversations
        if current_user.seeker?
          current_user.seeker_conversations
        elsif current_user.employer?
          Conversation.where(facility_id: current_user.facilities.select(:id))
        else
          Conversation.none
        end
      end
    end
  end
end
