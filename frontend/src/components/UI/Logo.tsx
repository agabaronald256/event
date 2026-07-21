import React from 'react';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ size = 'medium', showText = true, className = '' }) => {
  const sizeClasses = {
    small: 'w-8 h-8',
    medium: 'w-10 h-10',
    large: 'w-16 h-16'
  };

  const textSizeClasses = {
    small: 'text-lg',
    medium: 'text-xl',
    large: 'text-3xl'
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {/* Logo Icon - Inspired by your design */}
      <div className={`${sizeClasses[size]} relative flex items-center justify-center`}>
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="#596bb2"
            strokeWidth="2"
            fill="none"
          />
          
          {/* Inner organic shapes - inspired by your logo */}
          <ellipse cx="35" cy="35" rx="8" ry="12" fill="#596bb2" opacity="0.8" transform="rotate(45 35 35)" />
          <ellipse cx="65" cy="35" rx="6" ry="10" fill="#8187ff" opacity="0.7" transform="rotate(-30 65 35)" />
          <ellipse cx="35" cy="65" rx="7" ry="11" fill="#a5adff" opacity="0.6" transform="rotate(-45 35 65)" />
          <ellipse cx="65" cy="65" rx="9" ry="13" fill="#596bb2" opacity="0.9" transform="rotate(30 65 65)" />
          
          {/* Center connecting element */}
          <circle cx="50" cy="50" r="8" fill="#596bb2" />
          <circle cx="50" cy="50" r="4" fill="#8187ff" />
          
          {/* Small decorative dots */}
          <circle cx="20" cy="25" r="2" fill="#596bb2" opacity="0.6" />
          <circle cx="80" cy="25" r="1.5" fill="#8187ff" opacity="0.7" />
          <circle cx="25" cy="75" r="1.5" fill="#a5adff" opacity="0.5" />
          <circle cx="75" cy="80" r="2" fill="#596bb2" opacity="0.8" />
          <circle cx="15" cy="50" r="1" fill="#8187ff" opacity="0.6" />
          <circle cx="85" cy="50" r="1" fill="#596bb2" opacity="0.7" />
        </svg>
      </div>
      
      {/* Logo Text */}
      {showText && (
        <span className={`font-bold text-primary-600 ${textSizeClasses[size]}`}>
          Evince Events
        </span>
      )}
    </div>
  );
};

export default Logo;