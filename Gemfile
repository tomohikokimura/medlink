source "https://rubygems.org"

ruby file: ".ruby-version"

gem "rails", "~> 8.1.4", ">= 8.1.4.1"
gem "pg", "~> 1.5"
gem "puma", ">= 6.0"

# Authentication
gem "bcrypt", "~> 3.1.7"

# Redis cache, Action Cable, and Sidekiq background processing
gem "redis", "~> 5.3"
gem "connection_pool", "~> 2.4"
gem "sidekiq", "~> 7.3"

# CORS support for local Vite dev / optional decoupled clients
gem "rack-cors", "~> 2.0"

# Windows does not include zoneinfo files
gem "tzinfo-data", platforms: %i[ windows jruby ]

# Reduces boot times through caching
gem "bootsnap", require: false

group :development, :test do
  gem "debug", platforms: %i[ mri windows ], require: "debug/prelude"
  gem "dotenv-rails", "~> 3.1"
  gem "rspec-rails", "~> 8.1"
  gem "factory_bot_rails", "~> 6.4"
  gem "bundler-audit", require: false
  gem "brakeman", require: false
  gem "rubocop-rails-omakase", require: false
end

group :development do
  gem "foreman", "~> 0.88"
  gem "web-console"
end
