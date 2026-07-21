# Organizer Earnings Dashboard - UI Reference

## Layout Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│  Earnings Dashboard                          [Download Report] ▼    │
│  Track your revenue, commissions, and payouts                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐ │
│  │ 💵 Total Gross   │  │ 📈 Net Earnings  │  │ ✅ Total Paid    │ │
│  │    Sales         │  │                  │  │    Out           │ │
│  │                  │  │                  │  │                  │ │
│  │  UGX 5,000,000   │  │  UGX 4,650,000   │  │  UGX 3,200,000   │ │
│  │                  │  │                  │  │                  │ │
│  │  Commission:     │  │  After commission│  │  Successfully    │ │
│  │  UGX 175,000     │  │  & fees          │  │  transferred     │ │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘ │
│                                                                       │
│  ┌─────────────────────────────────┐  ┌──────────────────────────┐ │
│  │ 🕐 Pending in Escrow            │  │ ✅ Available for Payout  │ │
│  │                                 │  │                          │ │
│  │  UGX 1,450,000                  │  │  UGX 800,000             │ │
│  │                                 │  │                          │ │
│  │  ℹ️ Held until event date       │  │  ℹ️ Ready to transfer    │ │
│  └─────────────────────────────────┘  └──────────────────────────┘ │
│                                                                       │
├─────────────────────────────────────────────────────────────────────┤
│  [Overview] [Payout History] [By Event]                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  [Tab Content Area - See detailed views below]                       │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘
```

## Overview Tab

```
┌─────────────────────────────────────────────────────────────────────┐
│  Earnings Summary                                                     │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │  Total Gross Sales              UGX 5,000,000                   ││
│  │  Platform Commission          - UGX 175,000                     ││
│  │  ─────────────────────────────────────────────                 ││
│  │  Net Earnings                   UGX 4,825,000                   ││
│  └─────────────────────────────────────────────────────────────────┘│
│                                                                       │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐ │
│  │ Pending          │  │ Available        │  │ Paid Out         │ │
│  │ (In Escrow)      │  │                  │  │                  │ │
│  │                  │  │                  │  │                  │ │
│  │ UGX 1,450,000    │  │ UGX 800,000      │  │ UGX 3,200,000    │ │
│  │                  │  │                  │  │                  │ │
│  │ Funds held until │  │ Ready for payout │  │ Successfully     │ │
│  │ event completion │  │ processing       │  │ transferred      │ │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘ │
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │ ℹ️ How Payouts Work                                             ││
│  │                                                                  ││
│  │  • Funds are held in escrow until 24-48 hours after your       ││
│  │    event date                                                   ││
│  │  • Once released, payouts are processed automatically          ││
│  │  • Platform commission is deducted based on your subscription  ││
│  │    plan                                                         ││
│  │  • You'll receive an email confirmation when payouts are       ││
│  │    completed                                                    ││
│  └─────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────┘
```

## Payout History Tab

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  Date          Event              Gross      Commission   Net Amount   Status   Ref  │
├─────────────────────────────────────────────────────────────────────────────────────┤
│  Jan 15, 2024  Music Festival     1,200,000  -42,000      1,158,000   ✅ Completed  │
│                                                                         PAYOUT-123   │
│                                                                                       │
│  Jan 10, 2024  Tech Conference    800,000    -28,000      772,000     ✅ Completed  │
│                                                                         PAYOUT-122   │
│                                                                                       │
│  Jan 5, 2024   Art Exhibition     500,000    -17,500      482,500     🔄 Processing │
│                                                                         PAYOUT-121   │
│                                                                                       │
│  Dec 28, 2023  Comedy Show        300,000    -10,500      289,500     ⏳ Pending    │
│                                                                         -            │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

## By Event Tab

```
┌─────────────────────────────────────────────────────────────────────┐
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │  Music Festival 2024                    Net Earnings             ││
│  │  January 15, 2024                       UGX 1,158,000            ││
│  │                                                                  ││
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────┐││
│  │  │ Gross Sales  │ │ Commission   │ │ Processing   │ │ Trans- │││
│  │  │              │ │              │ │ Fees         │ │ actions│││
│  │  │ 1,200,000    │ │ -42,000      │ │ -15,000      │ │   45   │││
│  │  └──────────────┘ └──────────────┘ └──────────────┘ └────────┘││
│  │                                                                  ││
│  │  🟡 Held: 0   🟢 Released: 0   🔵 Paid Out: 45                  ││
│  └─────────────────────────────────────────────────────────────────┘│
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────────┐│
│  │  Tech Conference 2024                   Net Earnings             ││
│  │  January 10, 2024                       UGX 772,000              ││
│  │                                                                  ││
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────────┐││
│  │  │ Gross Sales  │ │ Commission   │ │ Processing   │ │ Trans- │││
│  │  │              │ │              │ │ Fees         │ │ actions│││
│  │  │ 800,000      │ │ -28,000      │ │ -10,000      │ │   32   │││
│  │  └──────────────┘ └──────────────┘ └──────────────┘ └────────┘││
│  │                                                                  ││
│  │  🟡 Held: 0   🟢 Released: 0   🔵 Paid Out: 32                  ││
│  └─────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────┘
```

## Color Scheme

### Status Colors
- 🟡 **Yellow** (`bg-yellow-50`, `text-yellow-800`): Pending/Held in Escrow
- 🟢 **Green** (`bg-green-50`, `text-green-800`): Available/Completed
- 🔵 **Blue** (`bg-blue-50`, `text-blue-800`): Paid Out
- 🔴 **Red** (`bg-red-50`, `text-red-800`): Failed

### Icon Colors
- 💵 **Blue** (`text-blue-600`): Dollar/Money icons
- 📈 **Green** (`text-green-600`): Trending/Growth icons
- ✅ **Purple** (`text-purple-600`): Checkmark/Complete icons
- 🕐 **Yellow** (`text-yellow-600`): Clock/Pending icons

### Card Styles
- **White Background**: `bg-white`
- **Border**: `border border-gray-200`
- **Shadow**: `shadow-sm`
- **Rounded**: `rounded-lg`
- **Padding**: `p-6`

## Responsive Behavior

### Desktop (≥1024px)
- 3-column grid for summary cards
- 2-column grid for escrow status
- Full-width table for payout history
- 1-column for event breakdown cards

### Tablet (768px - 1023px)
- 2-column grid for summary cards
- 2-column grid for escrow status
- Scrollable table for payout history
- 1-column for event breakdown cards

### Mobile (<768px)
- 1-column stack for all cards
- Scrollable table for payout history
- 1-column for event breakdown cards
- Collapsible sections for better mobile UX

## Interactive Elements

### Buttons
```
┌─────────────────────────┐
│ 📥 Download Report      │  ← Primary action button
└─────────────────────────┘
  - Background: gray-900
  - Hover: black
  - Text: white
  - Icon: FiDownload
