module Api
  module V1
    class SessionsController < BaseController
      def show
        render json: session_payload
      end

      def create
        user = User.find_by(email: params[:email].to_s.strip.downcase)

        if user&.authenticate(params[:password].to_s)
          reset_session
          session[:user_id] = user.id
          @current_user = user
          render json: session_payload, status: :ok
        else
          render json: { error: I18n.t("medlink.errors.invalid_credentials") }, status: :unauthorized
        end
      end

      def update
        return require_login! unless current_user

        next_locale = normalize_locale(params.require(:locale)).to_s
        current_user.update!(locale: next_locale)
        I18n.with_locale(next_locale.to_sym) do
          render json: session_payload, status: :ok
        end
      end

      def destroy
        reset_session
        @current_user = nil
        render json: { user: nil, csrf_token: form_authenticity_token }, status: :ok
      end

      private

      def session_payload
        counts = if current_user
                   {
                     unread_messages: unread_messages_count(current_user),
                     pending_scouts: current_user.seeker? ? current_user.received_scouts.where(status: "sent").count : 0,
                     saved_jobs: current_user.seeker? ? current_user.saved_jobs.count : 0
                   }
                 else
                   { unread_messages: 0, pending_scouts: 0, saved_jobs: 0 }
                 end

        {
          user: UserSerializer.serialize(current_user),
          counts: counts,
          locale: I18n.locale.to_s,
          csrf_token: form_authenticity_token
        }
      end

      def unread_messages_count(user)
        convo_ids = if user.seeker?
                      user.seeker_conversations.select(:id)
                    elsif user.employer?
                      Conversation.where(facility_id: user.facilities.select(:id)).select(:id)
                    else
                      Conversation.none.select(:id)
                    end
        Message.where(conversation_id: convo_ids).where.not(sender_id: user.id).where(read_at: nil).count
      end
    end
  end
end
