class SavedJob < ApplicationRecord
  belongs_to :user
  belongs_to :job_posting

  validates :job_posting_id, uniqueness: { scope: :user_id }
end