```

### Tabs
```
[Overview] [Payout History] [By Event]
   ▔▔▔▔▔▔▔▔                           ← Active tab (underlined)
```

### Status Badges
```
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│ Pending  │  │Processing│  │Completed │  │  Failed  │
└──────────┘  └──────────┘  └──────────┘  └──────────┘
  Yellow         Blue          Green          Red
```

## Empty States

### No Payout History
```
┌─────────────────────────────────────────┐
│              💵                          │
│                                          │
│      No Payout History                   │
│                                          │
│  Your payout history will appear here    │
│  once events are completed.              │
└─────────────────────────────────────────┘
```

### No Event Earnings
```
┌─────────────────────────────────────────┐
│              📅                          │
│                                          │
│      No Event Earnings                   │
│                                          │
│  Earnings breakdown by event will        │
│  appear here.                            │
└─────────────────────────────────────────┘
```

## Loading States

### Skeleton Loaders
```
┌──────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓  │  ← Animated shimmer effect
│ ▓▓▓▓▓▓▓▓        │
│                  │
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓  │
└──────────────────┘
```

### Spinner
```
    ⟳  Loading...
```

## Accessibility Features

1. **Semantic HTML**
   - `<nav>` for tab navigation
   - `<table>` for payout history
   - `<button>` for interactive elements

2. **ARIA Labels**
   - `aria-pressed` on tab buttons
   - `role="tablist"` on tab container
   - `aria-label` on icon buttons

3. **Keyboard Navigation**
   - Tab key moves between interactive elements
   - Enter/Space activates buttons
   - Arrow keys navigate tabs

4. **Focus States**
   - Visible focus rings on all interactive elements
   - `focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400`

## Typography

### Headings
- **Page Title**: `text-2xl font-bold text-gray-900`
- **Section Title**: `text-lg font-semibold text-gray-900`
- **Card Title**: `text-sm font-medium text-gray-600`

### Body Text
- **Primary**: `text-gray-900`
- **Secondary**: `text-gray-600`
- **Muted**: `text-gray-500`

### Numbers
- **Large**: `text-2xl font-bold`
- **Medium**: `text-lg font-semibold`
- **Small**: `text-sm`

### Special
- **Success**: `text-green-600 font-semibold`
- **Error**: `text-red-600 font-semibold`
- **Warning**: `text-yellow-600 font-semibold`

## Animation

### Transitions
- Button hover: `transition-colors`
- Tab switch: Instant (no animation)
- Card hover: `hover:shadow-md transition-shadow`

### Loading
- Spinner rotation: CSS animation
- Skeleton shimmer: CSS gradient animation

## Spacing

### Padding
- Cards: `p-6`
- Sections: `py-8`
- Buttons: `px-4 py-2`

### Margins
- Between sections: `mb-6` or `mb-8`
- Between cards: `gap-6`
- Between elements: `mb-4`

### Gaps
- Grid gaps: `gap-6` or `gap-4`
- Flex gaps: `gap-2` or `gap-3`

This UI reference provides a complete visual guide for the Organizer Earnings Dashboard implementation.
