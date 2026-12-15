import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FiMail } from 'react-icons/fi';
import AuthLayout from '../../components/Layout/AuthLayout';
import AuthFormContainer from '../../components/Auth/AuthFormContainer';
import EnhancedInput from '../../components/UI/EnhancedInput';
import PasswordInput from '../../components/UI/PasswordInput';
import SubmitButton from '../../components/Auth/SubmitButton';
import SocialLoginButtons from '../../components/Auth/SocialLoginButtons';

interface LoginForm {
  email: string;
  password: string;
}

const Login: React.FC = () => {
  const [formData, setFormData] = useState<LoginForm>({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<Partial<LoginForm>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<keyof LoginForm, boolean>>>({});
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const requestedDestination = location.state?.from;
  const from = typeof requestedDestination === 'string'
    ? requestedDestination
    : requestedDestination?.pathname || '/dashboard';
  const destinationState = typeof requestedDestination === 'object' ? requestedDestination.state : undefined;

  // Validation
  const validateField = (name: keyof LoginForm, value: string): string | undefined => {
    if (name === 'email') {
      if (!value) return 'Email is required';
      if (!/^\S+@\S+$/i.test(value)) return 'Invalid email address';
    }
    if (name === 'password') {
      if (!value) return 'Password is required';
    }
    return undefined;
  };

  const handleChange = (name: keyof LoginForm, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (name: keyof LoginForm) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, formData[name]);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    const newErrors: Partial<LoginForm> = {};
    (Object.keys(formData) as Array<keyof LoginForm>).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setTouched({ email: true, password: true });
      return;
    }

    setIsLoading(true);
    try {
      await login(formData.email, formData.password);
      navigate(from, { replace: true, state: destinationState });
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
        title="Welcome back"
        alternateLink={{
          text: "Don't have an account?",
          linkText: 'Sign up',
          href: '/register',
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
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

          {/* Password Input */}
          <PasswordInput
            label="Password"
            name="password"
            value={formData.password}
            onChange={(e) => handleChange('password', e.target.value)}
            onBlur={() => handleBlur('password')}
            error={errors.password}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
          />

          {/* Forgot Password Link */}
          <div className="flex items-center justify-end">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors duration-200"
            >
              Forgot your password?
            </Link>
          </div>

          {/* Submit Button */}
          <SubmitButton loading={isLoading} disabled={isLoading} loadingText="Signing in...">
            Sign in
          </SubmitButton>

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

export default Login;
