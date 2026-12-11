class JobViewCountJob < ApplicationJob
  queue_as :analytics

  def perform(job_posting_id)
    JobPosting.where(id: job_posting_id).update_all("views_count = views_count + 1")
  end
end
