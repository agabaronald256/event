import React, { useState, useRef, useEffect } from 'react';
import { FiSearch, FiMapPin, FiCalendar, FiX, FiTrendingUp } from 'react-icons/fi';
import { useDebounce } from '../../hooks/useDebounce';
import axios from 'axios';

interface SearchSuggestion {
  type: 'event' | 'location' | 'category' | 'organizer';
  title: string;
  subtitle?: string;
  image?: string;
  id: string;
}

interface EventSearchProps {
  onSearch: (query: string, location?: string, date?: string) => void;
  placeholder?: string;
  showLocationFilter?: boolean;
  showDateFilter?: boolean;
  className?: string;
}

const EventSearch: React.FC<EventSearchProps> = ({
  onSearch,
  placeholder = "Search events, categories, or organizers",
  showLocationFilter = true,
  showDateFilter = true,
  className = ""
}) => {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const trendingSearches: string[] = [
    'Music concerts',
    'Tech meetups',
    'Food festivals',
    'Business conferences',
    'Art exhibitions'
  ];

  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Debounce the query to reduce API calls
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch suggestions when debounced query changes
  useEffect(() => {
    if (debouncedQuery.length > 2) {
      setIsLoading(true);
      axios.get('/api/events', { params: { search: debouncedQuery, limit: 5 } })
        .then(res => {
          const events = res.data.events || [];
          const mapped: SearchSuggestion[] = events.map((e: any) => ({
            type: 'event' as const,
            title: e.title,
            subtitle: [e.location?.city || e.venue?.city || e.location, e.date ? new Date(e.date).toLocaleDateString() : ''].filter(Boolean).join(' • ') || undefined,
            image: e.featuredImage || e.images?.[0],
            id: e._id || e.id
          }));
          setSuggestions(mapped);
          setIsLoading(false);
          setShowSuggestions(mapped.length > 0);
        })
        .catch(() => {
          setSuggestions([]);
          setIsLoading(false);
        });
    } else {
      setSuggestions([]);
      setIsLoading(false);
      setShowSuggestions(false);
    }
  }, [debouncedQuery]);

  const handleInputChange = (value: string) => {
    setQuery(value);
    setShowSuggestions(value.trim().length > 0);
    // Show loading state immediately for better UX
    if (value.length > 2) {
      setIsLoading(true);
    }
  };

  const handleSearch = () => {
    if (query.trim() || location || date) {
      // Save to recent searches
      if (query.trim()) {
        const updated = [query.trim(), ...recentSearches.filter(s => s !== query.trim())].slice(0, 5);
        setRecentSearches(updated);
        localStorage.setItem('recentSearches', JSON.stringify(updated));
      }
      
      onSearch(query, location, date);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.title);
    setShowSuggestions(false);
    onSearch(suggestion.title, location, date);
  };

  const handleRecentSearchClick = (search: string) => {
    setQuery(search);
    onSearch(search, location, date);
    setShowSuggestions(false);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'event': return '🎉';
      case 'location': return '📍';
      case 'category': return '🏷️';
      case 'organizer': return '👥';
      default: return '🔍';
    }
  };

  return (
    <div ref={searchRef} className={`relative ${showSuggestions ? 'z-40' : ''} ${className}`}>
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
        {/* Main Search Row */}
        <div className="flex items-center">
          {/* Search Input */}
          <div className="flex-1 relative">
            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyPress={handleKeyPress}
              onFocus={() => query.trim() && setShowSuggestions(true)}
              aria-expanded={showSuggestions}
              aria-controls="event-search-suggestions"
              placeholder={placeholder}
              className="w-full pl-12 pr-4 py-4 text-lg border-0 focus:outline-none placeholder-gray-500"
            />
            {query && (
              <button
                onClick={() => {
                  setQuery('');
                  setSuggestions([]);
                  setShowSuggestions(false);
                  inputRef.current?.focus();
                }}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <FiX className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Location Filter */}
          {showLocationFilter && (
            <div className="border-l border-gray-200 px-4">
              <div className="flex items-center">
                <FiMapPin className="text-gray-400 w-4 h-4 mr-2" />
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="border-0 focus:outline-none text-gray-700 bg-transparent"
                >
                  <option value="">All locations</option>
                  <option value="kampala">Kampala</option>
                  <option value="entebbe">Entebbe</option>
                  <option value="jinja">Jinja</option>
                  <option value="mbarara">Mbarara</option>
                  <option value="gulu">Gulu</option>
                </select>
              </div>
            </div>
          )}

          {/* Date Filter */}
          {showDateFilter && (
            <div className="border-l border-gray-200 px-4">
              <div className="flex items-center">
                <FiCalendar className="text-gray-400 w-4 h-4 mr-2" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="border-0 focus:outline-none text-gray-700 bg-transparent"
                />
              </div>
            </div>
          )}

          {/* Search Button */}
          <button
            onClick={handleSearch}
            className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 font-semibold transition-colors"
          >
            Search
          </button>
        </div>
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && (isLoading || suggestions.length > 0 || (!query.trim() && recentSearches.length > 0)) && (
        <div id="event-search-suggestions" role="listbox" className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-xl mt-2 z-50 max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="p-4 text-center text-gray-500">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-600 mx-auto"></div>
              <span className="mt-2 block">Searching...</span>
            </div>
          ) : (
            <>
              {/* Search Suggestions */}
              {suggestions.length > 0 && (
                <div className="border-b border-gray-100">
                  <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Suggestions
                  </div>
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion.id}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center transition-colors"
                    >
                      {suggestion.image ? (
                        <img
                          src={suggestion.image}
                          alt={suggestion.title}
                          className="w-10 h-10 rounded-lg object-cover mr-3"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-lg">{getSuggestionIcon(suggestion.type)}</span>
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-gray-900">{suggestion.title}</div>
                        {suggestion.subtitle && (
                          <div className="text-sm text-gray-500">{suggestion.subtitle}</div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Recent Searches */}
              {recentSearches.length > 0 && query.length === 0 && (
                <div className="border-b border-gray-100">
                  <div className="px-4 py-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Recent Searches
                    </span>
                    <button
                      onClick={clearRecentSearches}
                      className="text-xs text-orange-600 hover:text-orange-700"
                    >
                      Clear
                    </button>
                  </div>
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => handleRecentSearchClick(search)}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center transition-colors"
                    >
                      <FiSearch className="w-4 h-4 text-gray-400 mr-3" />
                      <span className="text-gray-700">{search}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Trending Searches */}
              {query.length === 0 && (
                <div>
                  <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide flex items-center">
                    <FiTrendingUp className="w-3 h-3 mr-1" />
                    Trending
                  </div>
                  {trendingSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => handleRecentSearchClick(search)}
                      className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center transition-colors"
                    >
                      <FiTrendingUp className="w-4 h-4 text-orange-500 mr-3" />
                      <span className="text-gray-700">{search}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* No Results */}
              {suggestions.length === 0 && query.length > 2 && !isLoading && (
                <div className="p-4 text-center text-gray-500">
                  <div className="text-lg mb-2">🔍</div>
                  <div>No suggestions found for "{query}"</div>
                  <div className="text-sm mt-1">Try searching for events, locations, or categories</div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default EventSearch;
