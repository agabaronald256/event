# Implementation Plan

- [x] 1. Set up design system foundation
  - Create Tailwind configuration with custom design tokens (colors, typography, spacing, shadows, border radius)
  - Set up CSS variables for glassmorphism effects
  - Configure theme provider for consistent styling
  - _Requirements: 5.1, 6.1, 6.5_

- [x] 2. Create core component library
  - [x] 2.1 Implement Button component with all variants
    - Create Button component with primary, secondary, outline, ghost, and danger variants
    - Implement size variations (sm, md, lg)
    - Add loading and disabled states
    - Include icon support
    - _Requirements: 5.2, 17.2_

  - [x] 2.2 Write property test for Button consistency
    - **Property 16: Interactive elements use consistent colors**
    - **Property 60: Primary buttons have identical styling**
    - **Validates: Requirements 5.2, 17.2**

  - [x] 2.3 Implement Card component with variants
    - Create Card component with default, elevated, and glass variants
    - Implement padding options
    - Add hoverable state with transitions
    - _Requirements: 2.1, 6.5, 13.4, 17.5_

  - [x] 2.4 Write property test for Card consistency
    - **Property 23: Border radius values are consistent**
    - **Property 63: Cards have consistent styling**
    - **Validates: Requirements 6.5, 17.5**

  - [x] 2.5 Implement Input component
    - Create Input component with all input types
    - Add label, error, and icon support
    - Implement focus states with ring styling
    - Add disabled state
    - _Requirements: 10.1, 17.3_

  - [x] 2.6 Write property test for Input consistency
    - **Property 38: Input fields have consistent styling**
    - **Property 61: Input fields are consistent everywhere**
    - **Validates: Requirements 10.1, 17.3**

- [x] 3. Implement glassmorphism utilities
  - [x] 3.1 Create glassmorphism CSS classes
    - Implement light, dark, and colored glass variants
    - Add backdrop-filter utilities
    - Create border and shadow styles for glass effects
    - _Requirements: 13.1, 13.2_

  - [ ]* 3.2 Write property test for glassmorphism effects
    - **Property 44: Modals have glassmorphism effects**
    - **Property 45: Overlays have appropriate blur**
    - **Validates: Requirements 13.1, 13.2**

  - [ ] 3.3 Ensure text contrast on glass elements
    - Validate contrast ratios for text on glass backgrounds
    - Adjust opacity and blur values as needed
    - _Requirements: 13.5_

  - [ ]* 3.4 Write property test for glass element contrast
    - **Property 48: Glass elements maintain text contrast**
    - **Validates: Requirements 13.5**

- [ ] 4. Update navigation bar with scroll detection
  - [ ] 4.1 Implement scroll detection logic
    - Add scroll event listener to detect when user scrolls
    - Update navigation state based on scroll position
    - _Requirements: 3.3_

  - [ ] 4.2 Apply glassmorphism to scrolled navigation
    - Apply glass effects when navigation is scrolled
    - Add subtle shadow for depth
    - Ensure text remains readable
    - _Requirements: 3.3, 13.3_

  - [ ]* 4.3 Write property test for navigation consistency
    - **Property 8: Navigation items have consistent spacing**
    - **Property 9: Scrolled navigation applies glassmorphism**
    - **Property 46: Sticky navigation has glass effects**
    - **Validates: Requirements 3.2, 3.3, 13.3**

- [ ] 5. Redesign homepage hero section
  - [ ] 5.1 Simplify hero layout
    - Reduce text overlay to minimal essential content
    - Improve gradient overlays for better readability
    - Ensure hero section is visually balanced
    - _Requirements: 1.1, 1.2_

  - [ ] 5.2 Update search bar with glassmorphism
    - Apply glass effects to search bar container
    - Ensure search bar is prominent and accessible
    - Add search icon with proper positioning
    - _Requirements: 1.3, 13.1_

  - [ ] 5.3 Update CTA buttons
    - Apply new Button component styling
    - Ensure proper padding and border radius
    - Validate color contrast
    - _Requirements: 1.5_

  - [ ]* 5.4 Write property test for CTA accessibility
    - **Property 2: CTA buttons meet accessibility standards**
    - **Validates: Requirements 1.5**

