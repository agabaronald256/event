import React from 'react';

export interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  circle?: boolean;
  className?: string;
}

const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  circle = false,
  className = '',
}) => {
  const styles: React.CSSProperties = {
    width,
    height,
    borderRadius: circle ? '9999px' : '0.5rem',
  };

  return (
    <div
      className={`animate-pulse bg-neutral-200 ${className}`}
      style={styles}
      aria-hidden="true"
    />
  );
};

export default Skeleton;
