class Conversation < ApplicationRecord
  belongs_to :facility
  belongs_to :seeker, class_name: "User"
  belongs_to :job_posting, optional: true
  belongs_to :application, optional: true
  belongs_to :scout, optional: true
  has_many :messages, dependent: :destroy

  scope :recent, -> { order(Arel.sql("COALESCE(last_message_at, created_at) DESC")) }

  def participant?(user)
    return false unless user

    seeker_id == user.id || facility.user_id == user.id
  end

  def unread_count_for(user)
    messages.where.not(sender_id: user.id).where(read_at: nil).count
  end
end
