# MedLink Documentation Index

Welcome to the MedLink engineering and product documentation. Start here to understand the architecture, medical domain model, design standards, API contracts, and operations.

## Core Documents

| Document | Audience | Contents |
| --- | --- | --- |
| [architecture.md](architecture.md) | All engineers & agents | High-level system architecture, Rails + React SPA integration, PostgreSQL + Redis + Sidekiq topology, Heroku deployment model |
| [domain-model.md](domain-model.md) | Backend, Product, Frontend | Medical taxonomy, ERD, state machines (Job, Application, Scout), Match Scoring algorithm, anonymity rules |
| [design-guidelines.md](design-guidelines.md) | Frontend & Designers | Medical-trust color palette, typography, component standards, accessibility, responsive layout, i18n strategy |
| [api-conventions.md](api-conventions.md) | Full-stack engineers | `/api/v1` contract, cookie auth + CSRF, pagination, error envelope, endpoint inventory |
| [local-development.md](local-development.md) | All engineers | Local prerequisites, Postgres + Redis setup, `bin/dev`, tests, troubleshooting |
| [deployment-heroku.md](deployment-heroku.md) | DevOps & Release | Heroku buildpacks, `Procfile`, `app.json`, Postgres/Redis add-ons, TLS, scaling |

## Source-Level Documentation

Each major source folder contains a dedicated `README.md` documenting local conventions and extension rules:

- Backend:
  - [app/README.md](../app/README.md)
  - [app/models/README.md](../app/models/README.md)
  - [app/controllers/api/v1/README.md](../app/controllers/api/v1/README.md)
  - [app/services/README.md](../app/services/README.md)
  - [app/serializers/README.md](../app/serializers/README.md)
  - [app/jobs/README.md](../app/jobs/README.md)
  - [db/README.md](../db/README.md)
  - [spec/README.md](../spec/README.md)
- Frontend:
  - [frontend/README.md](../frontend/README.md)
  - [frontend/src/api/README.md](../frontend/src/api/README.md)
  - [frontend/src/components/README.md](../frontend/src/components/README.md)
  - [frontend/src/features/README.md](../frontend/src/features/README.md)
