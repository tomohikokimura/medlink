# `frontend/src/features/` — Feature-Sliced Application Pages

Pages are organized by business capability and marketplace role:

| Folder | Role / Scope | Pages |
| --- | --- | --- |
| `home/` | Public | `HomePage` — Hero search bar, live KPIs, medical profession grid, featured jobs |
| `jobs/` | Public / Seeker | `JobsPage` (multi-faceted filter sidebar + pagination), `JobDetailPage` (conditions table, match reasons, Apply modal) |
| `auth/` | Public | `LoginPage` (includes 1-click demo accounts), `RegisterPage` (Seeker vs Medical Facility signup) |
| `seeker/` | `role === "seeker"` | `SeekerProfilePage`, `SavedJobsPage`, `SeekerApplicationsPage`, `SeekerScoutsPage` |
| `employer/` | `role === "employer"` | `EmployerDashboardPage`, `EmployerFacilityPage`, `EmployerJobsPage`, `EmployerApplicationsPage`, `EmployerScoutsPage` |
| `messages/` | Authenticated | `MessagesPage` — Split-pane direct messaging inbox between medical professionals and facilities |

## Routing & Guards

All routes are wired in `frontend/src/App.tsx`. Role-restricted routes are wrapped in `<RequireAuth role="seeker" | "employer">`, complementing the authoritative server-side guards in Rails.
