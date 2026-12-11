module Api
  module V1
    class JobsController < BaseController
      def index
        result = JobSearchService.call(search_params)

        saved_ids = current_user&.seeker? ? current_user.saved_jobs.pluck(:job_posting_id).to_set : Set.new
        applied_ids = current_user&.seeker? ? current_user.applications.pluck(:job_posting_id).to_set : Set.new

        render json: {
          jobs: result.records.map { |job|
            JobPostingSerializer.serialize(
              job,
              current_user: current_user,
              saved_job_ids: saved_ids,
              applied_job_ids: applied_ids
            )
          },
          pagination: {
            total_count: result.total_count,
            page: result.page,
            per_page: result.per_page,
            total_pages: result.total_pages
          }
        }
      end

      def show
        job = JobPosting.includes(:facility, :occupation).find(params[:id])
        unless job.status == "published" || (current_user&.employer? && job.facility.user_id == current_user.id)
          return render json: { error: "Job posting not found" }, status: :not_found
        end

        JobViewCountJob.perform_later(job.id) if job.status == "published"

        render json: {
          job: JobPostingSerializer.serialize(job, current_user: current_user)
        }
      end

      private

      def search_params
        params.permit(:occupation, :occupation_id, :prefecture, :employment_type, :facility_type, :min_salary, :q, :sort, :page, :per_page, tags: [])
      end
    end
  end
end