- [ ] 6. Redesign featured events section
  - [ ] 6.1 Update event card layouts
    - Apply consistent spacing and whitespace
    - Ensure cards use new Card component
    - Add hover effects and transitions
    - modify the events page
    - _Requirements: 1.4, 2.1, 2.2_

  - [ ]* 6.2 Write property test for featured events consistency
    - **Property 1: Featured event cards have consistent structure**
    - **Property 4: Event images maintain consistent aspect ratios**
    - **Validates: Requirements 1.4, 2.2**

- [ ] 7. Update EventCard component
  - [ ] 7.1 Refactor EventCard to use design system
    - Replace inline styles with design tokens
    - Ensure consistent aspect ratios for images (16:9)
    - Style metadata with icons and gray colors from palette
    - Display pricing prominently with proper typography
    - Ensure equal heights in grid view
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ]* 7.2 Write property test for event card structure
    - **Property 3: Event cards contain all required sections**
    - **Property 5: Event metadata uses consistent styling**
    - **Property 6: Pricing information meets visibility standards**
    - **Property 7: Grid event cards have equal heights**
    - **Validates: Requirements 2.1, 2.3, 2.4, 2.5**

- [ ] 8. Implement typography system across pages
  - [ ] 8.1 Apply typography hierarchy
    - Update all heading elements with proper font sizes and weights
    - Ensure progressive size reduction from h1 to h6
    - Apply consistent font families
    - _Requirements: 4.1, 4.4_

  - [ ]* 8.2 Write property test for typography hierarchy
    - **Property 10: Typography hierarchy is maintained**
    - **Property 13: Font families are consistent**
    - **Validates: Requirements 4.1, 4.4**

  - [ ] 8.3 Update body text styling
    - Set minimum font size to 16px
    - Apply line height of 1.5
    - Implement letter spacing
    - _Requirements: 4.2_

  - [ ]* 8.4 Write property test for body text readability
    - **Property 11: Body text meets readability standards**
    - **Validates: Requirements 4.2**

  - [ ] 8.5 Implement line length limits
    - Add max-width to text containers
    - Keep line length under 75 characters
    - _Requirements: 4.5_

  - [ ]* 8.6 Write property test for line length
    - **Property 14: Line length is optimized for readability**
    - **Validates: Requirements 4.5**

- [ ] 9. Validate and update color system
  - [ ] 9.1 Audit color usage across application
    - Replace all color values with design token colors
    - Ensure consistent color usage across components
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ]* 9.2 Write property test for color palette compliance
    - **Property 15: Colors are from defined palette**
    - **Property 17: Semantic colors are used correctly**
    - **Property 18: Background colors are from neutral palette**
    - **Validates: Requirements 5.1, 5.3, 5.4**

  - [ ] 9.3 Validate text contrast ratios
    - Check all text/background combinations
    - Ensure WCAG AA compliance (4.5:1 ratio)
    - Fix any failing combinations
    - _Requirements: 4.3_

  - [ ]* 9.4 Write property test for text contrast
    - **Property 12: Text contrast meets accessibility requirements**
    - **Validates: Requirements 4.3**

- [ ] 10. Update spacing and layout system
  - [ ] 10.1 Apply consistent spacing
    - Update all padding and margin values to use spacing scale
    - Ensure similar sections use same spacing
    - Add minimum spacing between elements
    - _Requirements: 6.1, 6.2_

  - [ ]* 10.2 Write property test for spacing consistency
    - **Property 19: Sections use consistent spacing**
    - **Property 20: Elements have minimum spacing**
    - **Validates: Requirements 6.1, 6.2**

  - [ ] 10.3 Update grid layouts
    - Apply consistent gap spacing to all grids
    - Ensure vertical sections have adequate separation
    - _Requirements: 6.3, 6.4_

  - [ ]* 10.4 Write property test for grid consistency
    - **Property 21: Grid layouts have consistent gaps**
    - **Property 22: Vertical sections have adequate separation**
    - **Validates: Requirements 6.3, 6.4**

- [ ] 11. Implement animations and transitions
  - [ ] 11.1 Add hover effects to interactive elements
    - Apply smooth transitions with 150-200ms duration
    - Add scale or shadow effects to cards and buttons
    - Use consistent easing functions (ease-in-out)
    - _Requirements: 7.1, 7.2, 7.4_

  - [ ]* 11.2 Write property test for transition consistency
    - **Property 24: Transitions have appropriate duration**
    - **Property 25: Hover effects are applied consistently**
    - **Property 27: Easing functions are consistent**
    - **Validates: Requirements 7.1, 7.2, 7.4**

  - [ ] 11.3 Implement reduced motion support
    - Add prefers-reduced-motion media query support
    - Disable or reduce animations when enabled
    - _Requirements: 7.5_

  - [ ]* 11.4 Write property test for reduced motion
    - **Property 28: Reduced motion is supported**
    - **Validates: Requirements 7.5**

