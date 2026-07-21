import React, { useState, useEffect } from 'react';
import { FiEye, FiEyeOff, FiCheck, FiX } from 'react-icons/fi';

interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  color: string;
  width: string;
  requirements: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

interface PasswordInputProps {
  label: string;
  name: string;
  placeholder?: string;
  error?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  autoComplete?: string;
  required?: boolean;
  showStrengthIndicator?: boolean;
  onStrengthChange?: (strength: PasswordStrength) => void;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  label,
  name,
  placeholder,
  error,
  value,
  onChange,
  onBlur,
  disabled = false,
  autoComplete,
  required = false,
  showStrengthIndicator = false,
  onStrengthChange,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState<PasswordStrength>({
    score: 0,
    label: 'Very Weak',
    color: 'bg-error',
    width: 'w-1/5',
    requirements: {
      minLength: false,
      hasUppercase: false,
      hasLowercase: false,
      hasNumber: false,
      hasSpecial: false,
    },
  });

  const hasValue = value && value.length > 0;
  const isLabelFloating = isFocused || hasValue;

  // Calculate password strength
  useEffect(() => {
    if (!showStrengthIndicator || !value) {
      return;
    }

    const requirements = {
      minLength: value.length >= 8,
      hasUppercase: /[A-Z]/.test(value),
      hasLowercase: /[a-z]/.test(value),
      hasNumber: /\d/.test(value),
      hasSpecial: /[@$!%*?&]/.test(value),
    };

    const metRequirements = Object.values(requirements).filter(Boolean).length;
    let score: 0 | 1 | 2 | 3 | 4 = 0;
    let label: 'Very Weak' | 'Weak' | 'Fair' | 'Good' | 'Strong' = 'Very Weak';
    let color = 'bg-error';
    let width = 'w-1/5';

    if (metRequirements === 0) {
      score = 0;
      label = 'Very Weak';
      color = 'bg-error';
      width = 'w-1/5';
    } else if (metRequirements <= 2) {
      score = 1;
      label = 'Weak';
      color = 'bg-error';
      width = 'w-2/5';
    } else if (metRequirements === 3) {
      score = 2;
      label = 'Fair';
      color = 'bg-warning';
      width = 'w-3/5';
    } else if (metRequirements === 4) {
      score = 3;
      label = 'Good';
      color = 'bg-info';
      width = 'w-4/5';
    } else {
      score = 4;
      label = 'Strong';
      color = 'bg-success';
      width = 'w-full';
    }

    const newStrength = { score, label, color, width, requirements };
    setStrength(newStrength);
    onStrengthChange?.(newStrength);
  }, [value, showStrengthIndicator, onStrengthChange]);

  return (
    <div className="relative">
      {/* Input Container */}
      <div className="relative">
        {/* Input Field */}
        <input
          type={showPassword ? 'text' : 'password'}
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
            w-full px-4 py-3 pt-6 pr-12 border rounded-lg text-base transition-all duration-200
            ${error 
              ? 'border-error ring-2 ring-error/20' 
              : isFocused 
                ? 'border-primary-500 ring-2 ring-primary-500/20' 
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

        {/* Toggle Password Visibility Button */}
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-500 hover:text-neutral-700 transition-colors duration-200"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          {showPassword ? (
            <FiEyeOff className="w-5 h-5" />
          ) : (
            <FiEye className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <p className="mt-1 text-sm text-error flex items-center animate-slideDown">
          <span className="inline-block w-1 h-1 bg-error rounded-full mr-2"></span>
          {error}
        </p>
      )}

      {/* Password Strength Indicator */}
      {showStrengthIndicator && hasValue && !error && (
        <div className="mt-2 space-y-2">
          {/* Strength Bar */}
          <div className="h-1 bg-neutral-200 rounded-full overflow-hidden">
            <div
              className={`h-full ${strength.color} transition-all duration-300 ${strength.width}`}
            />
          </div>

          {/* Strength Label */}
          <p className="text-xs text-neutral-600">
            Password strength: <span className="font-medium">{strength.label}</span>
          </p>

          {/* Requirements List */}
          <div className="space-y-1">
            <RequirementItem
              met={strength.requirements.minLength}
              text="At least 8 characters"
            />
            <RequirementItem
              met={strength.requirements.hasUppercase}
              text="One uppercase letter"
            />
            <RequirementItem
              met={strength.requirements.hasLowercase}
              text="One lowercase letter"
            />
            <RequirementItem
              met={strength.requirements.hasNumber}
              text="One number"
            />
            <RequirementItem
              met={strength.requirements.hasSpecial}
              text="One special character (@$!%*?&)"
            />
          </div>
        </div>
      )}
    </div>
  );
};

// Helper component for requirement items
const RequirementItem: React.FC<{ met: boolean; text: string }> = ({ met, text }) => (
  <div className="flex items-center gap-2 text-xs">
    {met ? (
      <FiCheck className="w-3 h-3 text-success flex-shrink-0" />
    ) : (
      <FiX className="w-3 h-3 text-neutral-400 flex-shrink-0" />
    )}
    <span className={met ? 'text-success' : 'text-neutral-400'}>{text}</span>
  </div>
);

export default PasswordInput;
