# Design Document

## Overview

This design document outlines the comprehensive UI redesign for the Evince Events platform, transforming it into a clean, modern interface inspired by Eventbrite's design principles. The redesign applies to all pages including public-facing pages, user dashboards, organizer dashboards, and admin panels.

The design focuses on:
- Clean, minimal aesthetics with strategic use of whitespace
- Modern glassmorphism effects for depth and visual interest
- Consistent design system across all pages
- Improved typography and readability
- Professional data visualization for dashboards
- Enhanced mobile responsiveness

## Architecture

### Design System Structure

The redesign implements a comprehensive design system with the following layers:

1. **Foundation Layer**: Core design tokens (colors, typography, spacing, shadows)
2. **Component Layer**: Reusable UI components (buttons, cards, inputs, modals)
3. **Pattern Layer**: Common UI patterns (navigation, forms, data tables)
4. **Page Layer**: Complete page layouts using components and patterns

### Technology Stack

- **CSS Framework**: Tailwind CSS (already in use)
- **Component Library**: React components with TypeScript
- **Animation**: CSS transitions and Framer Motion for complex animations
- **Icons**: React Icons (Feather Icons - already in use)
- **Charts**: Recharts or Chart.js for data visualization

## Components and Interfaces

### 1. Design Tokens

#### Color Palette

```typescript
interface ColorPalette {
  // Primary Colors
  primary: {
    50: '#FFF7ED',   // Lightest
    100: '#FFEDD5',
    200: '#FED7AA',
    300: '#FDBA74',
    400: '#FB923C',
    500: '#F97316',  // Base orange
    600: '#EA580C',  // Primary action color
    700: '#C2410C',
    800: '#9A3412',
    900: '#7C2D12',  // Darkest
  },
  
  // Neutral Colors
  neutral: {
    50: '#FAFAFA',   // Background
    100: '#F5F5F5',  // Light background
    200: '#E5E5E5',  // Border light
    300: '#D4D4D4',  // Border
    400: '#A3A3A3',  // Disabled
    500: '#737373',  // Secondary text
    600: '#525252',  // Body text
    700: '#404040',  // Heading text
    800: '#262626',  // Dark heading
    900: '#171717',  // Darkest
  },
  
  // Semantic Colors
  success: '#10B981',  // Green
  warning: '#F59E0B',  // Amber
  error: '#EF4444',    // Red
  info: '#3B82F6',     // Blue
}
```

#### Typography Scale

```typescript
interface TypographyScale {
  fontFamily: {
    sans: 'Inter, system-ui, -apple-system, sans-serif',
    display: 'Inter, system-ui, sans-serif',
  },
  
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
    '5xl': '3rem',     // 48px
  },
  
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
}
```

#### Spacing Scale

```typescript
interface SpacingScale {
  0: '0',
  1: '0.25rem',  // 4px
  2: '0.5rem',   // 8px
  3: '0.75rem',  // 12px
  4: '1rem',     // 16px
  5: '1.25rem',  // 20px
  6: '1.5rem',   // 24px
  8: '2rem',     // 32px
  10: '2.5rem',  // 40px
  12: '3rem',    // 48px
  16: '4rem',    // 64px
  20: '5rem',    // 80px
  24: '6rem',    // 96px
}
```

#### Border Radius

```typescript
interface BorderRadius {
  none: '0',
  sm: '0.25rem',   // 4px
  base: '0.5rem',  // 8px
  md: '0.75rem',   // 12px
  lg: '1rem',      // 16px
  xl: '1.5rem',    // 24px
  '2xl': '2rem',   // 32px
  full: '9999px',
}
```

#### Shadows

```typescript
interface Shadows {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
}
```

### 2. Core Components

#### Button Component

```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

// Styling specifications:
// - Primary: bg-primary-600, hover:bg-primary-700, text-white
// - Secondary: bg-neutral-100, hover:bg-neutral-200, text-neutral-900
// - Outline: border-2 border-neutral-300, hover:bg-neutral-50
// - Ghost: transparent, hover:bg-neutral-100
// - Padding: sm: px-3 py-1.5, md: px-4 py-2, lg: px-6 py-3
// - Border radius: rounded-lg
// - Transition: all 150ms ease-in-out
// - Focus ring: ring-2 ring-offset-2 ring-primary-500
```

#### Card Component

