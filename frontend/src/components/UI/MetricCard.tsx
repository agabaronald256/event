import React from 'react';
import Card from './Card';

export interface MetricCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  iconColor?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral';
  subtext?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  icon,
  iconColor = 'primary',
  subtext,
  trend,
  className = '',
}) => {
  // Icon background colors
  const iconColorStyles = {
    primary: 'bg-primary-100 text-primary-600',
    success: 'bg-success-100 text-success-600',
    warning: 'bg-warning-100 text-warning-600',
    error: 'bg-error-100 text-error-600',
    info: 'bg-info-100 text-info-600',
    neutral: 'bg-neutral-100 text-neutral-600',
  };

  return (
    <Card variant="elevated" padding="md" hoverable className={className}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-neutral-600 mb-2">{label}</p>
          <p className="text-3xl font-bold text-neutral-900 mb-2">{value}</p>
          {subtext && (
            <p className="text-sm text-neutral-500">{subtext}</p>
          )}
          {trend && (
            <div className="flex items-center mt-2">
              <span
                className={`text-sm font-medium ${
                  trend.isPositive ? 'text-success-600' : 'text-error-600'
                }`}
              >
                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
              <span className="text-xs text-neutral-500 ml-2">vs last period</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={`p-3 rounded-xl ${iconColorStyles[iconColor]}`}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
};

export default MetricCard;
