import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../UI/Logo';

interface AuthFormContainerProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  showLogo?: boolean;
  alternateLink?: {
    text: string;
    linkText: string;
    href: string;
  };
}

const AuthFormContainer: React.FC<AuthFormContainerProps> = ({
  title,
  subtitle,
  children,
  showLogo = true,
  alternateLink,
}) => {
  return (
    <div className="w-full fade-in">
      {/* Logo */}
      {showLogo && (
      <div className="mb-8 flex justify-start">
          <Link to="/" className="inline-block">
            <Logo size="small" showText={true} />
          </Link>
        </div>
      )}

      {/* Title and Subtitle */}
      <div className="mb-8 text-left">
        <h1 className="mb-2 text-3xl font-extrabold tracking-tight text-neutral-900">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-neutral-600">
            {subtitle}
          </p>
        )}
        {alternateLink && (
          <p className="text-sm text-neutral-600 mt-2">
            {alternateLink.text}{' '}
            <Link
              to={alternateLink.href}
              className="font-medium text-primary-600 hover:text-primary-700 transition-colors duration-200"
            >
              {alternateLink.linkText}
            </Link>
          </p>
        )}
      </div>

      {/* Form Content */}
      <div className="space-y-6">
        {children}
      </div>
    </div>
  );
};

export default AuthFormContainer;
