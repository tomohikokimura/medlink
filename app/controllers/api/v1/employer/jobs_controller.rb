module Api
  module V1
    module Employer
      class JobsController < Api::V1::BaseController
        before_action :require_employer!

        def index
          jobs = current_facility.job_postings.includes(:facility, :occupation).order(created_at: :desc)
          render json: {
            jobs: jobs.map { |j| JobPostingSerializer.serialize(j) }
          }
        end

        def create
          job = current_facility.job_postings.create!(job_params)
          render json: { job: JobPostingSerializer.serialize(job) }, status: :created
        end

        def update
          job = current_facility.job_postings.find(params[:id])
          job.update!(job_params)
          render json: { job: JobPostingSerializer.serialize(job.reload) }
        end

        def destroy
          job = current_facility.job_postings.find(params[:id])
          job.destroy!
          render json: { deleted: true, id: job.id }
        end

        private

        def job_params
          params.permit(
            :occupation_id,
            :title,
            :employment_type,
            :status,
            :salary_min,
            :salary_max,
            :salary_unit,
            :prefecture,
            :city,
            :nearest_station,
            :description,
            :requirements,
            :working_hours,
            :holidays,
            :benefits,
            feature_tags: []
          )
        end
      end
    end
  end
end
