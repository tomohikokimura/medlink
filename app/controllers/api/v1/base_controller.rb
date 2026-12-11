module Api
  module V1
    class BaseController < ApplicationController
      protect_from_forgery with: :exception
      around_action :switch_locale
      after_action :set_csrf_header

      rescue_from ActiveRecord::RecordNotFound, with: :render_not_found
      rescue_from ActiveRecord::RecordInvalid, with: :render_unprocessable_entity
      rescue_from ActionController::ParameterMissing, with: :render_bad_request

      private

      def switch_locale(&action)
        locale = resolve_locale
        I18n.with_locale(locale, &action)
      end

      def resolve_locale
        candidate = params[:locale].presence ||
                    request.headers["X-Locale"].presence ||
                    current_user&.locale.presence ||
                    I18n.default_locale.to_s
        normalize_locale(candidate)
      end

      def normalize_locale(raw)
        code = raw.to_s.strip.downcase.split(/[-_]/).first
        return :ja if %w[ja jp jn].include?(code)
        return :en if code == "en"

        I18n.default_locale
      end

      def current_user
        return @current_user if defined?(@current_user)

        @current_user = session[:user_id] ? User.includes(:seeker_profile, :facilities).find_by(id: session[:user_id]) : nil
      end

      def require_login!
        return if current_user

        render json: { error: I18n.t("medlink.errors.auth_required") }, status: :unauthorized
      end

      def require_seeker!
        return require_login! unless current_user
        return if current_user.seeker?

        render json: { error: I18n.t("medlink.errors.seeker_required") }, status: :forbidden
      end

      def require_employer!
        return require_login! unless current_user
        return if current_user.employer?

        render json: { error: I18n.t("medlink.errors.employer_required") }, status: :forbidden
      end

      def current_facility
        @current_facility ||= current_user&.primary_facility
      end

      def set_csrf_header
        response.set_header("X-CSRF-Token", form_authenticity_token)
      end

      def render_not_found(_exception)
        render json: { error: I18n.t("medlink.errors.not_found") }, status: :not_found
      end

      def render_unprocessable_entity(exception)
        render json: {
          error: I18n.t("medlink.errors.validation_failed"),
          details: exception.record.errors.full_messages
        }, status: :unprocessable_entity
      end

      def render_bad_request(exception)
        render json: { error: exception.message }, status: :bad_request
      end
    end
  end
end
