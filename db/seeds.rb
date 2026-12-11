# Idempotent seed data for MedLink (医療・介護求人・スカウトマッチングプラットフォーム)
puts "==> Seeding MedLink medical domain data (Japanese primary)..."

OCCUPATIONS_DATA = [
  { slug: "physician", name: "医師", category: "medical", display_order: 1,
    description: "総合内科・外科・小児科・精神科などの病院勤務医・クリニック医師・非常勤医師" },
  { slug: "nurse", name: "看護師", category: "medical", display_order: 2,
    description: "病棟・ICU・救急・手術室・外来・訪問看護などの正看護師・准看護師" },
  { slug: "pharmacist", name: "薬剤師", category: "pharmacy", display_order: 3,
    description: "調剤薬局・病院薬剤師・在宅医療・ドラッグストアの薬剤師" },
  { slug: "dentist", name: "歯科医師", category: "dental", display_order: 4,
    description: "一般歯科・矯正歯科・口腔外科・小児歯科・訪問歯科の歯科医師" },
  { slug: "dental_hygienist", name: "歯科衛生士", category: "dental", display_order: 5,
    description: "予防歯科・歯周病メンテナンス・保健指導を担う歯科衛生士" },
  { slug: "physical_therapist", name: "理学療法士（PT）", category: "rehabilitation", display_order: 6,
    description: "整形外科・脳血管・心大血管・回復期・スポーツリハビリテーション" },
  { slug: "occupational_therapist", name: "作業療法士（OT）", category: "rehabilitation", display_order: 7,
    description: "ADL回復支援・高次脳機能リハビリ・在宅復帰支援" },
  { slug: "clinical_lab_tech", name: "臨床検査技師", category: "diagnostics", display_order: 8,
    description: "検体検査・生理機能検査（エコー・心電図）・病理検査" },
  { slug: "radiologic_tech", name: "診療放射線技師", category: "diagnostics", display_order: 9,
    description: "CT・MRI・一般撮影・マンモグラフィ・血管造影などの画像診断" },
  { slug: "care_worker", name: "介護職・介護福祉士", category: "nursing_care", display_order: 10,
    description: "特別養護老人ホーム・介護老人保健施設・病院介護・訪問介護" }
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
  user.locale = "ja"
  user.password = "password123" if user.new_record?
  user.save!
  user
end

# Employers
emp_minato = upsert_user(email: "employer@minato-med.jp", full_name: "清水 遥（港区総合医療センター 採用担当）", role: "employer")
emp_sakura = upsert_user(email: "hr@sakura-pharma.jp", full_name: "藤本 太郎（さくら調剤薬局グループ 人事部）", role: "employer")
emp_yokohama = upsert_user(email: "recruiting@yokohama-rehab.jp", full_name: "青木 恵美（横浜ベイリハビリ病院 採用課）", role: "employer")
emp_hakata = upsert_user(email: "admin@hakata-dental.jp", full_name: "森 亮平（博多スマイル歯科 院長）", role: "employer")

# Facilities (upsert by user so re-seeding updates existing English facilities cleanly)
def upsert_facility(user:, attrs:)
  facility = user.facilities.order(:id).first || user.facilities.build
  facility.update!(attrs)
  facility
end

minato_hospital = upsert_facility(
  user: emp_minato,
  attrs: {
    name: "港区総合医療センター",
    facility_type: "hospital",
    prefecture: "Tokyo",
    city: "港区",
    address_line: "東京都港区芝公園2-14-8",
    nearest_station: "都営三田線 御成門駅 徒歩3分",
    bed_count: 380,
    staff_count: 720,
    website_url: "https://minato-med.example.jp",
    description: "24時間救急・循環器・総合内科・高度画像診断を担う地域中核の急性期総合病院です。看護配置7対1を維持し、電子カルテ・24時間院内託児所・教育プリセプター制度を完備しています。",
    verified: true
  }
)

sakura_pharmacy = upsert_facility(
  user: emp_sakura,
  attrs: {
    name: "さくら調剤薬局 梅田本店",
    facility_type: "pharmacy",
    prefecture: "Osaka",
    city: "大阪市北区",
    address_line: "大阪府大阪市北区梅田1-8-22",
    nearest_station: "阪急 大阪梅田駅 徒歩4分",
    bed_count: 0,
    staff_count: 42,
    website_url: "https://sakura-pharma.example.jp",
    description: "外来がん化学療法サポートと在宅医療（居宅療養管理指導）に強みを持つ調剤薬局です。自動分包機・クラウド電子薬歴を導入し、残業ほぼゼロのシフト体制を実現しています。",
    verified: true
  }
)

yokohama_rehab = upsert_facility(
  user: emp_yokohama,
  attrs: {
    name: "横浜ベイ リハビリテーション・整形外科病院",
    facility_type: "rehab_center",
    prefecture: "Kanagawa",
    city: "横浜市西区",
    address_line: "神奈川県横浜市西区みなとみらい3-5-1",
    nearest_station: "みなとみらい駅 徒歩5分",
    bed_count: 120,
    staff_count: 195,
    website_url: "https://yokohama-rehab.example.jp",
    description: "回復期リハビリテーション病棟とスポーツ整形外来を併設する専門病院です。医師・看護師・PT・OT・介護福祉士が多職種チームで在宅復帰を支援しています。",
    verified: true
  }
)

hakata_dental = upsert_facility(
  user: emp_hakata,
  attrs: {
    name: "博多スマイル歯科・予防クリニック",
    facility_type: "dental_clinic",
    prefecture: "Fukuoka",
    city: "福岡市博多区",
    address_line: "福岡県福岡市博多区博多駅前2-3-10",
    nearest_station: "JR博多駅 徒歩2分",
    bed_count: 0,
    staff_count: 24,
    website_url: "https://hakata-dental.example.jp",
    description: "予防歯科とデジタル審美治療に注力する駅近クリニックです。口腔内スキャナー（iTero）・歯科用CT・個室メンテナンスルームを完備し、残業なし・週休2.5日を実現しています。",
    verified: true
  }
)

# Job Seekers
seeker_nurse = upsert_user(email: "nurse@example.com", full_name: "佐藤 花", role: "seeker")
seeker_nurse.seeker_profile.update!(
  primary_occupation: occupations["nurse"],
  headline: "急性期病棟・ICU経験6年の正看護師（ACLS取得）",
  bio: "三次救急・ICU病棟で6年間勤務し、人工呼吸器管理・周術期看護・新人プリセプターを担当してきました。都内・神奈川エリアで7対1体制の急性期病院、または日勤中心の外来・リハビリ病院での活躍を希望しています。",
  years_experience: 6,
  licenses: [
    { "name" => "正看護師免許", "year" => 2020 },
    { "name" => "BLS / ACLS プロバイダー", "year" => 2024 }
  ],
  work_history: [
    { "facility" => "渋谷中央病院", "role" => "ICU病棟 看護師", "period" => "2022年4月〜現在", "summary" => "16床のICUにて心臓血管外科術後・重症患者の集中治療看護を担当。" },
    { "facility" => "目黒総合病院", "role" => "外科病棟 看護師", "period" => "2020年4月〜2022年3月", "summary" => "周術期看護および退院支援カンファレンスを担当。" }
  ],
  preferred_prefectures: %w[Tokyo Kanagawa],
  preferred_employment_types: %w[full_time],
  desired_salary_min: 5_500_000,
  scoutable: true,
  available_from: "1ヶ月以内"
)

seeker_doctor = upsert_user(email: "doctor@example.com", full_name: "高橋 健司（医師）", role: "seeker")
seeker_doctor.seeker_profile.update!(
  primary_occupation: occupations["physician"],
  headline: "日本内科学会 総合内科専門医（臨床経験9年）",
  bio: "一般内科・糖尿病内分泌外来を中心に9年間の臨床経験があります。首都圏エリアで週4日〜4.5日勤務・当直なしの常勤またはスポット勤務を希望しています。",
  years_experience: 9,
  licenses: [
    { "name" => "医師免許", "year" => 2017 },
    { "name" => "日本内科学会 認定内科医・総合内科専門医", "year" => 2021 }
  ],
  work_history: [
    { "facility" => "東京都立総合医療センター", "role" => "内科 医長", "period" => "2021年4月〜現在", "summary" => "外来診療および入院コンサルテーション・初期研修医指導を担当。" }
  ],
  preferred_prefectures: %w[Tokyo Kanagawa Chiba],
  preferred_employment_types: %w[full_time locum],
  desired_salary_min: 15_000_000,
  scoutable: true,
  available_from: "3ヶ月以内"
)

seeker_pharm = upsert_user(email: "pharmacist@example.com", full_name: "中村 優希", role: "seeker")
seeker_pharm.seeker_profile.update!(
  primary_occupation: occupations["pharmacist"],
  headline: "調剤・在宅医療経験5年の管理薬剤師",
  bio: "多科応需の門前薬局にて1日80枚以上の処方箋対応および個人宅・施設への在宅訪問服薬指導を経験。関西圏で土日祝休み・残業少なめの職場を探しています。",
  years_experience: 5,
  licenses: [
    { "name" => "薬剤師免許", "year" => 2021 },
    { "name" => "研修認定薬剤師", "year" => 2025 }
  ],
  work_history: [
    { "facility" => "関西ウェルネス薬局", "role" => "主任薬剤師", "period" => "2021年4月〜現在", "summary" => "処方監査・服薬指導および多職種連携の在宅訪問業務を統括。" }
  ],
  preferred_prefectures: %w[Osaka Hyogo Kyoto],
  preferred_employment_types: %w[full_time part_time],
  desired_salary_min: 5_800_000,
  scoutable: true,
  available_from: "即日可能"
)

seeker_pt = upsert_user(email: "pt@example.com", full_name: "渡辺 大樹", role: "seeker")
seeker_pt.seeker_profile.update!(
  primary_occupation: occupations["physical_therapist"],
  headline: "運動器・スポーツリハビリ経験4年の理学療法士（PT）",
  bio: "膝・肩関節術後の運動器リハビリテーションおよび歩行獲得支援に強みがあります。エビデンスに基づく勉強会が活発なリハビリ施設を希望しています。",
  years_experience: 4,
  licenses: [
    { "name" => "理学療法士免許", "year" => 2022 }
  ],
  work_history: [
    { "facility" => "川崎整形外科クリニック", "role" => "理学療法士", "period" => "2022年4月〜現在", "summary" => "外来運動器リハビリテーションおよびスポーツ復帰支援。" }
  ],
  preferred_prefectures: %w[Kanagawa Tokyo],
  preferred_employment_types: %w[full_time],
  desired_salary_min: 4_500_000,
  scoutable: true,
  available_from: "2ヶ月以内"
)

seeker_lab = upsert_user(email: "labtech@example.com", full_name: "小林 美奈", role: "seeker")
seeker_lab.seeker_profile.update!(
  primary_occupation: occupations["clinical_lab_tech"],
  headline: "超音波検査士資格保有の臨床検査技師（経験3年）",
  bio: "腹部・心エコー検査、心電図などの生理機能検査および生化学・血液検査を担当しています。都内・千葉エリアで日勤常勤を探しています。",
  years_experience: 3,
  licenses: [
    { "name" => "臨床検査技師免許", "year" => 2023 },
    { "name" => "超音波検査士（消化器）", "year" => 2025 }
  ],
  work_history: [
    { "facility" => "千葉メディカル検査センター", "role" => "臨床検査技師", "period" => "2023年4月〜現在", "summary" => "生理機能検査および検体検査業務。" }
  ],
  preferred_prefectures: %w[Tokyo Chiba Saitama],
  preferred_employment_types: %w[full_time contract],
  desired_salary_min: 4_200_000,
  scoutable: true,
  available_from: "良い求人があれば"
)

# Refresh job postings cleanly (avoid duplicate old English seed titles if re-seeding)
SEED_JOBS_DATA = [
  {
    key: "minato_icu_nurse",
    facility: minato_hospital,
    occupation: occupations["nurse"],
    title: "ICU・急性期病棟 看護師（看護配置7対1／住宅手当・24h託児所完備）",
    employment_type: "full_time",
    salary_min: 5_400_000,
    salary_max: 6_800_000,
    prefecture: "Tokyo",
    city: "港区",
    nearest_station: "御成門駅 徒歩3分",
    description: "16床のICUおよび急性期外科病棟での看護業務です。看護配置7対1を手厚く維持し、電子カルテ・チームナーシング体制を採用。クリティカルケア領域へのステップアップ研修も充実しています。",
    requirements: "正看護師免許をお持ちの方。病棟経験1年以上歓迎（ブランクのある方も4週間の復職支援プログラムあり）。",
    working_hours: "2交代制：日勤 08:30〜17:00 ／ 夜勤 16:30〜09:00（夜勤月4回程度）",
    holidays: "年間休日124日（4週8休以上＋夏季・年末年始休暇）",
    benefits: "看護師寮または住宅手当月4.5万円、24時間院内託児所、社会保険完備、ACLS・学会参加費補助。",
    feature_tags: %w[near_station childcare_support housing_allowance training_support high_salary],
    views_count: 248
  },
  {
    key: "minato_physician",
    facility: minato_hospital,
    occupation: occupations["physician"],
    title: "総合内科 常勤医師（週4.5日勤務・当直なし・年俸1,500万〜2,000万円）",
    employment_type: "full_time",
    salary_min: 15_000_000,
    salary_max: 20_000_000,
    prefecture: "Tokyo",
    city: "港区",
    nearest_station: "御成門駅 徒歩3分",
    description: "一般内科外来および多職種連携の病棟コンサルテーションをご担当いただきます。医師事務作業補助者（クラーク）を全診察室に配置し、診療に集中できる環境です。",
    requirements: "医師免許（初期研修修了後3年以上、内科専門医・総合診療専門医歓迎）。",
    working_hours: "08:45〜17:15（週4.5日勤務、研究日設定可・当直なし）",
    holidays: "土日祝休み・年間休日125日以上",
    benefits: "学会・研修費年30万円支給、医師賠償責任保険加入、転居費用補助、退職金制度。",
    feature_tags: %w[weekends_off near_station no_night_shift high_salary training_support relocation_support],
    views_count: 312
  },
  {
    key: "minato_lab_tech",
    facility: minato_hospital,
    occupation: occupations["clinical_lab_tech"],
    title: "臨床検査技師（心エコー・腹部エコー中心／土日祝休み・残業月8h未満）",
    employment_type: "full_time",
    salary_min: 4_300_000,
    salary_max: 5_600_000,
    prefecture: "Tokyo",
    city: "港区",
    nearest_station: "御成門駅 徒歩3分",
    description: "中央検査部にて心エコー・腹部エコー・心電図・自動分析装置を用いた検体検査を担当します。超音波検査士の資格取得支援・症例検討会が充実しています。",
    requirements: "臨床検査技師免許。エコー経験者優遇。",
    working_hours: "08:30〜17:00（平均残業8時間未満／月）",
    holidays: "完全週休2日制（土日祝）・年間休日122日",
    benefits: "賞与年2回（計4.2ヶ月分）、資格取得支援、交通費全額支給、職員食堂あり。",
    feature_tags: %w[weekends_off near_station no_night_shift training_support],
    views_count: 145
  },
  {
    key: "minato_rad_tech",
    facility: minato_hospital,
    occupation: occupations["radiologic_tech"],
    title: "診療放射線技師（3.0T MRI・最新CT導入／新卒・未経験相談可）",
    employment_type: "full_time",
    salary_min: 4_600_000,
    salary_max: 6_100_000,
    prefecture: "Tokyo",
    city: "港区",
    nearest_station: "御成門駅 徒歩3分",
    description: "3.0テスラMRI2台・デュアルソースCT・デジタル一般撮影装置を用いた高度画像診断業務です。放射線科専門医と連携しスキルアップできます。",
    requirements: "診療放射線技師免許（新卒・第2新卒およびCT/MRI経験者いずれも歓迎）。",
    working_hours: "08:30〜17:00（週末待機は代休完全取得）",
    holidays: "年間休日120日",
    benefits: "住宅手当、賞与年2回、放射線健康管理、学会参加補助。",
    feature_tags: %w[near_station no_experience_ok housing_allowance training_support],
    views_count: 129
  },
  {
    key: "sakura_pharm_ft",
    facility: sakura_pharmacy,
    occupation: occupations["pharmacist"],
    title: "調剤・在宅医療 薬剤師（完全土日祝休み・残業ほぼなし・年収580万〜740万円）",
    employment_type: "full_time",
    salary_min: 5_800_000,
    salary_max: 7_400_000,
    prefecture: "Osaka",
    city: "大阪市北区",
    nearest_station: "大阪梅田駅 徒歩4分",
    description: "隣接する内科・腫瘍内科クリニックの処方箋応需と、週2回の在宅訪問服薬指導を担当します。最新の自動監査システムにより安全かつ定時退社できる体制です。",
    requirements: "薬剤師免許をお持ちの方（調剤または病院薬剤師経験2年以上優遇）。",
    working_hours: "09:00〜18:00（月〜金、平均残業3時間未満／月）",
    holidays: "完全週休2日制（土日祝）・年間休日126日",
    benefits: "認定薬剤師eラーニング費用全額負担、育休復帰お祝い金、通勤手当月5万円まで。",
    feature_tags: %w[weekends_off near_station no_night_shift high_salary childcare_support return_welcome],
    views_count: 215
  },
  {
    key: "sakura_pharm_pt",
    facility: sakura_pharmacy,
    occupation: occupations["pharmacist"],
    title: "パート薬剤師（週2〜3日・16時上がり可／ブランク歓迎）",
    employment_type: "part_time",
    salary_min: 2_800_000,
    salary_max: 3_600_000,
    prefecture: "Osaka",
    city: "大阪市北区",
    nearest_station: "大阪梅田駅 徒歩4分",
    description: "子育てやご家庭と両立しやすい日勤シフトのパート募集です。入職後1ヶ月は先輩薬剤師とのペア監査でブランク復帰をしっかりサポートします。",
    requirements: "薬剤師免許をお持ちの方（ブランクのある方も大歓迎）。",
    working_hours: "09:30〜16:00（週2〜3日選択可）",
    holidays: "土日祝休み",
    benefits: "時給2,800〜3,200円相当、交通費全額支給、有給休暇法定通り付与。",
    feature_tags: %w[weekends_off near_station no_night_shift return_welcome childcare_support],
    views_count: 164
  },
  {
    key: "yokohama_pt",
    facility: yokohama_rehab,
    occupation: occupations["physical_therapist"],
    title: "理学療法士（PT）— 回復期・スポーツ整形リハビリ（年間研修補助10万円）",
    employment_type: "full_time",
    salary_min: 4_400_000,
    salary_max: 5_500_000,
    prefecture: "Kanagawa",
    city: "横浜市西区",
    nearest_station: "みなとみらい駅 徒歩5分",
    description: "開放感あるみなとみらいのリハビリ室にて、整形外科術後・脳血管疾患患者様への個別リハビリテーションを実施。整形外科医との症例カンファレンスを毎週開催しています。",
    requirements: "理学療法士免許（新卒・経験者ともに歓迎）。",
    working_hours: "08:30〜17:30（休憩60分・残業ほぼなし）",
    holidays: "年間休日118日（週休2日シフト制＋夏季・冬季休暇）",
    benefits: "外部研修・資格取得費 年10万円補助、制服貸与、退職金制度。",
    feature_tags: %w[near_station no_night_shift no_experience_ok training_support],
    views_count: 190
  },
  {
    key: "yokohama_ot",
    facility: yokohama_rehab,
    occupation: occupations["occupational_therapist"],
    title: "作業療法士（OT）— 回復期病棟ADL支援・在宅復帰リハビリ",
    employment_type: "full_time",
    salary_min: 4_300_000,
    salary_max: 5_400_000,
    prefecture: "Kanagawa",
    city: "横浜市西区",
    nearest_station: "みなとみらい駅 徒歩5分",
    description: "日常生活動作（ADL）の回復支援、高次脳機能訓練、退院前家屋評価などをPT・ST・MSWとチームで行います。",
    requirements: "作業療法士免許をお持ちの方。",
    working_hours: "08:30〜17:30",
    holidays: "年間休日118日",
    benefits: "外部セミナー補助、交通費全額支給、育児支援制度。",
    feature_tags: %w[near_station no_night_shift return_welcome childcare_support training_support],
    views_count: 112
  },
  {
    key: "yokohama_nurse",
    facility: yokohama_rehab,
    occupation: occupations["nurse"],
    title: "日勤のみ外来・リハビリ看護師（夜勤なし・17:30定時退社）",
    employment_type: "full_time",
    salary_min: 4_800_000,
    salary_max: 5_700_000,
    prefecture: "Kanagawa",
    city: "横浜市西区",
    nearest_station: "みなとみらい駅 徒歩5分",
    description: "整形外科外来および退院支援調整を担当する日勤常勤ポジションです。夜勤なし・残業少なめでワークライフバランスを重視される看護師に最適です。",
    requirements: "正看護師免許（外来・病棟経験不問、ブランク可）。",
    working_hours: "08:30〜17:30（夜勤なし）",
    holidays: "年間休日120日（日曜＋平日1日休み）",
    benefits: "社会保険完備、賞与年2回（計4.0ヶ月分）、復職メンター制度。",
    feature_tags: %w[near_station no_night_shift return_welcome childcare_support],
    views_count: 204
  },
  {
    key: "yokohama_care",
    facility: yokohama_rehab,
    occupation: occupations["care_worker"],
    title: "介護福祉士・看護助手（回復期病棟／無資格・未経験可／資格取得支援）",
    employment_type: "full_time",
    salary_min: 3_600_000,
    salary_max: 4_400_000,
    prefecture: "Kanagawa",
    city: "横浜市西区",
    nearest_station: "みなとみらい駅 徒歩5分",
    description: "看護師・リハビリスタッフと連携し、回復期の患者様の移乗・食事・入浴などの生活支援を行います。最新リフト機器導入で身体的負担を軽減しています。",
    requirements: "介護福祉士または初任者研修歓迎（未経験の方も丁寧に指導します）。",
    working_hours: "シフト制（早番 07:30〜16:30 ／ 日勤 08:30〜17:30 ／ 遅番 10:30〜19:30）",
    holidays: "年間休日116日",
    benefits: "介護福祉士実務者研修費用補助、食事補助、住宅手当。",
    feature_tags: %w[near_station no_experience_ok housing_allowance training_support],
    views_count: 98
  },
  {
    key: "hakata_dentist",
    facility: hakata_dental,
    occupation: occupations["dentist"],
    title: "勤務歯科医師（予防・補綴・マウスピース矯正／最低保証＋歩合・転居支援）",
    employment_type: "full_time",
    salary_min: 9_000_000,
    salary_max: 14_500_000,
    prefecture: "Fukuoka",
    city: "福岡市博多区",
    nearest_station: "JR博多駅 徒歩2分",
    description: "iTero口腔内スキャナー・歯科用CTを完備し、一般歯科から自費補綴・アライナー矯正まで幅広く診療できます。最低保証に加え透明性の高い歩合評価制度を採用。",
    requirements: "歯科医師免許（臨床研修修了後1年以上優遇）。",
    working_hours: "09:30〜18:30（月〜金、土曜シフト時は振替休日あり）",
    holidays: "年間休日125日（土日祝休み選択可）",
    benefits: "転居支度金最大40万円、外部勉強会費補助、社会保険完備。",
    feature_tags: %w[weekends_off near_station no_night_shift high_salary relocation_support training_support],
    views_count: 176
  },
  {
    key: "hakata_dh",
    facility: hakata_dental,
    occupation: occupations["dental_hygienist"],
    title: "歯科衛生士（完全個室メンテナンス45分枠・18:30退勤・週休2.5日）",
    employment_type: "full_time",
    salary_min: 3_800_000,
    salary_max: 4_700_000,
    prefecture: "Fukuoka",
    city: "福岡市博多区",
    nearest_station: "JR博多駅 徒歩2分",
    description: "患者様1人あたり45分の担当衛生士制で、エアフローを用いた予防メンテナンスに専念できます。衛生士8名が在籍し、新卒・ブランク復帰も安心の環境です。",
    requirements: "歯科衛生士免許（新卒・ブランクのある方も歓迎）。",
    working_hours: "09:30〜18:30（残業ほぼゼロ）",
    holidays: "完全週休2.5日制（年間休日130日）",
    benefits: "社会保険完備、制服貸与・ホワイトニング社員特典、セミナー参加補助。",
    feature_tags: %w[weekends_off near_station no_night_shift no_experience_ok return_welcome],
    views_count: 158
  }
].freeze

# Clean old seeded English jobs if present when re-running seeds on existing local DB
old_english_titles = [
  "ICU / Acute Care Registered Nurse (7:1 Staffing Ratio, Housing Allowance)",
  "Internal Medicine Attending Physician — 4.5-Day Week, No Overnight Call",
  "Clinical Laboratory Technician (Cardiac & Abdominal Ultrasound Focus)",
  "Radiologic Technologist — 3T MRI & Dual-Source CT Diagnostics",
  "Managing & Dispensing Pharmacist — Zero Overtime, Weekends Off",
  "Part-Time Pharmacist (Flexible 2–3 Days/Week, Return-to-Work Welcome)",
  "Physical Therapist (PT) — Orthopedic & Post-Op Rehabilitation",
  "Occupational Therapist (OT) — Convalescent Rehab & ADL Recovery",
  "Day-Shift Outpatient & Rehab Nurse — No Night Shifts",
  "Certified Care Worker — Rehabilitation Ward Multidisciplinary Support",
  "Associate Dentist — Preventive, Prosthodontics & Digital Aligners",
  "Dental Hygienist — Dedicated Maintenance Suite, 18:30 Finish"
]
JobPosting.where(title: old_english_titles).destroy_all

created_jobs = {}
SEED_JOBS_DATA.each do |attrs|
  key = attrs[:key]
  job_attrs = attrs.except(:key)
  job = JobPosting.find_or_initialize_by(facility: job_attrs[:facility], title: job_attrs[:title])
  job.assign_attributes(job_attrs.merge(status: "published", published_at: Time.current - rand(1..14).days))
  job.save!
  created_jobs[key] = job
end

day_nurse_job = created_jobs["yokohama_nurse"]
icu_nurse_job = created_jobs["minato_icu_nurse"]
md_job = created_jobs["minato_physician"]
pharm_job = created_jobs["sakura_pharm_ft"]

SavedJob.find_or_create_by!(user: seeker_nurse, job_posting: day_nurse_job)

# Sample Direct Application + Conversation (Dr. Takahashi -> Minato Hospital)
unless Application.exists?(user: seeker_doctor, job_posting: md_job)
  ApplicationCreationService.call(
    user: seeker_doctor,
    job_posting: md_job,
    cover_message: "港区総合医療センター 採用ご担当者様。総合内科専門医として9年間勤務しております高橋と申します。週4.5日・当直なしの内科常勤ポジションに強い関心があり応募いたしました。ぜひ一度お話しできれば幸いです。",
    desired_start_date: "3ヶ月以内"
  )
  conv = Conversation.find_by(facility: minato_hospital, seeker: seeker_doctor, job_posting: md_job)
  conv&.messages&.create!(
    sender: emp_minato,
    body: "高橋先生、ご応募ありがとうございます！総合内科での豊富なご経験が当院の体制にぴったりだと感じております。来週火曜日の午後に内科部長との30分オンライン面談はいかがでしょうか？"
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
    message: "匿名プロフィールを拝見し、ICU・外科病棟での6年間のご経験とACLS資格に大変魅力を感じスカウトをお送りいたしました。看護配置7対1の当院ICU病棟の見学も兼ねて、まずはカジュアルにお話ししませんか？"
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
    message: "在宅訪問服薬指導のご経験を拝見しご連絡いたしました。梅田本店にて完全土日祝休み・残業ほぼなしの正職員薬剤師を募集しております。ぜひ詳細をお話しできれば幸いです。"
  )
  ScoutAcceptanceService.call(
    scout: scout,
    reply_message: "スカウトをありがとうございます！在宅医療と土日祝休みの体制にとても惹かれました。ぜひ初回面談の日程を調整させてください。"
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
