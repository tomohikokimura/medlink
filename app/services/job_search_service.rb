class JobSearchService
  DEFAULT_PER_PAGE = 12
  MAX_PER_PAGE = 50

  Result = Struct.new(:records, :total_count, :page, :per_page, :total_pages, keyword_init: true)

  def self.call(params = {})
    new(params).call
  end

  def initialize(params = {})
    @params = params.to_h.with_indifferent_access
  end

  def call
    scope = JobPosting.published.includes(:facility, :occupation)

    if @params[:occupation].present?
      scope = scope.joins(:occupation).where(occupations: { slug: @params[:occupation] })
    elsif @params[:occupation_id].present?
      scope = scope.where(occupation_id: @params[:occupation_id])
    end

    if @params[:prefecture].present?
      scope = scope.where(prefecture: @params[:prefecture])
    end

    if @params[:employment_type].present?
      scope = scope.where(employment_type: @params[:employment_type])
    end

    if @params[:facility_type].present?
      scope = scope.joins(:facility).where(facilities: { facility_type: @params[:facility_type] })
    end

    if @params[:min_salary].present? && @params[:min_salary].to_i.positive?
      min_sal = @params[:min_salary].to_i
      scope = scope.where("COALESCE(job_postings.salary_max, job_postings.salary_min, 0) >= ?", min_sal)
    end

    tags = Array(@params[:tags]).reject(&:blank?)
    if tags.any?
      scope = scope.where("job_postings.feature_tags @> ARRAY[?]::varchar[]", tags)
    end

    if @params[:q].present?
      pattern = "%#{ActiveRecord::Base.sanitize_sql_like(@params[:q].to_s.strip)}%"
      scope = scope.joins(:facility, :occupation).where(
        "job_postings.title ILIKE :q OR job_postings.description ILIKE :q OR job_postings.city ILIKE :q OR facilities.name ILIKE :q OR occupations.name ILIKE :q",
        q: pattern
      )
    end

    scope = apply_sort(scope)

    page = [ @params[:page].to_i, 1 ].max
    per_page = (@params[:per_page].to_i.positive? ? @params[:per_page].to_i : DEFAULT_PER_PAGE).clamp(1, MAX_PER_PAGE)
    total_count = scope.count
    records = scope.offset((page - 1) * per_page).limit(per_page).to_a

    Result.new(
      records: records,
      total_count: total_count,
      page: page,
      per_page: per_page,
      total_pages: (total_count.to_f / per_page).ceil
    )
  end

  private

  def apply_sort(scope)
    case @params[:sort]
    when "salary_desc"
      scope.order(Arel.sql("COALESCE(job_postings.salary_max, job_postings.salary_min, 0) DESC, job_postings.published_at DESC"))
    when "popular"
      scope.order(views_count: :desc, applications_count: :desc, published_at: :desc)
    else
      scope.order(published_at: :desc, created_at: :desc)
    end
  end
end
