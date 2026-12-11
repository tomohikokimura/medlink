class ConversationSerializer
  def self.serialize(conversation, current_user:, include_messages: false)
    last_msg = conversation.messages.order(created_at: :desc).first

    data = {
      id: conversation.id,
      last_message_at: (conversation.last_message_at || conversation.created_at).iso8601,
      unread_count: conversation.unread_count_for(current_user),
      facility: {
        id: conversation.facility.id,
        name: conversation.facility.name,
        facility_type: conversation.facility.facility_type,
        prefecture: conversation.facility.prefecture
      },
      seeker: {
        id: conversation.seeker.id,
        full_name: conversation.seeker.full_name,
        headline: conversation.seeker.seeker_profile&.headline
      },
      job_posting: conversation.job_posting ? {
        id: conversation.job_posting.id,
        title: conversation.job_posting.title
      } : nil,
      application_id: conversation.application_id,
      application_status: conversation.application&.status,
      last_message: last_msg ? {
        id: last_msg.id,
        sender_id: last_msg.sender_id,
        body: last_msg.body,
        created_at: last_msg.created_at.iso8601
      } : nil
    }

    if include_messages
      data[:messages] = conversation.messages.includes(:sender).order(created_at: :asc).map do |msg|
        {
          id: msg.id,
          sender_id: msg.sender_id,
          sender_name: msg.sender.full_name,
          sender_role: msg.sender.role,
          body: msg.body,
          read_at: msg.read_at&.iso8601,
          created_at: msg.created_at.iso8601
        }
      end
    end

    data
  end
end
