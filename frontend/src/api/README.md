# `frontend/src/api/` — Typed API Client

All HTTP requests to the Rails backend MUST go through `frontend/src/api/client.ts` rather than raw `fetch` calls inside components.

## Guarantees

1. **Session Cookies**: Always passes `credentials: "include"` so Rails HTTP-only session cookies work across Vite proxy and same-origin production deploys.
2. **Automatic CSRF Sync**: Captures `X-CSRF-Token` from response headers (and `csrf_token` from `/api/v1/session`) and injects it automatically on `POST`, `PATCH`, `PUT`, and `DELETE` requests.
3. **Structured Error Handling**: Throws `ApiError` carrying HTTP `status`, `message`, and `details: string[]` (ActiveRecord validation messages).
4. **Domain Namespaces**: Grouped cleanly as `api.meta`, `api.session`, `api.jobs`, `api.seeker`, `api.employer`, and `api.conversations`.
