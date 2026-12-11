class JobPostingSerializer
  def self.serialize(job, current_user: nil, saved_job_ids: nil, applied_job_ids: nil)
    seeker_profile = current_user&.seeker? ? current_user.seeker_profile : nil
    match = seeker_profile ? MatchScoringService.call(seeker_profile: seeker_profile, job_posting: job) : nil

    saved = if !saved_job_ids.nil?
              saved_job_ids.include?(job.id)
            elsif current_user&.seeker?
              current_user.saved_jobs.exists?(job_posting_id: job.id)
            else
              false
            end

    applied = if !applied_job_ids.nil?
                applied_job_ids.include?(job.id)
              elsif current_user&.seeker?
                current_user.applications.exists?(job_posting_id: job.id)
              else
                false
              end

    {
      id: job.id,
      title: job.title,
      status: job.status,
      employment_type: job.employment_type,
      employment_type_label: MedicalConstants.employment_type_label(job.employment_type),
      salary_min: job.salary_min,
      salary_max: job.salary_max,
      salary_unit: job.salary_unit,
      prefecture: job.prefecture,
      prefecture_label: MedicalConstants.prefecture_label(job.prefecture),
      city: job.city,
      nearest_station: job.nearest_station,
      description: job.description,
      requirements: job.requirements,
      working_hours: job.working_hours,
      holidays: job.holidays,
      benefits: job.benefits,
      feature_tags: job.feature_tags,
      feature_tag_labels: job.feature_tags.map { |t| MedicalConstants.feature_tag_label(t) },
      views_count: job.views_count,
      applications_count: job.applications_count,
      published_at: job.published_at&.iso8601,
      created_at: job.created_at.iso8601,
      occupation: {
        id: job.occupation.id,
        slug: job.occupation.slug,
        name: MedicalConstants.occupation_name(job.occupation),
        category: job.occupation.category
      },
      facility: FacilitySerializer.serialize(job.facility),
      match_score: match&.score,
      match_reasons: match&.reasons || [],
      saved: saved,
      applied: applied
    }
  end
end