- [ ] 12. Update mobile responsiveness
  - [ ] 12.1 Update layouts for mobile
    - Convert grid layouts to single column below 640px
    - Optimize event card display for mobile
    - Ensure mobile navigation works properly
    - _Requirements: 8.1, 8.2, 8.3_

  - [ ]* 12.2 Write property test for mobile layouts
    - **Property 29: Mobile layouts adapt to single column**
    - **Property 30: Event cards are responsive on mobile**
    - **Validates: Requirements 8.1, 8.3**

  - [ ] 12.3 Ensure touch targets meet minimum size
    - Verify all interactive elements are at least 44x44px
    - Adjust button and link sizing as needed
    - _Requirements: 8.4_

  - [ ]* 12.4 Write property test for touch target sizes
    - **Property 31: Touch targets meet minimum size**
    - **Validates: Requirements 8.4**

  - [ ] 12.5 Implement smooth horizontal scrolling
    - Add scroll-behavior: smooth to scrollable containers
    - Add visual indicators for scrollable content
    - _Requirements: 8.5_

  - [ ]* 12.6 Write property test for smooth scrolling
    - **Property 32: Horizontal scrolling is smooth**
    - **Validates: Requirements 8.5**

- [ ] 13. Update iconography
  - [ ] 13.1 Audit and ensure consistent icon usage
    - Verify all icons are from React Icons (Feather set)
    - Pair metadata icons with text labels
    - Apply consistent sizing to action icons
    - Use palette colors for icons
    - Add hover states to interactive icons
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

  - [ ]* 13.2 Write property test for icon consistency
    - **Property 33: Icons are from consistent set**
    - **Property 34: Metadata icons have text labels**
    - **Property 35: Action icons have consistent sizing**
    - **Property 36: Icon colors match design system**
    - **Property 37: Interactive icons have hover states**
    - **Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5**

- [ ] 14. Redesign forms and inputs
  - [ ] 14.1 Update all form inputs
    - Apply Input component styling to all forms
    - Add search icons to search bars
    - Implement active filter visual feedback
    - Style error messages consistently
    - Ensure dropdowns match other inputs
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

  - [ ]* 14.2 Write property test for form consistency
    - **Property 39: Active filters have visual feedback**
    - **Property 40: Error messages are positioned correctly**
    - **Property 41: Dropdowns match other inputs**
    - **Validates: Requirements 10.3, 10.4, 10.5**

- [ ] 15. Redesign event detail pages
  - [ ] 15.1 Update event detail layout
    - Create clean layout with prominent image and title
    - Organize content into logical sections with headings
    - Present ticket options in scannable format
    - Make booking section prominent and accessible
    - Implement collapsible sections for lengthy content
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

- [x] 16. Implement loading and empty states
  - [x] 16.1 Create skeleton screens
    - Design skeleton components matching content dimensions
    - Implement minimal loading indicators
    - Avoid layout shifts during loading
    - _Requirements: 12.1, 12.3_

  - [ ]* 16.2 Write property test for loading states
    - **Property 42: Loading states prevent layout shift**
    - **Property 43: Loading indicators don't block interaction**
    - **Validates: Requirements 12.3, 12.5**

  - [x] 16.3 Design empty states
    - Create helpful empty state messages
    - Add suggested actions for empty states
    - Design user-friendly error states
    - _Requirements: 12.2, 12.4**

- [ ] 17. Redesign user/attendee dashboard
  - [x] 17.1 Update dashboard layout
    - Create welcoming interface with clear sections
    - Organize tickets, favorites, and profile sections
    - Implement visually appealing ticket cards with QR codes
    - Sort upcoming events chronologically
    - Make action buttons prominent
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5_

  - [ ]* 17.2 Write property test for user dashboard
    - **Property 53: Ticket cards contain required elements**
    - **Property 54: Upcoming events are chronologically sorted**
    - **Property 55: Action buttons are prominent**
    - **Validates: Requirements 15.2, 15.3, 15.5**

