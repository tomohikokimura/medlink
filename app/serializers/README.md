# `app/serializers/` — Explicit JSON Serializers

MedLink uses plain Ruby serializer classes (`.serialize(...)`) instead of DSL magic so payloads are fast, explicit, and trivial to audit for privacy invariants.

## Serializers

- `UserSerializer` — Session user summary (includes `facility_id`/`facility_name` for employers or `anonymized_code` for seekers).
- `FacilitySerializer` — Facility attributes + human-readable `facility_type_label`.
- `JobPostingSerializer` — Job opening + nested `occupation`, `facility`, optional `match_score`/`match_reasons`, and seeker `saved`/`applied` flags (accepts preloaded `Set`s to prevent N+1 queries on list endpoints).
- `SeekerProfileSerializer` — Supports `anonymized: true` (omits `full_name` and `email` for Scout Search & pending scouts) and optional `match_result`.
- `ApplicationSerializer` — Application summary + job snapshot + optional `candidate` profile (employer view).
- `ScoutSerializer` — Scout invitation tailored via `perspective: :seeker | :employer` (enforces candidate anonymity until `scout.status == "accepted"`).
- `ConversationSerializer` — Thread summary + `unread_count` + optional ordered `messages`.

## Parity Rule

Any field added, renamed, or removed here MUST be mirrored in `frontend/src/types/models.ts`.
