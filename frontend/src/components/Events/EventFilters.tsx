import React, { useState } from 'react';
import { 
  FiFilter, 
  FiX, 
  FiCalendar, 
  FiMapPin, 
  FiDollarSign,
  FiClock,
  FiUsers,
  FiTag
} from 'react-icons/fi';

interface FilterOptions {
  categories: string[];
  locations: string[];
  dateRange: {
    start: string;
    end: string;
  };
  priceRange: {
    min: number;
    max: number;
  };
  timeOfDay: string[];
  eventType: string[];
  sortBy: string;
}

interface EventFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  isOpen: boolean;
  onToggle: () => void;
  showToggle?: boolean;
  showCategories?: boolean;
  eventCounts?: {
    total: number;
    filtered: number;
  };
}

const EventFilters: React.FC<EventFiltersProps> = ({
  filters,
  onFiltersChange,
  isOpen,
  onToggle,
  showToggle = true,
  showCategories = true,
  eventCounts
}) => {
  const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);

  const categories = [
    'Music', 'Sports', 'Arts & Culture', 'Business', 'Food & Drink',
    'Health & Wellness', 'Technology', 'Education', 'Community', 'Nightlife',
    'Fashion', 'Film & Media', 'Charity', 'Religion', 'Family', 'Other'
  ];

  const locations = [
    'Kampala', 'Entebbe', 'Jinja', 'Mbarara', 'Gulu', 'Lira',
    'Mbale', 'Kasese', 'Arua', 'Masaka', 'Fort Portal', 'Hoima',
    'Soroti', 'Kabale', 'Mityana', 'Other'
  ];

  const timeOfDayOptions = [
    'Morning (6AM - 12PM)',
    'Afternoon (12PM - 6PM)', 
    'Evening (6PM - 10PM)',
    'Night (10PM - 6AM)'
  ];

  const eventTypeOptions = [
    'Conference', 'Workshop', 'Concert', 'Festival', 'Seminar',
    'Networking', 'Party', 'Exhibition', 'Competition', 'Class'
  ];

  const sortOptions = [
    { value: 'date', label: 'Date' },
    { value: 'popularity', label: 'Popularity' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'distance', label: 'Distance' },
    { value: 'newest', label: 'Newest First' }
  ];

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    const updatedFilters = { ...localFilters, [key]: value };
    setLocalFilters(updatedFilters);
    onFiltersChange(updatedFilters);
  };

  const handleArrayFilterToggle = (key: keyof FilterOptions, value: string) => {
    const currentArray = localFilters[key] as string[];
    const updatedArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    handleFilterChange(key, updatedArray);
  };

  const clearAllFilters = () => {
    const clearedFilters: FilterOptions = {
      categories: [],
      locations: [],
      dateRange: { start: '', end: '' },
      priceRange: { min: 0, max: 1000000 },
      timeOfDay: [],
      eventType: [],
      sortBy: 'date'
    };
    setLocalFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const hasActiveFilters = () => {
    return (
      localFilters.categories.length > 0 ||
      localFilters.locations.length > 0 ||
      localFilters.dateRange.start ||
      localFilters.dateRange.end ||
      localFilters.priceRange.min > 0 ||
      localFilters.priceRange.max < 1000000 ||
      localFilters.timeOfDay.length > 0 ||
      localFilters.eventType.length > 0
    );
  };

  return (
    <>
      {/* Filter Toggle Button */}
      {showToggle && (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 font-medium transition-colors ${
            hasActiveFilters()
              ? 'border-orange-200 bg-orange-50 text-orange-700'
              : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <FiFilter className="w-4 h-4" />
          <span>Filters</span>
          {hasActiveFilters() && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs text-white">
              {localFilters.categories.length + localFilters.locations.length + localFilters.timeOfDay.length + localFilters.eventType.length}
            </span>
          )}
        </button>
      )}

      {/* Filter Panel */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:relative lg:inset-auto">
          {/* Mobile Overlay */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 lg:hidden"
            onClick={onToggle}
          />
          
          {/* Filter Content */}
          <div className="fixed right-0 top-0 h-full w-80 bg-white shadow-xl lg:relative lg:w-full lg:h-auto lg:shadow-none lg:bg-transparent overflow-y-auto">
            <div className="bg-white rounded-lg border border-gray-200 lg:border-0">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200 lg:hidden">
                <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                <button
                  onClick={onToggle}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 space-y-6">
                {/* Results Count */}
                {eventCounts && (
                  <div className="text-sm text-gray-600">
                    Showing {eventCounts.filtered} of {eventCounts.total} events
                  </div>
                )}

                {/* Sort By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={localFilters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FiCalendar className="w-4 h-4 mr-2" />
                    Date Range
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={localFilters.dateRange.start}
                      onChange={(e) => handleFilterChange('dateRange', {
                        ...localFilters.dateRange,
                        start: e.target.value
                      })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                    <input
                      type="date"
                      value={localFilters.dateRange.end}
                      onChange={(e) => handleFilterChange('dateRange', {
                        ...localFilters.dateRange,
                        end: e.target.value
                      })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>

                {/* Categories */}
                {showCategories && <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FiTag className="w-4 h-4 mr-2" />
                    Categories
                  </label>
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {categories.map(category => (
                      <label key={category} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={localFilters.categories.includes(category)}
                          onChange={() => handleArrayFilterToggle('categories', category)}
                          className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">{category}</span>
                      </label>
                    ))}
                  </div>
                </div>}

                {/* Locations */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FiMapPin className="w-4 h-4 mr-2" />
                    Locations
                  </label>
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {locations.map(location => (
                      <label key={location} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={localFilters.locations.includes(location)}
                          onChange={() => handleArrayFilterToggle('locations', location)}
                          className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">{location}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FiDollarSign className="w-4 h-4 mr-2" />
                    Price Range (UGX)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={localFilters.priceRange.min || ''}
                      onChange={(e) => handleFilterChange('priceRange', {
                        ...localFilters.priceRange,
                        min: parseInt(e.target.value) || 0
                      })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={localFilters.priceRange.max === 1000000 ? '' : localFilters.priceRange.max}
                      onChange={(e) => handleFilterChange('priceRange', {
                        ...localFilters.priceRange,
                        max: parseInt(e.target.value) || 1000000
                      })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>

                {/* Time of Day */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FiClock className="w-4 h-4 mr-2" />
                    Time of Day
                  </label>
                  <div className="space-y-2">
                    {timeOfDayOptions.map(time => (
                      <label key={time} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={localFilters.timeOfDay.includes(time)}
                          onChange={() => handleArrayFilterToggle('timeOfDay', time)}
                          className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">{time}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Event Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FiUsers className="w-4 h-4 mr-2" />
                    Event Type
                  </label>
                  <div className="space-y-2">
                    {eventTypeOptions.map(type => (
                      <label key={type} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={localFilters.eventType.includes(type)}
                          onChange={() => handleArrayFilterToggle('eventType', type)}
                          className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Clear Filters */}
                {hasActiveFilters() && (
                  <button
                    onClick={clearAllFilters}
                    className="w-full px-4 py-2 text-sm text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded-lg transition-colors"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EventFilters;
