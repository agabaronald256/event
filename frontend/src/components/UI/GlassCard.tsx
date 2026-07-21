import React from 'react';

/**
 * GlassCard Component
 * 
 * A card component with glassmorphism effects that ensures proper text contrast.
 * Automatically applies appropriate text colors based on the glass variant.
 * 
 * @example
 * ```tsx
 * <GlassCard variant="light">
 *   <h2>Card Title</h2>
 *   <p>Card content with proper contrast</p>
 * </GlassCard>
 * ```
 */

interface GlassCardProps {
  /** Glass effect variant - determines background and recommended text colors */
  variant?: 'light' | 'dark' | 'colored';
  /** Additional CSS classes */
  className?: string;
  /** Card content */
  children: React.ReactNode;
  /** Optional padding override */
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const GlassCard: React.FC<GlassCardProps> = ({
  variant = 'light',
  className = '',
  children,
  padding = 'md',
}) => {
  // Map padding sizes to Tailwind classes
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  // Map variants to glass classes
  const variantClasses = {
    light: 'glass-light',
    dark: 'glass-dark',
    colored: 'glass-colored',
  };

  return (
    <div
      className={`
        ${variantClasses[variant]}
        ${paddingClasses[padding]}
        rounded-xl
        ${className}
      `.trim()}
    >
      {children}
    </div>
  );
};

export default GlassCard;
