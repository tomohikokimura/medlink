# Heroku Deployment Guide

MedLink is configured for zero-friction Heroku deploys from a linked GitHub repository using dual buildpacks (`heroku/nodejs` + `heroku/ruby`), Heroku Postgres, and Heroku Redis.

## Build & Release Architecture

- **`Procfile`**:
  - `release: bin/release` — Runs `rails db:migrate`, idempotently seeds the 10 core medical occupations (`rails medlink:seed_taxonomy`), and optionally seeds demo facilities/jobs/users when `SEED_DEMO_DATA=true`.
  - `web: bundle exec puma -C config/puma.rb` — Serves `/api/v1/*` and the compiled React + TypeScript SPA from `public/app/` (`Cache-Control: no-cache` on `index.html`, 1-year immutable cache on `/app/assets/*`).
  - `worker: bundle exec sidekiq -C config/sidekiq.yml` — Processes Redis-backed background jobs.
- **Buildpack Order (Critical)**:
  When you link a Heroku app to GitHub via the Heroku Dashboard, Heroku only auto-detects `heroku/ruby`. You **must** add `heroku/nodejs` at index 1 so the React + TypeScript bundle is compiled into `public/app/` before Ruby boots:
  1. `heroku/nodejs` — Installs Node `26.x` (`package.json` `engines.node`) and runs `npm run heroku-postbuild` (`tsc -b && vite build`), emitting `public/app/`.
  2. `heroku/ruby` — Installs Ruby `4.0.x` and gems from `Gemfile.lock`.
- **`app.json`**: Declares stack (`heroku-24`), buildpacks, add-ons (`heroku-postgresql:essential-0`, `heroku-redis:mini`), and default config vars for Review Apps / one-click setup.

## Configuring an Existing GitHub-Linked Heroku App

Run the included setup helper once against your Heroku app (add `--seed-demo` for staging/dev environments that should include sample medical facilities, jobs, and demo accounts):

```bash
./bin/heroku-setup dev-medlink --seed-demo
```

Or run the equivalent Heroku CLI commands manually:

```bash
# 1. Set buildpacks in exact order (Node.js first, Ruby second)
heroku buildpacks:clear -a <your-app>
heroku buildpacks:add --index 1 heroku/nodejs -a <your-app>
heroku buildpacks:add --index 2 heroku/ruby -a <your-app>

# 2. Ensure PostgreSQL and Redis add-ons exist
heroku addons:create heroku-postgresql:essential-0 -a <your-app>
heroku addons:create heroku-redis:mini -a <your-app>

# 3. Set required config vars
heroku config:set \
  RAILS_ENV=production \
  RACK_ENV=production \
  NPM_CONFIG_PRODUCTION=false \
  RAILS_SERVE_STATIC_FILES=enabled \
  RAILS_LOG_TO_STDOUT=enabled \
  WEB_CONCURRENCY=2 \
  RAILS_MAX_THREADS=5 \
  SIDEKIQ_CONCURRENCY=5 \
  SECRET_KEY_BASE=$(openssl rand -hex 64) \
  SEED_DEMO_DATA=true \
  -a <your-app>

# 4. Scale web and Sidekiq worker dynos
heroku ps:scale web=1 worker=1 -a <your-app>
```

## Deploying from GitHub (`main` / `master`)

1. Push your commits to GitHub:
   ```bash
   git push origin main
   ```
   > **Branch note**: This repository's default branch on GitHub is `main`. In the Heroku Dashboard (**Deploy → GitHub**), select `main` (or if your Heroku pipeline specifically tracks `master`, push `git push origin main:master`).
2. Click **Deploy Branch** (or enable **Automatic Deploys**) in the Heroku Dashboard.

## Heroku Redis TLS Notes

Heroku Redis provides `REDIS_URL` with a `rediss://` TLS scheme and self-signed certificate. Both `config/initializers/redis.rb` (for `Rails.cache` and Sidekiq) and `config/cable.yml` (for Action Cable) automatically enable `ssl_params: { verify_mode: OpenSSL::SSL::VERIFY_NONE }` when `REDIS_URL` starts with `rediss://`.

## Post-Deploy Verification

```bash
# Verify PostgreSQL + Redis connectivity
curl https://<your-app>.herokuapp.com/api/v1/health

# Verify Japanese primary metadata + occupations taxonomy
curl https://<your-app>.herokuapp.com/api/v1/meta

# Verify compiled React SPA HTML is served at root
curl -I https://<your-app>.herokuapp.com/
```