- [ ] 18. Redesign organizer dashboard
  - [x] 18.1 Update organizer dashboard layout
    - Create clean layout with sections for analytics, events, and actions
    - Implement modern chart designs with palette colors
    - Use compact card layouts for event lists with action buttons
    - Create stat cards with icons and clear typography
    - Implement clean sidebar or tab navigation with active states
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

  - [ ]* 18.2 Write property test for organizer dashboard
    - **Property 49: Dashboard charts use palette colors**
    - **Property 50: Dashboard event cards have action buttons**
    - **Property 51: Stat cards have consistent structure**
    - **Property 52: Dashboard navigation has active states**
    - **Validates: Requirements 14.2, 14.3, 14.4, 14.5**

- [x] 19. Implement data visualizations
  - [x] 19.1 Create chart components
    - Implement modern chart designs using Recharts or Chart.js
    - Use palette colors for all charts
    - Add clear labels and legends
    - Implement interactive tooltips for time-series data
    - _Requirements: 18.1, 18.3, 18.4_

  - [ ]* 19.2 Write property test for chart consistency
    - **Property 64: Charts use palette colors**
    - **Property 66: Comparison visualizations have labels**
    - **Property 67: Time-series charts have tooltips**
    - **Validates: Requirements 18.1, 18.3, 18.4**

  - [x] 19.3 Create progress indicators
    - Design progress bars and circular indicators
    - Apply consistent styling and colors
    - _Requirements: 18.2_

  - [ ]* 19.4 Write property test for progress indicators
    - **Property 65: Progress indicators have consistent styling**
    - **Validates: Requirements 18.2**

  - [x] 19.5 Organize metrics in grid layouts
    - Display multiple metrics in scannable grid
    - Apply consistent spacing and hierarchy
    - _Requirements: 18.5_

  - [ ]* 19.6 Write property test for metrics layout
    - **Property 68: Metrics are in grid layout**
    - **Validates: Requirements 18.5**

- [x] 20. Redesign admin panel
  - [x] 20.1 Update admin panel layout
    - Create sophisticated interface with clear navigation
    - Style data tables with proper spacing, borders, and hover states
    - Implement professional data visualizations
    - Organize user management interfaces clearly
    - Style filters and search consistently
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5_

  - [ ]* 20.2 Write property test for admin panel consistency
    - **Property 56: Data tables have consistent styling**
    - **Property 57: Admin metrics use consistent visualizations**
    - **Property 58: Admin filters have consistent styling**
    - **Validates: Requirements 16.2, 16.3, 16.5**

- [x] 21. Ensure cross-page consistency
  - [x] 21.1 Audit all pages for consistency
    - Verify components have identical styling across pages
    - Check button consistency everywhere
    - Validate input field consistency
    - Ensure modal consistency
    - Verify card consistency
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5_

  - [ ]* 21.2 Write property test for cross-page consistency
    - **Property 59: Components are consistent across pages**
    - **Property 62: Modals have consistent styling**
    - **Validates: Requirements 17.1, 17.4**

- [ ] 22. Update remaining pages
  - [ ] 22.1 Update Events listing page
    - Apply new EventCard component
    - Update filters and search with new styling
    - Implement view mode toggles (grid/list/map)
    - Add pagination with new button styling
    - _Requirements: 2.1, 2.2, 10.1, 10.3_

  - [ ] 22.2 Update authentication pages
    - Redesign login and register pages
    - Apply new form input styling
    - Update button styling
    - Add glassmorphism effects to form containers
    - _Requirements: 10.1, 13.1_

  - [ ] 22.3 Update profile and settings pages
    - Apply new layout and spacing
    - Update form inputs
    - Style action buttons consistently
    - _Requirements: 6.1, 10.1, 17.2_

  - [ ] 22.4 Update checkout and payment pages
    - Redesign checkout flow with clean layout
    - Apply new form styling
    - Make payment buttons prominent
    - Add loading states
    - _Requirements: 10.1, 12.1, 17.2_

- [x] 23. Accessibility audit and fixes
  - [x] 23.1 Run automated accessibility tests
    - Use axe-core or similar tool on all pages
    - Fix any violations found
    - Validate ARIA attributes
    - _Requirements: 4.3_

  - [x] 23.2 Manual accessibility testing
    - Test with screen readers
    - Verify keyboard navigation works everywhere
    - Test with browser zoom at 200%
    - Ensure focus indicators are visible
    - _Requirements: 4.3, 7.5_

