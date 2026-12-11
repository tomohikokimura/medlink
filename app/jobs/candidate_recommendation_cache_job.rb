class CandidateRecommendationCacheJob < ApplicationJob
  queue_as :matching

  def perform(user_id)
    user = User.includes(:seeker_profile).find_by(id: user_id)
    return unless user&.seeker_profile

    profile = user.seeker_profile
    scored = JobPosting.published.includes(:facility, :occupation).map do |job|
      match = MatchScoringService.call(seeker_profile: profile, job_posting: job)
      { job_posting_id: job.id, score: match.score || 0 }
    end

    top_ids = scored.sort_by { |entry| -entry[:score] }.first(10).map { |entry| entry[:job_posting_id] }
    Rails.cache.write("medlink:recommendations:user:#{user.id}", top_ids, expires_in: 1.hour)
  end
end
