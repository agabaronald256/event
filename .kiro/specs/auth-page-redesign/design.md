# Design Document

## Overview

This design document outlines the comprehensive redesign of the authentication pages (Sign In and Sign Up) for the Evince Events platform. The redesign creates a modern, distraction-free authentication experience by removing navigation elements and implementing a contemporary split-screen layout with glassmorphism effects, smooth animations, and enhanced accessibility.

The design focuses on:
- Clean, minimal authentication interface without header/footer
- Modern split-screen layout with branded imagery
- Enhanced form interactions with real-time validation
- Password strength indicators for security
- Smooth animations and transitions
- Full mobile responsiveness
- Comprehensive accessibility support

## Architecture

### Layout Architecture

The authentication pages use a conditional layout system that bypasses the standard page layout:

1. **Route-Based Layout Detection**: App.tsx checks the current route and conditionally renders header/footer
2. **Split-Screen Structure**: Desktop layout divides the viewport into two sections (40/60 or 50/50 split)
3. **Responsive Adaptation**: Mobile layout collapses to single-column form-only view
4. **Form Container**: Centered form content with appropriate padding and max-width constraints

### Technology Stack

- **React**: Component-based UI
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **React Hook Form**: Form state management and validation
- **React Icons**: Feather icon set
- **Framer Motion** (optional): Advanced animations
- **CSS Transitions**: Smooth state changes

## Components and Interfaces

### 1. Layout Wrapper Component

```typescript
interface AuthLayoutProps {
  children: React.ReactNode;
  imageSide?: 'left' | 'right';
  imageUrl?: string;
  imageOverlay?: boolean;
}

// Component structure:
// - Full viewport height container
// - Desktop: Two-column grid (40% image, 60% form) or (50/50)
// - Mobile: Single column (form only)
// - Image section: Background image with gradient overlay
// - Form section: Centered content with max-width
```

### 2. Authentication Form Container

```typescript
interface AuthFormContainerProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  showLogo?: boolean;
  alternateLink?: {
    text: string;
    linkText: string;
    href: string;
  };
}

// Styling specifications:
// - Container: max-w-md mx-auto px-6 py-12
// - Logo: mb-8, clickable, links to homepage
// - Title: text-3xl font-bold text-neutral-900 mb-2
// - Subtitle: text-sm text-neutral-600 mb-8
// - Alternate link: text-sm with primary color link
```

### 3. Enhanced Input Component

```typescript
interface EnhancedInputProps {
  type: 'text' | 'email' | 'password' | 'tel';
  label: string;
  name: string;
  placeholder?: string;
  icon?: React.ReactNode;
  error?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  autoComplete?: string;
  required?: boolean;
}

// Styling specifications:
// - Label: Floating label that moves up on focus/value
// - Input container: relative positioning for icon and label
// - Input field: 
//   - Base: px-4 py-3 (with icon: pl-11), border border-neutral-300, rounded-lg
//   - Focus: border-primary-500, ring-2 ring-primary-500/20
//   - Error: border-error, ring-2 ring-error/20
//   - Disabled: bg-neutral-100, cursor-not-allowed
// - Icon: absolute left-3, text-neutral-500, w-5 h-5
// - Error message: text-sm text-error mt-1, slide-down animation
// - Floating label animation: transform translateY and scale transition
```

### 4. Password Input with Toggle

```typescript
interface PasswordInputProps extends Omit<EnhancedInputProps, 'type'> {
  showStrengthIndicator?: boolean;
  onStrengthChange?: (strength: PasswordStrength) => void;
}

interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4; // weak to strong
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  color: string;
  requirements: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

// Styling specifications:
// - Toggle button: absolute right-3, text-neutral-500, hover:text-neutral-700
// - Toggle icon: w-5 h-5, smooth rotation on toggle
// - Strength indicator: mt-2, h-1, rounded-full, bg-neutral-200
// - Strength bar: h-full, rounded-full, transition-all duration-300
//   - Score 0-1: w-1/5, bg-error
//   - Score 2: w-2/5, bg-warning
//   - Score 3: w-3/5, bg-info
//   - Score 4: w-full, bg-success
// - Requirements list: text-xs text-neutral-600, mt-2
//   - Met requirement: text-success, checkmark icon
//   - Unmet requirement: text-neutral-400, x icon
```

