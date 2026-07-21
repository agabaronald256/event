import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import EventCard from '../components/Events/EventCard';
import EventFilters from '../components/Events/EventFilters';
import { FiChevronRight } from 'react-icons/fi';

const CategoryPage: React.FC = () => {
  const { slug } = useParams();
  const [currentPage, setCurrentPage] = useState(1);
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

  const { data: eventsData } = useQuery({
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
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const mockEventData = (event: any) => ({
    ...event,
    attendeeCount: event.soldTickets || Math.floor(Math.random() * 500) + 50,
    isPopular: Math.random() > 0.7,
    isTrending: Math.random() > 0.8,
    rating: Math.random() * 2 + 3,
    reviewCount: Math.floor(Math.random() * 100) + 10,
    organizer: {
      name: event.organizer?.firstName ? `${event.organizer.firstName} ${event.organizer.lastName}` : 'Event Organizer',
      avatar: event.organizer?.avatar
    }
  });

  const categoryName = filters.categories[0] || 'Category';

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <nav className="text-sm text-gray-600 mb-4" aria-label="Breadcrumb">
          <ol className="flex items-center">
            <li><Link to="/events" className="hover:text-gray-900">Events</Link></li>
            <li className="mx-2" aria-hidden="true"><FiChevronRight className="w-4 h-4" /></li>
            <li aria-current="page" className="text-gray-900 font-medium">{categoryName}</li>
          </ol>
        </nav>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-gray-900 mb-2">{categoryName}</h1>
        <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Event filters">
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
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-80 flex-shrink-0">
            <div className="sticky top-8">
              <EventFilters
                filters={filters as any}
                onFiltersChange={handleFiltersChange}
                isOpen={false}
                onToggle={() => {}}
                eventCounts={{
                  total: eventsData?.pagination?.total || 0,
                  filtered: eventsData?.events?.length || 0
                }}
              />
            </div>
          </div>
          <div className="flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {(viewFilter === 'all' ? eventsData?.events : viewFilter === 'trending' ? trendingCategory : upcomingCategory)?.map((event: any) => (
                <EventCard key={event._id} event={mockEventData(event)} variant="default" />
              ))}
            </div>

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
      </div>
    </div>
  );
};

export default CategoryPage;
