import React from 'react';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
  role?: 'alert' | 'status';
}

const variantStyles: Record<AlertVariant, string> = {
  info: 'bg-blue-50 border-blue-200 text-blue-800',
  success: 'bg-green-50 border-green-200 text-green-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  error: 'bg-red-50 border-red-200 text-red-800',
};

const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  description,
  children,
  icon,
  className = '',
  role = 'status',
}) => {
  return (
    <div
      role={role}
      className={`rounded-lg border p-4 flex items-start gap-3 ${variantStyles[variant]} ${className}`}
    >
      {icon && (
        <div className="mt-0.5" aria-hidden="true">{icon}</div>
      )}
      <div>
        {title && (
          <div className="font-semibold mb-1">{title}</div>
        )}
        {description && (
          <p className="text-sm leading-relaxed">{description}</p>
        )}
        {children}
      </div>
    </div>
  );
};

export default Alert;
