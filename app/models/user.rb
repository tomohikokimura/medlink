class User < ApplicationRecord
  ROLES = %w[seeker employer admin].freeze

  has_secure_password

  has_one :seeker_profile, dependent: :destroy
  has_many :facilities, dependent: :destroy
  has_many :saved_jobs, dependent: :destroy
  has_many :bookmarked_job_postings, through: :saved_jobs, source: :job_posting
  has_many :applications, dependent: :destroy
  has_many :sent_scouts, class_name: "Scout", foreign_key: :sender_id, dependent: :destroy
  has_many :received_scouts, class_name: "Scout", foreign_key: :recipient_id, dependent: :destroy
  has_many :seeker_conversations, class_name: "Conversation", foreign_key: :seeker_id, dependent: :destroy
  has_many :messages, foreign_key: :sender_id, dependent: :destroy

  validates :email, presence: true, uniqueness: { case_sensitive: false },
                    format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :full_name, presence: true, length: { maximum: 120 }
  validates :role, inclusion: { in: ROLES }
  validates :locale, inclusion: { in: %w[en ja] }

  before_validation :normalize_email
  after_create :ensure_seeker_profile, if: :seeker?

  def seeker?
    role == "seeker"
  end

  def employer?
    role == "employer"
  end

  def admin?
    role == "admin"
  end

  def primary_facility
    facilities.order(:id).first
  end

  private

  def normalize_email
    self.email = email.to_s.strip.downcase
  end

  def ensure_seeker_profile
    create_seeker_profile! unless seeker_profile
  end
end
