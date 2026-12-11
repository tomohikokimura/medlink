# AGENTS.md — Autonomous Coding Agent Guide for MedLink

This repository implements **MedLink**, a medical & healthcare job posting and bidirectional scout matching platform modeled on [Job Medley](https://job-medley.com/).

This file gives autonomous coding agents the exact commands, invariants, architecture conventions, and documentation links needed to work safely and independently.

---

## 1. Tech Stack & Runtime Versions

| Layer | Technology |
| --- | --- |
| Backend | Ruby on Rails 8.1 (`ruby` 4.0.x, see `.ruby-version`), Puma |
| Frontend | React 19, TypeScript 5.8 (strict), Vite 6, React Router 7, Tailwind CSS 4 |
| Primary DB | PostgreSQL (`pg` gem, uses `jsonb` and `varchar[]` GIN indexes) |
| Cache & Queue | Redis + Sidekiq 7 (`config/sidekiq.yml`, `config/initializers/redis.rb`) |
| Hosting | Heroku (`Procfile`, `app.json`, `heroku/nodejs` + `heroku/ruby` buildpacks) |
| Testing | RSpec + FactoryBot (backend), Vitest + React Testing Library (frontend) |

> **macOS PATH note**: Homebrew Ruby is keg-only. Before running `bundle` or `rails`, ensure Homebrew Ruby precedes macOS system Ruby 2.6:
> ```bash
> export PATH="/opt/homebrew/opt/ruby/bin:/opt/homebrew/lib/ruby/gems/4.0.0/bin:$PATH"
> ```

---

## 2. Canonical Commands

| Task | Command |
| --- | --- |
| Start full local dev env (Rails `:3000`, Sidekiq, Vite `:5173`) | `./bin/dev` |
| Install backend gems | `bundle install` |
| Install frontend packages | `npm install` |
| Create / migrate / seed DB | `bundle exec rails db:prepare && bundle exec rails db:seed` |
| Run backend RSpec suite | `bundle exec rspec` |
| Run Ruby linter (RuboCop) | `bundle exec rubocop` |
| Run frontend TypeScript check | `npm run typecheck` |
| Run frontend unit tests (Vitest) | `npm test` |
| Build production SPA into `public/app/` | `npm run build` |
| Healthcheck (DB + Redis) | `curl http://127.0.0.1:3000/api/v1/health` |

---

## 3. Repository Layout & Documentation Map

Read the relevant folder-level `README.md` before modifying files in that subtree:

- `docs/` — Global system documentation ([docs/README.md](docs/README.md)):
  - [docs/architecture.md](docs/architecture.md) — System architecture, Postgres + Redis + Sidekiq, SPA serving
  - [docs/domain-model.md](docs/domain-model.md) — Entities, ERD, state machines, match scoring
  - [docs/design-guidelines.md](docs/design-guidelines.md) — UI/UX design system, accessibility, i18n
  - [docs/api-conventions.md](docs/api-conventions.md) — REST API v1 contract, auth/CSRF, errors
  - [docs/local-development.md](docs/local-development.md) — Local environment setup & demo credentials
  - [docs/deployment-heroku.md](docs/deployment-heroku.md) — Heroku buildpacks, add-ons, env vars
- `app/` — Rails backend ([app/README.md](app/README.md))
  - `app/models/` — ActiveRecord models ([app/models/README.md](app/models/README.md))
  - `app/controllers/api/v1/` — Versioned JSON API ([app/controllers/api/v1/README.md](app/controllers/api/v1/README.md))
  - `app/services/` — Business logic & search/matching ([app/services/README.md](app/services/README.md))
  - `app/serializers/` — Explicit JSON serializers ([app/serializers/README.md](app/serializers/README.md))
  - `app/jobs/` — Sidekiq background jobs ([app/jobs/README.md](app/jobs/README.md))
- `db/` — Schema, migrations, seeds ([db/README.md](db/README.md))
- `spec/` — RSpec test suite ([spec/README.md](spec/README.md))
- `frontend/` — React + TypeScript SPA ([frontend/README.md](frontend/README.md))
  - `frontend/src/api/` — Typed API client ([frontend/src/api/README.md](frontend/src/api/README.md))
  - `frontend/src/components/` — Reusable UI components ([frontend/src/components/README.md](frontend/src/components/README.md))
  - `frontend/src/features/` — Feature-sliced pages ([frontend/src/features/README.md](frontend/src/features/README.md))

---

## 4. Non-Negotiable Architecture & Security Invariants

1. **Candidate Anonymity in Scout Search**:
   - Employers browsing `/api/v1/employer/candidates` or viewing pending/declined scouts MUST ONLY receive anonymized candidate data (`anonymized_code`, credentials, headline, preferences) — NEVER `full_name` or `email` until `scout.status == "accepted"`.
   - Enforce this via `SeekerProfileSerializer.serialize(profile, anonymized: true)`.
2. **Role-Scoped Authorization**:
   - Every `/api/v1/seeker/*` controller MUST enforce `before_action :require_seeker!`.
   - Every `/api/v1/employer/*` controller MUST enforce `before_action :require_employer!` and scope queries strictly to `current_facility`.
   - Never trust client-supplied `user_id` or `facility_id` for ownership.
3. **Session-Cookie + CSRF Protection**:
   - Authentication uses Rails HTTP-only session cookies (`session[:user_id]`) with `protect_from_forgery with: :exception`.
   - Every API response refreshes the `X-CSRF-Token` header; `frontend/src/api/client.ts` captures and replays it on all mutating requests. Do NOT store auth secrets in `localStorage`.
4. **Type Parity & i18n Parity**:
   - Whenever you add or modify a field in `app/serializers/*`, update the matching TypeScript interface in `frontend/src/types/models.ts` in the same change.
   - **Primary locale is Japanese (`ja`)** (`config/locales/ja.yml`, `frontend/src/i18n/ja.ts`). Every new user-facing string MUST be added to both `ja` and `en` dictionaries; never hardcode untranslated UI text in JSX or controllers.
5. **Thin Controllers, Fat Services**:
   - Multi-model transactional mutations (e.g., applying + opening a conversation, accepting a scout + creating an application + opening a conversation) MUST live in `app/services/` wrapped in `ActiveRecord::Base.transaction`.
6. **Redis & Heroku TLS Safety**:
   - Always obtain Redis connection options via `Medlink::RedisConfig.options` so Heroku's `rediss://` TLS endpoints work identically to local `redis://localhost:6379/0`.
7. **SPA Build Output**:
   - Never commit `public/app/` build artifacts (gitignored). On Heroku, `heroku/nodejs` runs `npm run heroku-postbuild` (`tsc -b && vite build`) before `heroku/ruby` boots Puma.

---

## 5. Autonomous Verification Checklist Before Finishing Any Task

Before declaring a change complete, run all relevant checks:

1. `bundle exec rspec` — all backend request, model, and service specs pass.
2. `npm run typecheck` — zero TypeScript compiler errors (`strict: true`).
3. `npm test` — all Vitest unit/component tests pass.
4. `npm run build` — Vite production bundle builds cleanly into `public/app/`.
5. If migrations were added: verify `bundle exec rails db:migrate` succeeds cleanly and `db/schema.rb` is updated.
6. If architecture, API contracts, or folder responsibilities changed: update the corresponding markdown in `docs/` and the relevant folder `README.md`.
