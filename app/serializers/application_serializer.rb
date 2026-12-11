class ApplicationSerializer
  def self.serialize(application, include_candidate: false)
    data = {
      id: application.id,
      status: application.status,
      source: application.source,
      cover_message: application.cover_message,
      desired_start_date: application.desired_start_date,
      created_at: application.created_at.iso8601,
      updated_at: application.updated_at.iso8601,
      conversation_id: application.conversation&.id,
      job_posting: {
        id: application.job_posting.id,
        title: application.job_posting.title,
        prefecture: application.job_posting.prefecture,
        prefecture_label: MedicalConstants.prefecture_label(application.job_posting.prefecture),
        city: application.job_posting.city,
        employment_type: application.job_posting.employment_type,
        employment_type_label: MedicalConstants.employment_type_label(application.job_posting.employment_type),
        salary_min: application.job_posting.salary_min,
        salary_max: application.job_posting.salary_max,
        occupation_name: MedicalConstants.occupation_name(application.job_posting.occupation),
        facility_name: application.job_posting.facility.name
      }
    }

    if include_candidate
      data[:candidate] = {
        id: application.user.id,
        full_name: application.user.full_name,
        email: application.user.email,
        profile: SeekerProfileSerializer.serialize(application.user.seeker_profile, anonymized: false)
      }
    end

    data
  end
end