- [x] 24. Performance optimization
  - [x] 24.1 Optimize images
    - Convert images to WebP with fallbacks
    - Implement lazy loading
    - Use responsive images with srcset
    - _Requirements: 8.3_

  - [x] 24.2 Optimize CSS
    - Purge unused Tailwind classes
    - Minimize backdrop-filter usage on large areas
    - Optimize CSS delivery
    - _Requirements: 13.1, 13.2_

  - [x] 24.3 Optimize JavaScript
    - Implement code splitting by route
    - Lazy load chart libraries
    - Debounce scroll and resize handlers
    - Use React.memo for expensive components
    - _Requirements: 7.1, 18.1_

- [x] 25. Cross-browser testing
  - [x] 25.1 Test in all target browsers
    - Test in Chrome, Firefox, Safari, Edge
    - Verify glassmorphism effects render correctly
    - Test CSS Grid and Flexbox layouts
    - Validate touch interactions on mobile
    - _Requirements: 13.1, 13.2, 8.4_

- [x] 26. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 27. Implement nested dropdown navigation
  - [ ] 27.1 Create NestedDropdown component
    - Build dropdown component with support for multiple nesting levels
    - Implement hover and click triggers for opening submenus
    - Add chevron icons to indicate nested items
    - Position submenus correctly (right-aligned for nested levels)
    - _Requirements: 19.1, 19.2, 19.3_

  - [ ]* 27.2 Write property test for nested dropdown structure
    - **Property 69: Nested dropdowns have visual hierarchy**
    - **Property 70: Dropdown transitions are smooth**
    - **Validates: Requirements 19.1, 19.2**

  - [ ] 27.3 Implement keyboard navigation for dropdowns
    - Add arrow key navigation (up/down for items, right/left for nested menus)
    - Implement Enter/Space to activate items
    - Add Escape key to close dropdowns
    - Manage focus states properly
    - _Requirements: 19.4_

  - [ ]* 27.4 Write property test for dropdown keyboard navigation
    - **Property 71: Keyboard navigation works in dropdowns**
    - **Validates: Requirements 19.4**

  - [ ] 27.5 Update main navigation with nested dropdowns
    - Replace simple dropdowns with nested dropdown component
    - Add "Create Events" menu with Solutions, Industry, Event Types, Blog submenus
    - Ensure proper styling and transitions
    - _Requirements: 19.1, 19.2, 19.3_

- [ ] 28. Implement mobile hamburger menu
  - [ ] 28.1 Create MobileMenu component
    - Build hamburger icon with animation (bars to X)
    - Create full-screen or slide-in menu panel
    - Add overlay for slide-in variant
    - Implement open/close animations
    - _Requirements: 22.1, 22.2_

  - [ ]* 28.2 Write property test for mobile menu functionality
    - **Property 72: Mobile hamburger menu is functional**
    - **Property 73: Mobile menu items are vertically stacked**
    - **Validates: Requirements 22.1, 22.2, 22.3**

  - [ ] 28.3 Add expandable nested items to mobile menu
    - Implement expand/collapse for menu items with children
    - Add chevron icons with rotation animation
    - Indent nested items appropriately
    - Ensure smooth transitions
    - _Requirements: 22.4_

  - [ ] 28.4 Integrate mobile menu into navigation
    - Show hamburger icon on mobile viewports
    - Hide desktop navigation on mobile
    - Ensure proper z-index layering
    - Add close functionality (button and overlay click)
    - _Requirements: 22.1, 22.2, 22.5_

- [ ] 29. Implement performance optimizations
  - [ ] 29.1 Add resource hints to HTML head
    - Add preconnect links for CDN and API domains
    - Add dns-prefetch for third-party domains
    - Add preload for critical CSS and fonts
    - _Requirements: 20.1, 20.2_

  - [ ]* 29.2 Write property test for resource hints
    - **Property 74: Resource hints are present**
    - **Property 75: Critical CSS is preloaded**
    - **Validates: Requirements 20.1, 20.2**

  - [ ] 29.3 Implement lazy loading for images
    - Add loading="lazy" attribute to below-fold images
    - Implement intersection observer for custom lazy loading
    - Add blur-up placeholder technique
    - _Requirements: 20.3_

  - [ ]* 29.4 Write property test for lazy loading
    - **Property 76: Below-fold images are lazy loaded**
    - **Validates: Requirements 20.3**

  - [ ] 29.5 Optimize JavaScript bundles
    - Implement route-based code splitting
    - Lazy load chart libraries and heavy components
    - Add async/defer to non-critical scripts
    - _Requirements: 20.4_

