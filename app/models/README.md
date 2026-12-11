# `app/models/` — ActiveRecord Domain Models

ActiveRecord models enforce data integrity, relational associations, and domain invariants backed by PostgreSQL.

## Model Inventory

- `User` — Authenticable account (`seeker`, `employer`, `admin`). Auto-provisions `SeekerProfile` for `seeker` accounts via `after_create`.
- `Occupation` — Medical profession taxonomy (`physician`, `nurse`, `pharmacist`, etc.), ordered via `display_order`.
- `Facility` — Medical workplace (hospital, clinic, pharmacy, dental clinic, care facility, rehab center) owned by an `employer` user.
- `SeekerProfile` — Licensed professional resume (`licenses` JSONB, `work_history` JSONB, `preferred_prefectures` Postgres array, `scoutable` flag, auto-generated unique `anonymized_code`).
- `JobPosting` — Clinical job opening belonging to a `Facility` and `Occupation`. Validates salary range (`salary_max >= salary_min`) and invalidates Redis `PlatformStatsService` cache via `after_commit`.
- `SavedJob` — Join record for Job Seeker's "Keep" bookmark list (unique per `[user_id, job_posting_id]`).
- `Application` — Candidate job application with counter cache (`applications_count`) on `JobPosting` and `source` (`direct` vs `scout`).
- `Scout` — Employer outreach inviting a `scoutable` seeker to a specific `JobPosting`.
- `Conversation` & `Message` — Direct message thread linking a `Facility` and a `seeker`, optionally associated with an `Application` or `Scout`.

## Conventions

- Keep callbacks minimal: only deterministic data normalization (`normalize_email`, `assign_anonymized_code`, `set_published_at`), `touch_conversation_last_message`, and cache invalidation.
- Put cross-model workflows (e.g., creating an application + opening a conversation + enqueueing a job) in `app/services/`, not in ActiveRecord callbacks.
