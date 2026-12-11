# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_11_000003) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "applications", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "job_posting_id", null: false
    t.string "status", default: "submitted", null: false
    t.text "cover_message"
    t.string "desired_start_date"
    t.string "source", default: "direct", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["job_posting_id"], name: "index_applications_on_job_posting_id"
    t.index ["status"], name: "index_applications_on_status"
    t.index ["user_id", "job_posting_id"], name: "index_applications_on_user_id_and_job_posting_id", unique: true
    t.index ["user_id"], name: "index_applications_on_user_id"
  end

  create_table "conversations", force: :cascade do |t|
    t.bigint "facility_id", null: false
    t.bigint "seeker_id", null: false
    t.bigint "job_posting_id"
    t.bigint "application_id"
    t.bigint "scout_id"
    t.datetime "last_message_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["application_id"], name: "index_conversations_on_application_id"
    t.index ["facility_id", "seeker_id", "job_posting_id"], name: "index_conversations_lookup"
    t.index ["facility_id"], name: "index_conversations_on_facility_id"
    t.index ["job_posting_id"], name: "index_conversations_on_job_posting_id"
    t.index ["last_message_at"], name: "index_conversations_on_last_message_at"
    t.index ["scout_id"], name: "index_conversations_on_scout_id"
    t.index ["seeker_id"], name: "index_conversations_on_seeker_id"
  end

  create_table "facilities", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.string "facility_type", null: false
    t.string "prefecture", null: false
    t.string "city", null: false
    t.string "address_line"
    t.string "nearest_station"
    t.integer "bed_count"
    t.integer "staff_count"
    t.string "website_url"
    t.text "description"
    t.boolean "verified", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["facility_type"], name: "index_facilities_on_facility_type"
    t.index ["prefecture"], name: "index_facilities_on_prefecture"
    t.index ["user_id"], name: "index_facilities_on_user_id"
  end

  create_table "job_postings", force: :cascade do |t|
    t.bigint "facility_id", null: false
    t.bigint "occupation_id", null: false
    t.string "title", null: false
    t.string "employment_type", null: false
    t.string "status", default: "published", null: false
    t.integer "salary_min"
    t.integer "salary_max"
    t.string "salary_unit", default: "annual", null: false
    t.string "prefecture", null: false
    t.string "city", null: false
    t.string "nearest_station"
    t.text "description", null: false
    t.text "requirements"
    t.string "working_hours"
    t.string "holidays"
    t.text "benefits"
    t.string "feature_tags", default: [], null: false, array: true
    t.integer "views_count", default: 0, null: false
    t.integer "applications_count", default: 0, null: false
    t.datetime "published_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["employment_type"], name: "index_job_postings_on_employment_type"
    t.index ["facility_id"], name: "index_job_postings_on_facility_id"
    t.index ["feature_tags"], name: "index_job_postings_on_feature_tags", using: :gin
    t.index ["occupation_id"], name: "index_job_postings_on_occupation_id"
    t.index ["prefecture"], name: "index_job_postings_on_prefecture"
    t.index ["published_at"], name: "index_job_postings_on_published_at"
    t.index ["status"], name: "index_job_postings_on_status"
  end

  create_table "messages", force: :cascade do |t|
    t.bigint "conversation_id", null: false
    t.bigint "sender_id", null: false
    t.text "body", null: false
    t.datetime "read_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["conversation_id", "created_at"], name: "index_messages_on_conversation_id_and_created_at"
    t.index ["conversation_id"], name: "index_messages_on_conversation_id"
    t.index ["sender_id"], name: "index_messages_on_sender_id"
  end

  create_table "occupations", force: :cascade do |t|
    t.string "slug", null: false
    t.string "name", null: false
    t.string "category", null: false
    t.text "description"
    t.integer "display_order", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["category"], name: "index_occupations_on_category"
    t.index ["display_order"], name: "index_occupations_on_display_order"
    t.index ["slug"], name: "index_occupations_on_slug", unique: true
  end

  create_table "saved_jobs", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "job_posting_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["job_posting_id"], name: "index_saved_jobs_on_job_posting_id"
    t.index ["user_id", "job_posting_id"], name: "index_saved_jobs_on_user_id_and_job_posting_id", unique: true
    t.index ["user_id"], name: "index_saved_jobs_on_user_id"
  end

  create_table "scouts", force: :cascade do |t|
    t.bigint "facility_id", null: false
    t.bigint "sender_id", null: false
    t.bigint "recipient_id", null: false
    t.bigint "job_posting_id", null: false
    t.string "status", default: "sent", null: false
    t.text "message", null: false
    t.datetime "responded_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["facility_id", "recipient_id", "job_posting_id"], name: "index_scouts_uniqueness", unique: true
    t.index ["facility_id"], name: "index_scouts_on_facility_id"
    t.index ["job_posting_id"], name: "index_scouts_on_job_posting_id"
    t.index ["recipient_id", "status"], name: "index_scouts_on_recipient_id_and_status"
    t.index ["recipient_id"], name: "index_scouts_on_recipient_id"
    t.index ["sender_id"], name: "index_scouts_on_sender_id"
  end

  create_table "seeker_profiles", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "primary_occupation_id"
    t.string "headline"
    t.text "bio"
    t.integer "years_experience", default: 0, null: false
    t.jsonb "licenses", default: [], null: false
    t.jsonb "work_history", default: [], null: false
    t.string "preferred_prefectures", default: [], null: false, array: true
    t.string "preferred_employment_types", default: [], null: false, array: true
    t.integer "desired_salary_min"
    t.boolean "scoutable", default: true, null: false
    t.string "available_from", default: "Within 1 month"
    t.string "anonymized_code", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["anonymized_code"], name: "index_seeker_profiles_on_anonymized_code", unique: true
    t.index ["preferred_prefectures"], name: "index_seeker_profiles_on_preferred_prefectures", using: :gin
    t.index ["primary_occupation_id"], name: "index_seeker_profiles_on_primary_occupation_id"
    t.index ["scoutable"], name: "index_seeker_profiles_on_scoutable"
    t.index ["user_id"], name: "index_seeker_profiles_on_user_id", unique: true
  end

  create_table "users", force: :cascade do |t|
    t.string "email", null: false
    t.string "password_digest", null: false
    t.string "role", default: "seeker", null: false
    t.string "full_name", null: false
    t.string "locale", default: "en", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["role"], name: "index_users_on_role"
  end

  add_foreign_key "applications", "job_postings"
  add_foreign_key "applications", "users"
  add_foreign_key "conversations", "applications"
  add_foreign_key "conversations", "facilities"
  add_foreign_key "conversations", "job_postings"
  add_foreign_key "conversations", "scouts"
  add_foreign_key "conversations", "users", column: "seeker_id"
  add_foreign_key "facilities", "users"
  add_foreign_key "job_postings", "facilities"
  add_foreign_key "job_postings", "occupations"
  add_foreign_key "messages", "conversations"
  add_foreign_key "messages", "users", column: "sender_id"
  add_foreign_key "saved_jobs", "job_postings"
  add_foreign_key "saved_jobs", "users"
  add_foreign_key "scouts", "facilities"
  add_foreign_key "scouts", "job_postings"
  add_foreign_key "scouts", "users", column: "recipient_id"
  add_foreign_key "scouts", "users", column: "sender_id"
  add_foreign_key "seeker_profiles", "occupations", column: "primary_occupation_id"
  add_foreign_key "seeker_profiles", "users"
end
