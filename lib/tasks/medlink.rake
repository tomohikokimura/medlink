namespace :medlink do
  desc "Idempotently seed the canonical medical occupations taxonomy"
  task seed_taxonomy: :environment do
    occupations_data = [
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
    ]

    occupations_data.each do |attrs|
      occ = Occupation.find_or_initialize_by(slug: attrs[:slug])
      occ.assign_attributes(attrs)
      occ.save!
    end

    PlatformStatsService.invalidate!
    puts "Seeded #{Occupation.count} medical occupations."
  end
end
