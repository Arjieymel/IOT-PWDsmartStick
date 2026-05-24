# TODO

- [x] Fix role-based routing/landing after login (admin -> /dashboard, user -> /user-dashboard).
- [x] Add a new UserDashboard page at `frontend/src/pages/User/UserDashboardPage.tsx` with responsive layout, navbar/layout, welcome + profile info.
- [x] Fix ProtectedRoute to support role arrays and robust redirect reasons + debug logs.
- [x] Update App routes to add separate protected routes for `/dashboard` (admin) and `/user-dashboard` (user/admin).
- [x] Fix existing user routes that currently render admin-only pages (replace `/user` and `/user-dashboard` content).
- [x] Improve UnauthorizedPage to include “Go to My Dashboard” based on role.
- [x] Add debug logs in ProtectedRoute and login redirect logic.
- [ ] Run frontend typecheck/build to ensure everything compiles.


