# Idempotent seed data for MedLink (Medical Job Board & Matching Platform)
puts "==> Seeding MedLink medical domain data..."

OCCUPATIONS_DATA = [
  { slug: "physician", name: "Physician / Doctor", category: "medical", display_order: 1,
    description: "Attending physicians, specialists, hospitalists, and outpatient clinic doctors." },
  { slug: "nurse", name: "Registered Nurse (RN)", category: "medical", display_order: 2,
    description: "Ward, ICU, ER, operating room, outpatient, and home-visit nurses." },
  { slug: "pharmacist", name: "Pharmacist", category: "pharmacy", display_order: 3,
    description: "Hospital pharmacists, dispensing pharmacy specialists, and clinical pharmacology." },
  { slug: "dentist", name: "Dentist", category: "dental", display_order: 4,
    description: "General dentistry, orthodontics, oral surgery, and pediatric dentistry." },
  { slug: "dental_hygienist", name: "Dental Hygienist", category: "dental", display_order: 5,
    description: "Preventive oral care, periodontal maintenance, and patient hygiene education." },
  { slug: "physical_therapist", name: "Physical Therapist (PT)", category: "rehabilitation", display_order: 6,
    description: "Orthopedic, neurological, cardiopulmonary, and sports rehabilitation." },
  { slug: "occupational_therapist", name: "Occupational Therapist (OT)", category: "rehabilitation", display_order: 7,
    description: "ADL recovery, cognitive rehabilitation, and community reintegration." },
  { slug: "clinical_lab_tech", name: "Clinical Lab Technician", category: "diagnostics", display_order: 8,
    description: "Hematology, microbiology, pathology, and physiological diagnostics (ECG/ultrasound)." },
  { slug: "radiologic_tech", name: "Radiologic Technologist", category: "diagnostics", display_order: 9,
    description: "CT, MRI, X-ray, mammography, and interventional radiology imaging." },
  { slug: "care_worker", name: "Certified Care Worker", category: "nursing_care", display_order: 10,
    description: "Elderly care, assisted living support, and multidisciplinary long-term care." }
].freeze

occupations = {}
OCCUPATIONS_DATA.each do |attrs|
  occ = Occupation.find_or_initialize_by(slug: attrs[:slug])
  occ.assign_attributes(attrs)
  occ.save!
  occupations[attrs[:slug]] = occ
end

def upsert_user(email:, full_name:, role:)
  user = User.find_or_initialize_by(email: email)
  user.full_name = full_name
  user.role = role
  user.password = "password123" if user.new_record?
  user.save!
  user
end

# Employers
emp_minato = upsert_user(email: "employer@minato-med.jp", full_name: "Haruka Shimizu (Minato Medical HR)", role: "employer")
emp_sakura = upsert_user(email: "hr@sakura-pharma.jp", full_name: "Taro Fujimoto (Sakura Pharmacy HR)", role: "employer")
emp_yokohama = upsert_user(email: "recruiting@yokohama-rehab.jp", full_name: "Emi Aoki (Yokohama Rehab Recruiting)", role: "employer")
emp_hakata = upsert_user(email: "admin@hakata-dental.jp", full_name: "Ryohei Mori (Hakata Smile Director)", role: "employer")

# Facilities
minato_hospital = Facility.find_or_initialize_by(user: emp_minato, name: "Minato General Medical Center")
minato_hospital.update!(
  facility_type: "hospital",
  prefecture: "Tokyo",
  city: "Minato-ku",
  address_line: "2-14-8 Shiba-koen, Minato-ku, Tokyo",
  nearest_station: "Onarimon Station (3 min walk)",
  bed_count: 380,
  staff_count: 720,
  website_url: "https://minato-med.example.jp",
  description: "Acute-care regional medical center providing 24/7 emergency medicine, cardiovascular care, internal medicine, and advanced diagnostics with strong nurse-to-patient ratios (7:1).",
  verified: true
)

