import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'glass';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  children: React.ReactNode;
}

const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'md',
  hoverable = false,
  children,
  className = '',
  ...props
}) => {
  // Base styles
  const baseStyles = 'rounded-2xl transition-all duration-200 ease-out';

  // Variant styles
  const variantStyles = {
    default: 'bg-white border border-neutral-200 shadow-sm',
    elevated: 'bg-white border border-neutral-200 shadow-lg shadow-slate-900/[0.06]',
    glass: 'backdrop-blur-xl bg-white/85 border border-white/70 shadow-lg shadow-slate-900/[0.06]',
  };

  // Padding styles
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  // Hoverable styles
  const hoverStyles = hoverable
    ? 'hover:shadow-lg hover:border-neutral-300 hover:-translate-y-0.5 cursor-pointer'
    : '';

  // Combine all styles (filter out empty strings to avoid extra spaces)
  const cardClasses = [
    baseStyles,
    variantStyles[variant],
    paddingStyles[padding],
    hoverStyles,
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={cardClasses} {...props}>
      {children}
    </div>
  );
};

export default Card;
