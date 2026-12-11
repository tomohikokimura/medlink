# System Architecture

MedLink is architected as a **single-repository modular monolith** combining a Ruby on Rails 8.1 backend with a React + TypeScript SPA frontend, backed by PostgreSQL and Redis, designed for simple zero-overhead deployment on Heroku.

## High-Level Topology

```mermaid
flowchart LR
  Browser["Browser (React + TypeScript SPA)"]
  Router["Heroku Router / Vite Dev Proxy"]
  Web["Rails 8.1 Web Dyno (Puma)"]
  Worker["Sidekiq Worker Dyno"]
  PG[("PostgreSQL 18\nPrimary Relational Data")]
  Redis[("Redis\nCache + Sidekiq Queue")]

  Browser --> Router
  Router -->|"GET /app/*, HTML fallback"| Web
  Router -->|"GET/POST/PATCH/DELETE /api/v1/*"| Web
  Web --> PG
  Web -->|"Rails.cache + Enqueue Jobs"| Redis
  Worker -->|"Poll Queues"| Redis
  Worker --> PG
```

## Architectural Decisions

### 1. Unified Repo with Clean Frontend/Backend Boundary
- The backend exposes a strictly versioned JSON API under `/api/v1/*`.
- The frontend lives in `frontend/` with root-level `package.json`, `vite.config.ts`, and `tsconfig.json` so Heroku's `heroku/nodejs` buildpack builds the bundle automatically without custom monorepo buildpacks.
- **Development mode**: Vite dev server (`:5173`) serves React with instant HMR and proxies `/api/*` and `/up` to Rails (`:3000`). Same-origin cookie sessions work seamlessly with zero CORS friction.
- **Production mode (Heroku)**: `npm run build` emits hashed static assets into `public/app/` with `base: "/app/"`. Rails serves `public/app/assets/*` with 1-year cache headers and routes all HTML paths (except `/api/*`, `/up`, `/rails/*`) to `SpaController#index`, which renders `public/app/index.html` for React Router `BrowserRouter`.

### 2. Data Stores (PostgreSQL + Redis)
- **PostgreSQL** is the single source of truth for all transactional entities (users, medical profiles, facilities, job postings, applications, scouts, conversations, messages).
  - Uses PostgreSQL `varchar[]` with GIN indexes for `job_postings.feature_tags` and `seeker_profiles.preferred_prefectures` for fast multi-tag containment queries (`@>`).
  - Uses `jsonb` for structured medical `licenses` and `work_history`.
- **Redis** serves two critical roles:
  1. **Application Cache (`Rails.cache`)**: Stores computed platform KPIs and occupation job counts (`PlatformStatsService`, TTL 10m with explicit invalidation on job commit) plus precomputed candidate job recommendations (`CandidateRecommendationCacheJob`).
  2. **Background Job Queue (`Sidekiq`)**: Processes asynchronous work across prioritized queues (`notifications`, `default`, `matching`, `analytics`) so web requests remain fast.

### 3. Authentication & Security Model
- Cookie-based Rails sessions (`session[:user_id]`) with `has_secure_password` (`bcrypt`).
- CSRF protection enabled on all `Api::V1::BaseController` endpoints (`protect_from_forgery with: :exception`), with `X-CSRF-Token` synced on every response and sent by `frontend/src/api/client.ts`.
- Strict role guards (`require_seeker!`, `require_employer!`) and facility-ownership scoping prevent horizontal privilege escalation.

### 4. Request Lifecycle
1. Browser sends request to `/api/v1/...` with session cookie and `X-CSRF-Token` (for mutations).
2. `Api::V1::BaseController` authenticates `current_user`, enforces role guard, and dispatches to the resource controller.
3. Read queries delegate complex filtering to `JobSearchService` or cached `PlatformStatsService`; multi-entity writes delegate to transactional service objects (`ApplicationCreationService`, `ScoutAcceptanceService`).
4. Sidekiq jobs are enqueued after transaction commit (`ApplicationNotificationJob`, `ScoutNotificationJob`, `JobViewCountJob`).
5. Explicit serializer classes in `app/serializers/` shape JSON responses to match `frontend/src/types/models.ts`.