sakura_pharmacy = Facility.find_or_initialize_by(user: emp_sakura, name: "Sakura Dispensing Pharmacy Umeda")
sakura_pharmacy.update!(
  facility_type: "pharmacy",
  prefecture: "Osaka",
  city: "Kita-ku, Osaka",
  address_line: "1-8-22 Umeda, Kita-ku, Osaka",
  nearest_station: "Osaka-Umeda Station (4 min walk)",
  bed_count: 0,
  staff_count: 42,
  website_url: "https://sakura-pharma.example.jp",
  description: "Modern dispensing and home-care pharmacy network focused on oncology support, electronic medication records, and zero-overtime shift design.",
  verified: true
)

yokohama_rehab = Facility.find_or_initialize_by(user: emp_yokohama, name: "Yokohama Bay Rehabilitation & Orthopedics")
yokohama_rehab.update!(
  facility_type: "rehab_center",
  prefecture: "Kanagawa",
  city: "Nishi-ku, Yokohama",
  address_line: "3-5-1 Minatomirai, Nishi-ku, Yokohama",
  nearest_station: "Minatomirai Station (5 min walk)",
  bed_count: 120,
  staff_count: 195,
  website_url: "https://yokohama-rehab.example.jp",
  description: "Kaifukuki (convalescent) rehabilitation hospital and outpatient sports orthopedics center with multidisciplinary PT, OT, and nursing teams.",
  verified: true
)

hakata_dental = Facility.find_or_initialize_by(user: emp_hakata, name: "Hakata Smile Dental & Preventive Clinic")
hakata_dental.update!(
  facility_type: "dental_clinic",
  prefecture: "Fukuoka",
  city: "Hakata-ku, Fukuoka",
  address_line: "2-3-10 Hakata Ekimae, Hakata-ku, Fukuoka",
  nearest_station: "Hakata Station (2 min walk)",
  bed_count: 0,
  staff_count: 24,
  website_url: "https://hakata-dental.example.jp",
  description: "Digital-first preventive and cosmetic dental clinic with dedicated hygiene suites, CBCT imaging, and full weekends-off rotation options.",
  verified: true
)

# Job Seekers
seeker_nurse = upsert_user(email: "nurse@example.com", full_name: "Hana Sato", role: "seeker")
seeker_nurse.seeker_profile.update!(
  primary_occupation: occupations["nurse"],
  headline: "Acute Care & ICU Registered Nurse (6 years experience)",
  bio: "Dedicated Registered Nurse with 6 years in tertiary acute care and ICU wards. Experienced in ventilator management, triage, and mentoring junior nurses. Seeking a well-staffed Tokyo/Kanagawa hospital or daytime outpatient role.",
  years_experience: 6,
  licenses: [
    { "name" => "Registered Nurse (RN)", "year" => 2020 },
    { "name" => "BLS / ACLS Provider", "year" => 2024 }
  ],
  work_history: [
    { "facility" => "Shibuya Central Hospital", "role" => "ICU Staff Nurse", "period" => "2022 - Present", "summary" => "Managed critically ill post-op and cardiac patients in a 16-bed ICU." },
    { "facility" => "Meguro General Hospital", "role" => "Surgical Ward Nurse", "period" => "2020 - 2022", "summary" => "Pre/post-operative care and discharge planning." }
  ],
  preferred_prefectures: %w[Tokyo Kanagawa],
  preferred_employment_types: %w[full_time],
  desired_salary_min: 5_500_000,
  scoutable: true,
  available_from: "Within 1 month"
)

seeker_doctor = upsert_user(email: "doctor@example.com", full_name: "Dr. Kenji Takahashi", role: "seeker")
seeker_doctor.seeker_profile.update!(
  primary_occupation: occupations["physician"],
  headline: "Board-Certified Internal Medicine Physician (9 years clinical experience)",
  bio: "Specialist in general internal medicine and diabetes/endocrinology outpatient care. Looking for a 4-day or 4.5-day work week with no overnight call duties in Greater Tokyo.",
  years_experience: 9,
  licenses: [
    { "name" => "Medical Doctor (MD) License", "year" => 2017 },
    { "name" => "Board Certified Internist (JSIM)", "year" => 2021 }
  ],
  work_history: [
    { "facility" => "Tokyo Metropolitan Medical Center", "role" => "Attending Internist", "period" => "2021 - Present", "summary" => "Outpatient clinic lead and inpatient consult service." }
  ],
  preferred_prefectures: %w[Tokyo Kanagawa Chiba],
  preferred_employment_types: %w[full_time locum],
  desired_salary_min: 15_000_000,
  scoutable: true,
  available_from: "Within 3 months"
)

