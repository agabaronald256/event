import React from 'react';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  loading?: 'lazy' | 'eager';
  sizes?: string;
}

/**
 * OptimizedImage Component
 * 
 * Provides automatic WebP conversion with fallbacks and lazy loading support.
 * Improves performance by serving modern image formats when supported.
 * 
 * @example
 * <OptimizedImage 
 *   src="/images/event.jpg" 
 *   alt="Event banner"
 *   loading="lazy"
 *   className="w-full h-64 object-cover"
 * />
 */
const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = '',
  width,
  height,
  loading = 'lazy',
  sizes,
  ...props
}) => {
  // Convert image path to WebP
  const webpSrc = src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
  
  // Check if source is already WebP or external URL
  const isWebP = /\.webp$/i.test(src);
  const isExternal = /^https?:\/\//i.test(src);
  
  // If already WebP or external, just use regular img
  if (isWebP || isExternal) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        width={width}
        height={height}
        loading={loading}
        {...props}
      />
    );
  }
  
  return (
    <picture>
      <source srcSet={webpSrc} type="image/webp" />
      <img
        src={src}
        alt={alt}
        className={className}
        width={width}
        height={height}
        loading={loading}
        sizes={sizes}
        {...props}
      />
    </picture>
  );
};

export default OptimizedImage;
