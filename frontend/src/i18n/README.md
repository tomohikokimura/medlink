# `frontend/src/i18n/` — Localization Dictionaries (`ja` Primary, `en` Secondary)

MedLink's primary locale is **Japanese (`ja`)**, with full secondary **English (`en`)** support and a live header language switcher.

## Structure

- `ja.ts` — Canonical primary Japanese dictionary and source of the `Messages` TypeScript type.
- `en.ts` — English dictionary strictly typed against `Messages` (`export const en: Messages = ...`), ensuring compile-time key parity via `npm run typecheck`.
- `../context/I18nContext.tsx` — Provides `locale`, `setLocale`, `t(key, vars?)`, `statusLabel(status)`, and `categoryLabel(category)`. Persists preference in `localStorage("medlink_locale")`, updates `<html lang>` and `document.title`, and syncs the `X-Locale` header in `frontend/src/api/client.ts`.

## Conventions

- Always add new UI strings to **both** `ja.ts` and `en.ts`.
- Use canonical internal database codes (`Tokyo`, `full_time`, `weekends_off`, `nurse`) in query params and API payloads; render localized labels returned by the API (`prefecture_label`, `employment_type_label`, `feature_tag_labels`) or `t(...)` / `statusLabel(...)`.
- Salary formatting in `frontend/src/utils/format.ts` automatically formats Japanese as `年収 540万〜680万円` and English as `¥5.4M – ¥6.8M / yr`.
