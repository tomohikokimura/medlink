class JobPosting < ApplicationRecord
  STATUSES = %w[draft published paused closed].freeze
  SALARY_UNITS = %w[annual monthly hourly].freeze

  belongs_to :facility
  belongs_to :occupation
  has_many :saved_jobs, dependent: :destroy
  has_many :applications, dependent: :destroy
  has_many :scouts, dependent: :destroy
  has_many :conversations, dependent: :nullify

  validates :title, presence: true, length: { maximum: 180 }
  validates :employment_type, inclusion: { in: MedicalConstants::EMPLOYMENT_TYPES.keys }
  validates :status, inclusion: { in: STATUSES }
  validates :salary_unit, inclusion: { in: SALARY_UNITS }
  validates :prefecture, inclusion: { in: MedicalConstants::PREFECTURES }
  validates :city, presence: true
  validates :description, presence: true
  validates :salary_min, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
  validates :salary_max, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
  validate :salary_range_valid

  before_save :set_published_at
  after_commit :invalidate_platform_stats_cache

  scope :published, -> { where(status: "published") }
  scope :recent, -> { order(published_at: :desc, created_at: :desc) }

  private

  def salary_range_valid
    return if salary_min.nil? || salary_max.nil?

    errors.add(:salary_max, "must be greater than or equal to minimum salary") if salary_max < salary_min
  end

  def set_published_at
    self.published_at = Time.current if status == "published" && published_at.nil?
  end

  def invalidate_platform_stats_cache
    PlatformStatsService.invalidate!
  end
end