### 5. Account Type Selector

```typescript
interface AccountTypeSelectorProps {
  value: 'user' | 'agency';
  onChange: (value: 'user' | 'agency') => void;
  error?: string;
}

interface AccountTypeOption {
  value: 'user' | 'agency';
  title: string;
  description: string;
  icon: React.ReactNode;
}

// Styling specifications:
// - Container: grid grid-cols-1 gap-3
// - Option card:
//   - Base: p-4, border-2 border-neutral-300, rounded-lg, cursor-pointer
//   - Hover: bg-neutral-50, border-neutral-400
//   - Selected: border-primary-600, bg-primary-50
//   - Focus: ring-2 ring-primary-500/20
// - Radio indicator: w-5 h-5, border-2, rounded-full
//   - Selected: border-primary-600, inner dot bg-primary-600
// - Title: font-medium text-neutral-900
// - Description: text-sm text-neutral-600
// - Icon: w-6 h-6, text-primary-600
```

### 6. Social Login Buttons

```typescript
interface SocialLoginButtonProps {
  provider: 'google' | 'facebook' | 'apple';
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
}

// Styling specifications:
// - Container: grid grid-cols-2 gap-4 (or grid-cols-1 for single provider)
// - Button:
//   - Base: flex items-center justify-center gap-2
//   - Padding: px-4 py-3
//   - Border: border-2 border-neutral-300, rounded-lg
//   - Hover: bg-neutral-50, border-neutral-400
//   - Focus: ring-2 ring-primary-500/20
//   - Disabled: opacity-50, cursor-not-allowed
// - Icon: w-5 h-5, provider brand colors
// - Text: font-medium text-neutral-700
// - Loading: spinner replaces icon
// - Divider: "Or continue with" text with horizontal lines
```

### 7. Agency Details Section

```typescript
interface AgencyDetailsProps {
  visible: boolean;
  values: AgencyDetails;
  onChange: (field: keyof AgencyDetails, value: string) => void;
  errors: Partial<Record<keyof AgencyDetails, string>>;
}

interface AgencyDetails {
  companyName: string;
  businessRegistration: string;
  address: string;
  website?: string;
  description?: string;
}

// Styling specifications:
// - Container: 
//   - Visible: max-height transition, opacity fade-in
//   - Hidden: max-height: 0, opacity: 0, overflow: hidden
// - Section wrapper: p-4, bg-neutral-50, rounded-lg, border border-neutral-200
// - Section title: text-lg font-medium, flex items-center gap-2, mb-4
// - Fields: space-y-4
// - Textarea: min-h-[100px], resize-vertical
```

### 8. Submit Button with Loading State

```typescript
interface SubmitButtonProps {
  loading: boolean;
  disabled: boolean;
  children: React.ReactNode;
  loadingText?: string;
}

// Styling specifications:
// - Base: w-full, px-6 py-3, rounded-lg, font-semibold
// - Colors: bg-primary-600, hover:bg-primary-700, text-white
// - Disabled: opacity-50, cursor-not-allowed
// - Loading: flex items-center justify-center gap-2
// - Spinner: w-5 h-5, border-2, border-white, border-t-transparent
// - Transition: all 200ms ease-in-out
// - Shadow: shadow-lg, hover:shadow-xl
```

## Data Models

### Form State Models

```typescript
interface SignInFormData {
  email: string;
  password: string;
}

interface SignUpFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'user' | 'agency';
  agencyDetails?: {
    companyName: string;
    businessRegistration: string;
    address: string;
    website?: string;
    description?: string;
  };
  acceptTerms: boolean;
}

interface FormErrors {
  [key: string]: string | undefined;
}

interface FormTouched {
  [key: string]: boolean;
}
```

### Validation Rules

