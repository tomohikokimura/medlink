class Facility < ApplicationRecord
  belongs_to :user
  has_many :job_postings, dependent: :destroy
  has_many :applications, through: :job_postings
  has_many :scouts, dependent: :destroy
  has_many :conversations, dependent: :destroy

  validates :name, presence: true, length: { maximum: 150 }
  validates :facility_type, inclusion: { in: MedicalConstants::FACILITY_TYPES.keys }
  validates :prefecture, inclusion: { in: MedicalConstants::PREFECTURES }
  validates :city, presence: true
  validates :bed_count, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
  validates :staff_count, numericality: { only_integer: true, greater_than_or_equal_to: 1 }, allow_nil: true
end
