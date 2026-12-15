import React, { useState, memo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  FiCalendar, 
  FiMapPin, 
  FiClock, 
  FiUsers, 
  FiStar
} from 'react-icons/fi';
import { formatUsingSelectedCurrency } from '../../utils/format';
import { useSelectedCurrency } from '../../hooks/useSelectedCurrency';

interface EventCardProps {
  event: {
    _id: string;
    title: string;
    description: string;
    featuredImage: string;
    date: string;
    endDate?: string;
    startTime: string;
    venue: {
      name: string;
      city: string;
    };
    organizer: {
      name: string;
      avatar?: string;
    };
    ticketTypes: {
      name: string;
      price: number;
    }[];
    category: string;
    tags: string[];
    attendeeCount?: number;
    isPopular?: boolean;
    isTrending?: boolean;
    rating?: number;
    reviewCount?: number;
    status?: string;
  };
  variant?: 'default' | 'featured' | 'compact';
}

const EventCard: React.FC<EventCardProps> = ({ 
  event, 
  variant = 'default'
}) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const currency = useSelectedCurrency();

  const getLowestPrice = () => {
    if (!event.ticketTypes || event.ticketTypes.length === 0) return 0;
    return Math.min(...event.ticketTypes.map(t => t.price));
  };

  const getEventStatus = () => {
    const now = new Date();
    const start = new Date(event.date);
    const end = event.endDate ? new Date(event.endDate) : undefined;
    if (event.status === 'upcoming' || event.status === 'ongoing' || event.status === 'past') {
      return event.status as 'upcoming' | 'ongoing' | 'past';
    }
    if (end && now > end) return 'past';
    if (!end && now > start) return 'past';
    if (start <= now && (!end || now <= end)) return 'ongoing';
    return 'upcoming';
  };

  const status = getEventStatus();
  const statusLabel = status === 'upcoming' ? 'Upcoming' : status === 'ongoing' ? 'Ongoing' : 'Past';
  const statusClasses =
    status === 'upcoming'
      ? 'bg-green-100 text-green-700 border-green-200'
      : status === 'ongoing'
      ? 'bg-blue-100 text-blue-700 border-blue-200'
      : 'bg-neutral-100 text-neutral-700 border-neutral-200';

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  if (variant === 'compact') {
    return (
      <Link to={`/events/${event._id}`} className="block group">
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-lg">
          <div className="flex">
            {/* Image - Square aspect ratio for compact */}
            <div className="w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 relative overflow-hidden">
              <img
                src={event.featuredImage && event.featuredImage.startsWith('/uploads') && (axios.defaults.baseURL || '').length > 0 ? `${axios.defaults.baseURL}${event.featuredImage}` : event.featuredImage}
                alt={event.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onLoad={() => setIsImageLoaded(true)}
              />
              {!isImageLoaded && (
                <div className="absolute inset-0 bg-neutral-200 animate-pulse" />
              )}
              <div className="absolute top-2 left-2">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusClasses}`}>
                  {statusLabel}
                </span>
              </div>
            </div>
            
            {/* Content */}
            <div className="flex-1 p-4 min-w-0 flex flex-col justify-between">
              {/* Title */}
              <h3 className="font-semibold text-neutral-900 text-base line-clamp-2 group-hover:text-primary-600 transition-colors duration-200 leading-tight mb-2">
                {event.title}
              </h3>
              
              {/* Metadata */}
              <div className="flex items-center text-xs text-neutral-600 flex-wrap gap-x-3 gap-y-1 mb-2">
                <div className="flex items-center">
                  <FiCalendar className="w-3.5 h-3.5 mr-1 text-neutral-500 flex-shrink-0" />
                  <span className="font-medium">{formatDate(event.date)}</span>
                </div>
                <div className="flex items-center">
                  <FiMapPin className="w-3.5 h-3.5 mr-1 text-neutral-500 flex-shrink-0" />
                  <span className="truncate font-medium">{event.venue.city}</span>
                </div>
              </div>
              
              {/* Pricing and Stats */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-primary-600 truncate">
                  {getLowestPrice() === 0 ? 'Free' : `From ${formatUsingSelectedCurrency(getLowestPrice(), {}, currency)}`}
                </span>
                <div className="flex items-center text-xs text-neutral-600 flex-shrink-0">
                  <FiUsers className="w-3.5 h-3.5 mr-1 text-neutral-500" />
                  <span className="font-medium">{event.attendeeCount ?? 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-xl">
      <Link 
        to={`/events/${event._id}`} 
        className="flex flex-col h-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500" 
        aria-label={`View details for ${event.title}`}
      >
        {/* Image Container - 16:9 aspect ratio */}
        <div className="relative aspect-video overflow-hidden flex-shrink-0">
          <img
            src={event.featuredImage && event.featuredImage.startsWith('/uploads') && (axios.defaults.baseURL || '').length > 0 ? `${axios.defaults.baseURL}${event.featuredImage}` : event.featuredImage}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onLoad={() => setIsImageLoaded(true)}
          />
          {!isImageLoaded && (
            <div className="absolute inset-0 bg-neutral-200 animate-pulse" />
          )}
          
          {/* Category Badge */}
          <div className="absolute top-3 left-3">
            <span className="px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm bg-white/90 border border-white/20 text-neutral-700 shadow-sm">
              {event.category}
            </span>
          </div>
          <div className="absolute top-3 right-3">
            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${statusClasses} shadow-sm`}>
              {statusLabel}
            </span>
          </div>
        </div>

        {/* Content Container - Flex grow to fill space */}
        <div className="flex flex-grow flex-col p-5 sm:p-6">
          {/* Date and Time Metadata */}
          <div className="flex items-center text-sm text-neutral-600 mb-3 flex-wrap gap-x-3 gap-y-1">
            <div className="flex items-center">
              <FiCalendar className="w-4 h-4 mr-1.5 text-neutral-500 flex-shrink-0" />
              <span className="font-medium">{formatDate(event.date)}</span>
            </div>
            {(event.startTime || (event as any).time) && (
              <div className="flex items-center">
                <FiClock className="w-4 h-4 mr-1.5 text-neutral-500 flex-shrink-0" />
                <span className="font-medium">{(event as any).time || event.startTime}</span>
              </div>
            )}
          </div>

          {/* Title */}
          <h3 className="font-semibold text-lg text-neutral-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors duration-200 leading-tight">
            {event.title}
          </h3>

          {/* Description */}
          <p className="text-neutral-600 text-sm mb-4 line-clamp-2 leading-relaxed">
            {event.description}
          </p>

          {/* Location */}
          <div className="flex items-center text-sm text-neutral-600 mb-4">
            <FiMapPin className="w-4 h-4 mr-1.5 text-neutral-500 flex-shrink-0" />
            <span className="line-clamp-1 min-w-0">{event.venue.name}, {event.venue.city}</span>
          </div>

          {/* Spacer to push pricing to bottom */}
          <div className="flex-grow"></div>

          {/* Pricing and Stats - Always at bottom */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-neutral-100">
            <div className="flex flex-col min-w-0">
              <span className="text-xs text-neutral-500 mb-0.5">Starting from</span>
              <span className="font-bold text-xl text-primary-600 truncate">
                {getLowestPrice() === 0 ? 'Free' : formatUsingSelectedCurrency(getLowestPrice(), {}, currency)}
              </span>
            </div>
            <div className="flex items-center gap-4 text-sm text-neutral-600 flex-shrink-0">
              {event.rating != null && event.rating > 0 && (
                <div className="flex items-center">
                  <FiStar className="w-4 h-4 text-warning mr-1 flex-shrink-0" />
                  <span className="font-medium">{event.rating.toFixed(1)}</span>
                </div>
              )}
              <div className="flex items-center">
                <FiUsers className="w-4 h-4 mr-1 text-neutral-500 flex-shrink-0" />
                <span className="font-medium">{event.attendeeCount ?? 0}</span>
              </div>
            </div>
          </div>

          {/* Tags */}
          {event.tags && event.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-neutral-100">
              {event.tags.slice(0, 2).map((tag, index) => (
                <span 
                  key={index}
                  className="bg-neutral-100 text-neutral-600 px-2.5 py-1 rounded-md text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
};

// Memoize EventCard to prevent unnecessary re-renders
// Only re-render if event ID or variant changes
export default memo(EventCard, (prevProps, nextProps) => {
  return (
    prevProps.event._id === nextProps.event._id &&
    prevProps.variant === nextProps.variant
  );
});
