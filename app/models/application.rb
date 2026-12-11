class Application < ApplicationRecord
  STATUSES = %w[submitted reviewing interview offer hired rejected withdrawn].freeze
  SOURCES = %w[direct scout].freeze

  belongs_to :user
  belongs_to :job_posting, counter_cache: true
  has_one :conversation, dependent: :nullify

  validates :status, inclusion: { in: STATUSES }
  validates :source, inclusion: { in: SOURCES }
  validates :job_posting_id, uniqueness: { scope: :user_id, message: ->(_obj, _data) { I18n.t("medlink.errors.already_applied") } }

  scope :recent, -> { order(created_at: :desc) }
end
