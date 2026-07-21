# Dashboard Audit

## Admin Dashboard
- Redirects to `/admin` from `components/Dashboard/AdminDashboard.tsx:8–16`
- Intended features: comprehensive management, analytics visualization
- Current UI: loading spinner then full admin panel route

## Agency Dashboard
- File: `frontend/src/components/Dashboard/AgencyDashboard.tsx`
- Features:
  - Overview stats: total events, tickets sold, revenue, active events (upcoming)
  - Tabs: Overview, Upcoming, Past, Ticket Scanner, Analytics
  - Event list cards with date, venue, tickets sold, revenue
  - Quick actions: create event, scan tickets, view analytics
- Layout: header with CTA, 4 stat cards grid, tabs, content area
- Data: fetched via `react-query` secured by token

## User Dashboard
- File: `frontend/src/components/Dashboard/UserDashboard.tsx`
- Features:
  - Overview stats: total tickets, upcoming, past, total spent
  - Tabs: Overview, Upcoming, Past, Analytics, Profile Settings
  - Recent tickets list with actions (view, download, share)
  - Profile form for basic details and password change
- Layout: header, 4 stat cards grid, tabs, content area
- Data: fetched via `react-query` secured by token

## Observations
- Visuals: mixed accent colors, gradients; generally consistent spacing and card patterns
- Navigation: tabbed; actions placed in headers and within content
- Accessibility: decent contrast; missing standardized focus handling on all interactive elements
- Typography: currently Inter across app; consistent sizes can be improved
- Responsiveness: grids adapt; some controls could scale better on mobile

