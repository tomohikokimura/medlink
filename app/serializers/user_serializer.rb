class UserSerializer
  def self.serialize(user)
    return nil unless user

    data = {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      locale: user.locale
    }

    if user.seeker? && user.seeker_profile
      data[:seeker_profile_id] = user.seeker_profile.id
      data[:anonymized_code] = user.seeker_profile.anonymized_code
      data[:primary_occupation_id] = user.seeker_profile.primary_occupation_id
    elsif user.employer? && user.primary_facility
      data[:facility_id] = user.primary_facility.id
      data[:facility_name] = user.primary_facility.name
    end

    data
  end
end
