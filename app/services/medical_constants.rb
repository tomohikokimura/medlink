module MedicalConstants
  PREFECTURES = %w[
    Tokyo
    Kanagawa
    Osaka
    Aichi
    Fukuoka
    Hokkaido
    Kyoto
    Hyogo
    Chiba
    Saitama
    Miyagi
    Hiroshima
  ].freeze

  FACILITY_TYPES = {
    "hospital" => "General / Acute Hospital",
    "clinic" => "Outpatient Clinic",
    "pharmacy" => "Dispensing Pharmacy",
    "dental_clinic" => "Dental Clinic",
    "care_facility" => "Long-Term Care Facility",
    "home_nursing" => "Home-Visit Nursing Station",
    "rehab_center" => "Rehabilitation Center"
  }.freeze

  EMPLOYMENT_TYPES = {
    "full_time" => "Full-Time",
    "part_time" => "Part-Time",
    "contract" => "Contract",
    "locum" => "Locum / Spot"
  }.freeze

  FEATURE_TAGS = {
    "weekends_off" => "Weekends & Holidays Off",
    "near_station" => "≤ 5 min from Station",
    "no_night_shift" => "No Night Shifts",
    "return_welcome" => "Return-to-Work Welcome",
    "no_experience_ok" => "New Grads / No Exp OK",
    "childcare_support" => "Childcare Support",
    "housing_allowance" => "Housing Allowance",
    "high_salary" => "High Compensation",
    "training_support" => "CME / Training Support",
    "relocation_support" => "Relocation Assistance"
  }.freeze

  module_function

  def prefecture_label(key)
    return "" if key.blank?

    I18n.t("medlink.prefectures.#{key}", default: key)
  end

  def facility_type_label(key)
    I18n.t("medlink.facility_types.#{key}", default: FACILITY_TYPES[key] || key.to_s)
  end

  def employment_type_label(key)
    I18n.t("medlink.employment_types.#{key}", default: EMPLOYMENT_TYPES[key] || key.to_s)
  end

  def feature_tag_label(key)
    I18n.t("medlink.feature_tags.#{key}", default: FEATURE_TAGS[key] || key.to_s)
  end

  def occupation_name(occupation)
    return nil unless occupation

    I18n.t("medlink.occupations.#{occupation.slug}.name", default: occupation.name)
  end

  def occupation_description(occupation)
    return nil unless occupation

    I18n.t("medlink.occupations.#{occupation.slug}.description", default: occupation.description)
  end

  def prefecture_options
    PREFECTURES.map { |k| { value: k, label: prefecture_label(k) } }
  end

  def facility_type_options
    FACILITY_TYPES.keys.map { |k| { value: k, label: facility_type_label(k) } }
  end

  def employment_type_options
    EMPLOYMENT_TYPES.keys.map { |k| { value: k, label: employment_type_label(k) } }
  end

  def feature_tag_options
    FEATURE_TAGS.keys.map { |k| { value: k, label: feature_tag_label(k) } }
  end
end
