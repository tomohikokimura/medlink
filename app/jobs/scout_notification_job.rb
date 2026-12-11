class ScoutNotificationJob < ApplicationJob
  queue_as :notifications

  def perform(scout_id, event = "sent")
    scout = Scout.includes(:facility, :recipient, :job_posting).find_by(id: scout_id)
    return unless scout

    Rails.logger.info(
      "[ScoutNotificationJob] Scout ##{scout.id} (#{event}) between #{scout.facility.name} " \
      "and #{scout.recipient.full_name} for '#{scout.job_posting.title}'"
    )
  end
end
