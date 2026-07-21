# Subscription Management UI - Visual Guide

## Page Layout Overview

### Main Subscription Page (`/subscription`)

```
┌─────────────────────────────────────────────────────────────────┐
│                    Subscription Management                       │
│                 Manage your plan and billing settings            │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  Current Plan                                    [Active Badge]  │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Professional │  │ UGX 49,000   │  │ Renews on    │          │
│  │              │  │ per month    │  │ Dec 31, 2024 │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                   │
│  [Trial Period Warning - if applicable]                          │
│  ⏰ You have 5 days remaining in your free trial                │
│                                                                   │
│  Payment Method                                                   │
│  💳 Mobile Money - MTN - 256700000000                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  Available Plans                    [Monthly ⚪ Yearly] Save 17% │
│                                                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │   Starter   │  │Professional │  │ Enterprise  │            │
│  │             │  │  [Popular]  │  │             │            │
│  │  UGX 0      │  │ UGX 49,000  │  │ UGX 149,000 │            │
│  │  per month  │  │  per month  │  │  per month  │            │
│  │             │  │             │  │             │            │
│  │ + 3.5% fee  │  │ + 2.9% fee  │  │ + 2.5% fee  │            │
│  │             │  │             │  │             │            │
│  │ ✓ Features  │  │ ✓ Features  │  │ ✓ Features  │            │
│  │ ✓ ...       │  │ ✓ ...       │  │ ✓ ...       │            │
│  │             │  │             │  │             │            │
│  │[Current]    │  │ [Upgrade]   │  │ [Upgrade]   │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  Payment Method                          [+ Add Payment Method]  │
│                                                                   │
│  💳 Mobile Money - MTN - 256700000000                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  Cancel Subscription                                             │
│                                                                   │
│  If you cancel, you'll continue to have access until Dec 31...   │
│                                                                   │
│  [Cancel Subscription]                                           │
└─────────────────────────────────────────────────────────────────┘
```

## Modal Dialogs

### Upgrade Confirmation Modal

```
┌─────────────────────────────────────────┐
│  Confirm Upgrade                    [X] │
│                                         │
│  You're upgrading to the Enterprise     │
│  plan.                                  │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ Current plan:    Professional   │   │
│  │ New plan:        Enterprise     │   │
│  │ Billing cycle:   Monthly        │   │
│  │ ─────────────────────────────── │   │
│  │ Prorated charge: UGX 100,000    │   │
│  └─────────────────────────────────┘   │
│                                         │
│  Your new plan features will be         │
│  available immediately after upgrade.   │
│                                         │
│  [Cancel]  [Confirm Upgrade]            │
└─────────────────────────────────────────┘
```

### Downgrade Confirmation Modal

```
┌─────────────────────────────────────────┐
│  Confirm Downgrade                  [X] │
│                                         │
│  You're downgrading to the              │
│  Professional plan.                     │
│                                         │
│  ⚠️ Important:                          │
│  Your downgrade will take effect on     │
│  Dec 31, 2024. You'll continue to       │
│  have access to your current plan       │
│  features until then.                   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ Current plan:    Enterprise     │   │
│  │ New plan:        Professional   │   │
│  │ Effective date:  Dec 31, 2024   │   │
│  └─────────────────────────────────┘   │
│                                         │
│  Your existing event data will be       │
│  preserved, but some features may       │
│  become unavailable.                    │
│                                         │
│  [Cancel]  [Confirm Downgrade]          │
└─────────────────────────────────────────┘
```

### Payment Method Modal

```
┌─────────────────────────────────────────┐
│  Add Payment Method                 [X] │
│                                         │
│  Payment Type                           │
│  ┌──────┐  ┌──────┐  ┌──────┐         │
│  │  📱  │  │  💳  │  │  💰  │         │
│  │Mobile│  │ Card │  │ Bank │         │
│  └──────┘  └──────┘  └──────┘         │
│                                         │
│  Provider                               │
│  [MTN Mobile Money ▼]                   │
│                                         │
│  Phone Number                           │
│  [256700000000____________]             │
│                                         │
│  [Cancel]  [Save Payment Method]        │
└─────────────────────────────────────────┘
```

## Dashboard Widget

### Subscription Status Widget (in Dashboard)

```
┌─────────────────────────────────────┐
│  💳 Subscription      [Active]      │
│                                     │
│  Current Plan                       │
│  Professional                       │
│                                     │
│  ⏰ Trial Period                    │
│     5 days remaining                │
│                                     │
│  Renews on Dec 31, 2024             │
│                                     │
│  [Manage Subscription]              │
└─────────────────────────────────────┘
```

## User Flows

### Flow 1: Upgrade Plan

```
1. User clicks "Upgrade" on desired plan
   ↓
2. Upgrade modal appears showing:
   - Current plan → New plan
   - Prorated charge calculation
   - Immediate access notification
   ↓
3. User clicks "Confirm Upgrade"
   ↓
4. Loading spinner appears
   ↓
5. Success message + page refresh
   ↓
6. New plan is now active
```

### Flow 2: Downgrade Plan

```
1. User clicks "Downgrade" on desired plan
   ↓
2. Downgrade modal appears showing:
   - Current plan → New plan
   - Effective date (end of period)
   - Data preservation notice
   ↓
3. User clicks "Confirm Downgrade"
   ↓
4. Loading spinner appears
   ↓
5. Success message + page refresh
   ↓
6. Downgrade scheduled for end of period
```

### Flow 3: Add Payment Method

```
1. User clicks "+ Add Payment Method"
   ↓
2. Modal appears with payment type selection
   ↓
3. User selects payment type (Mobile Money/Card/Bank)
   ↓
4. Form fields update based on selection
   ↓
5. User fills in details
   ↓
6. User clicks "Save Payment Method"
   ↓
7. Loading spinner appears
   ↓
8. Success + modal closes
   ↓
9. Payment method displayed on page
```

### Flow 4: Cancel Subscription

```
1. User clicks "Cancel Subscription"
   ↓
2. Cancel modal appears showing:
   - What happens next
   - Access continuation date
   - Automatic downgrade notice
   ↓
3. User clicks "Cancel Subscription" (confirm)
   ↓
4. Loading spinner appears
   ↓
5. Success message + page refresh
   ↓
6. Cancellation scheduled badge appears
```

## Status Badges

```
[Active]     - Green background, active subscription
[Trial]      - Blue background, trial period active
[Cancelled]  - Yellow background, cancellation scheduled
[Expired]    - Gray background, subscription expired
[Past Due]   - Red background, payment failed
```

## Color Scheme

- **Primary Action**: Orange (#EA580C)
- **Success**: Green (#10B981)
- **Warning**: Yellow (#F59E0B)
- **Error**: Red (#EF4444)
- **Info**: Blue (#3B82F6)
- **Neutral**: Gray (#6B7280)

## Responsive Breakpoints

- **Mobile** (< 768px): Single column layout
- **Tablet** (768px - 1024px): 2 column grid for plans
- **Desktop** (> 1024px): 3 column grid for plans

## Accessibility Features

- ✅ Semantic HTML structure
- ✅ ARIA labels for interactive elements
- ✅ Keyboard navigation support
- ✅ Color contrast compliance
- ✅ Screen reader friendly
- ✅ Focus indicators
- ✅ Loading states announced

## Navigation

### How to Access:
1. **From Profile Menu**: Click profile → "Subscription"
2. **From Dashboard Widget**: Click "Manage Subscription"
3. **Direct URL**: `/subscription`

### Who Can Access:
- ✅ Agency users (event organizers)
- ❌ Regular users (attendees)
- ❌ Admin users (use admin panel)

## Key Features Summary

1. **Visual Status Indicators**
   - Color-coded badges
   - Trial countdown
   - Cancellation warnings

2. **Clear Pricing Display**
   - Monthly/Yearly toggle
   - Savings indicator
   - Commission rates
   - Prorated calculations

3. **Confirmation Dialogs**
   - Prevent accidental changes
   - Show impact of actions
   - Clear call-to-action buttons

4. **Payment Management**
   - Multiple payment types
   - Secure display (masked data)
   - Easy updates

5. **Responsive Design**
   - Works on all devices
   - Touch-friendly
   - Optimized layouts

## Error States

```
┌─────────────────────────────────────┐
│  ⚠️ Error                           │
│                                     │
│  Failed to upgrade plan             │
│  Please try again or contact        │
│  support if the problem persists.   │
└─────────────────────────────────────┘
```

## Loading States

```
┌─────────────────────────────────────┐
│  [Spinner] Processing...            │
└─────────────────────────────────────┘
```

This visual guide provides a comprehensive overview of the subscription management UI implementation, showing all major components, flows, and states.
