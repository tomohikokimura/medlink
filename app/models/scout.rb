class Scout < ApplicationRecord
  STATUSES = %w[sent accepted declined].freeze

  belongs_to :facility
  belongs_to :sender, class_name: "User"
  belongs_to :recipient, class_name: "User"
  belongs_to :job_posting
  has_one :conversation, dependent: :nullify

  validates :status, inclusion: { in: STATUSES }
  validates :message, presence: true, length: { maximum: 2000 }
  validates :recipient_id, uniqueness: {
    scope: %i[facility_id job_posting_id],
    message: "has already been scouted for this job posting"
  }

  scope :recent, -> { order(created_at: :desc) }
end
