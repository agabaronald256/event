# Dashboard High-Fidelity Mockups

> Format: structure, layout regions, key components, interactive states. Mobile-first, then desktop.

## Admin Dashboard

### Mobile (≤640px)
- App bar: title `Admin`, overflow menu
- Stats: 2-column compact cards (Total Users, Events, Revenue, Issues)
- Nav tabs: `Overview · Content · Users · Analytics · Settings`
- Content: stacked cards, tables scrollable horizontally

```
[Admin]
[Total Users][Events]
[Revenue][Issues]
[Overview | Content | Users | Analytics | Settings]
[Recent Activity Card]
[Moderation Queue]
[System Health]
```

### Desktop (≥1024px)
- Header with quick actions (Add User, Create Event)
- 4-up stat cards row, consistent neutral accents
- Tabbed content region
- Analytics area: charts with clear legends and neutral grid

```
Header: Admin                [Add User] [Create Event]
[Users][Events][Revenue][Issues]
Tabs: Overview | Content | Users | Analytics | Settings
| Overview |
| - Activity Feed (left)  | - Moderation Queue (right) |
| - System Health footer  |
```

## Agency Dashboard

### Mobile
- Header: `Agency Dashboard` with Create Event CTA
- Stats: Total Events, Tickets Sold, Revenue, Active Events
- Tabs: Overview · Upcoming · Past · Scanner · Analytics
- Overview: Quick actions, recent events list

```
Agency [Create Event]
[Total Events][Tickets]
[Revenue][Active]
[Overview | Upcoming | Past | Scanner | Analytics]
[Quick Actions]
[Recent Events]
```

### Desktop
- Align CTA right; 4 stat cards row
- Content split in overview: Quick Actions (top), Recent Events (list)
- Scanner: centered module with select and start button
- Analytics: charts in neutral cards

```
Header: Agency Dashboard                  [Create Event]
[Total Events][Tickets Sold][Revenue][Active Events]
Tabs...
| Overview |
| Quick Actions (3) |
| Recent Events (table/list) |
```

## User Dashboard

### Mobile
- Header: `My Dashboard`
- Stats: Total Tickets, Upcoming, Past, Total Spent
- Tabs: Overview · Upcoming · Past · Analytics · Profile
- Overview: Quick actions, recent tickets

```
My Dashboard
[Tickets][Upcoming]
[Past][Spent]
[Overview | Upcoming | Past | Analytics | Profile]
[Quick Actions]
[Recent Tickets]
```

### Desktop
- 4 stat cards row
- Overview: Quick actions (Browse Events, View Tickets, Saved)
- Tickets list: stacked cards with actions aligned right
- Profile: responsive form in two columns

```
Header: My Dashboard
[Tickets][Upcoming][Past][Spent]
Tabs...
| Overview |
| Quick Actions |
| Recent Tickets |
| Upcoming/Past (lists) |
| Analytics |
| Profile (2-col form) |
```

## Component States
- Tabs: active `border-b-2` accent, hover `border-gray-300`, `aria-pressed`
- Cards: `hover:border-gray-300`, subtle elevation on hover
- Buttons: primary dark, secondary neutral, disabled state dimmed
- Inputs: visible focus ring; error text `text-red-600`

## Notes
- Leverage existing layouts in:
  - Agency: `frontend/src/components/Dashboard/AgencyDashboard.tsx:91–243`
  - User: `frontend/src/components/Dashboard/UserDashboard.tsx:92–304`
- Admin currently redirects to `/admin`; mockup aligns with intended management suite.
