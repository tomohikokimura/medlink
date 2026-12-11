# `app/jobs/` — Sidekiq Background Jobs

Background processing runs on **ActiveJob backed by Sidekiq + Redis** (`config/sidekiq.yml`).

## Queues & Jobs

| Queue | Weight | Job | Purpose |
| --- | --- | --- | --- |
| `notifications` | 3 | `ApplicationNotificationJob` | Logs/notifies facility on new application and refreshes platform stats cache |
| `notifications` | 3 | `ScoutNotificationJob` | Logs/notifies seeker or facility on scout `sent`, `accepted`, or `declined` events |
| `matching` | 2 | `CandidateRecommendationCacheJob` | Recomputes top 10 matched job IDs for a seeker and caches them in Redis (`1.hour` TTL) |
| `analytics` | 1 | `JobViewCountJob` | Asynchronously increments `job_postings.views_count` |

## Guidelines

- Always pass scalar IDs (e.g., `application_id`, `job_posting_id`) rather than serialized objects.
- Guard with `find_by(id: ...)` and return early if a record was deleted before execution.
- Keep jobs idempotent so Sidekiq retries never create duplicate side effects.
