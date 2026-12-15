import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, className = '', disabled = false, ...props }, ref) => {
    // Base styles
    const baseStyles = 'w-full min-h-12 rounded-xl border px-4 py-3 text-base text-neutral-900 shadow-sm transition-all duration-200 ease-out placeholder:text-neutral-400';

    // State styles
    const stateStyles = error
      ? 'border-error focus:ring-4 focus:ring-red-100 focus:border-error'
      : 'border-neutral-300 focus:ring-4 focus:ring-primary-100 focus:border-primary-500';

    // Disabled styles
    const disabledStyles = disabled
      ? 'bg-neutral-100 cursor-not-allowed opacity-60'
      : 'bg-white';

    // Icon padding
    const iconPadding = icon ? 'pl-10' : '';

    // Combine all styles
    const inputClasses = `${baseStyles} ${stateStyles} ${disabledStyles} ${iconPadding} ${className} focus:outline-none`;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={props.id} className="block text-sm font-medium text-neutral-700 mb-1.5">
            {label}
            {props.required && (
              <span className="text-error ml-1" aria-label="required">*</span>
            )}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500" aria-hidden="true">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={inputClasses}
            disabled={disabled}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? `${props.id}-error` : undefined}
            aria-required={props.required}
            {...props}
          />
        </div>
        {error && (
          <p
            id={`${props.id}-error`}
            className="mt-1.5 text-sm text-error"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
