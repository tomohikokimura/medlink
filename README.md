# MedLink — Medical & Healthcare Job Matching Platform

**MedLink** is a job posting and bidirectional scout matching platform for medical and healthcare professionals (physicians, nurses, pharmacists, dentists, dental hygienists, physical/occupational therapists, clinical lab technicians, radiologic technologists, and certified care workers), modeled on the core functionality of [Job Medley](https://job-medley.com/).

## Tech Stack

- **Backend**: Ruby on Rails 8.1, Puma, PostgreSQL, Redis, Sidekiq
- **Frontend**: React 19, TypeScript, Vite, React Router, Tailwind CSS 4
- **Hosting**: Heroku (`heroku/nodejs` + `heroku/ruby` buildpacks, Heroku Postgres, Heroku Redis)

## Core Features

- **Medical Taxonomy & Multi-Faceted Job Search**: Filter by profession, prefecture, employment type, facility type, minimum salary, workplace feature tags, and keyword.
- **Compatibility Match Scoring**: Transparent 0–100% match score and reasons computed between medical professionals and open positions.
- **Job Seeker Workspace**: Medical resume & license manager, Keep/Bookmark jobs, Direct Applications, Scouts Inbox (Accept/Decline), and Direct Messaging.
- **Medical Facility (Employer) Workspace**: Recruitment KPI dashboard, Facility profile editor, Job posting CRUD, Applicant pipeline management, **Anonymized Candidate Scout Search**, and Direct Messaging.
- **Redis & Sidekiq Integration**: Redis-backed platform stats caching (`PlatformStatsService`), async view counters (`JobViewCountJob`), notification workers, and recommendation caching.

## Quick Start (Local Development)

Prerequisites: Ruby 4.0+, Node.js 20+, PostgreSQL, Redis.

```bash
# 1. Start PostgreSQL & Redis (macOS Homebrew)
brew services start postgresql@18
brew services start redis

# 2. Install dependencies
bundle install
npm install

# 3. Create, migrate, and seed PostgreSQL
bundle exec rails db:prepare
bundle exec rails db:seed

# 4. Launch Rails (:3000), Sidekiq worker, and Vite (:5173)
./bin/dev
```

Open **http://localhost:5173** in your browser.

### Seeded Demo Accounts (`password123`)

| Role | Email | Description |
| --- | --- | --- |
| Seeker (Nurse) | `nurse@example.com` | ICU RN with 1 pending scout & 1 kept job |
| Seeker (Doctor) | `doctor@example.com` | Internal Medicine MD with active application & messages |
| Seeker (Pharmacist) | `pharmacist@example.com` | Pharmacist with accepted scout & conversation |
| Employer (Hospital) | `employer@minato-med.jp` | Minato General Medical Center (Tokyo) |
| Employer (Pharmacy) | `hr@sakura-pharma.jp` | Sakura Dispensing Pharmacy (Osaka) |

## Documentation

- **Autonomous Agent Guide**: [AGENTS.md](AGENTS.md)
- **Full Documentation Index**: [docs/README.md](docs/README.md)
  - [Architecture Overview](docs/architecture.md)
  - [Domain Model & Matching](docs/domain-model.md)
  - [UI/UX Design Guidelines](docs/design-guidelines.md)
  - [API v1 Conventions](docs/api-conventions.md)
  - [Local Development Guide](docs/local-development.md)
  - [Heroku Deployment Guide](docs/deployment-heroku.md)
