module Api
  module V1
    class MetaController < BaseController
      def show
        stats = PlatformStatsService.fetch

        render json: {
          locale: I18n.locale.to_s,
          stats: {
            total_published_jobs: stats[:total_published_jobs],
            total_facilities: stats[:total_facilities],
            total_scoutable_professionals: stats[:total_scoutable_professionals]
          },
          occupations: stats[:occupations],
          prefectures: MedicalConstants.prefecture_options,
          facility_types: MedicalConstants.facility_type_options,
          employment_types: MedicalConstants.employment_type_options,
          feature_tags: MedicalConstants.feature_tag_options,
          application_statuses: Application::STATUSES
        }
      end
    end
  end
end