- [ ] 30. Enhance accessibility features
  - [ ] 30.1 Implement comprehensive keyboard navigation
    - Ensure all interactive elements are keyboard accessible
    - Add skip navigation links
    - Implement logical tab order
    - Test with keyboard-only navigation
    - _Requirements: 21.1_

  - [ ]* 30.2 Write property test for keyboard accessibility
    - **Property 77: All interactive elements are keyboard accessible**
    - **Validates: Requirements 21.1**

  - [ ] 30.3 Enhance focus indicators
    - Add visible focus styles to all interactive elements
    - Ensure 2px minimum width and high contrast
    - Test focus visibility on all backgrounds
    - _Requirements: 21.2_

  - [ ]* 30.4 Write property test for focus indicators
    - **Property 78: Focus indicators are visible**
    - **Validates: Requirements 21.2**

  - [ ] 30.5 Implement focus trap for modals
    - Create focus trap utility function
    - Apply to all modal dialogs
    - Ensure Tab cycles within modal
    - Return focus to trigger element on close
    - _Requirements: 21.3_

  - [ ]* 30.6 Write property test for focus trap
    - **Property 79: Focus is trapped in modals**
    - **Validates: Requirements 21.3**

  - [ ] 30.7 Add ARIA live regions
    - Implement live regions for notifications
    - Add announcements for dynamic content changes
    - Use appropriate aria-live values (polite/assertive)
    - _Requirements: 21.4_

  - [ ]* 30.8 Write property test for ARIA announcements
    - **Property 80: Dynamic content is announced**
    - **Validates: Requirements 21.4**

  - [ ] 30.9 Add ARIA labels to icon-only buttons
    - Audit all icon-only buttons
    - Add descriptive aria-label attributes
    - Mark decorative icons with aria-hidden="true"
    - _Requirements: 21.5_

  - [ ]* 30.10 Write property test for icon button labels
    - **Property 81: Icon-only buttons have labels**
    - **Validates: Requirements 21.5**

- [ ] 31. Implement semantic HTML structure
  - [ ] 31.1 Update page structure with semantic elements
    - Replace divs with semantic elements (nav, main, article, aside)
    - Add ARIA landmark roles where needed
    - Ensure proper document outline
    - _Requirements: 23.1_

  - [ ]* 31.2 Write property test for semantic HTML
    - **Property 82: Semantic HTML is used**
    - **Validates: Requirements 23.1**

  - [ ] 31.3 Audit and fix heading hierarchy
    - Ensure h1 is used once per page
    - Check that headings don't skip levels
    - Add section headings where missing
    - _Requirements: 23.2_

  - [ ]* 31.4 Write property test for heading hierarchy
    - **Property 83: Heading hierarchy is maintained**
    - **Validates: Requirements 23.2**

  - [ ] 31.5 Ensure proper form label associations
    - Associate all labels with inputs using for/id
    - Add aria-describedby for error messages
    - Ensure fieldsets have legends
    - _Requirements: 23.3_

  - [ ]* 31.6 Write property test for form labels
    - **Property 84: Form labels are associated**
    - **Validates: Requirements 23.3**

- [ ] 32. Final comprehensive testing
  - [ ] 32.1 Run accessibility audit
    - Use axe-core or Lighthouse on all pages
    - Fix any WCAG AA violations
    - Test with screen readers (NVDA, JAWS, VoiceOver)
    - Test keyboard-only navigation
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5_

  - [ ] 32.2 Performance testing
    - Measure Core Web Vitals (LCP, FID, CLS)
    - Test on slow 3G network
    - Verify resource hints are working
    - Check bundle sizes
    - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5_

  - [ ] 32.3 Cross-browser and device testing
    - Test nested dropdowns in all browsers
    - Test mobile menu on various devices
    - Verify glassmorphism effects
    - Test touch interactions
    - _Requirements: 19.1, 19.2, 22.1, 22.2_

- [ ] 33. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
