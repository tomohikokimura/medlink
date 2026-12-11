class Occupation < ApplicationRecord
  CATEGORIES = %w[medical dental pharmacy rehabilitation diagnostics nursing_care].freeze

  has_many :job_postings, dependent: :restrict_with_error
  has_many :seeker_profiles, foreign_key: :primary_occupation_id, dependent: :nullify

  validates :slug, presence: true, uniqueness: true
  validates :name, presence: true
  validates :category, inclusion: { in: CATEGORIES }

  scope :ordered, -> { order(:display_order, :name) }
end
