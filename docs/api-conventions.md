# API v1 Conventions

All application endpoints live under `/api/v1/*` and speak JSON exclusively (`Accept: application/json`).

## Localization (`X-Locale`)

- **Default Locale**: `ja` (Japanese).
- Clients may send `X-Locale: ja` or `X-Locale: en` (aliases `jp`/`jn` normalize to `ja`) or `?locale=ja|en`.
- `PATCH /api/v1/session` persists `{ locale: "ja" | "en" }` on the signed-in user record.
- `GET /api/v1/meta` caches per locale in Redis (`medlink:platform_stats:v2:<locale>`) and returns localized `occupations`, `prefectures`, `facility_types`, `employment_types`, and `feature_tags`.

## Authentication & CSRF

- **Mechanism**: Rails session cookies (`credentials: "include"` in `fetch`).
- **CSRF Protection**: Enabled on all non-GET endpoints.
  - Every API response sets `X-CSRF-Token`.
  - `GET /api/v1/session` also returns `csrf_token` in the JSON body.
  - Clients MUST send `X-CSRF-Token` on `POST`, `PATCH`, `PUT`, and `DELETE` requests.

## Standard Error Envelope

```json
{
  "error": "Validation failed",
  "details": ["Salary max must be greater than or equal to minimum salary"]
}
```

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success / Resource created |
| `400` | Missing required parameter |
| `401` | Not authenticated |
| `403` | Authenticated with wrong role (e.g., seeker calling employer endpoint) |
| `404` | Resource not found or not accessible by current facility/user |
| `422` | ActiveRecord validation or domain business rule failure |

## Pagination Envelope

Paginated list endpoints (such as `GET /api/v1/jobs`) return:

```json
{
  "jobs": [ ... ],
  "pagination": {
    "total_count": 12,
    "page": 1,
    "per_page": 12,
    "total_pages": 1
  }
}
```

## Endpoint Inventory

### Public & System
- `GET /api/v1/health` — Database & Redis connectivity check
- `GET /api/v1/meta` — Cached platform KPIs, occupations with job counts, and reference taxonomies
- `GET /api/v1/jobs` — Multi-faceted job search (`occupation`, `prefecture`, `employment_type`, `facility_type`, `min_salary`, `tags[]`, `q`, `sort`, `page`, `per_page`)
- `GET /api/v1/jobs/:id` — Job posting detail (enqueues `JobViewCountJob`)

### Authentication
- `GET /api/v1/session` — Current user, badge counts (`unread_messages`, `pending_scouts`, `saved_jobs`), CSRF token
- `POST /api/v1/session` — Sign in (`email`, `password`)
- `DELETE /api/v1/session` — Sign out
- `POST /api/v1/registrations` — Register `seeker` or `employer` (+ initial facility)

### Job Seeker (`/api/v1/seeker/*`)
- `GET /api/v1/seeker/profile`, `PATCH /api/v1/seeker/profile`
- `GET /api/v1/seeker/saved_jobs`, `POST /api/v1/seeker/saved_jobs`, `DELETE /api/v1/seeker/saved_jobs/:job_posting_id`
- `GET /api/v1/seeker/applications`, `POST /api/v1/seeker/applications`, `PATCH /api/v1/seeker/applications/:id`
- `GET /api/v1/seeker/scouts`, `POST /api/v1/seeker/scouts/:id/accept`, `POST /api/v1/seeker/scouts/:id/decline`

### Employer / Facility (`/api/v1/employer/*`)
- `GET /api/v1/employer/dashboard`
- `GET /api/v1/employer/facility`, `PATCH /api/v1/employer/facility`
- `GET /api/v1/employer/jobs`, `POST /api/v1/employer/jobs`, `PATCH /api/v1/employer/jobs/:id`, `DELETE /api/v1/employer/jobs/:id`
- `GET /api/v1/employer/applications`, `PATCH /api/v1/employer/applications/:id`
- `GET /api/v1/employer/candidates` — Anonymized candidate search + match score against `job_posting_id`
- `GET /api/v1/employer/scouts`, `POST /api/v1/employer/scouts`

### Direct Messaging (`/api/v1/conversations/*`)
- `GET /api/v1/conversations`
- `GET /api/v1/conversations/:id` (auto-marks incoming messages as read)
- `POST /api/v1/conversations/:id/messages`