seeker_pharm = upsert_user(email: "pharmacist@example.com", full_name: "Yuki Nakamura", role: "seeker")
seeker_pharm.seeker_profile.update!(
  primary_occupation: occupations["pharmacist"],
  headline: "Dispensing & Home-Care Pharmacist (5 years experience)",
  bio: "Licensed pharmacist skilled in multidisciplinary home medication management, geriatric polypharmacy review, and patient counseling.",
  years_experience: 5,
  licenses: [
    { "name" => "National Pharmacist License", "year" => 2021 },
    { "name" => "Certified Training Pharmacist", "year" => 2025 }
  ],
  work_history: [
    { "facility" => "Kansai Wellness Pharmacy", "role" => "Senior Pharmacist", "period" => "2021 - Present", "summary" => "Handled 80+ prescriptions/day and led home-visit pharmacy rounds." }
  ],
  preferred_prefectures: %w[Osaka Hyogo Kyoto],
  preferred_employment_types: %w[full_time part_time],
  desired_salary_min: 5_800_000,
  scoutable: true,
  available_from: "Immediate"
)

seeker_pt = upsert_user(email: "pt@example.com", full_name: "Daiki Watanabe", role: "seeker")
seeker_pt.seeker_profile.update!(
  primary_occupation: occupations["physical_therapist"],
  headline: "Orthopedic & Sports Physical Therapist (4 years experience)",
  bio: "Passionate about evidence-based post-operative knee/shoulder rehabilitation and gait recovery.",
  years_experience: 4,
  licenses: [
    { "name" => "Physical Therapist (PT) National License", "year" => 2022 }
  ],
  work_history: [
    { "facility" => "Kawasaki Ortho Clinic", "role" => "Physical Therapist", "period" => "2022 - Present", "summary" => "Outpatient musculoskeletal rehabilitation." }
  ],
  preferred_prefectures: %w[Kanagawa Tokyo],
  preferred_employment_types: %w[full_time],
  desired_salary_min: 4_500_000,
  scoutable: true,
  available_from: "Within 2 months"
)

seeker_lab = upsert_user(email: "labtech@example.com", full_name: "Mina Kobayashi", role: "seeker")
seeker_lab.seeker_profile.update!(
  primary_occupation: occupations["clinical_lab_tech"],
  headline: "Clinical Laboratory Technician — Ultrasound & Hematology",
  bio: "3 years performing abdominal/cardiac ultrasound and automated hematology diagnostics.",
  years_experience: 3,
  licenses: [
    { "name" => "Clinical Laboratory Technologist License", "year" => 2023 },
    { "name" => "Registered Medical Sonographer", "year" => 2025 }
  ],
  work_history: [
    { "facility" => "Chiba Diagnostic Lab", "role" => "Clinical Lab Tech", "period" => "2023 - Present", "summary" => "Physiological testing and specimen analysis." }
  ],
  preferred_prefectures: %w[Tokyo Chiba Saitama],
  preferred_employment_types: %w[full_time contract],
  desired_salary_min: 4_200_000,
  scoutable: true,
  available_from: "Open to offers"
)