```typescript
interface CardProps {
  variant: 'default' | 'elevated' | 'glass';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  children: React.ReactNode;
}

// Styling specifications:
// - Default: bg-white, border border-neutral-200, rounded-xl
// - Elevated: bg-white, shadow-md, rounded-xl
// - Glass: backdrop-blur-lg, bg-white/70, border border-white/20
// - Hoverable: hover:shadow-lg, hover:border-neutral-300, transition-all
```

#### Input Component

```typescript
interface InputProps {
  type: 'text' | 'email' | 'password' | 'number' | 'search';
  label?: string;
  placeholder?: string;
  error?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

// Styling specifications:
// - Base: px-4 py-2.5, border border-neutral-300, rounded-lg
// - Focus: ring-2 ring-primary-500, border-primary-500
// - Error: border-error, ring-error
// - Disabled: bg-neutral-100, cursor-not-allowed
// - With icon: pl-10 (icon positioned absolute left-3)
```

#### Event Card Component

```typescript
interface EventCardProps {
  event: Event;
  variant: 'grid' | 'list' | 'compact';
  showSaveButton?: boolean;
}

// Layout specifications:
// Grid variant:
// - Image: aspect-ratio 16:9, rounded-t-xl
// - Content: p-5
// - Title: text-lg font-semibold, line-clamp-2
// - Metadata: text-sm text-neutral-600, flex items-center gap-2
// - Price: text-xl font-bold text-primary-600
// - Hover: scale-[1.02], shadow-xl

// List variant:
// - Horizontal layout: flex
// - Image: w-48 h-32, rounded-l-xl
// - Content: flex-1, p-4
// - Compact metadata display

// Compact variant:
// - Minimal height: h-24
// - Small image: w-24 h-24
// - Condensed text
```

### 3. Glassmorphism Implementation

```typescript
interface GlassmorphismStyles {
  // Light glass (for light backgrounds)
  light: {
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.1)',
  },
  
  // Dark glass (for dark backgrounds)
  dark: {
    background: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
  },
  
  // Colored glass (for gradient backgrounds)
  colored: {
    background: 'rgba(249, 115, 22, 0.1)', // primary-500 with opacity
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(249, 115, 22, 0.2)',
    boxShadow: '0 8px 32px 0 rgba(249, 115, 22, 0.1)',
  },
}

// Usage areas:
// - Navigation bar when scrolled
// - Modal overlays
// - Floating action buttons
// - Hero section search bar
// - Dashboard stat cards on gradient backgrounds
```

### 4. Navigation Components

#### Main Navigation Bar

```typescript
interface NavigationBarProps {
  isScrolled: boolean;
  user?: User;
}

// Styling specifications:
// - Default: bg-white, border-b border-neutral-200
// - Scrolled: backdrop-blur-lg, bg-white/90, shadow-sm (glassmorphism)
// - Height: h-16
// - Container: max-w-7xl mx-auto px-4
// - Logo: h-8
// - Nav items: text-neutral-700, hover:text-neutral-900, px-3 py-2
// - Active: text-primary-600, font-medium
// - User menu: rounded-full, w-10 h-10
```

#### Nested Dropdown Menu

```typescript
interface NestedDropdownProps {
  label: string;
  icon?: React.ReactNode;
  items: DropdownItem[];
  level: number; // 1, 2, or 3 for nested levels
}

interface DropdownItem {
  label: string;
  href?: string;
  icon?: React.ReactNode;
  subItems?: DropdownItem[];
}

// Styling specifications:
// Level 1 (Main dropdown):
// - Position: absolute, top-full, left-0
// - Background: bg-white, shadow-lg, rounded-lg
// - Border: border border-neutral-200
// - Padding: py-2
// - Min-width: min-w-[200px]
// - Animation: fade-in, slide-down, duration-200ms

// Level 2 (Nested dropdown):
// - Position: absolute, left-full, top-0
// - Same styling as Level 1
// - Offset: ml-1 to prevent gap

// Level 3 (Deep nested):
// - Same as Level 2
// - Consider limiting depth to 3 levels max

// Dropdown items:
// - Padding: px-4 py-2.5
// - Hover: bg-neutral-50
// - Active: bg-primary-50, text-primary-700
// - With icon: flex items-center gap-3
// - Chevron for nested: ml-auto, w-4 h-4

// Keyboard navigation:
// - Arrow keys: navigate between items
// - Enter/Space: activate item or expand submenu
// - Escape: close dropdown
// - Tab: move to next focusable element
```