```typescript
interface ValidationRules {
  email: {
    required: 'Email is required';
    pattern: {
      value: /^\S+@\S+$/i;
      message: 'Invalid email address';
    };
  };
  password: {
    required: 'Password is required';
    minLength: {
      value: 8;
      message: 'Password must be at least 8 characters';
    };
    pattern: {
      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
      message: 'Password must contain uppercase, lowercase, number, and special character';
    };
  };
  confirmPassword: {
    required: 'Please confirm your password';
    validate: (value: string, formValues: SignUpFormData) => 
      value === formValues.password || 'Passwords do not match';
  };
  firstName: {
    required: 'First name is required';
    minLength: {
      value: 2;
      message: 'First name must be at least 2 characters';
    };
  };
  lastName: {
    required: 'Last name is required';
    minLength: {
      value: 2;
      message: 'Last name must be at least 2 characters';
    };
  };
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Property 1: Header and footer are hidden on auth pages
*For any* authentication page (sign in or sign up), the main navigation header and footer should not be rendered in the DOM.
**Validates: Requirements 1.1, 1.2, 1.3, 1.4**

Property 2: Header and footer restore after authentication
*For any* successful authentication, navigating to any non-authentication page should render the header and footer.
**Validates: Requirements 1.5**

Property 3: Split-screen layout on desktop
*For any* authentication page viewed on desktop (viewport width >= 768px), the layout should display two columns with image and form sections.
**Validates: Requirements 2.1**

Property 4: Image section occupies correct width
*For any* split-screen layout, the image section should occupy between 40-50% of the viewport width.
**Validates: Requirements 2.2**

Property 5: Form section is centered
*For any* authentication page, the form content should be horizontally centered within its container with appropriate padding.
**Validates: Requirements 2.3**

Property 6: Mobile layout is single column
*For any* authentication page viewed on mobile (viewport width < 768px), the layout should display only the form section in a single column.
**Validates: Requirements 2.4**

Property 7: Image section has gradient overlay
*For any* image section displayed, it should have a gradient overlay applied over the background image.
**Validates: Requirements 2.5**

Property 8: Logo is displayed and clickable
*For any* authentication page, the company logo should be visible at the top of the form and clicking it should navigate to the homepage.
**Validates: Requirements 3.1, 3.4**

Property 9: Sign in page has sign up link
*For any* sign in page, there should be a visible link to the sign up page with appropriate text.
**Validates: Requirements 3.2**

Property 10: Sign up page has sign in link
*For any* sign up page, there should be a visible link to the sign in page with appropriate text.
**Validates: Requirements 3.3**

Property 11: Helper text uses subtle colors
*For any* helper text on authentication pages, the text color should be from the neutral-500 to neutral-600 range.
**Validates: Requirements 3.5**

Property 12: Input labels have smooth transitions
*For any* input field with floating labels, the label should transition smoothly (200-300ms) when the field gains focus or receives a value.
**Validates: Requirements 4.1**

Property 13: Focus states are visible
*For any* input field that receives focus, it should display a visible border color change and ring effect.
**Validates: Requirements 4.2**

Property 14: Validation errors display inline
*For any* form field with a validation error, the error message should appear below the field with error styling.
**Validates: Requirements 4.3**

Property 15: Password fields have toggle button
*For any* password input field, there should be a toggle button to show/hide the password text.
**Validates: Requirements 4.4**

Property 16: Icons are positioned inside inputs
*For any* input field with an icon, the icon should be positioned inside the input field on the left side.
**Validates: Requirements 4.5**

Property 17: Sign in form has required fields only
*For any* sign in form, only email and password fields should be marked as required.
**Validates: Requirements 5.1**

Property 18: Forgot password link is visible
*For any* sign in page, a "Forgot password?" link should be displayed near the password field.
**Validates: Requirements 5.2**

Property 19: Sign in button is prominent
*For any* sign in form, the submit button should have full-width styling and use the primary color.
**Validates: Requirements 5.3**

Property 20: Submit button shows loading state
*For any* form submission in progress, the submit button should display a loading indicator and be disabled.
**Validates: Requirements 5.4**

Property 21: Social login buttons are separated
*For any* authentication page with social login, the social buttons should appear below the main form with a visual divider.
**Validates: Requirements 5.5**

Property 22: Sign up form has all required fields
*For any* sign up form, fields for first name, last name, email, password, and password confirmation should be present and required.
**Validates: Requirements 6.1**

Property 23: Account type selector is visible
*For any* sign up page, there should be a visible account type selector with options for attendee and agency accounts.
**Validates: Requirements 6.2**

Property 24: Agency fields appear conditionally
*For any* sign up form where agency account type is selected, additional fields for organization details should become visible.
**Validates: Requirements 6.3**

Property 25: Sign up button is prominent
*For any* sign up form, the submit button should have full-width styling and use the primary color.
**Validates: Requirements 6.4**

Property 26: Terms notice is displayed
*For any* sign up page, a notice with links to terms and privacy policy should be displayed below the submit button.
**Validates: Requirements 6.5**

Property 27: Password strength indicator is visible
*For any* password field during sign up, a real-time strength indicator should be displayed.
**Validates: Requirements 7.1**

Property 28: Strength indicator updates in real-time
*For any* password input change, the strength indicator color and text should update immediately.
**Validates: Requirements 7.2**

Property 29: Password requirements are listed
*For any* password field with strength indicator, a list of password requirements should be visible.
**Validates: Requirements 7.3**

Property 30: Met requirements show checkmarks
*For any* password requirement that is satisfied, it should display a checkmark or color change.
**Validates: Requirements 7.4**

Property 31: Weak passwords prevent submission
*For any* sign up form with a password below minimum strength, form submission should be prevented.
**Validates: Requirements 7.5**

Property 32: Page load has fade-in animation
*For any* authentication page load, form elements should animate with a fade-in and slide-up effect.
**Validates: Requirements 8.1**

Property 33: Form sections transition smoothly
*For any* form section change (like agency fields appearing), the transition should be smooth with 200-300ms duration.
**Validates: Requirements 8.2**

Property 34: Validation errors animate in
*For any* validation error that appears, it should animate in smoothly without causing layout shift.
**Validates: Requirements 8.3**

Property 35: Agency fields expand smoothly
*For any* agency account type selection, the additional fields should expand with a smooth height transition.
**Validates: Requirements 8.4**

Property 36: Loading states use smooth animations
*For any* loading state, spinner animations or skeleton screens should use smooth transitions.
**Validates: Requirements 8.5**

Property 37: Buttons have hover effects
*For any* button on authentication pages, hovering should apply subtle color or shadow changes.
**Validates: Requirements 9.1**

Property 38: Submit button provides immediate feedback
*For any* submit button click, immediate visual feedback should be provided with a loading state.
**Validates: Requirements 9.2**

Property 39: Success shows message or redirects
*For any* successful form submission, either a success message should display or a smooth redirect should occur.
**Validates: Requirements 9.3**

Property 40: Errors display at form top
*For any* form submission failure, an error message should display at the top of the form with appropriate styling.
**Validates: Requirements 9.4**

Property 41: Social buttons show loading states
*For any* social login button click, a loading state specific to that provider should be shown.
**Validates: Requirements 9.5**

Property 42: Mobile uses single-column layout
*For any* authentication page on mobile, the layout should be single-column with full-width form elements.
**Validates: Requirements 10.1**

Property 43: Mobile inputs have correct types
*For any* input field on mobile, the appropriate input type should be set for mobile keyboards (email, tel, etc.).
**Validates: Requirements 10.2**

Property 44: Active input remains visible on mobile
*For any* input field that receives focus on mobile, it should remain visible when the keyboard appears.
**Validates: Requirements 10.3**

Property 45: Mobile buttons meet touch target size
*For any* button on mobile, the minimum touch target size should be 44x44px.
**Validates: Requirements 10.4**

Property 46: Logo scales on mobile
*For any* logo displayed on mobile, it should scale appropriately for smaller screens.
**Validates: Requirements 10.5**

Property 47: All form elements are keyboard accessible
*For any* form element, it should be reachable via Tab key navigation.
**Validates: Requirements 11.1**

Property 48: Focus indicators are visible
*For any* focused form element, a clear focus indicator with sufficient contrast should be displayed.
**Validates: Requirements 11.2**

Property 49: Errors are announced to screen readers
*For any* validation error, it should be announced to screen readers using ARIA live regions.
**Validates: Requirements 11.3**

Property 50: Labels are properly associated
*For any* form input, the label should be properly associated using for/id attributes.
**Validates: Requirements 11.4**

Property 51: Icon buttons have aria-labels
*For any* icon-only button (like password toggle), a descriptive aria-label should be provided.
**Validates: Requirements 11.5**

Property 52: Form section has gradient background
*For any* authentication page, the form section should display a subtle gradient background.
**Validates: Requirements 12.1**

Property 53: Form container can use glassmorphism
*For any* form container with glassmorphism enabled, it should have backdrop blur and transparency applied.
**Validates: Requirements 12.2**

Property 54: Glassmorphism maintains text contrast
*For any* text on glassmorphism elements, the contrast ratio should meet WCAG AA standards (4.5:1).
**Validates: Requirements 12.3**

Property 55: Social buttons have consistent styling
*For any* social login button, it should use subtle borders and hover effects consistent with the design system.
**Validates: Requirements 12.4**

Property 56: Decorative elements enhance content
*For any* decorative element used, it should enhance rather than distract from the form content.
**Validates: Requirements 12.5**

## Error Handling

### Form Validation Errors

1. **Real-time Validation**
   - Validate on blur for better UX
   - Show errors only after user interaction
   - Clear errors when user corrects input
   - Use debouncing for expensive validations

2. **Error Display**
   - Inline errors below each field
   - Error color (red) for borders and text
   - Error icon for visual clarity
   - Smooth slide-down animation for error messages

3. **Form-level Errors**
   - Display at top of form
   - Use alert component with error styling
   - Include retry action if applicable
   - Auto-dismiss after successful retry

### Authentication Errors

1. **Invalid Credentials**
   - Clear, user-friendly message
   - Don't specify which field is wrong (security)
   - Suggest password reset if multiple failures
   - Rate limiting feedback

2. **Network Errors**
   - Retry button with loading state
   - Offline detection and messaging
   - Timeout handling with clear feedback
   - Graceful degradation

3. **Server Errors**
   - Generic error message for 500 errors
   - Specific messages for known error codes
   - Contact support option
   - Error logging for debugging

## Testing Strategy

### Unit Testing

**Test Coverage Areas:**
1. Form validation logic
2. Password strength calculation
3. Input component rendering
4. Button state management
5. Error message display
6. Conditional field visibility

**Example Unit Tests:**
- Email validation accepts valid emails
- Email validation rejects invalid formats
- Password strength correctly calculates score
- Agency fields appear when agency type selected
- Submit button disables during submission
- Error messages display for invalid inputs

### Property-Based Testing

**Property Testing Library:** fast-check (for TypeScript/JavaScript)

**Test Configuration:**
- Minimum 100 iterations per property test
- Use appropriate generators for each data type
- Test edge cases through generators

**Property Test Tags:**
- Each test must reference the design document property
- Format: `// Feature: auth-page-redesign, Property X: [property text]`

