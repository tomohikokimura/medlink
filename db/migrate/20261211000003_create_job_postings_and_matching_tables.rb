class CreateJobPostingsAndMatchingTables < ActiveRecord::Migration[8.1]
  def change
    create_table :job_postings do |t|
      t.references :facility, null: false, foreign_key: true
      t.references :occupation, null: false, foreign_key: true
      t.string :title, null: false
      t.string :employment_type, null: false
      t.string :status, null: false, default: "published"
      t.integer :salary_min
      t.integer :salary_max
      t.string :salary_unit, null: false, default: "annual"
      t.string :prefecture, null: false
      t.string :city, null: false
      t.string :nearest_station
      t.text :description, null: false
      t.text :requirements
      t.string :working_hours
      t.string :holidays
      t.text :benefits
      t.string :feature_tags, array: true, null: false, default: []
      t.integer :views_count, null: false, default: 0
      t.integer :applications_count, null: false, default: 0
      t.datetime :published_at

      t.timestamps
    end
    add_index :job_postings, :status
    add_index :job_postings, :employment_type
    add_index :job_postings, :prefecture
    add_index :job_postings, :published_at
    add_index :job_postings, :feature_tags, using: :gin

    create_table :saved_jobs do |t|
      t.references :user, null: false, foreign_key: true
      t.references :job_posting, null: false, foreign_key: true

      t.timestamps
    end
    add_index :saved_jobs, %i[user_id job_posting_id], unique: true

    create_table :applications do |t|
      t.references :user, null: false, foreign_key: true
      t.references :job_posting, null: false, foreign_key: true
      t.string :status, null: false, default: "submitted"
      t.text :cover_message
      t.string :desired_start_date
      t.string :source, null: false, default: "direct"

      t.timestamps
    end
    add_index :applications, %i[user_id job_posting_id], unique: true
    add_index :applications, :status

    create_table :scouts do |t|
      t.references :facility, null: false, foreign_key: true
      t.references :sender, null: false, foreign_key: { to_table: :users }
      t.references :recipient, null: false, foreign_key: { to_table: :users }
      t.references :job_posting, null: false, foreign_key: true
      t.string :status, null: false, default: "sent"
      t.text :message, null: false
      t.datetime :responded_at

      t.timestamps
    end
    add_index :scouts, %i[recipient_id status]
    add_index :scouts, %i[facility_id recipient_id job_posting_id], unique: true, name: "index_scouts_uniqueness"

    create_table :conversations do |t|
      t.references :facility, null: false, foreign_key: true
      t.references :seeker, null: false, foreign_key: { to_table: :users }
      t.references :job_posting, foreign_key: true
      t.references :application, foreign_key: true
      t.references :scout, foreign_key: true
      t.datetime :last_message_at

      t.timestamps
    end
    add_index :conversations, %i[facility_id seeker_id job_posting_id], name: "index_conversations_lookup"
    add_index :conversations, :last_message_at

    create_table :messages do |t|
      t.references :conversation, null: false, foreign_key: true
      t.references :sender, null: false, foreign_key: { to_table: :users }
      t.text :body, null: false
      t.datetime :read_at

      t.timestamps
    end
    add_index :messages, %i[conversation_id created_at]
  end
end