#### Mobile Hamburger Menu

```typescript
interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navigationItems: NavigationItem[];
}

// Styling specifications:
// Hamburger icon:
// - Size: w-6 h-6
// - Color: text-neutral-700
// - Padding: p-2
// - Hover: bg-neutral-100, rounded-md

// Mobile menu panel:
// - Position: fixed, inset-0 (full screen) or right-0 (slide-in)
// - Background: bg-white
// - Z-index: z-50
// - Animation: slide-in-right or fade-in, duration-300ms
// - Overflow: overflow-y-auto

// Overlay (if slide-in):
// - Position: fixed, inset-0
// - Background: bg-black/50
// - Z-index: z-40
// - Animation: fade-in, duration-300ms

// Menu header:
// - Padding: p-4
// - Border: border-b border-neutral-200
// - Close button: absolute, top-4, right-4

// Menu items:
// - Padding: px-4 py-3
// - Border: border-b border-neutral-100
// - Font: text-base font-medium
// - Hover: bg-neutral-50

// Nested items:
// - Expandable with chevron icon
// - Indented: pl-8 for level 2, pl-12 for level 3
// - Chevron rotation: rotate-180 when expanded
// - Transition: all 200ms ease-in-out
```

#### Dashboard Sidebar

```typescript
interface DashboardSidebarProps {
  activeSection: string;
  userRole: 'organizer' | 'attendee' | 'admin';
}

// Styling specifications:
// - Width: w-64
// - Background: bg-neutral-50
// - Border: border-r border-neutral-200
// - Nav items: px-4 py-2.5, rounded-lg, text-neutral-700
// - Active: bg-primary-50, text-primary-700, font-medium
// - Hover: bg-neutral-100
// - Icons: w-5 h-5, mr-3
// - Section headers: text-xs font-semibold text-neutral-500, uppercase, px-4 py-2
```

## Data Models

### Theme Configuration

```typescript
interface ThemeConfig {
  colors: ColorPalette;
  typography: TypographyScale;
  spacing: SpacingScale;
  borderRadius: BorderRadius;
  shadows: Shadows;
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  };
}
```

### Component State Models

