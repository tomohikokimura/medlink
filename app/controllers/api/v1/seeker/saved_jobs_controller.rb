module Api
  module V1
    module Seeker
      class SavedJobsController < Api::V1::BaseController
        before_action :require_seeker!

        def index
          saved = current_user.saved_jobs.includes(job_posting: %i[facility occupation]).order(created_at: :desc)
          applied_ids = current_user.applications.pluck(:job_posting_id).to_set
          saved_ids = saved.map(&:job_posting_id).to_set

          render json: {
            jobs: saved.map { |s|
              JobPostingSerializer.serialize(
                s.job_posting,
                current_user: current_user,
                saved_job_ids: saved_ids,
                applied_job_ids: applied_ids
              )
            }
          }
        end

        def create
          job = JobPosting.published.find(params.require(:job_posting_id))
          current_user.saved_jobs.find_or_create_by!(job_posting: job)

          render json: { saved: true, job_posting_id: job.id }, status: :created
        end

        def destroy
          saved = current_user.saved_jobs.find_by!(job_posting_id: params[:id])
          saved.destroy!

          render json: { saved: false, job_posting_id: params[:id].to_i }, status: :ok
        end
      end
    end
  end
end
