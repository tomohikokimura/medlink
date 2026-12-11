class Message < ApplicationRecord
  belongs_to :conversation
  belongs_to :sender, class_name: "User"

  validates :body, presence: true, length: { maximum: 4000 }

  after_create :touch_conversation_last_message

  private

  def touch_conversation_last_message
    conversation.update_column(:last_message_at, created_at)
  end
end