```typescript
interface UIState {
  isNavigationScrolled: boolean;
  isMobileMenuOpen: boolean;
  activeModal: string | null;
  toastNotifications: ToastNotification[];
  loadingStates: Record<string, boolean>;
}

interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration: number;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


Property 1: Featured event cards have consistent structure
*For any* set of featured event cards displayed on the homepage, all cards should have the same layout structure and spacing values between elements.
**Validates: Requirements 1.4**

Property 2: CTA buttons meet accessibility standards
*For any* call-to-action button on the homepage, the button should have defined padding and border-radius values, and the color contrast between text and background should meet WCAG AA standards (4.5:1 ratio).
**Validates: Requirements 1.5**

Property 3: Event cards contain all required sections
*For any* event card displayed, it should contain image, title, metadata, and pricing sections in the correct order with spacing between them.
**Validates: Requirements 2.1**

Property 4: Event images maintain consistent aspect ratios
*For any* set of event images displayed in cards, all images should have the same aspect ratio (16:9).
**Validates: Requirements 2.2**

Property 5: Event metadata uses consistent styling
*For any* event metadata section, it should contain both icons and text, and all colors should be from the defined neutral gray palette (neutral-500 to neutral-700).
**Validates: Requirements 2.3**

Property 6: Pricing information meets visibility standards
*For any* pricing display, the font size should be at least 1.25rem (20px) and the color contrast should meet WCAG AA standards.
**Validates: Requirements 2.4**

Property 7: Grid event cards have equal heights
*For any* set of event cards displayed in grid view, all cards should have the same height value and consistent gap spacing.
**Validates: Requirements 2.5**

Property 8: Navigation items have consistent spacing
*For any* navigation item in the main navigation bar, the spacing (padding) should be consistent across all items.
**Validates: Requirements 3.2**

Property 9: Scrolled navigation applies glassmorphism
*For any* navigation bar when the page is scrolled, it should have position: sticky, backdrop-filter: blur, and box-shadow applied.
**Validates: Requirements 3.3**

Property 10: Typography hierarchy is maintained
*For any* page, heading elements (h1, h2, h3, h4, h5, h6) should have progressively smaller font sizes and appropriate font weights that follow the defined typography scale.
**Validates: Requirements 4.1**

Property 11: Body text meets readability standards
*For any* body text element, the font size should be at least 1rem (16px) and line height should be at least 1.5.
**Validates: Requirements 4.2**

Property 12: Text contrast meets accessibility requirements
*For any* text displayed on a colored background, the contrast ratio between text and background should meet WCAG AA standards (4.5:1 for normal text, 3:1 for large text).
**Validates: Requirements 4.3**

Property 13: Font families are consistent
*For any* text element in the application, the font family should be from the defined font family list (Inter or system fonts).
**Validates: Requirements 4.4**

Property 14: Line length is optimized for readability
*For any* text container with lengthy content, the max-width should be set to keep line length under 75 characters (approximately 65ch).
**Validates: Requirements 4.5**

Property 15: Colors are from defined palette
*For any* element with applied colors, the color values should be from the defined color palette (primary, neutral, or semantic colors).
**Validates: Requirements 5.1**

Property 16: Interactive elements use consistent colors
*For any* set of buttons of the same variant (primary, secondary, etc.), all should use identical color values for background, text, and hover states.
**Validates: Requirements 5.2**

Property 17: Semantic colors are used correctly
*For any* status indicator, success states should use green (success color), error states should use red (error color), and warning states should use amber (warning color).
**Validates: Requirements 5.3**

Property 18: Background colors are from neutral palette
*For any* background color applied to sections or containers, the color should be from the neutral palette range (neutral-50 to neutral-100).
**Validates: Requirements 5.4**

Property 19: Sections use consistent spacing
*For any* set of similar content sections, they should use the same padding and margin values from the defined spacing scale.
**Validates: Requirements 6.1**

Property 20: Elements have minimum spacing
*For any* set of adjacent elements, the spacing between them should be at least 0.5rem (8px) to prevent visual crowding.
**Validates: Requirements 6.2**

Property 21: Grid layouts have consistent gaps
*For any* grid layout, all instances should use the same gap value (e.g., gap-6 for 1.5rem).
**Validates: Requirements 6.3**

Property 22: Vertical sections have adequate separation
*For any* vertically stacked content sections, the spacing between sections should be at least 2rem (32px).
**Validates: Requirements 6.4**

Property 23: Border radius values are consistent
*For any* card or container element, the border-radius should be from the defined border radius scale (rounded-lg, rounded-xl, etc.).
**Validates: Requirements 6.5**

Property 24: Transitions have appropriate duration
*For any* interactive element with transitions, the transition duration should be between 100ms and 300ms.
**Validates: Requirements 7.1**

Property 25: Hover effects are applied consistently
*For any* hoverable card or button, the hover state should include either a transform (scale) or box-shadow change.
**Validates: Requirements 7.2**

Property 26: Animations don't delay content
*For any* page load animation, the animation duration should not exceed 500ms to avoid delaying content visibility.
**Validates: Requirements 7.3**

Property 27: Easing functions are consistent
*For any* transition or animation, the easing function should be consistent throughout the application (ease-in-out).
**Validates: Requirements 7.4**

Property 28: Reduced motion is supported
*For any* animated element, when prefers-reduced-motion is enabled, animations should be disabled or significantly reduced.
**Validates: Requirements 7.5**

Property 29: Mobile layouts adapt to single column
*For any* grid layout, when viewport width is below the mobile breakpoint (640px), the layout should become a single column.
**Validates: Requirements 8.1**

Property 30: Event cards are responsive on mobile
*For any* event card on mobile devices, images should have responsive sizes and text should scale appropriately for smaller screens.
**Validates: Requirements 8.3**

Property 31: Touch targets meet minimum size
*For any* interactive element on mobile devices, the minimum touch target size should be 44x44px.
**Validates: Requirements 8.4**

Property 32: Horizontal scrolling is smooth
*For any* horizontally scrollable container, scroll-behavior: smooth should be applied.
**Validates: Requirements 8.5**

Property 33: Icons are from consistent set
*For any* icon displayed, it should be from the React Icons library (Feather Icons set).
**Validates: Requirements 9.1**

Property 34: Metadata icons have text labels
*For any* metadata icon, there should be adjacent text content providing context.
**Validates: Requirements 9.2**

Property 35: Action icons have consistent sizing
*For any* action icon, the size should be consistent (w-5 h-5 or 20x20px).
**Validates: Requirements 9.3**

Property 36: Icon colors match design system
*For any* icon, the color should be from the defined color palette.
**Validates: Requirements 9.4**

Property 37: Interactive icons have hover states
*For any* interactive icon, hover and active state styles should be defined.
**Validates: Requirements 9.5**

Property 38: Input fields have consistent styling
*For any* input field, it should have defined border, padding (px-4 py-2.5), and focus ring styles.
**Validates: Requirements 10.1**

Property 39: Active filters have visual feedback
*For any* filter button, active filters should have different styling (background color, border, or font weight) than inactive ones.
**Validates: Requirements 10.3**

Property 40: Error messages are positioned correctly
*For any* form validation error, the error message should appear near its associated input field.
**Validates: Requirements 10.4**

Property 41: Dropdowns match other inputs
*For any* dropdown element, it should have the same height, padding, and border styling as text inputs.
**Validates: Requirements 10.5**

Property 42: Loading states prevent layout shift
*For any* skeleton screen, the dimensions should match the actual content dimensions to prevent layout shift when content loads.
**Validates: Requirements 12.3**

Property 43: Loading indicators don't block interaction
*For any* loading indicator, it should not prevent user interaction with other parts of the page (non-blocking).
**Validates: Requirements 12.5**

Property 44: Modals have glassmorphism effects
*For any* modal dialog, it should have backdrop-filter: blur and an rgba background color with transparency.
**Validates: Requirements 13.1**

Property 45: Overlays have appropriate blur
*For any* overlay element, the backdrop-filter blur value should be between 8px and 16px.
**Validates: Requirements 13.2**

Property 46: Sticky navigation has glass effects
*For any* sticky navigation bar, it should have glassmorphism styling (backdrop-blur and semi-transparent background).
**Validates: Requirements 13.3**

Property 47: Cards on gradients use glass effects
*For any* card displayed on a gradient background, it should have glassmorphism styling.
**Validates: Requirements 13.4**

Property 48: Glass elements maintain text contrast
*For any* text on glassmorphism elements, the contrast ratio should meet WCAG AA standards.
**Validates: Requirements 13.5**

Property 49: Dashboard charts use palette colors
*For any* chart in dashboards, the colors used should be from the defined color palette.
**Validates: Requirements 14.2**

Property 50: Dashboard event cards have action buttons
*For any* event card in the organizer dashboard, it should contain quick action buttons.
**Validates: Requirements 14.3**

Property 51: Stat cards have consistent structure
*For any* statistics card, it should contain an icon, a number value, and a label with consistent styling.
**Validates: Requirements 14.4**

Property 52: Dashboard navigation has active states
*For any* dashboard navigation item, the active item should have distinct styling (background color and font weight).
**Validates: Requirements 14.5**

Property 53: Ticket cards contain required elements
*For any* ticket card in the user dashboard, it should contain an event image and QR code element.
**Validates: Requirements 15.2**

Property 54: Upcoming events are chronologically sorted
*For any* list of upcoming events in the user dashboard, events should be sorted by date in ascending order.
**Validates: Requirements 15.3**

Property 55: Action buttons are prominent
*For any* action button in dashboards, it should have a minimum height of 40px and prominent positioning.
**Validates: Requirements 15.5**

Property 56: Data tables have consistent styling
*For any* data table row, it should have consistent padding, borders, and hover state styles.
**Validates: Requirements 16.2**

Property 57: Admin metrics use consistent visualizations
*For any* system metric visualization in the admin panel, it should use consistent colors and styling from the design system.
**Validates: Requirements 16.3**

Property 58: Admin filters have consistent styling
*For any* filter or search component in the admin panel, it should have consistent styling and positioning.
**Validates: Requirements 16.5**

Property 59: Components are consistent across pages
*For any* component type (button, input, card), instances should have identical styling regardless of which page they appear on.
**Validates: Requirements 17.1**

Property 60: Primary buttons have identical styling
*For any* primary button across all pages, the background color, text color, padding, and border-radius should be identical.
**Validates: Requirements 17.2**

Property 61: Input fields are consistent everywhere
*For any* input field across all pages, the border, padding, focus states, and font styling should be identical.
**Validates: Requirements 17.3**

Property 62: Modals have consistent styling
*For any* modal dialog across all pages, the backdrop, animation, border-radius, and padding should be identical.
**Validates: Requirements 17.4**

Property 63: Cards have consistent styling
*For any* card component across all pages, the border-radius, box-shadow, and padding should be identical.
**Validates: Requirements 17.5**

Property 64: Charts use palette colors
*For any* chart visualization, the colors should be from the defined color palette.
**Validates: Requirements 18.1**

Property 65: Progress indicators have consistent styling
*For any* progress bar or circular indicator, it should have consistent height/size and color styling.
**Validates: Requirements 18.2**

Property 66: Comparison visualizations have labels
*For any* comparison data visualization, it should include labels and a legend.
**Validates: Requirements 18.3**

Property 67: Time-series charts have tooltips
*For any* time-series chart, tooltip elements should appear on hover interactions.
**Validates: Requirements 18.4**

Property 68: Metrics are in grid layout
*For any* set of multiple metrics displayed together, they should be organized in a grid with consistent spacing.
**Validates: Requirements 18.5**

Property 69: Nested dropdowns have visual hierarchy
*For any* nested dropdown menu, each level should have consistent styling and clear visual indicators (chevrons, indentation) showing the nesting depth.
**Validates: Requirements 19.1**

Property 70: Dropdown transitions are smooth
*For any* dropdown menu, opening and closing should use smooth transitions with duration between 150ms and 300ms.
**Validates: Requirements 19.2**

Property 71: Keyboard navigation works in dropdowns
*For any* dropdown menu, all items should be reachable via arrow keys, and Enter/Space should activate items.
**Validates: Requirements 19.4**

Property 72: Mobile hamburger menu is functional
*For any* mobile viewport (width < 768px), tapping the hamburger icon should expand the navigation menu.
**Validates: Requirements 22.1, 22.2**

Property 73: Mobile menu items are vertically stacked
*For any* mobile navigation menu, all items should be displayed in a vertical list with consistent spacing.
**Validates: Requirements 22.3**

Property 74: Resource hints are present
*For any* page load, the HTML head should contain preconnect and dns-prefetch links for critical third-party domains.
**Validates: Requirements 20.1**

Property 75: Critical CSS is preloaded
*For any* page load, critical CSS files should have preload link tags to reduce render-blocking.
**Validates: Requirements 20.2**

Property 76: Below-fold images are lazy loaded
*For any* image positioned below the initial viewport, the loading="lazy" attribute should be present.
**Validates: Requirements 20.3**

Property 77: All interactive elements are keyboard accessible
*For any* interactive element (button, link, input), it should be reachable via Tab key navigation.
**Validates: Requirements 21.1**

Property 78: Focus indicators are visible
*For any* focused interactive element, a visible focus indicator with minimum 2px width and sufficient contrast should be present.
**Validates: Requirements 21.2**

Property 79: Focus is trapped in modals
*For any* open modal dialog, pressing Tab should cycle focus only within the modal, not to elements behind it.
**Validates: Requirements 21.3**

Property 80: Dynamic content is announced
*For any* dynamic content change (notifications, errors, loading states), ARIA live regions should announce changes to screen readers.
**Validates: Requirements 21.4**

Property 81: Icon-only buttons have labels
*For any* button containing only an icon, an aria-label attribute should provide a descriptive text alternative.
**Validates: Requirements 21.5**

Property 82: Semantic HTML is used
*For any* page structure, navigation should use <nav>, main content should use <main>, and sections should use semantic elements.
**Validates: Requirements 23.1**

Property 83: Heading hierarchy is maintained
*For any* page, headings should follow proper hierarchy (h1, h2, h3) without skipping levels.
**Validates: Requirements 23.2**

Property 84: Form labels are associated
*For any* form input, a <label> element should be associated using the for/id attributes or by wrapping the input.
**Validates: Requirements 23.3**

## Error Handling

### Visual Error States

1. **Form Validation Errors**
   - Display inline error messages below invalid fields
   - Use error color (red) for borders and text
   - Include error icon for visual clarity
   - Maintain form layout to prevent shifting

2. **Loading Failures**
   - Show friendly error messages with retry actions
   - Use empty state patterns with helpful suggestions
   - Provide fallback UI when images fail to load
   - Log errors for debugging without exposing to users

3. **Network Errors**
   - Display toast notifications for failed requests
   - Provide retry mechanisms
   - Show offline indicators when appropriate
   - Cache UI state to prevent data loss

### Accessibility Error Prevention

1. **Color Contrast**
   - Validate all text/background combinations meet WCAG AA
   - Provide alternative indicators beyond color alone
   - Test with color blindness simulators

2. **Focus Management**
   - Ensure all interactive elements are keyboard accessible
   - Maintain visible focus indicators
   - Trap focus within modals
   - Return focus appropriately after modal close

3. **Screen Reader Support**
   - Provide ARIA labels for icon-only buttons
   - Use semantic HTML elements
   - Announce dynamic content changes
   - Provide skip navigation links

## Testing Strategy

### Visual Regression Testing

Use visual regression testing tools (e.g., Percy, Chromatic) to catch unintended UI changes:

1. **Component Screenshots**
   - Capture screenshots of all component variants
   - Test different states (default, hover, active, disabled)
   - Test responsive breakpoints
   - Compare against baseline images

2. **Page Screenshots**
   - Capture full-page screenshots of key pages
   - Test with different data states (empty, loading, error, populated)
   - Test across different viewport sizes
   - Monitor for layout shifts

### Unit Testing for UI Components

Write unit tests for component behavior and styling:

1. **Component Rendering**
   - Test that components render without errors
   - Verify correct props are passed to child components
   - Test conditional rendering logic
   - Verify accessibility attributes

2. **Style Validation**
   - Test that components apply correct CSS classes
   - Verify responsive class application
   - Test theme token usage
   - Validate color contrast ratios

### Property-Based Testing

Property-based testing will be used to verify design system consistency across the application. We'll use **fast-check** (for JavaScript/TypeScript) as our property-based testing library.

Each property-based test should:
- Run a minimum of 100 iterations to ensure thorough coverage
- Generate random but valid component props and states
- Verify that design system rules hold across all generated inputs
- Be tagged with comments referencing the specific correctness property from this design document

Example property test structure:
```typescript
// Feature: eventbrite-ui-redesign, Property 15: Colors are from defined palette
test('all element colors are from defined palette', () => {
  fc.assert(
    fc.property(
      fc.record({
        // Generate random component props
      }),
      (props) => {
        // Render component and extract colors
        // Verify all colors are in palette
      }
    ),
    { numRuns: 100 }
  );
});
```

### Integration Testing

Test complete user flows with the new UI:

1. **User Journeys**
   - Test event discovery and booking flow
   - Test dashboard navigation and interactions
   - Test form submissions and validations
   - Test responsive behavior across devices

2. **Cross-Browser Testing**
   - Test in Chrome, Firefox, Safari, Edge
   - Verify glassmorphism effects render correctly
   - Test CSS Grid and Flexbox layouts
   - Validate touch interactions on mobile

### Accessibility Testing

Ensure the redesigned UI meets accessibility standards:

1. **Automated Testing**
   - Run axe-core or similar tools on all pages
   - Validate ARIA attributes
   - Check color contrast ratios
   - Verify keyboard navigation

2. **Manual Testing**
   - Test with screen readers (NVDA, JAWS, VoiceOver)
   - Navigate entire site using only keyboard
   - Test with browser zoom at 200%
   - Verify focus indicators are visible

### Performance Testing

Ensure the new UI maintains good performance:

1. **Load Time**
   - Measure First Contentful Paint (FCP)
   - Measure Largest Contentful Paint (LCP)
   - Monitor Time to Interactive (TTI)
   - Optimize image loading

2. **Animation Performance**
   - Verify animations run at 60fps
   - Test glassmorphism performance on lower-end devices
   - Monitor CPU usage during interactions
   - Optimize backdrop-filter usage

## Implementation Notes

### Phased Rollout

The UI redesign should be implemented in phases:

**Phase 1: Foundation**
- Implement design tokens and theme configuration
- Create core component library (Button, Input, Card)
- Set up Tailwind configuration with custom values
- Implement glassmorphism utilities

**Phase 2: Public Pages**
- Redesign homepage
- Redesign events listing page
- Redesign event detail pages
- Update navigation and footer

**Phase 3: Dashboards**
- Redesign user/attendee dashboard
- Redesign organizer dashboard
- Implement data visualizations
- Update dashboard navigation

**Phase 4: Admin & Forms**
- Redesign admin panel
- Update all forms and inputs
- Implement advanced filters
- Polish interactions and animations

**Phase 5: Polish & Optimization**
- Conduct accessibility audit
- Perform visual regression testing
- Optimize performance
- Fix any remaining inconsistencies

### Browser Support

Target modern browsers with the following minimum versions:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Note: Glassmorphism effects (backdrop-filter) require these minimum versions. Provide fallbacks for older browsers.

### Responsive Breakpoints

Use Tailwind's default breakpoints:
- sm: 640px (mobile landscape, small tablets)
- md: 768px (tablets)
- lg: 1024px (small laptops)
- xl: 1280px (desktops)
- 2xl: 1536px (large desktops)

### Performance Considerations

1. **Resource Hints**
   - Use `<link rel="preconnect">` for critical third-party domains (CDNs, APIs)
   - Use `<link rel="dns-prefetch">` for domains used later in page load
   - Use `<link rel="preload">` for critical CSS and fonts
   - Example:
   ```html
   <link rel="preconnect" href="https://cdn.example.com">
   <link rel="dns-prefetch" href="https://api.example.com">
   <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
   ```

2. **Image Optimization**
   - Use WebP format with JPEG fallbacks
   - Implement lazy loading for below-fold images using `loading="lazy"`
   - Use responsive images with srcset
   - Optimize image dimensions
   - Use blur-up placeholder technique for better perceived performance

3. **CSS Optimization**
   - Purge unused Tailwind classes in production
   - Minimize use of backdrop-filter on large areas
   - Use CSS containment where appropriate
   - Avoid expensive CSS selectors
   - Inline critical CSS for above-the-fold content
   - Load non-critical CSS asynchronously

4. **JavaScript Optimization**
   - Code-split by route using dynamic imports
   - Lazy load chart libraries and heavy components
   - Debounce scroll and resize handlers
   - Use React.memo for expensive components
   - Implement tree-shaking to remove unused code
   - Use async/defer attributes for non-critical scripts

5. **Bundle Optimization**
   - Target modern browsers to reduce polyfill size
   - Use module/nomodule pattern for differential loading
   - Compress assets with gzip or brotli
   - Implement long-term caching with content hashing

### Accessibility Guidelines

Follow WCAG 2.1 Level AA standards:

#### Visual Accessibility
- Minimum contrast ratio of 4.5:1 for normal text
- Minimum contrast ratio of 3:1 for large text (18px+ or 14px+ bold)
- Focus indicators visible and clear (2px outline, high contrast)
- Support for Windows High Contrast Mode
- Avoid relying solely on color to convey information

#### Keyboard Navigation
- All functionality available via keyboard
- Logical tab order following visual flow
- Skip navigation links for main content
- Keyboard shortcuts documented and non-conflicting
- Focus trap in modals and dropdowns
- Escape key closes overlays and returns focus

#### Screen Reader Support
- Proper heading hierarchy (h1 → h2 → h3, no skipping)
- Alternative text for images (decorative images: alt="")
- ARIA labels for icon-only buttons
- ARIA live regions for dynamic content updates
- ARIA expanded/collapsed states for dropdowns
- ARIA current for active navigation items
- Form labels properly associated with inputs

#### Semantic HTML
```typescript
// Use semantic elements:
<nav aria-label="Main navigation">
<main>
<article>
<aside>
<header>
<footer>
<section aria-labelledby="section-heading">

