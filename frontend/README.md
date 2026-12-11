# `frontend/` — React + TypeScript SPA

MedLink's frontend is a **React 19 + TypeScript (strict) + Vite 6 + Tailwind CSS 4** Single-Page Application.

## Build & Dev Integration

- Root configuration files (`package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`) sit at the repository root so Heroku's `heroku/nodejs` buildpack runs `npm ci` and `npm run heroku-postbuild` automatically.
- **Development**: `npm run dev` serves `frontend/index.html` at `http://localhost:5173` and proxies `/api/*` and `/up` to Rails (`http://127.0.0.1:3000`).
- **Production**: `npm run build` outputs compiled assets to `public/app/` with `base: "/app/"`. Rails serves `public/app/index.html` via `SpaController#index`.

## Directory Layout

| Directory | Purpose | Guide |
| --- | --- | --- |
| `src/api/` | Typed HTTP client, CSRF token handling, error types | [src/api/README.md](src/api/README.md) |
| `src/components/` | Reusable layout & domain UI components | [src/components/README.md](src/components/README.md) |
| `src/features/` | Feature-sliced pages (`home`, `jobs`, `auth`, `seeker`, `employer`, `messages`) | [src/features/README.md](src/features/README.md) |
| `src/i18n/` | Localization dictionaries (`ja` primary, `en` secondary) | [src/i18n/README.md](src/i18n/README.md) |
| `src/context/` | `I18nContext` (locale + `t()`) & `AuthContext` (session user, counts, meta) | — |
| `src/types/` | Strict TypeScript interfaces mirroring `app/serializers/` | — |
| `src/utils/` | Pure formatting utilities (JPY salary ranges, dates, status labels) | — |

## Commands

```bash
npm run typecheck   # tsc -b --noEmit
npm test            # Vitest + React Testing Library
npm run build       # Production build -> public/app/
```
