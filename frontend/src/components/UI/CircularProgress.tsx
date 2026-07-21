import React from 'react';

export interface CircularProgressProps {
  value: number; // 0-100
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'primary' | 'success' | 'warning' | 'error' | 'info';
  showLabel?: boolean;
  thickness?: 'thin' | 'medium' | 'thick';
  className?: string;
}

const CircularProgress: React.FC<CircularProgressProps> = ({
  value,
  size = 'md',
  variant = 'primary',
  showLabel = true,
  thickness = 'medium',
  className = '',
}) => {
  // Clamp value between 0 and 100
  const percentage = Math.min(Math.max(value, 0), 100);

  // Size configurations
  const sizeConfig = {
    sm: { dimension: 48, fontSize: 'text-xs' },
    md: { dimension: 64, fontSize: 'text-sm' },
    lg: { dimension: 96, fontSize: 'text-lg' },
    xl: { dimension: 128, fontSize: 'text-2xl' },
  };

  // Thickness configurations
  const thicknessConfig = {
    thin: 4,
    medium: 6,
    thick: 8,
  };

  const { dimension, fontSize } = sizeConfig[size];
  const strokeWidth = thicknessConfig[thickness];
  const radius = (dimension - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  // Variant colors - using palette colors
  const variantColors = {
    primary: 'text-primary-600',
    success: 'text-success-600',
    warning: 'text-warning-600',
    error: 'text-error-600',
    info: 'text-info-600',
  };

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg
        width={dimension}
        height={dimension}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-neutral-200"
        />
        {/* Progress circle */}
        <circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${variantColors[variant]} transition-all duration-500 ease-out`}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold text-neutral-900 ${fontSize}`}>
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  );
};

export default CircularProgress;
