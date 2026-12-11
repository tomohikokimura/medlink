class CreateFacilitiesAndSeekerProfiles < ActiveRecord::Migration[8.1]
  def change
    create_table :facilities do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.string :facility_type, null: false
      t.string :prefecture, null: false
      t.string :city, null: false
      t.string :address_line
      t.string :nearest_station
      t.integer :bed_count
      t.integer :staff_count
      t.string :website_url
      t.text :description
      t.boolean :verified, null: false, default: false

      t.timestamps
    end
    add_index :facilities, :facility_type
    add_index :facilities, :prefecture

    create_table :seeker_profiles do |t|
      t.references :user, null: false, foreign_key: true, index: { unique: true }
      t.references :primary_occupation, foreign_key: { to_table: :occupations }
      t.string :headline
      t.text :bio
      t.integer :years_experience, null: false, default: 0
      t.jsonb :licenses, null: false, default: []
      t.jsonb :work_history, null: false, default: []
      t.string :preferred_prefectures, array: true, null: false, default: []
      t.string :preferred_employment_types, array: true, null: false, default: []
      t.integer :desired_salary_min
      t.boolean :scoutable, null: false, default: true
      t.string :available_from, default: "Within 1 month"
      t.string :anonymized_code, null: false

      t.timestamps
    end
    add_index :seeker_profiles, :anonymized_code, unique: true
    add_index :seeker_profiles, :scoutable
    add_index :seeker_profiles, :preferred_prefectures, using: :gin
  end
end
