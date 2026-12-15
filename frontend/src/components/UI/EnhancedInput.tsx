import React, { useState } from 'react';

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

const EnhancedInput: React.FC<EnhancedInputProps> = ({
  type,
  label,
  name,
  placeholder,
  icon,
  error,
  value,
  onChange,
  onBlur,
  disabled = false,
  autoComplete,
  required = false,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value && value.length > 0;
  const isLabelFloating = isFocused || hasValue;

  return (
    <div className="relative">
      {/* Input Container */}
      <div className="relative">
        {/* Icon */}
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500 pointer-events-none">
            {icon}
          </div>
        )}

        {/* Input Field */}
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          onFocus={() => setIsFocused(true)}
          disabled={disabled}
          autoComplete={autoComplete}
          required={required}
          placeholder={isFocused ? placeholder : ''}
          className={`
            w-full rounded-xl border px-4 py-3 pt-6 text-base shadow-sm transition-all duration-200
            ${icon ? 'pl-11' : ''}
            ${error 
              ? 'border-error ring-4 ring-red-100'
              : isFocused 
                ? 'border-primary-500 ring-4 ring-primary-100'
                : 'border-neutral-300'
            }
            ${disabled ? 'bg-neutral-100 cursor-not-allowed' : 'bg-white'}
            focus:outline-none
          `}
        />

        {/* Floating Label */}
        <label
          htmlFor={name}
          className={`
            absolute left-4 transition-all duration-200 pointer-events-none
            ${icon ? 'left-11' : 'left-4'}
            ${isLabelFloating 
              ? 'top-1.5 text-xs text-neutral-600' 
              : 'top-1/2 -translate-y-1/2 text-base text-neutral-500'
            }
            ${error ? 'text-error' : isFocused ? 'text-primary-600' : ''}
          `}
        >
          {label}
          {required && <span className="text-error ml-1">*</span>}
        </label>
      </div>

      {/* Error Message */}
      {error && (
        <p className="mt-1 text-sm text-error flex items-center animate-slideDown">
          <span className="inline-block w-1 h-1 bg-error rounded-full mr-2"></span>
          {error}
        </p>
      )}
    </div>
  );
};

export default EnhancedInput;
