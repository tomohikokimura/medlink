# UI & UX Design Guidelines

MedLink's visual language is modeled on healthcare career marketplaces like Job Medley: **calm, clinical trustworthiness**, high information density without clutter, and effortless scanning of compensation, shifts, licenses, and commute distance.

## 1. Color System (Medical Trust Palette)

| Token | Tailwind Class | Usage |
| --- | --- | --- |
| Primary Brand | `emerald-600` / `emerald-700` | Primary CTAs (Apply, Search, Save), active nav states, medical icons |
| Match Accent | `teal-600` | Compatibility match score badges (`95% Match`) |
| Scout / Keep Accent | `amber-500` / `amber-50` | Scout highlights, pending scout count pills, Kept/Bookmarked button state |
| Canvas Background | `slate-50` (`#f8fafc`) | Page background reducing eye strain for clinicians browsing after shifts |
| Surface | `white` + `border-slate-200` | Cards, filter panels, modals, message threads |
| Primary Text | `slate-900` / `slate-700` | Headings and readable body text |
| Danger / Destructive | `rose-600` / `rose-50` | Validation errors, rejected badges, delete actions |

## 2. Information Hierarchy on Medical Job Cards

Healthcare professionals evaluate openings primarily on five signals; every `JobCard` MUST present these above the fold:
1. **Profession & Employment Type pills** (+ Match Score pill when signed in as a seeker)
2. **Job Title & Verified Facility Name** (with Facility Type)
3. **Compensation Range** (highlighted in bold `emerald-700`)
4. **Location & Nearest Station** (commute time is decisive in Japanese healthcare)
5. **Workplace Feature Tags** (e.g., `No Night Shifts`, `Weekends & Holidays Off`, `Childcare Support`)

## 3. Layout & Responsiveness

- Max container width: `max-w-7xl` for discovery/search pages, `max-w-5xl` or `max-w-6xl` for focused workspaces.
- Search page uses a 12-column grid (`lg:col-span-3` sticky filter sidebar + `lg:col-span-9` results list) that collapses cleanly to a single column on mobile.
- Navigation header adapts to mobile with a horizontally scrollable secondary quick-nav bar for authenticated users.
- Border radii follow `rounded-2xl` for cards/modals and `rounded-xl` for inputs and buttons for a modern, approachable feel.

## 4. Accessibility & Interaction Standards

- All icon-only buttons MUST include `aria-label`.
- Form inputs MUST have explicit `<label>` elements and visible focus rings (`focus:border-emerald-500`).
- Status indicators (`StatusBadge`) combine color with readable text labels — never rely on color alone.
- Loading states render structural skeleton blocks (`animate-pulse`) to avoid layout shift.

## 5. Internationalization (i18n) & Japanese Primary Locale

- **Primary Locale**: **Japanese (`ja`)** is the default locale across both Rails (`config.i18n.default_locale = :ja`, `users.locale` default `"ja"`) and React (`I18nContext` defaults to `"ja"`, `<html lang="ja">`).
- **Secondary Locale**: **English (`en`)** is supported via the live header switcher (`日本語 / EN`). Locale aliases `jp` and `jn` are automatically normalized to `ja`.
- **Canonical Codes vs. Localized Labels**: Database columns store language-neutral codes (`Tokyo`, `hospital`, `full_time`, `weekends_off`, `nurse`), while `config/locales/{ja,en}.yml` and `frontend/src/i18n/{ja,en}.ts` render localized labels.
- **Japanese Formatting**: Annual compensation renders in **万円** (`年収 540万〜680万円`) and dates render in Japanese format (`2026年12月11日`) when `locale === "ja"`.
