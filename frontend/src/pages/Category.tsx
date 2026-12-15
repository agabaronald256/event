import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import EventCard from '../components/Events/EventCard';
import EventFilters from '../components/Events/EventFilters';
import { FiChevronRight, FiFilter, FiCalendar } from 'react-icons/fi';

const CategoryPage: React.FC = () => {
  const { slug } = useParams();
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    categories: slug ? [decodeURIComponent(slug)] : [],
    locations: [],
    dateRange: { start: '', end: '' },
    priceRange: { min: 0, max: 1000000 },
    timeOfDay: [],
    eventType: [],
    sortBy: 'date'
  });

  useEffect(() => {
    if (slug) {
      setFilters((f) => ({ ...f, categories: [decodeURIComponent(slug)] }));
      setCurrentPage(1);
    }
  }, [slug]);

  const { data: eventsData, isLoading } = useQuery({
    queryKey: ['categoryEvents', { filters, currentPage }],
    queryFn: () => axios.get('/api/events', {
      params: {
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
        limit: 12
      }
    }).then(res => res.data),
    placeholderData: (previousData) => previousData
  });

  const [viewFilter, setViewFilter] = useState<'all' | 'trending' | 'upcoming'>('all');

  const { data: trendingCategory } = useQuery({
    queryKey: ['trendingCategory', filters.categories[0]],
    queryFn: () => axios.get('/api/events/trending').then(res => (
      (res.data.events || []).filter((e: any) => e.category === (filters.categories[0] || ''))
    )),
    staleTime: 5 * 60 * 1000
  });

  const { data: upcomingCategory } = useQuery({
    queryKey: ['upcomingCategory', filters.categories[0]],
    queryFn: () => axios.get('/api/events/upcoming').then(res => (
      (res.data.events || []).filter((e: any) => e.category === (filters.categories[0] || ''))
    )),
    refetchInterval: 60 * 1000
  });

  const handleFiltersChange = (newFilters: any) => {
    setFilters({ ...newFilters, categories: filters.categories });
    setCurrentPage(1);
  };

  const categoryName = filters.categories[0] || 'Category';
  const activeFilterCount = filters.locations.length + filters.timeOfDay.length + filters.eventType.length +
    Number(Boolean(filters.dateRange.start || filters.dateRange.end)) +
    Number(filters.priceRange.min > 0 || filters.priceRange.max < 1000000);

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <nav className="text-sm text-gray-600 mb-4" aria-label="Breadcrumb">
          <ol className="flex items-center">
            <li><Link to="/events" className="hover:text-gray-900">Events</Link></li>
            <li className="mx-2" aria-hidden="true"><FiChevronRight className="w-4 h-4" /></li>
            <li aria-current="page" className="text-gray-900 font-medium">{categoryName}</li>
          </ol>
        </nav>

        <div className="mb-8 border-b border-neutral-200 pb-7 sm:mb-10 sm:pb-8">
          <span className="eyebrow">Explore experiences</span>
          <h1 className="page-heading mt-2">{categoryName}</h1>
          <p className="mt-3 max-w-2xl text-neutral-600">Discover gatherings, performances, and local experiences in {categoryName.toLowerCase()}.</p>
        </div>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Event filters">
          {[
            { key: 'all', label: 'All' },
            { key: 'trending', label: 'Trending' },
            { key: 'upcoming', label: 'Upcoming' }
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setViewFilter(f.key as 'all' | 'trending' | 'upcoming')}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 ${
                viewFilter === f.key
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
              aria-pressed={viewFilter === f.key}
            >
              {f.label}
            </button>
          ))}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters(open => !open)}
            aria-expanded={showFilters}
            aria-controls="category-filters-panel"
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 ${showFilters ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400 hover:bg-neutral-50'}`}
          >
            <FiFilter aria-hidden="true" className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs ${showFilters ? 'bg-white/15 text-white' : 'bg-primary-100 text-primary-700'}`}>{activeFilterCount}</span>}
          </button>
        </div>

        {showFilters && (
          <div id="category-filters-panel" className="mb-8 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6">
            <EventFilters
              filters={filters as any}
              onFiltersChange={handleFiltersChange}
              isOpen={showFilters}
              onToggle={() => setShowFilters(false)}
              showToggle={false}
              showCategories={false}
              eventCounts={{
                total: eventsData?.pagination?.total || 0,
                filtered: eventsData?.events?.length || 0
              }}
            />
          </div>
        )}

        {(() => {
          const displayedEvents = viewFilter === 'all' ? eventsData?.events : viewFilter === 'trending' ? trendingCategory : upcomingCategory;
          const visibleEvents = displayedEvents || [];
          return isLoading ? (
            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-2" aria-label="Loading events">
              {[0, 1].map(item => <div key={item} className="overflow-hidden rounded-3xl border border-neutral-200 bg-white p-3 shadow-sm"><div className="aspect-video animate-pulse rounded-2xl bg-neutral-200" /><div className="space-y-3 p-4"><div className="h-4 w-2/3 animate-pulse rounded bg-neutral-200" /><div className="h-4 w-1/2 animate-pulse rounded bg-neutral-100" /></div></div>)}
            </div>
          ) : visibleEvents.length > 0 ? (
            <>
              <div className="mb-5 flex items-center gap-2 text-sm text-neutral-500">
                <FiCalendar aria-hidden="true" className="h-4 w-4" />
                <span><strong className="font-semibold text-neutral-800">{viewFilter === 'all' ? (eventsData?.pagination?.total || visibleEvents.length) : visibleEvents.length}</strong> {categoryName} events</span>
              </div>
              <div className={`mx-auto grid w-full gap-5 sm:gap-6 ${visibleEvents.length <= 2 ? 'max-w-4xl grid-cols-1 sm:grid-cols-2' : 'max-w-7xl grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'}`}>
                {visibleEvents.map((event: any) => <EventCard key={event._id} event={event} variant="default" />)}
              </div>
            </>
          ) : (
            <div className="mx-auto max-w-xl rounded-3xl border border-neutral-200 bg-white px-6 py-14 text-center shadow-sm sm:px-10">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500"><FiCalendar className="h-6 w-6" /></div>
              <h2 className="text-xl font-semibold text-neutral-900">No events found</h2>
              <p className="mt-2 text-sm leading-6 text-neutral-600">There aren’t any {viewFilter === 'all' ? '' : `${viewFilter} `}events in {categoryName} that match these filters.</p>
              <button type="button" onClick={() => { setViewFilter('all'); setFilters(current => ({ ...current, locations: [], dateRange: { start: '', end: '' }, priceRange: { min: 0, max: 1000000 }, timeOfDay: [], eventType: [] })); }} className="mt-6 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-700">Clear filters</button>
            </div>
          );
        })()}

            {viewFilter === 'all' && eventsData?.pagination?.pages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-12">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                          currentPage === page ? 'bg-gray-900 text-white' : 'text-gray-700 border border-gray-300 hover:bg-gray-50'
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
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
      </div>
    </div>
  );
};

export default CategoryPage;
