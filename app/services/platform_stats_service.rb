class PlatformStatsService
  CACHE_KEY_PREFIX = "medlink:platform_stats:v2".freeze
  CACHE_TTL = 10.minutes

  def self.cache_key(locale = I18n.locale)
    "#{CACHE_KEY_PREFIX}:#{locale}"
  end

  def self.fetch
    Rails.cache.fetch(cache_key(I18n.locale), expires_in: CACHE_TTL) do
      counts_by_occupation = JobPosting.published.group(:occupation_id).count

      occupations = Occupation.ordered.map do |occ|
        {
          id: occ.id,
          slug: occ.slug,
          name: MedicalConstants.occupation_name(occ),
          category: occ.category,
          description: MedicalConstants.occupation_description(occ),
          published_jobs_count: counts_by_occupation[occ.id] || 0
        }
      end

      {
        total_published_jobs: JobPosting.published.count,
        total_facilities: Facility.count,
        total_scoutable_professionals: SeekerProfile.scoutable.count,
        occupations: occupations
      }
    end
  end

  def self.invalidate!
    I18n.available_locales.each do |loc|
      Rails.cache.delete(cache_key(loc))
    end
  end
end
