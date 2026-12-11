# `app/controllers/api/v1/` — Versioned JSON API Controllers

All client-server communication flows through `/api/v1/*`. See [docs/api-conventions.md](../../../../docs/api-conventions.md) for the full contract.

## Controller Namespaces

- **Root (`api/v1/`)**:
  - `BaseController`: Session lookup (`current_user`), CSRF header sync (`X-CSRF-Token`), role guards (`require_login!`, `require_seeker!`, `require_employer!`), and uniform exception handlers (`400`, `404`, `422`).
  - `HealthController`: Verifies PostgreSQL + Redis connectivity (`GET /api/v1/health`).
  - `MetaController`: Serves Redis-cached platform statistics and reference medical constants.
  - `SessionsController` & `RegistrationsController`: Cookie-based login, logout, and role-aware registration.
  - `JobsController`: Public job search (`JobSearchService`) and job detail (enqueues `JobViewCountJob`).
  - `ConversationsController`: Shared messaging endpoints scoped strictly to `accessible_conversations`.
- **Seeker (`api/v1/seeker/`)**:
  - All controllers enforce `before_action :require_seeker!`.
  - `ProfilesController`, `SavedJobsController`, `ApplicationsController`, `ScoutsController`.
- **Employer (`api/v1/employer/`)**:
  - All controllers enforce `before_action :require_employer!` and scope all reads/writes to `current_facility`.
  - `DashboardController`, `FacilitiesController`, `JobsController`, `ApplicationsController`, `CandidatesController`, `ScoutsController`.

## Security Checklist for New Endpoints

1. Always inherit from `Api::V1::BaseController`.
2. Add the narrowest role guard (`require_seeker!`, `require_employer!`, or `require_login!`).
3. Scope record lookups through `current_user` or `current_facility` (never `Model.find(params[:id])` on private resources).
4. Use strong parameters (`params.permit(...)`) and serialize via `app/serializers/`.
