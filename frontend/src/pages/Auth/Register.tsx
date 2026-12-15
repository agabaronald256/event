import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FiMail, FiUser } from 'react-icons/fi';
import AuthLayout from '../../components/Layout/AuthLayout';
import AuthFormContainer from '../../components/Auth/AuthFormContainer';
import EnhancedInput from '../../components/UI/EnhancedInput';
import PasswordInput from '../../components/UI/PasswordInput';
import AccountTypeSelector from '../../components/Auth/AccountTypeSelector';
import AgencyDetailsSection from '../../components/Auth/AgencyDetailsSection';
import SubmitButton from '../../components/Auth/SubmitButton';
import SocialLoginButtons from '../../components/Auth/SocialLoginButtons';

interface RegisterForm {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'user' | 'agency' | '';
  agencyDetails: {
    companyName: string;
    businessRegistration: string;
    address: string;
    website?: string;
    description?: string;
  };
}

const Register: React.FC = () => {
  const [searchParams] = useSearchParams();
  const rawPlan = searchParams.get('plan');
  const selectedPlan = rawPlan === 'starter' || rawPlan === 'professional' || rawPlan === 'enterprise' ? rawPlan : null;
  const selectedBillingCycle = searchParams.get('billingCycle') === 'yearly' ? 'yearly' : 'monthly';
  const [formData, setFormData] = useState<RegisterForm>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: selectedPlan ? 'agency' : '',
    agencyDetails: {
      companyName: '',
      businessRegistration: '',
      address: '',
      website: '',
      description: '',
    },
  });
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterForm | string, string>>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<keyof RegisterForm, boolean>>>({});
  const [passwordStrength, setPasswordStrength] = useState<number>(0);
  
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  // Validation
  const validateField = (name: keyof RegisterForm | string, value: any): string | undefined => {
    if (name === 'firstName') {
      if (!value) return 'First name is required';
      if (value.length < 2) return 'First name must be at least 2 characters';
    }
    if (name === 'lastName') {
      if (!value) return 'Last name is required';
      if (value.length < 2) return 'Last name must be at least 2 characters';
    }
    if (name === 'email') {
      if (!value) return 'Email is required';
      if (!/^\S+@\S+$/i.test(value)) return 'Invalid email address';
    }
    if (name === 'password') {
      if (!value) return 'Password is required';
      if (value.length < 8) return 'Password must be at least 8 characters';
    }
    if (name === 'confirmPassword') {
      if (!value) return 'Please confirm your password';
      if (value !== formData.password) return 'Passwords do not match';
    }
    if (name === 'role') {
      if (!value) return 'Please select account type';
    }
    // Agency details validation
    if (formData.role === 'agency') {
      if (name === 'companyName' && !value) return 'Organization name is required';
      if (name === 'businessRegistration' && !value) return 'Business registration is required';
      if (name === 'address' && !value) return 'Business address is required';
    }
    return undefined;
  };

  const handleChange = (name: keyof RegisterForm, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleAgencyDetailsChange = (field: keyof RegisterForm['agencyDetails'], value: string) => {
    setFormData(prev => ({
      ...prev,
      agencyDetails: { ...prev.agencyDetails, [field]: value },
    }));
    if (touched.agencyDetails) {
      const error = validateField(field, value);
      setErrors(prev => ({ ...prev, [field]: error }));
    }
  };

  const handleBlur = (name: keyof RegisterForm) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, formData[name]);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check password strength
    if (passwordStrength < 2) {
      setErrors(prev => ({ ...prev, password: 'Password is too weak. Please create a stronger password.' }));
      return;
    }

    // Validate all fields
    const newErrors: Partial<Record<keyof RegisterForm | string, string>> = {};
    
    // Basic fields
    (['firstName', 'lastName', 'email', 'password', 'confirmPassword', 'role'] as const).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });

    if (selectedPlan && formData.role !== 'agency') {
      newErrors.role = 'Organizer plans require an organizer account';
    }

    // Agency details if role is agency
    if (formData.role === 'agency') {
      (['companyName', 'businessRegistration', 'address'] as const).forEach(key => {
        const error = validateField(key, formData.agencyDetails[key]);
        if (error) newErrors[key] = error;
      });
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setTouched({
        firstName: true,
        lastName: true,
        email: true,
        password: true,
        confirmPassword: true,
        role: true,
        agencyDetails: true,
      });
      return;
    }

    setIsLoading(true);
    try {
      const { confirmPassword, ...userData } = formData;
      await registerUser(userData as any);
      
      // Redirect agencies to payment page for instant approval
      if (formData.role === 'agency' && selectedPlan && selectedPlan !== 'starter') {
        navigate(`/agency/payment?plan=${selectedPlan}&billingCycle=${selectedBillingCycle}`);
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      // Error is handled in AuthContext
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: 'google' | 'facebook') => {
    console.log(`${provider} login clicked`);
    // Implement social login logic here
  };

  return (
    <AuthLayout imageSide="left">
      <AuthFormContainer
        title="Create your account"
        alternateLink={{
          text: 'Already have an account?',
          linkText: 'Sign in',
          href: '/login',
        }}
      >
        {selectedPlan && (
          <div className="mb-5 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-900">
            Creating an organizer account for the <strong className="capitalize">{selectedPlan}</strong> plan ({selectedBillingCycle} billing).
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Account Type Selector */}
          <AccountTypeSelector
            value={formData.role}
            onChange={(value) => handleChange('role', value)}
            error={errors.role}
          />

          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-4">
            <EnhancedInput
              type="text"
              label="First name"
              name="firstName"
              value={formData.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              onBlur={() => handleBlur('firstName')}
              error={errors.firstName}
              icon={<FiUser className="w-5 h-5" />}
              placeholder="First name"
              autoComplete="given-name"
              required
            />
            <EnhancedInput
              type="text"
              label="Last name"
              name="lastName"
              value={formData.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              onBlur={() => handleBlur('lastName')}
              error={errors.lastName}
              icon={<FiUser className="w-5 h-5" />}
              placeholder="Last name"
              autoComplete="family-name"
              required
            />
          </div>

          {/* Email Input */}
          <EnhancedInput
            type="email"
            label="Email address"
            name="email"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            onBlur={() => handleBlur('email')}
            error={errors.email}
            icon={<FiMail className="w-5 h-5" />}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          {/* Password Input with Strength Indicator */}
          <PasswordInput
            label="Password"
            name="password"
            value={formData.password}
            onChange={(e) => handleChange('password', e.target.value)}
            onBlur={() => handleBlur('password')}
            error={errors.password}
            placeholder="Create a password"
            autoComplete="new-password"
            required
            showStrengthIndicator
            onStrengthChange={(strength) => setPasswordStrength(strength.score)}
          />

          {/* Confirm Password Input */}
          <PasswordInput
            label="Confirm password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={(e) => handleChange('confirmPassword', e.target.value)}
            onBlur={() => handleBlur('confirmPassword')}
            error={errors.confirmPassword}
            placeholder="Confirm your password"
            autoComplete="new-password"
            required
          />

          {/* Agency Details Section */}
          <AgencyDetailsSection
            visible={formData.role === 'agency'}
            values={formData.agencyDetails}
            onChange={handleAgencyDetailsChange}
            errors={{
              companyName: errors.companyName,
              businessRegistration: errors.businessRegistration,
              address: errors.address,
              website: errors.website,
              description: errors.description,
            }}
          />

          {/* Submit Button */}
          <SubmitButton loading={isLoading} disabled={isLoading} loadingText="Creating account...">
            Create account
          </SubmitButton>

          {/* Terms and Privacy Notice */}
          <div className="text-center">
            <p className="text-xs text-neutral-500">
              By creating an account, you agree to our{' '}
              <Link to="/terms" className="text-primary-600 hover:text-primary-700 transition-colors duration-200">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="text-primary-600 hover:text-primary-700 transition-colors duration-200">
                Privacy Policy
              </Link>
            </p>
          </div>

          {/* Social Login */}
          <SocialLoginButtons
            onGoogleClick={() => handleSocialLogin('google')}
            onFacebookClick={() => handleSocialLogin('facebook')}
          />
        </form>
      </AuthFormContainer>
    </AuthLayout>
  );
};

export default Register;
