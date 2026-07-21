import React, { useState, useEffect } from 'react';
import { 
  FiSearch, FiMapPin, FiCalendar, FiDollarSign, FiFilter,
  FiX, FiChevronDown, FiTrendingUp, FiClock, FiUsers
} from 'react-icons/fi';
import axios from 'axios';

interface SearchFilters {
  query: string;
  category: string;
  location: string;
  dateRange: {
    start: string;
    end: string;
  };
  priceRange: {
    min: number;
    max: number;
  };
  eventType: 'all' | 'free' | 'paid';
  sortBy: 'relevance' | 'date' | 'price' | 'popularity';
  tags: string[];
}

interface AdvancedEventSearchProps {
  onSearch: (filters: SearchFilters) => void;
  onClearFilters: () => void;
  popularSearches?: string[];
  trendingCategories?: string[];
}

const AdvancedEventSearch: React.FC<AdvancedEventSearchProps> = ({
  onSearch,
  onClearFilters,
  popularSearches = ['Music', 'Tech Conference', 'Food Festival', 'Art Exhibition'],
  trendingCategories = ['Music', 'Business', 'Arts & Culture', 'Technology']
}) => {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: '',
    location: '',
    dateRange: { start: '', end: '' },
    priceRange: { min: 0, max: 1000000 },
    eventType: 'all',
    sortBy: 'relevance',
    tags: []
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const categories = [
    'Music', 'Sports', 'Arts & Culture', 'Business', 'Food & Drink',
    'Health & Wellness', 'Technology', 'Education', 'Community', 'Other'
  ];

  const ugandanCities = [
    'Kampala', 'Entebbe', 'Jinja', 'Mbarara', 'Gulu', 'Lira', 'Mbale',
    'Kasese', 'Kabale', 'Arua', 'Soroti', 'Hoima', 'Masaka', 'Fort Portal'
  ];

  const popularTags = [
    'live music', 'networking', 'family friendly', 'outdoor', 'workshop',
    'conference', 'festival', 'exhibition', 'comedy', 'dance', 'food',
    'drinks', 'startup', 'tech', 'art', 'culture', 'sports', 'fitness'
  ];

  // Fetch real search suggestions
  useEffect(() => {
    if (filters.query.length > 2) {
      axios.get('/api/events', { params: { search: filters.query, limit: 5 } })
        .then(res => {
          const events = res.data.events || [];
          const titles = events.map((e: any) => e.title);
          setSuggestions(titles);
          setShowSuggestions(true);
        })
        .catch(() => setSuggestions([]));
    } else {
      setShowSuggestions(false);
    }
  }, [filters.query]);

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onSearch(newFilters);
  };

  const handleTagToggle = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter(t => t !== tag)
      : [...filters.tags, tag];
    handleFilterChange('tags', newTags);
  };

  const clearAllFilters = () => {
    const clearedFilters: SearchFilters = {
      query: '',
      category: '',
      location: '',
      dateRange: { start: '', end: '' },
      priceRange: { min: 0, max: 1000000 },
      eventType: 'all',
      sortBy: 'relevance',
      tags: []
    };
    setFilters(clearedFilters);
    onClearFilters();
  };

  const hasActiveFilters = () => {
    return filters.query || filters.category || filters.location || 
           filters.dateRange.start || filters.eventType !== 'all' || 
           filters.tags.length > 0;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6 mb-8">
      {/* Main Search Bar */}
      <div className="relative mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search events, venues, or organizers..."
              value={filters.query}
              onChange={(e) => handleFilterChange('query', e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-lg"
            />
            
            {/* Search Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 mt-1">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      handleFilterChange('query', suggestion);
                      setShowSuggestions(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <FiSearch className="w-4 h-4 text-gray-400" />
                    <span>{suggestion}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <FiFilter className="w-5 h-5" />
            <span>Filters</span>
            <FiChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Popular Searches */}
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          <span className="text-sm text-gray-500">Popular:</span>
          {popularSearches.map((search) => (
            <button
              key={search}
              onClick={() => handleFilterChange('query', search)}
              className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-full transition-colors"
            >
              {search}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="border-t border-gray-200 pt-6 space-y-6">
          {/* Quick Filters Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <select
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">All Locations</option>
                {ugandanCities.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </div>

            {/* Event Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
              <select
                value={filters.eventType}
                onChange={(e) => handleFilterChange('eventType', e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="all">All Events</option>
                <option value="free">Free Events</option>
                <option value="paid">Paid Events</option>
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="relevance">Relevance</option>
                <option value="date">Date</option>
                <option value="price">Price</option>
                <option value="popularity">Popularity</option>
              </select>
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => handleFilterChange('dateRange', { ...filters.dateRange, start: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <input
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) => handleFilterChange('dateRange', { ...filters.dateRange, end: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price Range (UGX {filters.priceRange.min.toLocaleString()} - {filters.priceRange.max.toLocaleString()})
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <input
                  type="range"
                  min="0"
                  max="1000000"
                  step="10000"
                  value={filters.priceRange.min}
                  onChange={(e) => handleFilterChange('priceRange', { ...filters.priceRange, min: Number(e.target.value) })}
                  className="w-full"
                />
                <span className="text-sm text-gray-500">Min: UGX {filters.priceRange.min.toLocaleString()}</span>
              </div>
              <div>
                <input
                  type="range"
                  min="0"
                  max="1000000"
                  step="10000"
                  value={filters.priceRange.max}
                  onChange={(e) => handleFilterChange('priceRange', { ...filters.priceRange, max: Number(e.target.value) })}
                  className="w-full"
                />
                <span className="text-sm text-gray-500">Max: UGX {filters.priceRange.max.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
            <div className="flex flex-wrap gap-2">
              {popularTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleTagToggle(tag)}
                  className={`px-3 py-1 rounded-full text-sm transition-colors ${
                    filters.tags.includes(tag)
                      ? 'bg-orange-100 text-orange-700 border border-orange-300'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tag}
                  {filters.tags.includes(tag) && (
                    <FiX className="inline w-3 h-3 ml-1" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Clear Filters */}
          {hasActiveFilters() && (
            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <span className="text-sm text-gray-500">
                {Object.values(filters).filter(v => v && v !== 'all' && v !== 'relevance').length} filters applied
              </span>
              <button
                onClick={clearAllFilters}
                className="text-orange-600 hover:text-orange-700 font-medium text-sm"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Trending Categories */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <FiTrendingUp className="w-4 h-4 text-orange-500" />
          <span className="text-sm font-medium text-gray-700">Trending Categories</span>
        </div>
        <div className="flex gap-2 flex-wrap">
          {trendingCategories.map((category) => (
            <button
              key={category}
              onClick={() => handleFilterChange('category', category)}
              className="bg-orange-50 hover:bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm transition-colors border border-orange-200"
            >
              {category}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdvancedEventSearch;