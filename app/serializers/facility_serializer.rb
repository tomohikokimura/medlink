class FacilitySerializer
  def self.serialize(facility)
    return nil unless facility

    {
      id: facility.id,
      name: facility.name,
      facility_type: facility.facility_type,
      facility_type_label: MedicalConstants.facility_type_label(facility.facility_type),
      prefecture: facility.prefecture,
      prefecture_label: MedicalConstants.prefecture_label(facility.prefecture),
      city: facility.city,
      address_line: facility.address_line,
      nearest_station: facility.nearest_station,
      bed_count: facility.bed_count,
      staff_count: facility.staff_count,
      website_url: facility.website_url,
      description: facility.description,
      verified: facility.verified
    }
  end
end
