import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { FiGrid, FiList, FiMap, FiTrendingUp, FiCalendar, FiFilter, FiMusic, FiAward, FiFeather, FiBriefcase, FiCoffee, FiHeart, FiCpu, FiBook, FiUsers, FiMoon, FiShoppingBag, FiFilm, FiGift, FiHome, FiGrid as FiGridIcon } from 'react-icons/fi';
// Removed unused LoadingSpinner import to satisfy eslint
import EventCard from '../components/Events/EventCard';
import EventFilters from '../components/Events/EventFilters';
import EventSearch from '../components/Events/EventSearch';
import Button from '../components/UI/Button';

const Events: React.FC = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('list');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  type FiltersState = {
    categories: string[];
    locations: string[];
    dateRange: { start: string; end: string };
    priceRange: { min: number; max: number };
    timeOfDay: string[];
    eventType: string[];
    sortBy: string;
  };

  const [filters, setFilters] = useState<FiltersState>({
    categories: [] as string[],
    locations: [] as string[],
    dateRange: { start: '', end: '' },
    priceRange: { min: 0, max: 1000000 },
    timeOfDay: [] as string[],
    eventType: [] as string[],
    sortBy: 'date'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [searchDate, setSearchDate] = useState('');

  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['events', { filters, searchQuery, searchLocation, searchDate, currentPage }],
    queryFn: () => axios.get('/api/events', {
      params: {
        search: searchQuery,
        location: searchLocation,
        date: searchDate,
        categories: filters.categories.join(','),
        locations: filters.locations.join(','),
        dateStart: filters.dateRange.start,
        dateEnd: filters.dateRange.end,
        priceMin: filters.priceRange.min,
        priceMax: filters.priceRange.max,
        timeOfDay: filters.timeOfDay.join(','),
        eventType: filters.eventType.join(','),
        sortBy: filters.sortBy,
        page: currentPage,
        limit: viewMode === 'grid' ? 12 : 10
      }
    }).then(res => res.data),
    placeholderData: (previousData) => previousData
  });

  const [viewFilter, setViewFilter] = useState<'all' | 'trending' | 'upcoming'>('all');

  const { data: trendingEvents } = useQuery({
    queryKey: ['trendingEvents'],
    queryFn: () => axios.get('/api/events/trending').then(res => res.data.events),
    staleTime: 5 * 60 * 1000
  });

  const { data: upcomingEvents } = useQuery({
    queryKey: ['upcomingEvents'],
    queryFn: () => axios.get('/api/events/upcoming').then(res => res.data.events),
    refetchInterval: 60 * 1000
  });

 

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, searchQuery, searchLocation, searchDate]);

  const handleSearch = (query: string, location?: string, date?: string) => {
    setSearchQuery(query);
    setSearchLocation(location || '');
    setSearchDate(date || '');
    setCurrentPage(1);
  };

  const handleFiltersChange = (newFilters: FiltersState) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const categoriesList = [
    'Music', 'Sports', 'Arts & Culture', 'Business', 'Food & Drink',
    'Health & Wellness', 'Technology', 'Education', 'Community', 'Nightlife',
    'Fashion', 'Film & Media', 'Charity', 'Religion', 'Family', 'Other'
  ];

  const categoryIconMap: Record<string, JSX.Element> = {
    'Music': <FiMusic className="w-4 h-4 mr-2" />,
    'Sports': <FiAward className="w-4 h-4 mr-2" />,
    'Arts & Culture': <FiFeather className="w-4 h-4 mr-2" />,
    'Business': <FiBriefcase className="w-4 h-4 mr-2" />,
    'Food & Drink': <FiCoffee className="w-4 h-4 mr-2" />,
    'Health & Wellness': <FiHeart className="w-4 h-4 mr-2" />,
    'Technology': <FiCpu className="w-4 h-4 mr-2" />,
    'Education': <FiBook className="w-4 h-4 mr-2" />,
    'Community': <FiUsers className="w-4 h-4 mr-2" />,
    'Nightlife': <FiMoon className="w-4 h-4 mr-2" />,
    'Fashion': <FiShoppingBag className="w-4 h-4 mr-2" />,
    'Film & Media': <FiFilm className="w-4 h-4 mr-2" />,
    'Charity': <FiGift className="w-4 h-4 mr-2" />,
    'Religion': <FiGridIcon className="w-4 h-4 mr-2" />,
    'Family': <FiHome className="w-4 h-4 mr-2" />,
    'Other': <FiGridIcon className="w-4 h-4 mr-2" />
  };

  

  const mockEventData = (event: any) => ({
    ...event,
    attendeeCount: event.soldTickets || Math.floor(Math.random() * 500) + 50,
    isPopular: Math.random() > 0.7,
    isTrending: Math.random() > 0.8,
    rating: Math.random() * 2 + 3, // 3-5 rating
    reviewCount: Math.floor(Math.random() * 100) + 10,
    organizer: {
      name: event.organizer?.firstName ? `${event.organizer.firstName} ${event.organizer.lastName}` : 'Event Organizer',
      avatar: event.organizer?.avatar
    }
  });

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-gray-900">Events</h1>
            <p className="mt-2 text-gray-600 text-sm sm:text-base">Browse upcoming experiences. Minimal layout, clear hierarchy, accessible controls.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 items-center">
            <div className="sm:col-span-2">
              <EventSearch
                onSearch={handleSearch}
                placeholder="Search events, categories, or organizers"
                showLocationFilter={true}
                showDateFilter={true}
                className="w-full"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                aria-expanded={showFilters}
                aria-controls="filters-panel"
              >
                <FiFilter className="w-4 h-4" />
                Filters
              </button>
              <div className="flex bg-gray-100 rounded-lg p-1" role="tablist" aria-label="View mode">
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 ${
                    viewMode === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-800'
                  }`}
                  aria-pressed={viewMode === 'list'}
                >
                  <FiList className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 ${
                    viewMode === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-800'
                  }`}
                  aria-pressed={viewMode === 'grid'}
                >
                  <FiGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`px-3 py-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 ${
                    viewMode === 'map' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-800'
                  }`}
                  aria-pressed={viewMode === 'map'}
                >
                  <FiMap className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          {showFilters && (
            <div id="filters-panel" className="mt-4">
              <EventFilters
                filters={filters}
                onFiltersChange={handleFiltersChange}
                isOpen={showFilters}
                onToggle={() => setShowFilters(!showFilters)}
                eventCounts={{
                  total: eventsData?.pagination?.total || 0,
                  filtered: eventsData?.events?.length || 0
                }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Event filters">
            {[
              { key: 'all', label: 'All' },
              { key: 'trending', label: 'Trending' },
              { key: 'upcoming', label: 'Upcoming' }
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setViewFilter(f.key as 'all' | 'trending' | 'upcoming')}
                className={`px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${
                  viewFilter === f.key
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
                aria-pressed={viewFilter === f.key}
              >
                {f.key === 'trending' && <FiTrendingUp className="w-4 h-4 inline-block mr-1" />}
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Browse by Category</h2>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categoriesList.map((cat) => (
              <Link
                key={cat}
                to={`/events/category/${encodeURIComponent(cat)}`}
                className={"px-3 py-1.5 rounded-full border text-sm font-medium whitespace-nowrap transition-colors bg-white text-gray-700 border-gray-300 hover:bg-gray-50"}
              >
                <span className="inline-flex items-center"><span>{categoryIconMap[cat]}</span>{cat}</span>
              </Link>
            ))}
          </div>
      </div>
    </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar with Filters */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="sticky top-8">
              <EventFilters
                filters={filters}
                onFiltersChange={handleFiltersChange}
                isOpen={showFilters}
                onToggle={() => setShowFilters(!showFilters)}
                eventCounts={{
                  total: eventsData?.pagination?.total || 0,
                  filtered: eventsData?.events?.length || 0
                }}
              />
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-1">
                  {searchQuery ? `Search Results` : viewFilter === 'all' ? 'All Events' : viewFilter === 'trending' ? 'Trending Events' : 'Upcoming Events'}
                </h2>
                <p className="text-gray-600">
                  {(viewFilter === 'all' ? (eventsData?.pagination?.total || 0) : (viewFilter === 'trending' ? (trendingEvents?.length || 0) : (upcomingEvents?.length || 0)))} events found
                  {searchQuery && ` for "${searchQuery}"`}
                </p>
              </div>

              {/* View Mode Toggle */}
            <div className="flex items-center gap-2">
              <div className="hidden md:block">
                <label className="sr-only" htmlFor="sort-by">Sort By</label>
                <select
                  id="sort-by"
                  value={filters.sortBy}
                  onChange={(e) => handleFiltersChange({ ...filters, sortBy: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="date">Date</option>
                  <option value="popularity">Popularity</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="distance">Distance</option>
                  <option value="newest">Newest First</option>
                </select>
              </div>
              <div className="flex bg-gray-100 rounded-lg p-1" role="tablist" aria-label="View mode">
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 ${
                    viewMode === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-800'
                  }`}
                  aria-pressed={viewMode === 'list'}
                >
                  <FiList className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 ${
                    viewMode === 'grid' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-800'
                  }`}
                  aria-pressed={viewMode === 'grid'}
                >
                  <FiGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`px-3 py-2 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 ${
                    viewMode === 'map' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-800'
                  }`}
                  aria-pressed={viewMode === 'map'}
                >
                  <FiMap className="w-4 h-4" />
                </button>
              </div>
            </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: viewMode === 'grid' ? 6 : 3 }).map((_, i) => (
                  <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-4">
                    <div className="h-40 bg-gray-200 rounded mb-4" />
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <>
                {/* Events Display */}
                {(() => { const displayEvents = viewFilter === 'all' ? eventsData?.events : viewFilter === 'trending' ? trendingEvents : upcomingEvents; return !displayEvents || displayEvents.length === 0; })() ? (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                      <FiCalendar className="w-12 h-12 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No events found</h3>
                    <p className="text-gray-500 mb-6">
                      Try adjusting your search or filters to find what you're looking for.
                    </p>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchLocation('');
                        setSearchDate('');
                        setFilters({
                          categories: [],
                          locations: [],
                          dateRange: { start: '', end: '' },
                          priceRange: { min: 0, max: 1000000 },
                          timeOfDay: [],
                          eventType: [],
                          sortBy: 'date'
                        });
                      }}
                    >
                      Clear all filters
                    </Button>
                  </div>
                ) : (
                  <>
                    {/* Events Grid/List */}
                    {viewMode === 'grid' ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {(() => { const displayEvents = viewFilter === 'all' ? eventsData?.events : viewFilter === 'trending' ? trendingEvents : upcomingEvents; return displayEvents || []; })().map((event: any) => (
                          <EventCard
                            key={event._id}
                            event={mockEventData(event)}
                            variant="default"
                          />
                        ))}
                      </div>
                    ) : viewMode === 'list' ? (
                      <div className="space-y-6">
                        {(() => { const displayEvents = viewFilter === 'all' ? eventsData?.events : viewFilter === 'trending' ? trendingEvents : upcomingEvents; return displayEvents || []; })().map((event: any) => (
                          <EventCard
                            key={event._id}
                            event={mockEventData(event)}
                            variant="compact"
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-lg border border-gray-200 p-8 text-center">
                        <FiMap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Map View</h3>
                        <p className="text-gray-600">Map view coming soon! Switch to list or grid view to browse events.</p>
                      </div>
                    )}

                    {viewFilter === 'all' && eventsData?.pagination?.pages > 1 && (
                      <div className="flex justify-center items-center gap-2 mt-12">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                          disabled={currentPage === 1}
                          className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                        >
                          Previous
                        </button>
                        
                        <div className="flex gap-1">
                          {Array.from({ length: Math.min(7, eventsData.pagination?.pages || 1) }, (_, i) => {
                            let page: number;
                            const totalPages = eventsData.pagination?.pages || 1;
                            if (totalPages <= 7) {
                              page = i + 1;
                            } else if (currentPage <= 4) {
                              page = i + 1;
                            } else if (currentPage >= totalPages - 3) {
                              page = totalPages - 6 + i;
                            } else {
                              page = currentPage - 3 + i;
                            }
                            
                            return (
                              <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 ${
                                  currentPage === page
                                    ? 'bg-gray-900 text-white'
                                    : 'text-gray-700 border border-gray-300 hover:bg-gray-50'
                                }`}
                              >
                                {page}
                              </button>
                            );
                          })}
                        </div>
                        
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(prev + 1, eventsData.pagination?.pages || 1))}
                          disabled={currentPage === (eventsData.pagination?.pages || 1)}
                          className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Events;