# Job Postings
JOBS_DATA = [
  {
    facility: minato_hospital,
    occupation: occupations["nurse"],
    title: "ICU / Acute Care Registered Nurse (7:1 Staffing Ratio, Housing Allowance)",
    employment_type: "full_time",
    salary_min: 5_400_000,
    salary_max: 6_800_000,
    prefecture: "Tokyo",
    city: "Minato-ku",
    nearest_station: "Onarimon Station (3 min walk)",
    description: "Join our 16-bed ICU and acute surgical team at Minato General Medical Center. We maintain a strict 7:1 nursing ratio, electronic bedside charting, and structured preceptorship for nurses transitioning into critical care.",
    requirements: "Active Japanese Registered Nurse (RN) license. At least 1 year of ward or acute care experience preferred; return-to-work nurses supported with a 4-week refresher.",
    working_hours: "2-shift rotation: Day 08:30–17:00 / Night 16:30–09:00 (avg 4 night shifts/month)",
    holidays: "124 days/year (4 weeks / 8+ days off, paid summer & New Year leave)",
    benefits: "Nurse dormitory or ¥45,000/mo housing subsidy, on-site 24h childcare, full social insurance, paid conference/ACLS tuition.",
    feature_tags: %w[near_station childcare_support housing_allowance training_support high_salary],
    views_count: 248
  },
  {
    facility: minato_hospital,
    occupation: occupations["physician"],
    title: "Internal Medicine Attending Physician — 4.5-Day Week, No Overnight Call",
    employment_type: "full_time",
    salary_min: 15_000_000,
    salary_max: 20_000_000,
    prefecture: "Tokyo",
    city: "Minato-ku",
    nearest_station: "Onarimon Station (3 min walk)",
    description: "Lead outpatient general internal medicine clinics and collaborate on multidisciplinary inpatient consults. Dedicated medical clerks handle charting so physicians can focus on clinical judgment and patient care.",
    requirements: "Active Medical Doctor (MD) license. 3+ years post-residency clinical experience in Internal Medicine or Family Medicine.",
    working_hours: "08:45–17:15 (4.5 days/week, flexible research half-day available)",
    holidays: "Weekends, National Holidays, 125+ annual days off",
    benefits: "Annual CME grant (¥300,000), malpractice coverage, relocation support, retirement pension.",
    feature_tags: %w[weekends_off near_station no_night_shift high_salary training_support relocation_support],
    views_count: 312
  },
  {
    facility: minato_hospital,
    occupation: occupations["clinical_lab_tech"],
    title: "Clinical Laboratory Technician (Cardiac & Abdominal Ultrasound Focus)",
    employment_type: "full_time",
    salary_min: 4_300_000,
    salary_max: 5_600_000,
    prefecture: "Tokyo",
    city: "Minato-ku",
    nearest_station: "Onarimon Station (3 min walk)",
    description: "Operate high-resolution echocardiography, ECG, and automated hematology analyzers in our central diagnostics wing. Minimal on-call rotation and strong support for sonographer board certification.",
    requirements: "Clinical Laboratory Technologist national license. Ultrasound experience strongly welcomed.",
    working_hours: "08:30–17:00 (avg overtime < 8 hrs/month)",
    holidays: "Weekends & Holidays off (122 days/year)",
    benefits: "Certification exam reimbursement, commuter pass, cafeteria subsidy, annual bonus (4.2 months).",
    feature_tags: %w[weekends_off near_station no_night_shift training_support],
    views_count: 145
  },
  {
    facility: minato_hospital,
    occupation: occupations["radiologic_tech"],
    title: "Radiologic Technologist — 3T MRI & Dual-Source CT Diagnostics",
    employment_type: "full_time",
    salary_min: 4_600_000,
    salary_max: 6_100_000,
    prefecture: "Tokyo",
    city: "Minato-ku",
    nearest_station: "Onarimon Station (3 min walk)",
    description: "Perform diagnostic imaging across two 3.0T MRI scanners, dual-source CT, and digital radiography in collaboration with board-certified radiologists.",
    requirements: "Radiologic Technologist license. New graduates and experienced CT/MRI technologists welcome.",
    working_hours: "08:30–17:00 (occasional weekend standby with compensatory day off)",
    holidays: "120 days/year",
    benefits: "Housing allowance, annual bonus, radiation health monitoring, conference support.",
    feature_tags: %w[near_station no_experience_ok housing_allowance training_support],
    views_count: 129
  },
  {
    facility: sakura_pharmacy,
    occupation: occupations["pharmacist"],
    title: "Managing & Dispensing Pharmacist — Zero Overtime, Weekends Off",
    employment_type: "full_time",
    salary_min: 5_800_000,
    salary_max: 7_400_000,
    prefecture: "Osaka",
    city: "Kita-ku, Osaka",
    nearest_station: "Osaka-Umeda Station (4 min walk)",
    description: "Dispense prescriptions from adjacent internal medicine and oncology clinics using automated tablet counters and cloud medication history. Participate in multidisciplinary home-care rounds twice a week.",
    requirements: "Japanese National Pharmacist License. 2+ years dispensing or hospital pharmacy experience preferred.",
    working_hours: "09:00–18:00 (Mon–Fri, average overtime < 3 hrs/month)",
    holidays: "Complete 2-day weekend (Sat/Sun/Holidays), 126 days/year",
    benefits: "E-learning CPE tuition covered 100%, childcare leave return bonus, commuter allowance up to ¥50,000/mo.",
    feature_tags: %w[weekends_off near_station no_night_shift high_salary childcare_support return_welcome],
    views_count: 215
  },
  {
    facility: sakura_pharmacy,
    occupation: occupations["pharmacist"],
    title: "Part-Time Pharmacist (Flexible 2–3 Days/Week, Return-to-Work Welcome)",
    employment_type: "part_time",
    salary_min: 2_800_000,
    salary_max: 3_600_000,
    prefecture: "Osaka",
    city: "Kita-ku, Osaka",
    nearest_station: "Osaka-Umeda Station (4 min walk)",
    description: "Flexible daytime shifts ideal for pharmacists balancing family commitments or returning after a career break. Pair-dispensing onboarding for your first month.",
    requirements: "National Pharmacist License. Career gap / return-to-work applicants warmly welcomed.",
    working_hours: "09:30–16:00 (2–3 days/week selectable)",
    holidays: "Weekends & Holidays off",
    benefits: "Hourly equivalent ¥2,800–¥3,200, full commuting stipend, prorated paid vacation.",
    feature_tags: %w[weekends_off near_station no_night_shift return_welcome childcare_support],
    views_count: 164
  },
  {
    facility: yokohama_rehab,
    occupation: occupations["physical_therapist"],
    title: "Physical Therapist (PT) — Orthopedic & Post-Op Rehabilitation",
    employment_type: "full_time",
    salary_min: 4_400_000,
    salary_max: 5_500_000,
    prefecture: "Kanagawa",
    city: "Nishi-ku, Yokohama",
    nearest_station: "Minatomirai Station (5 min walk)",
    description: "Deliver one-on-one musculoskeletal and post-stroke rehabilitation in our bright waterfront rehab gym. Weekly case conferences with orthopedic surgeons and senior PTs.",
    requirements: "Physical Therapist (PT) national license. New graduates and mid-career therapists both welcome.",
    working_hours: "08:30–17:30 (60-min break, almost no overtime)",
    holidays: "118 days/year (shift-based 2 days off/week + summer/winter leave)",
    benefits: "Annual ¥100,000 external workshop budget, uniform provided, retirement plan.",
    feature_tags: %w[near_station no_night_shift no_experience_ok training_support],
    views_count: 190
  },
  {
    facility: yokohama_rehab,
    occupation: occupations["occupational_therapist"],
    title: "Occupational Therapist (OT) — Convalescent Rehab & ADL Recovery",
    employment_type: "full_time",
    salary_min: 4_300_000,
    salary_max: 5_400_000,
    prefecture: "Kanagawa",
    city: "Nishi-ku, Yokohama",
    nearest_station: "Minatomirai Station (5 min walk)",
    description: "Help patients regain independence in activities of daily living (ADL), cognitive function, and safe home transitions alongside PTs, speech therapists, and social workers.",
    requirements: "Occupational Therapist (OT) national license.",
    working_hours: "08:30–17:30",
    holidays: "118 days/year",
    benefits: "External seminar allowance, commuter pass, childcare subsidy.",
    feature_tags: %w[near_station no_night_shift return_welcome childcare_support training_support],
    views_count: 112
  },
  {
    facility: yokohama_rehab,
    occupation: occupations["nurse"],
    title: "Day-Shift Outpatient & Rehab Nurse — No Night Shifts",
    employment_type: "full_time",
    salary_min: 4_800_000,
    salary_max: 5_700_000,
    prefecture: "Kanagawa",
    city: "Nishi-ku, Yokohama",
    nearest_station: "Minatomirai Station (5 min walk)",
    description: "Support orthopedic outpatient clinics and coordinate patient discharge plans with our rehabilitation specialists. Zero overnight shifts and predictable 17:30 finish.",
    requirements: "Registered Nurse (RN) license. Outpatient or ward background welcome.",
    working_hours: "08:30–17:30 (no night shifts)",
    holidays: "120 days/year (Sundays + 1 weekday off)",
    benefits: "Full social insurance, annual bonus 4.0 months, return-to-work mentorship.",
    feature_tags: %w[near_station no_night_shift return_welcome childcare_support],
    views_count: 204
  },
  {
    facility: yokohama_rehab,
    occupation: occupations["care_worker"],
    title: "Certified Care Worker — Rehabilitation Ward Multidisciplinary Support",
    employment_type: "full_time",
    salary_min: 3_600_000,
    salary_max: 4_400_000,
    prefecture: "Kanagawa",
    city: "Nishi-ku, Yokohama",
    nearest_station: "Minatomirai Station (5 min walk)",
    description: "Partner closely with nurses and therapists to assist recovering patients with mobility, meals, and daily wellness using modern patient-lift equipment.",
    requirements: "Certified Care Worker (Kaigo Fukushishi) or Care Worker Initial Training preferred; motivated beginners accepted.",
    working_hours: "Shift rotation (Early 07:30–16:30 / Day 08:30–17:30 / Late 10:30–19:30)",
    holidays: "116 days/year",
    benefits: "Qualification sponsorship, meal subsidy, housing allowance.",
    feature_tags: %w[near_station no_experience_ok housing_allowance training_support],
    views_count: 98
  },
  {
    facility: hakata_dental,
    occupation: occupations["dentist"],
    title: "Associate Dentist — Preventive, Prosthodontics & Digital Aligners",
    employment_type: "full_time",
    salary_min: 9_000_000,
    salary_max: 14_500_000,
    prefecture: "Fukuoka",
    city: "Hakata-ku, Fukuoka",
    nearest_station: "Hakata Station (2 min walk)",
    description: "Practice comprehensive general and aesthetic dentistry with iTero intraoral scanners, CBCT, and dedicated hygiene support. Minimum guarantee plus transparent percentage bonus.",
    requirements: "Japanese Dental License (DDS). 1+ years post-internship experience preferred.",
    working_hours: "09:30–18:30 (Mon–Fri, optional Saturday rotation with extra day off)",
    holidays: "125 days/year (Weekends & Holidays off option)",
    benefits: "Relocation package up to ¥400,000, external study group tuition, social insurance.",
    feature_tags: %w[weekends_off near_station no_night_shift high_salary relocation_support training_support],
    views_count: 176
  },
  {
    facility: hakata_dental,
    occupation: occupations["dental_hygienist"],
    title: "Dental Hygienist — Dedicated Maintenance Suite, 18:30 Finish",
    employment_type: "full_time",
    salary_min: 3_800_000,
    salary_max: 4_700_000,
    prefecture: "Fukuoka",
    city: "Hakata-ku, Fukuoka",
    nearest_station: "Hakata Station (2 min walk)",
    description: "45-minute dedicated periodontal maintenance slots with your own patient panel. AirFlow prophylaxis equipment and supportive 8-hygienist team.",
    requirements: "Dental Hygienist license. New graduates and returning hygienists welcome.",
    working_hours: "09:30–18:30 (no overtime)",
    holidays: "Complete 2.5 days off/week (130 days/year)",
    benefits: "Full social insurance, uniform & whitening benefits, paid seminars.",
    feature_tags: %w[weekends_off near_station no_night_shift no_experience_ok return_welcome],
    views_count: 158
  }
].freeze

