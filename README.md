# Ipshopy Affiliate Frontend

React + Vite application for Ipshopy’s dedicated affiliate portal. Built with mobile-first layouts, global design tokens, and future compatibility with the Flutter mobile app.

## Quick Start

```bash
npm install
npm run dev
```

Access the creator experience at `http://localhost:5173`.

- Affiliate creators use the default routes (`/`, `/dashboard`, `/payments`).
- Ipshopy staff access the admin console at `/ip/admin` (e.g. `http://localhost:5173/ip/admin`).

Set `VITE_API_BASE_URL` (defaults to `http://localhost:4000/api/v1`) if the backend is hosted elsewhere.

## Design System

- Global CSS variables defined in `src/styles/global.css`:
  - `--color-primary: #953a93` (brand accent)
  - Complementary surface, border, and typography tokens.
- Responsive container utilities and component primitives (buttons, cards, badges).
- Gradient header navigation and consistent footer layout.

## Routing

- `src/router/index.tsx` centralises routes with React Router.
- `AppLayout` wraps all creator pages with public navigation.
- `AdminLayout` provides a locked-down shell for `/ip/admin`.
- Pages currently scaffolded:
  - `LandingPage` – Program overview, implementation roadmap.
  - `DashboardPage` – Metrics, referral link CTA, order timeline narrative (pulls `/analytics/overview` when authenticated).
  - `PaymentsPage` – Manual payout workflow outline.
  - `AdminLoginPage` – OTP entry point for Ipshopy staff.
  - `AdminDashboardPage` – Placeholder dashboard for admin-only analytics/actions.
  - `AdminControlsPage` – Dynamic settings overview (migrated from the main nav).
  - `NotFoundPage` – Fallback route.

## Next Steps

1. Complete auth flows (OTP modal, token storage) and propagate tokens to `apiClient`.
2. Expand dashboard visuals (React Query/Zustand, charts, link analytics once tracking pipeline is live).
3. Build payouts table with filters, CSV exports, and admin-only actions.
4. Implement settings editor + audit trail UI, leveraging new backend endpoints.
5. Bundle shared component library for future Flutter WebView re-use.

Remember to remove any debugging utilities before production release, aligning with Ipshopy’s deployment standards.

