class ScoutSerializer
  def self.serialize(scout, perspective: :seeker)
    data = {
      id: scout.id,
      status: scout.status,
      message: scout.message,
      responded_at: scout.responded_at&.iso8601,
      created_at: scout.created_at.iso8601,
      conversation_id: scout.conversation&.id,
      facility: FacilitySerializer.serialize(scout.facility),
      job_posting: {
        id: scout.job_posting.id,
        title: scout.job_posting.title,
        prefecture: scout.job_posting.prefecture,
        prefecture_label: MedicalConstants.prefecture_label(scout.job_posting.prefecture),
        city: scout.job_posting.city,
        employment_type: scout.job_posting.employment_type,
        employment_type_label: MedicalConstants.employment_type_label(scout.job_posting.employment_type),
        salary_min: scout.job_posting.salary_min,
        salary_max: scout.job_posting.salary_max,
        occupation_name: MedicalConstants.occupation_name(scout.job_posting.occupation)
      }
    }

    if perspective == :employer
      anonymized = scout.status != "accepted"
      data[:candidate] = SeekerProfileSerializer.serialize(scout.recipient.seeker_profile, anonymized: anonymized)
    end

    data
  end
end
