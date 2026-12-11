class MatchScoringService
  Result = Struct.new(:score, :reasons, keyword_init: true)

  def self.call(seeker_profile:, job_posting:)
    new(seeker_profile:, job_posting:).call
  end

  def initialize(seeker_profile:, job_posting:)
    @profile = seeker_profile
    @job = job_posting
  end

  def call
    return Result.new(score: nil, reasons: []) unless @profile && @job

    score = 0
    reasons = []

    # 1. Primary Occupation Match (40 pts)
    if @profile.primary_occupation_id.present?
      if @profile.primary_occupation_id == @job.occupation_id
        score += 40
        reasons << I18n.t("medlink.match_reasons.exact_occupation")
      elsif @profile.primary_occupation&.category == @job.occupation&.category
        score += 18
        reasons << I18n.t("medlink.match_reasons.related_occupation")
      end
    else
      score += 15
    end

    # 2. Preferred Location Match (25 pts)
    if @profile.preferred_prefectures.present?
      if @profile.preferred_prefectures.include?(@job.prefecture)
        score += 25
        reasons << I18n.t(
          "medlink.match_reasons.preferred_prefecture",
          prefecture: MedicalConstants.prefecture_label(@job.prefecture)
        )
      end
    else
      score += 15
    end

    # 3. Employment Type Match (15 pts)
    if @profile.preferred_employment_types.present?
      if @profile.preferred_employment_types.include?(@job.employment_type)
        score += 15
        reasons << I18n.t(
          "medlink.match_reasons.employment_type",
          employment_type: MedicalConstants.employment_type_label(@job.employment_type)
        )
      end
    else
      score += 10
    end

    # 4. Salary Alignment (20 pts)
    if @profile.desired_salary_min.present? && @job.salary_max.present?
      if @job.salary_max >= @profile.desired_salary_min
        score += 20
        reasons << I18n.t("medlink.match_reasons.salary_met")
      elsif @job.salary_max >= (@profile.desired_salary_min * 0.85)
        score += 10
        reasons << I18n.t("medlink.match_reasons.salary_close")
      end
    else
      score += 12
    end

    Result.new(score: score.clamp(0, 100), reasons: reasons)
  end
end
