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
        reasons << "Matches your primary profession"
      elsif @profile.primary_occupation&.category == @job.occupation&.category
        score += 18
        reasons << "Related medical specialty"
      end
    else
      score += 15
    end

    # 2. Preferred Location Match (25 pts)
    if @profile.preferred_prefectures.present?
      if @profile.preferred_prefectures.include?(@job.prefecture)
        score += 25
        reasons << "In your preferred prefecture (#{@job.prefecture})"
      end
    else
      score += 15
    end

    # 3. Employment Type Match (15 pts)
    if @profile.preferred_employment_types.present?
      if @profile.preferred_employment_types.include?(@job.employment_type)
        score += 15
        reasons << "Matches #{MedicalConstants::EMPLOYMENT_TYPES[@job.employment_type]} preference"
      end
    else
      score += 10
    end

    # 4. Salary Alignment (20 pts)
    if @profile.desired_salary_min.present? && @job.salary_max.present?
      if @job.salary_max >= @profile.desired_salary_min
        score += 20
        reasons << "Meets your target salary"
      elsif @job.salary_max >= (@profile.desired_salary_min * 0.85)
        score += 10
        reasons << "Close to your target salary"
      end
    else
      score += 12
    end

    Result.new(score: score.clamp(0, 100), reasons: reasons)
  end
end
