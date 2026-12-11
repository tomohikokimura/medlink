class PlatformStatsService
  CACHE_KEY = "medlink:platform_stats:v1".freeze
  CACHE_TTL = 10.minutes

  def self.fetch
    Rails.cache.fetch(CACHE_KEY, expires_in: CACHE_TTL) do
      counts_by_occupation = JobPosting.published.group(:occupation_id).count

      occupations = Occupation.ordered.map do |occ|
        {
          id: occ.id,
          slug: occ.slug,
          name: occ.name,
          category: occ.category,
          description: occ.description,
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
    Rails.cache.delete(CACHE_KEY)
  end
end
