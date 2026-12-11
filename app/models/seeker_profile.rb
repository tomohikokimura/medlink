class SeekerProfile < ApplicationRecord
  belongs_to :user
  belongs_to :primary_occupation, class_name: "Occupation", optional: true

  validates :years_experience, numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 60 }
  validates :desired_salary_min, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
  validates :anonymized_code, presence: true, uniqueness: true

  before_validation :assign_anonymized_code, on: :create

  scope :scoutable, -> { where(scoutable: true) }

  private

  def assign_anonymized_code
    return if anonymized_code.present?

    prefix = primary_occupation&.slug&.slice(0, 3)&.upcase || "MED"
    loop do
      candidate = "ML-#{prefix}-#{SecureRandom.random_number(1000..9999)}"
      unless self.class.exists?(anonymized_code: candidate)
        self.anonymized_code = candidate
        break
      end
    end
  end
end
