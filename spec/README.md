# `spec/` — Backend RSpec Test Suite

MedLink uses **RSpec + FactoryBot** (`spec/rails_helper.rb`) against the PostgreSQL `medlink_test` database with transactional fixtures.

## Structure

- `spec/factories/medlink.rb` — FactoryBot definitions for occupations, users (seeker & employer), facilities, and job postings.
- `spec/services/` — Unit specs for `MatchScoringService`, `JobSearchService`, and transactional services.
- `spec/requests/api/v1/` — End-to-end HTTP request specs verifying session authentication, authorization boundaries, anonymization invariants, and marketplace workflows.

## Running Specs

```bash
bundle exec rspec
bundle exec rspec spec/requests/api/v1/marketplace_spec.rb
```

Whenever you add a new endpoint or modify an authorization/privacy rule, add a request spec in `spec/requests/api/v1/`.
