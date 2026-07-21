import React from 'react';
import { FiUser, FiBriefcase } from 'react-icons/fi';

interface AccountTypeSelectorProps {
  value: 'user' | 'agency' | '';
  onChange: (value: 'user' | 'agency') => void;
  error?: string;
}

interface AccountTypeOption {
  value: 'user' | 'agency';
  title: string;
  description: string;
  icon: React.ReactNode;
}

const accountTypeOptions: AccountTypeOption[] = [
  {
    value: 'user',
    title: 'Find events',
    description: 'Discover and book tickets for events',
    icon: <FiUser className="w-6 h-6" />,
  },
  {
    value: 'agency',
    title: 'Create events',
    description: 'Organize and sell tickets for events',
    icon: <FiBriefcase className="w-6 h-6" />,
  },
];

const AccountTypeSelector: React.FC<AccountTypeSelectorProps> = ({
  value,
  onChange,
  error,
}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-700 mb-3">
        I want to
      </label>
      <div className="grid grid-cols-1 gap-3">
        {accountTypeOptions.map((option) => (
          <label
            key={option.value}
            className={`
              relative flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200
              ${value === option.value
                ? 'border-primary-600 bg-primary-50'
                : 'border-neutral-300 hover:bg-neutral-50 hover:border-neutral-400'
              }
              focus-within:ring-2 focus-within:ring-primary-500/20
            `}
          >
            <input
              type="radio"
              name="accountType"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <div className="flex items-center w-full">
              {/* Radio Indicator */}
              <div
                className={`
                  w-5 h-5 border-2 rounded-full mr-3 flex items-center justify-center flex-shrink-0 transition-colors duration-200
                  ${value === option.value
                    ? 'border-primary-600'
                    : 'border-neutral-300'
                  }
                `}
              >
                {value === option.value && (
                  <div className="w-2.5 h-2.5 bg-primary-600 rounded-full" />
                )}
              </div>

              {/* Icon */}
              <div className={`mr-3 ${value === option.value ? 'text-primary-600' : 'text-neutral-500'}`}>
                {option.icon}
              </div>

              {/* Text Content */}
              <div className="flex-1">
                <div className="font-medium text-neutral-900">{option.title}</div>
                <div className="text-sm text-neutral-600">{option.description}</div>
              </div>
            </div>
          </label>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <p className="mt-2 text-sm text-error flex items-center">
          <span className="inline-block w-1 h-1 bg-error rounded-full mr-2"></span>
          {error}
        </p>
      )}
    </div>
  );
};

export default AccountTypeSelector;
