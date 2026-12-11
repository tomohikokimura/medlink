# `app/` — Rails Backend Application Layer

This directory contains the Ruby on Rails 8.1 backend for MedLink.

## Subdirectory Responsibilities

| Directory | Responsibility | Guide |
| --- | --- | --- |
| `models/` | ActiveRecord persistence, associations, validations, scopes | [models/README.md](models/README.md) |
| `controllers/api/v1/` | Versioned JSON HTTP endpoints, auth/role guards, param permitting | [controllers/api/v1/README.md](controllers/api/v1/README.md) |
| `controllers/spa_controller.rb` | Serves compiled React SPA (`public/app/index.html`) for client routes | — |
| `services/` | Multi-model transactions, search queries, match scoring, Redis stats | [services/README.md](services/README.md) |
| `serializers/` | Explicit Ruby-to-JSON presentation matching frontend TypeScript types | [serializers/README.md](serializers/README.md) |
| `jobs/` | Sidekiq background jobs for notifications, analytics, and matching cache | [jobs/README.md](jobs/README.md) |

## Layering Rule

`Controller -> Service (for complex reads/writes) -> Model -> Database / Redis`

Controllers MUST stay thin: authorize, permit params, call model or service, serialize JSON.
