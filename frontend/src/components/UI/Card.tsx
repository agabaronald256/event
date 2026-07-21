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
  const baseStyles = 'rounded-xl transition-all duration-200 ease-in-out';

  // Variant styles
  const variantStyles = {
    default: 'bg-white border border-neutral-200',
    elevated: 'bg-white shadow-md',
    glass: 'backdrop-blur-lg bg-white/70 border border-white/20',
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
    ? 'hover:shadow-lg hover:border-neutral-300 hover:-translate-y-1 cursor-pointer'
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
