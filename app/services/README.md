# `app/services/` — Domain Services & Matching Engine

Service objects encapsulate business logic, search queries, transactional workflows, and caching outside of controllers and models.

## Services Inventory

| Service | Purpose |
| --- | --- |
| `MedicalConstants` | Canonical lookup tables for prefectures, facility types, employment types, and feature tags |
| `JobSearchService` | Multi-faceted PostgreSQL search (`occupation`, `prefecture`, `employment_type`, `facility_type`, `min_salary`, `tags[]` GIN `@>`, `q` ILIKE, sorting, pagination) |
| `MatchScoringService` | Computes 0–100% compatibility score + human-readable `reasons` for `(SeekerProfile, JobPosting)` |
| `ApplicationCreationService` | Transactional direct apply: creates `Application`, creates/links `Conversation` + opening `Message`, enqueues `ApplicationNotificationJob` |
| `ScoutAcceptanceService` | Transactional scout acceptance: updates `Scout`, creates/finds `Application` (`source: "scout"`), creates/links `Conversation` with scout & reply messages, enqueues `ScoutNotificationJob` |
| `PlatformStatsService` | Fetches and invalidates Redis-cached homepage KPIs and occupation job counts |

## Conventions

- Expose a `.call(...)` class entry point returning a `Struct` (with `#success?` and `#errors` for write services).
- Enqueue Sidekiq jobs *after* `ActiveRecord::Base.transaction` commits so workers never read uncommitted rows.
- Every service MUST have direct unit specs in `spec/services/`.
