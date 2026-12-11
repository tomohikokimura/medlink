# Medical Domain Model & Matching Engine

MedLink models the two-sided healthcare labor marketplace pioneered by Job Medley: **licensed medical professionals** searching for roles or receiving targeted scouts, and **medical facilities** publishing structured clinical postings and scouting anonymized candidates.

## Entity Relationship Diagram

```mermaid
erDiagram
  USERS ||--o| SEEKER_PROFILES : "has one (seeker)"
  USERS ||--o{ FACILITIES : "owns (employer)"
  OCCUPATIONS ||--o{ SEEKER_PROFILES : "primary profession"
  OCCUPATIONS ||--o{ JOB_POSTINGS : "categorizes"
  FACILITIES ||--o{ JOB_POSTINGS : "publishes"
  USERS ||--o{ SAVED_JOBS : "keeps"
  JOB_POSTINGS ||--o{ SAVED_JOBS : "bookmarked in"
  USERS ||--o{ APPLICATIONS : "submits"
  JOB_POSTINGS ||--o{ APPLICATIONS : "receives"
  FACILITIES ||--o{ SCOUTS : "sends"
  USERS ||--o{ SCOUTS : "receives"
  JOB_POSTINGS ||--o{ SCOUTS : "attached role"
  FACILITIES ||--o{ CONVERSATIONS : "participates"
  USERS ||--o{ CONVERSATIONS : "participates (seeker)"
  CONVERSATIONS ||--o{ MESSAGES : "contains"
```

## Medical Taxonomy

1. **Occupations (`occupations`)**: Ordered medical professions grouped into categories (`medical`, `pharmacy`, `dental`, `rehabilitation`, `diagnostics`, `nursing_care`), including Physicians, Registered Nurses, Pharmacists, Dentists, Dental Hygienists, Physical/Occupational Therapists, Clinical Lab Technicians, Radiologic Technologists, and Certified Care Workers.
2. **Facility Types (`MedicalConstants::FACILITY_TYPES`)**: `hospital`, `clinic`, `pharmacy`, `dental_clinic`, `care_facility`, `home_nursing`, `rehab_center`.
3. **Employment Types (`MedicalConstants::EMPLOYMENT_TYPES`)**: `full_time`, `part_time`, `contract`, `locum`.
4. **Feature Tags (`MedicalConstants::FEATURE_TAGS`)**: `weekends_off`, `near_station`, `no_night_shift`, `return_welcome`, `no_experience_ok`, `childcare_support`, `housing_allowance`, `high_salary`, `training_support`, `relocation_support`.

## Core State Machines

### Job Posting Status
- `draft` -> `published` <-> `paused` -> `closed`
- Only `published` postings appear in `/api/v1/jobs` search and can receive applications or scouts.

### Application Lifecycle
```mermaid
stateDiagram-v2
  [*] --> submitted : Direct Apply
  [*] --> reviewing : Scout Accepted
  submitted --> reviewing
  reviewing --> interview
  interview --> offer
  offer --> hired
  submitted --> rejected
  reviewing --> rejected
  interview --> rejected
  submitted --> withdrawn
  reviewing --> withdrawn
  interview --> withdrawn
```

### Bidirectional Scout & Privacy Model
```mermaid
stateDiagram-v2
  [*] --> sent : Employer scouts anonymized profile
  sent --> accepted : Seeker accepts (identity revealed, Application + Conversation created)
  sent --> declined : Seeker declines (identity stays hidden)
```

**Privacy Invariant**:
- Every `SeekerProfile` receives a unique `anonymized_code` (e.g., `ML-NUR-4821`).
- In `/api/v1/employer/candidates` and on `sent`/`declined` scouts, `full_name` and `email` are omitted by `SeekerProfileSerializer` (`anonymized: true`).
- Only when the seeker explicitly invokes `POST /api/v1/seeker/scouts/:id/accept` does `ScoutAcceptanceService` reveal identity by opening a `Conversation` and `Application` (`source: "scout"`).

## Match Scoring Algorithm (`MatchScoringService`)

Every `(SeekerProfile, JobPosting)` pair receives a transparent `0–100` score plus human-readable `reasons`:

| Factor | Weight | Scoring Rule |
| --- | --- | --- |
| Primary Profession | 40 pts | Exact occupation match = 40; same medical category = 18; unset = 15 |
| Preferred Prefecture | 25 pts | Job prefecture in `preferred_prefectures` = 25; unset = 15 |
| Employment Type | 15 pts | Job employment type in `preferred_employment_types` = 15; unset = 10 |
| Salary Alignment | 20 pts | `job.salary_max >= desired_salary_min` = 20; within 85% = 10; unset = 12 |

Scores are surfaced both on job search cards (for seekers) and on candidate scout cards (for employers evaluating candidates against a target open role).
