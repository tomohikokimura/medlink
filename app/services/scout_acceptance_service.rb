class ScoutAcceptanceService
  Result = Struct.new(:scout, :application, :conversation, :errors, keyword_init: true) do
    def success?
      errors.empty?
    end
  end

  def self.call(scout:, reply_message: nil)
    new(scout:, reply_message:).call
  end

  def initialize(scout:, reply_message:)
    @scout = scout
    @reply_message = reply_message
  end

  def call
    return Result.new(scout: @scout, errors: [ "Scout has already been responded to" ]) unless @scout.status == "sent"

    application = nil
    conversation = nil

    ActiveRecord::Base.transaction do
      @scout.update!(status: "accepted", responded_at: Time.current)

      application = Application.find_or_create_by!(
        user: @scout.recipient,
        job_posting: @scout.job_posting
      ) do |app|
        app.source = "scout"
        app.status = "reviewing"
        app.cover_message = @reply_message.presence || "Accepted scout invitation."
      end

      conversation = Conversation.find_or_create_by!(
        facility: @scout.facility,
        seeker: @scout.recipient,
        job_posting: @scout.job_posting
      )
      conversation.update!(scout: @scout, application: application)

      # Seed conversation with the facility's scout message if empty
      if conversation.messages.empty?
        conversation.messages.create!(sender: @scout.sender, body: @scout.message)
      end

      reply_body = @reply_message.presence || "Thank you for the scout! I would love to learn more about this position."
      conversation.messages.create!(sender: @scout.recipient, body: reply_body)
    end

    ScoutNotificationJob.perform_later(@scout.id, "accepted")

    Result.new(scout: @scout, application: application, conversation: conversation, errors: [])
  rescue ActiveRecord::RecordInvalid => e
    Result.new(scout: @scout, errors: e.record.errors.full_messages)
  end
end
