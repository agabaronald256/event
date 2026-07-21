# Responsive Breakpoints & User Flows

## Breakpoints
- `sm` 640px: 1-col layouts; stacked cards; tab bar scrollable
- `md` 768px: 2-col grids for stats; forms in two columns
- `lg` 1024px: 3–4 col grids; side-by-side content regions
- `xl` 1280px+: max container `max-w-7xl`; generous spacing

### Layout Rules
- Container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Stat Cards: `grid-cols-1 md:grid-cols-4`
- Content Areas: `space-y-6`; split view at `lg`
- Navigation: tabs always visible; wrap or scroll at mobile

## Admin Flows
```mermaid
flowchart TD
A[Login as Admin] --> B[Admin Home]
B --> C[Manage Users]
B --> D[Manage Events]
B --> E[Moderation Queue]
B --> F[System Analytics]
C --> C1[Create/Update/Deactivate]
D --> D1[Create/Edit/Archive]
E --> E1[Approve/Reject]
F --> F1[View Charts/Export]
```

## Agency Flows
```mermaid
flowchart TD
A[Login as Agency] --> B[Agency Dashboard]
B --> C[Create Event]
B --> D[View Upcoming/Past]
B --> E[Ticket Scanner]
B --> F[Analytics]
C --> C1[Set Details/Tickets]
C1 --> C2[Publish]
D --> D1[Edit/Promote]
E --> E1[Scan/Validate]
F --> F1[Revenue/Tickets/Trends]
```

## User Flows
```mermaid
flowchart TD
A[Login as User] --> B[My Dashboard]
B --> C[Browse Events]
B --> D[View Tickets]
B --> E[Profile Settings]
C --> C1[Event Details]
C1 --> C2[Checkout]
C2 --> C3[Payment Success]
C3 --> D
D --> D1[Download/Share/Show QR]
E --> E1[Update Profile/Password]
```

## Accessibility Integration
- Keyboard navigation through tabs and actions
- `aria-pressed` for tab buttons; `aria-expanded` for collapsibles
- Focus rings in all controls; skip links if needed for admin heavy pages
