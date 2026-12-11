class SeekerProfileSerializer
  def self.serialize(profile, anonymized: false, match_result: nil)
    return nil unless profile

    base = {
      id: profile.id,
      user_id: profile.user_id,
      anonymized_code: profile.anonymized_code,
      primary_occupation_id: profile.primary_occupation_id,
      primary_occupation: profile.primary_occupation ? {
        id: profile.primary_occupation.id,
        slug: profile.primary_occupation.slug,
        name: MedicalConstants.occupation_name(profile.primary_occupation),
        category: profile.primary_occupation.category
      } : nil,
      headline: profile.headline,
      bio: profile.bio,
      years_experience: profile.years_experience,
      licenses: profile.licenses,
      work_history: profile.work_history,
      preferred_prefectures: profile.preferred_prefectures,
      preferred_prefecture_labels: profile.preferred_prefectures.map { |p| MedicalConstants.prefecture_label(p) },
      preferred_employment_types: profile.preferred_employment_types,
      desired_salary_min: profile.desired_salary_min,
      scoutable: profile.scoutable,
      available_from: profile.available_from
    }

    unless anonymized
      base[:full_name] = profile.user.full_name
      base[:email] = profile.user.email
    end

    if match_result
      base[:match_score] = match_result.score
      base[:match_reasons] = match_result.reasons
    end

    base
  end
end
