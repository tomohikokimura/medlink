# Heroku Deployment Guide

MedLink is preconfigured for Heroku using dual buildpacks (`heroku/nodejs` + `heroku/ruby`), Heroku Postgres, and Heroku Redis.

## Build & Process Architecture

- **`app.json`**: Declares stack (`heroku-24`), buildpacks, add-ons, default env vars, and dyno formation.
- **`Procfile`**:
  - `release: bundle exec rails db:migrate` — Runs database migrations automatically before releasing new dynos.
  - `web: bundle exec puma -C config/puma.rb` — Serves `/api/v1/*` and the compiled React SPA in `public/app/`.
  - `worker: bundle exec sidekiq -C config/sidekiq.yml` — Processes Redis-backed background jobs.
- **Buildpack Order (Critical)**:
  1. `heroku/nodejs` runs `npm ci` and `npm run heroku-postbuild` (`tsc -b && vite build`), writing the compiled React bundle into `public/app/`.
  2. `heroku/ruby` installs gems from `Gemfile.lock` and boots Puma.

## Manual Provisioning Steps

```bash
# 1. Create Heroku app
heroku create your-medlink-app

# 2. Configure buildpacks in exact order
heroku buildpacks:set heroku/nodejs
heroku buildpacks:add heroku/ruby

# 3. Provision PostgreSQL and Redis
heroku addons:create heroku-postgresql:essential-0
heroku addons:create heroku-redis:mini

# 4. Set required config vars
heroku config:set \
  RAILS_ENV=production \
  RACK_ENV=production \
  RAILS_SERVE_STATIC_FILES=enabled \
  RAILS_LOG_TO_STDOUT=enabled \
  APP_HOST=your-medlink-app.herokuapp.com \
  SECRET_KEY_BASE=$(bundle exec rails secret)

# 5. Deploy
git push heroku main

# 6. Scale web + worker dynos
heroku ps:scale web=1 worker=1

# 7. Seed initial medical taxonomy (safe/idempotent)
heroku run bundle exec rails db:seed
```

## Heroku Redis TLS Notes

Heroku Redis provides `REDIS_URL` with a `rediss://` TLS scheme and self-signed certificate. `config/initializers/redis.rb` automatically detects `rediss://` and passes `ssl_params: { verify_mode: OpenSSL::SSL::VERIFY_NONE }` to both `Rails.cache` (`:redis_cache_store`) and Sidekiq (`config/initializers/sidekiq.rb`).

## Health Verification

After deployment, verify both PostgreSQL and Redis connectivity:

```bash
curl https://your-medlink-app.herokuapp.com/api/v1/health
```
