module Api
  module V1
    class MetaController < BaseController
      def show
        stats = PlatformStatsService.fetch

        render json: {
          stats: {
            total_published_jobs: stats[:total_published_jobs],
            total_facilities: stats[:total_facilities],
            total_scoutable_professionals: stats[:total_scoutable_professionals]
          },
          occupations: stats[:occupations],
          prefectures: MedicalConstants::PREFECTURES,
          facility_types: MedicalConstants::FACILITY_TYPES.map { |k, v| { value: k, label: v } },
          employment_types: MedicalConstants::EMPLOYMENT_TYPES.map { |k, v| { value: k, label: v } },
          feature_tags: MedicalConstants::FEATURE_TAGS.map { |k, v| { value: k, label: v } },
          application_statuses: Application::STATUSES
        }
      end
    end
  end
end
