class ApplicationCreationService
  Result = Struct.new(:application, :conversation, :errors, keyword_init: true) do
    def success?
      errors.empty?
    end
  end

  def self.call(user:, job_posting:, cover_message:, desired_start_date: nil)
    new(user:, job_posting:, cover_message:, desired_start_date:).call
  end

  def initialize(user:, job_posting:, cover_message:, desired_start_date:)
    @user = user
    @job_posting = job_posting
    @cover_message = cover_message
    @desired_start_date = desired_start_date
  end

  def call
    application = nil
    conversation = nil

    ActiveRecord::Base.transaction do
      application = @user.applications.create!(
        job_posting: @job_posting,
        cover_message: @cover_message,
        desired_start_date: @desired_start_date,
        source: "direct",
        status: "submitted"
      )

      conversation = Conversation.find_or_create_by!(
        facility: @job_posting.facility,
        seeker: @user,
        job_posting: @job_posting
      )
      conversation.update!(application: application)

      initial_body = @cover_message.presence || "Hello, I have applied for the #{@job_posting.title} position and look forward to connecting."
      conversation.messages.create!(sender: @user, body: initial_body)
    end

    ApplicationNotificationJob.perform_later(application.id)

    Result.new(application: application, conversation: conversation, errors: [])
  rescue ActiveRecord::RecordInvalid => e
    Result.new(application: nil, conversation: nil, errors: e.record.errors.full_messages)
  end
end
