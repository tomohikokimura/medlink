# Local Development Guide

## Prerequisites

- **Ruby**: 4.0.x (see `.ruby-version`)
- **Node.js**: 20+ (tested on Node 26 LTS/Current)
- **PostgreSQL**: 16+ (tested on PostgreSQL 18 via Homebrew)
- **Redis**: 7+ (tested on Redis 8 via Homebrew)

### macOS Homebrew Installation

```bash
brew install ruby node postgresql@18 redis
brew services start postgresql@18
brew services start redis
```

Add Homebrew Ruby to your shell profile (`~/.zshrc`):

```bash
export PATH="/opt/homebrew/opt/ruby/bin:/opt/homebrew/lib/ruby/gems/4.0.0/bin:$PATH"
```

## First-Time Setup

```bash
# 1. Install Ruby & JS dependencies
bundle install
npm install

# 2. (Optional) Copy env overrides
cp .env.example .env

# 3. Create databases, run migrations, and seed medical domain data
bundle exec rails db:prepare
bundle exec rails db:seed
```

## Running the Dev Environment

Start all three processes (Rails API on `:3000`, Sidekiq worker connected to Redis, Vite React dev server on `:5173`) with one command:

```bash
./bin/dev
```

- **Frontend (with HMR)**: http://localhost:5173
- **Rails API / Healthcheck**: http://127.0.0.1:3000/api/v1/health

## Running Tests & Quality Checks

```bash
# Backend RSpec tests
bundle exec rspec

# Ruby style & security checks
bundle exec rubocop
bundle exec brakeman

# Frontend TypeScript check & Vitest suite
npm run typecheck
npm test

# Verify production SPA build
npm run build
```

## Troubleshooting

- **`pg_isready` fails**: Run `brew services start postgresql@18`.
- **`redis-cli ping` fails**: Run `brew services start redis`.
- **Wrong Ruby version (`ruby 2.6`)**: Ensure `/opt/homebrew/opt/ruby/bin` is ahead of `/usr/bin` in `$PATH`. `./bin/dev` automatically prepends Homebrew Ruby.
- **Database reset**: `bundle exec rails db:drop db:create db:migrate db:seed`
