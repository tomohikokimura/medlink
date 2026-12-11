class ApplicationNotificationJob < ApplicationJob
  queue_as :notifications

  def perform(application_id)
    application = Application.includes(:user, job_posting: :facility).find_by(id: application_id)
    return unless application

    Rails.logger.info(
      "[ApplicationNotificationJob] New application ##{application.id} from #{application.user.full_name} " \
      "for '#{application.job_posting.title}' at #{application.job_posting.facility.name}"
    )

    PlatformStatsService.invalidate!
  end
end
