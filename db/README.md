# `db/` — PostgreSQL Schema, Migrations & Seeds

PostgreSQL is MedLink's primary relational datastore.

## Indexing Strategy

- **Unique constraints**: `users.email`, `occupations.slug`, `seeker_profiles.user_id`, `seeker_profiles.anonymized_code`, `saved_jobs.[user_id, job_posting_id]`, `applications.[user_id, job_posting_id]`, `scouts.[facility_id, recipient_id, job_posting_id]`.
- **PostgreSQL GIN array indexes**: `job_postings.feature_tags` and `seeker_profiles.preferred_prefectures` to accelerate tag containment (`@>`) and prefecture membership queries.
- **Query/sort indexes**: `job_postings.(status, employment_type, prefecture, published_at)`, `conversations.last_message_at`, `messages.[conversation_id, created_at]`.

## Seeds (`db/seeds.rb`)

`db/seeds.rb` is **idempotent** (`find_or_initialize_by` / `find_or_create_by!`) and safe to re-run in local development or staging. It populates 10 medical occupations, 4 medical facilities, 12 medical job postings, 5 medical professionals, and sample saved jobs, applications, scouts, and conversations.
