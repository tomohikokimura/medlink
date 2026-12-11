module Api
  module V1
    class BaseController < ApplicationController
      protect_from_forgery with: :exception
      after_action :set_csrf_header

      rescue_from ActiveRecord::RecordNotFound, with: :render_not_found
      rescue_from ActiveRecord::RecordInvalid, with: :render_unprocessable_entity
      rescue_from ActionController::ParameterMissing, with: :render_bad_request

      private

      def current_user
        return @current_user if defined?(@current_user)

        @current_user = session[:user_id] ? User.includes(:seeker_profile, :facilities).find_by(id: session[:user_id]) : nil
      end

      def require_login!
        return if current_user

        render json: { error: "Authentication required" }, status: :unauthorized
      end

      def require_seeker!
        return require_login! unless current_user
        return if current_user.seeker?

        render json: { error: "Job seeker account required" }, status: :forbidden
      end

      def require_employer!
        return require_login! unless current_user
        return if current_user.employer?

        render json: { error: "Employer account required" }, status: :forbidden
      end

      def current_facility
        @current_facility ||= current_user&.primary_facility
      end

      def set_csrf_header
        response.set_header("X-CSRF-Token", form_authenticity_token)
      end

      def render_not_found(exception)
        render json: { error: exception.message || "Resource not found" }, status: :not_found
      end

      def render_unprocessable_entity(exception)
        render json: {
          error: "Validation failed",
          details: exception.record.errors.full_messages
        }, status: :unprocessable_entity
      end

      def render_bad_request(exception)
        render json: { error: exception.message }, status: :bad_request
      end
    end
  end
end