created_jobs = {}
JOBS_DATA.each do |attrs|
  job = JobPosting.find_or_initialize_by(facility: attrs[:facility], title: attrs[:title])
  job.assign_attributes(attrs.merge(status: "published", published_at: Time.current - rand(1..14).days))
  job.save!
  created_jobs[attrs[:title]] = job
end

# Sample Saved Job for Hana Sato (Nurse)
day_nurse_job = created_jobs["Day-Shift Outpatient & Rehab Nurse — No Night Shifts"]
icu_nurse_job = created_jobs["ICU / Acute Care Registered Nurse (7:1 Staffing Ratio, Housing Allowance)"]
md_job = created_jobs["Internal Medicine Attending Physician — 4.5-Day Week, No Overnight Call"]
pharm_job = created_jobs["Managing & Dispensing Pharmacist — Zero Overtime, Weekends Off"]

SavedJob.find_or_create_by!(user: seeker_nurse, job_posting: day_nurse_job)

# Sample Direct Application + Conversation (Dr. Takahashi -> Minato Hospital)
unless Application.exists?(user: seeker_doctor, job_posting: md_job)
  ApplicationCreationService.call(
    user: seeker_doctor,
    job_posting: md_job,
    cover_message: "Hello Minato General Medical Center team, I am a board-certified internist with 9 years of outpatient and hospital experience. I would love to discuss the 4.5-day Internal Medicine Attending role.",
    desired_start_date: "Within 3 months"
  )
  conv = Conversation.find_by(facility: minato_hospital, seeker: seeker_doctor, job_posting: md_job)
  conv&.messages&.create!(
    sender: emp_minato,
    body: "Thank you for applying, Dr. Takahashi! Your background in internal medicine is an excellent match. Would you be available for a 30-minute video interview with our Chief of Medicine next Tuesday afternoon?"
  )
