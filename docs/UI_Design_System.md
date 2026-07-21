# Unified Dashboard Design System

## Design Principles
- Minimal, content-first surfaces with ample white space
- Consistent visual language across Admin, Agency, User dashboards
- Accessible components with visible focus, contrast ≥ WCAG AA
- Mobile-first, progressive enhancement, responsive grids

## Color System
- Base: white (`#ffffff`), gray (`#111–#777` varying Tailwind `gray-900` to `gray-600`)
- Primary: `primary` palette from Tailwind config (`#596bb2` family)
- Secondary: `secondary` palette (`gray slate` family)
- Accents: limited use of `primary-600`, semantic success/warning/error via Tailwind greens/yellows/reds

## Typography
- Family: Inter (`tailwind.config.js:35–36`)
- Scale:
  - Display: `text-3xl–4xl`
  - Section: `text-xl–2xl`
  - Body: `text-base`
  - Meta: `text-sm`
- Line-height: relaxed for readability; truncate with line-clamp for lists

## Spacing & Grid
- Spacing scale: Tailwind `4, 6, 8, 10, 12, 16` for vertical rhythm
- Containers: `max-w-7xl`, horizontal padding `px-4 sm:px-6 lg:px-8`
- Cards: `rounded-lg border border-gray-200 hover:border-gray-300`
- Lists: `space-y-4` on stacked items; `gap-6` on grids

## Components
- Navigation Tabs
  - Buttons with `aria-pressed`, `border-b-2` active states
  - Focus rings: `focus:ring-2 focus:ring-offset-2`
- Buttons
  - Primary: `bg-gray-900 text-white hover:bg-black`
  - Secondary: `border border-gray-300 text-gray-700 hover:bg-gray-50`
- Cards
  - Header: title (`text-lg font-semibold`), meta row (icons + labels)
  - Content: stats, actions aligned right in desktop, stacked on mobile
- Tables (if used)
  - Compact rows, zebra stripes via `bg-gray-50` on alternate rows
- Forms
  - Inputs: `focus:ring-2 focus:ring-gray-400` visible outline
  - Labels: `text-sm text-gray-700`
- Charts (Analytics)
  - Neutral containers; accent series limited to 1–2 colors; clear legends

## Accessibility
- Focus states on all interactive elements; keyboard navigable tabs and menus
- Contrast AA for text and icons; avoid low-contrast subtleties
- Touch target minimum 44×44px; padding applied accordingly
- Live regions for async loads (e.g., aria-busy on content areas if needed)

## Iconography
- Feather (react-icons/fi); size 16–24px; use sparingly
- Text-first labels; icons as enhancers, not primary affordances

## Motion
- Subtle transitions (`transition-colors`, `opacity`) ≤ 200–300ms
- Avoid large-scale animations; prefer skeletons for loading

## Theming Hooks
- Tokens reference Tailwind config palettes already defined in `frontend/tailwind.config.js:8–33`
- Typography already set in `frontend/src/index.css:14`

## Implementation Notes
- Leverage existing dashboard card/list patterns (`AgencyDashboard.tsx:348–397`, `UserDashboard.tsx:322–365`)
- Refactor gradients to neutral primaries for consistency and clarity
