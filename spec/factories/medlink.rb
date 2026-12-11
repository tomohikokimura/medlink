FactoryBot.define do
  factory :occupation do
    sequence(:slug) { |n| "nurse_#{n}" }
    sequence(:name) { |n| "Registered Nurse #{n}" }
    category { "medical" }
    description { "Clinical nursing care" }
    sequence(:display_order) { |n| n }
  end

  factory :user do
    sequence(:email) { |n| "user#{n}@example.com" }
    full_name { "Test Medical Pro" }
    password { "password123" }
    password_confirmation { "password123" }
    role { "seeker" }

    trait :employer do
      role { "employer" }
      full_name { "Hospital HR" }
    end
  end

  factory :facility do
    association :user, factory: %i[user employer]
    sequence(:name) { |n| "Tokyo Medical Center #{n}" }
    facility_type { "hospital" }
    prefecture { "Tokyo" }
    city { "Minato-ku" }
    nearest_station { "Onarimon Station (3 min)" }
    bed_count { 200 }
    staff_count { 350 }
    description { "Modern acute-care hospital." }
    verified { true }
  end

  factory :job_posting do
    association :facility
    association :occupation
    sequence(:title) { |n| "ICU Registered Nurse Position #{n}" }
    employment_type { "full_time" }
    status { "published" }
    salary_min { 5_000_000 }
    salary_max { 6_500_000 }
    salary_unit { "annual" }
    prefecture { "Tokyo" }
    city { "Minato-ku" }
    nearest_station { "Onarimon Station" }
    description { "Provide acute nursing care in a supportive 7:1 ward." }
    requirements { "Active RN License" }
    working_hours { "08:30-17:00" }
    holidays { "122 days/year" }
    feature_tags { %w[near_station weekends_off] }
    published_at { Time.current }
  end
end