end

# Sample Pending Scout (Minato Hospital -> Hana Sato for ICU Nurse)
unless Scout.exists?(facility: minato_hospital, recipient: seeker_nurse, job_posting: icu_nurse_job)
  Scout.create!(
    facility: minato_hospital,
    sender: emp_minato,
    recipient: seeker_nurse,
    job_posting: icu_nurse_job,
    status: "sent",
    message: "Hello! We reviewed your anonymized ICU & surgical nursing profile and were impressed by your 6 years of acute care and ACLS credentials. Our 7:1 staffed ICU at Minato General Medical Center would love to invite you for a casual hospital tour and interview."
  )
end

# Sample Accepted Scout + Conversation (Sakura Pharmacy -> Yuki Nakamura)
unless Scout.exists?(facility: sakura_pharmacy, recipient: seeker_pharm, job_posting: pharm_job)
  scout = Scout.create!(
    facility: sakura_pharmacy,
    sender: emp_sakura,
    recipient: seeker_pharm,
    job_posting: pharm_job,
    status: "sent",
    message: "Hello! Your home-care pharmacy experience caught our eye. We are looking for a full-time pharmacist in Umeda with weekends off and zero overtime. Would you like to chat?"
  )
  ScoutAcceptanceService.call(
    scout: scout,
    reply_message: "Thank you for reaching out! I am very interested in Sakura Pharmacy's home-care rounds and weekends-off schedule. Let's schedule an initial conversation."
  )
end

PlatformStatsService.invalidate!

puts "==> Seed complete!"
puts "    Occupations: #{Occupation.count}"
puts "    Facilities:  #{Facility.count}"
puts "    Jobs:        #{JobPosting.count}"
puts "    Seekers:     #{User.where(role: 'seeker').count}"
puts "    Employers:   #{User.where(role: 'employer').count}"
puts "    Scouts:      #{Scout.count}"
puts "    Apps:        #{Application.count}"