// Proper form structure:
<label for="email">Email</label>
<input id="email" type="email" aria-describedby="email-error">
<span id="email-error" role="alert">Error message</span>

// Accessible buttons:
<button aria-label="Close dialog" aria-expanded="false">
  <CloseIcon aria-hidden="true" />
</button>
```

#### Focus Management
```typescript
// Focus trap implementation for modals:
const trapFocus = (element: HTMLElement) => {
  const focusableElements = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];
  
  // Trap focus within modal
  element.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  });
};
```

#### ARIA Patterns for Common Components

**Dropdown Menu:**
```html
<button 
  aria-expanded="false" 
  aria-haspopup="true"
  aria-controls="dropdown-menu"
>
  Menu
</button>
<ul id="dropdown-menu" role="menu" hidden>
  <li role="menuitem"><a href="#">Item 1</a></li>
  <li role="menuitem"><a href="#">Item 2</a></li>
</ul>
```

**Modal Dialog:**
```html
<div 
  role="dialog" 
  aria-modal="true"
  aria-labelledby="dialog-title"
  aria-describedby="dialog-description"
>
  <h2 id="dialog-title">Dialog Title</h2>
  <p id="dialog-description">Dialog content</p>
</div>
```

**Live Region for Notifications:**
```html
<div 
  role="status" 
  aria-live="polite" 
  aria-atomic="true"
  class="sr-only"
>
  <!-- Dynamic content announced to screen readers -->
</div>
```

