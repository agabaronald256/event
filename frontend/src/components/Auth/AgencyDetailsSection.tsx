import React from 'react';
import { FiBriefcase } from 'react-icons/fi';
import EnhancedInput from '../UI/EnhancedInput';

interface AgencyDetails {
  companyName: string;
  businessRegistration: string;
  address: string;
  website?: string;
  description?: string;
}

interface AgencyDetailsSectionProps {
  visible: boolean;
  values: AgencyDetails;
  onChange: (field: keyof AgencyDetails, value: string) => void;
  errors: Partial<Record<keyof AgencyDetails, string>>;
}

const AgencyDetailsSection: React.FC<AgencyDetailsSectionProps> = ({
  visible,
  values,
  onChange,
  errors,
}) => {
  return (
    <div
      className={`
        transition-all duration-300 overflow-hidden
        ${visible ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}
      `}
    >
      <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-200 space-y-4">
        {/* Section Title */}
        <h3 className="text-lg font-medium text-neutral-900 flex items-center gap-2">
          <FiBriefcase className="text-primary-600" />
          Organization details
        </h3>

        {/* Company Name */}
        <EnhancedInput
          type="text"
          label="Organization name"
          name="companyName"
          value={values.companyName}
          onChange={(e) => onChange('companyName', e.target.value)}
          error={errors.companyName}
          placeholder="Your organization name"
          required={visible}
        />

        {/* Business Registration */}
        <EnhancedInput
          type="text"
          label="Business registration number"
          name="businessRegistration"
          value={values.businessRegistration}
          onChange={(e) => onChange('businessRegistration', e.target.value)}
          error={errors.businessRegistration}
          placeholder="Registration number"
          required={visible}
        />

        {/* Address */}
        <div className="relative">
          <label
            htmlFor="address"
            className="block text-sm font-medium text-neutral-700 mb-2"
          >
            Business address
            {visible && <span className="text-error ml-1">*</span>}
          </label>
          <textarea
            id="address"
            name="address"
            value={values.address}
            onChange={(e) => onChange('address', e.target.value)}
            placeholder="Your business address"
            rows={3}
            className={`
              w-full px-4 py-3 border rounded-lg text-base transition-all duration-200 resize-vertical
              ${errors.address
                ? 'border-error ring-2 ring-error/20'
                : 'border-neutral-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
              }
              focus:outline-none
            `}
          />
          {errors.address && (
            <p className="mt-1 text-sm text-error flex items-center">
              <span className="inline-block w-1 h-1 bg-error rounded-full mr-2"></span>
              {errors.address}
            </p>
          )}
        </div>

        {/* Website (Optional) */}
        <EnhancedInput
          type="text"
          label="Website (optional)"
          name="website"
          value={values.website || ''}
          onChange={(e) => onChange('website', e.target.value)}
          error={errors.website}
          placeholder="https://yourwebsite.com"
        />

        {/* Description (Optional) */}
        <div className="relative">
          <label
            htmlFor="description"
            className="block text-sm font-medium text-neutral-700 mb-2"
          >
            Description (optional)
          </label>
          <textarea
            id="description"
            name="description"
            value={values.description || ''}
            onChange={(e) => onChange('description', e.target.value)}
            placeholder="Tell us about your organization"
            rows={3}
            className="w-full px-4 py-3 border border-neutral-300 rounded-lg text-base transition-all duration-200 resize-vertical focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
          />
        </div>
      </div>
    </div>
  );
};

export default AgencyDetailsSection;
