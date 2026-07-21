import React from 'react';

interface AuthLayoutProps {
  children: React.ReactNode;
  imageSide?: 'left' | 'right';
  imageUrl?: string;
  imageOverlay?: boolean;
  useGlassmorphism?: boolean;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  imageSide = 'left',
  imageUrl,
  imageOverlay = true,
  useGlassmorphism = false,
}) => {
  return (
    <div className="min-h-screen flex">
      {/* Image Section - Hidden on mobile */}
      {imageSide === 'left' && (
        <div className="hidden md:flex md:w-2/5 lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-700 to-primary-600">
          {imageUrl && (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url(${imageUrl})`,
              }}
            />
          )}
          {imageUrl && imageOverlay && (
            <div className="absolute inset-0 bg-gradient-to-br from-primary-900/90 via-primary-700/80 to-primary-600/70" />
          )}
          {/* Optional: Add decorative content or branding */}
          <div className="relative z-10 flex flex-col justify-center items-center text-white p-12">
            <div className="max-w-md">
              <h2 className="text-4xl font-bold mb-4">Welcome to Evince Events</h2>
              <p className="text-lg text-white/90">
                Discover amazing events or create your own. Join thousands of event organizers and attendees.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Form Section */}
      <div
        className={`flex-1 flex items-center justify-center bg-gradient-to-br from-neutral-50 to-white ${
          imageSide === 'left' ? 'md:w-3/5 lg:w-1/2' : 'md:w-3/5 lg:w-1/2'
        }`}
      >
        <div className={`w-full max-w-md px-6 py-12 ${useGlassmorphism ? 'relative' : ''}`}>
          {useGlassmorphism && (
            <div className="absolute inset-0 -m-6 glass-light rounded-2xl" />
          )}
          <div className={useGlassmorphism ? 'relative z-10' : ''}>
            {children}
          </div>
        </div>
      </div>

      {/* Image Section - Right side */}
      {imageSide === 'right' && (
        <div className="hidden md:flex md:w-2/5 lg:w-1/2 relative overflow-hidden bg-gradient-to-bl from-primary-900 via-primary-700 to-primary-600">
          {imageUrl && (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url(${imageUrl})`,
              }}
            />
          )}
          {imageUrl && imageOverlay && (
            <div className="absolute inset-0 bg-gradient-to-bl from-primary-900/90 via-primary-700/80 to-primary-600/70" />
          )}
          {/* Optional: Add decorative content or branding */}
          <div className="relative z-10 flex flex-col justify-center items-center text-white p-12">
            <div className="max-w-md">
              <h2 className="text-4xl font-bold mb-4">Welcome to Evince Events</h2>
              <p className="text-lg text-white/90">
                Discover amazing events or create your own. Join thousands of event organizers and attendees.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthLayout;
