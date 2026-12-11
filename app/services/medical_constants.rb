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
end
