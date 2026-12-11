# `frontend/src/components/` — Shared UI & Layout Components

Shared presentation components adhere strictly to [docs/design-guidelines.md](../../../docs/design-guidelines.md).

## Components

- `Layout.tsx` — Sticky role-aware top navigation bar (live badges for unread messages, pending scouts, saved jobs), mobile quick-nav bar, and footer.
- `JobCard.tsx` — Signature medical job card presenting profession pill, match score badge, facility verification mark, JPY compensation highlight, station/prefecture, feature tag chips, and Keep (bookmark) button.
- `StatusBadge.tsx` — Unified status pill supporting job posting statuses, application pipeline stages, and scout statuses.

## Guidelines

- Components here MUST stay stateless with respect to API fetching — pass data and callbacks (e.g., `onToggleSave`) via props.
- Add React Testing Library unit tests alongside shared components (`*.test.tsx`).
