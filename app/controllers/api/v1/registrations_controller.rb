module Api
  module V1
    class RegistrationsController < BaseController
      def create
        role = %w[seeker employer].include?(params[:role]) ? params[:role] : "seeker"

        user = nil
        ActiveRecord::Base.transaction do
          user = User.create!(
            email: params[:email],
            password: params[:password],
            password_confirmation: params[:password_confirmation] || params[:password],
            full_name: params[:full_name],
            role: role,
            locale: I18n.locale.to_s
          )

          if user.employer?
            user.facilities.create!(
              name: params[:facility_name].presence || I18n.t("medlink.defaults.new_facility_name", name: user.full_name),
              facility_type: MedicalConstants::FACILITY_TYPES.key?(params[:facility_type]) ? params[:facility_type] : "clinic",
              prefecture: MedicalConstants::PREFECTURES.include?(params[:prefecture]) ? params[:prefecture] : "Tokyo",
              city: params[:city].presence || "港区",
              description: I18n.t("medlink.defaults.new_facility_description")
            )
          elsif user.seeker? && params[:primary_occupation_id].present?
            user.seeker_profile.update!(primary_occupation_id: params[:primary_occupation_id])
          end
        end

        reset_session
        session[:user_id] = user.id
        @current_user = user

        render json: {
          user: UserSerializer.serialize(user),
          csrf_token: form_authenticity_token
        }, status: :created
      end
    end
  end
end