## Implementation Notes

### App.tsx Modifications

```typescript
// Conditional layout rendering based on route
const location = useLocation();
const isAuthPage = ['/login', '/register'].includes(location.pathname);

return (
  <div className="min-h-screen flex flex-col">
    {!isAuthPage && <Navbar />}
    <main className={isAuthPage ? '' : 'flex-grow'}>
      <Routes>
        {/* routes */}
      </Routes>
    </main>
    {!isAuthPage && <Footer />}
  </div>
);
```

### Animation Keyframes

```css
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideDown {
  from {
    opacity: 0;
    max-height: 0;
  }
  to {
    opacity: 1;
    max-height: 500px;
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
```

### Responsive Breakpoints

- Mobile: < 768px (single column, form only)
- Tablet: 768px - 1024px (split screen with adjusted ratios)
- Desktop: >= 1024px (full split screen 40/60 or 50/50)

### Accessibility Considerations

1. **Keyboard Navigation**
   - Logical tab order
   - Visible focus indicators
   - Skip links if needed
   - Escape key to close modals

2. **Screen Readers**
   - Proper ARIA labels
   - Live regions for dynamic content
   - Form field associations
   - Error announcements

3. **Color Contrast**
   - All text meets WCAG AA (4.5:1)
   - Focus indicators have 3:1 contrast
   - Error states clearly visible
   - Don't rely on color alone

4. **Motion**
   - Respect prefers-reduced-motion
   - Provide alternatives to animations
   - Keep animations subtle
   - Allow users to disable animations
