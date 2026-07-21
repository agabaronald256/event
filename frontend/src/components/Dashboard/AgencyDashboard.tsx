import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { 
  FiCalendar, 
  FiUsers, 
  FiDollarSign, 
  FiTrendingUp,
  FiPlus,
  FiEye,
  FiEdit,
  FiBarChart,
  FiGrid,
  FiMapPin
} from 'react-icons/fi';
import LoadingSpinner from '../UI/LoadingSpinner';
import AgencyAnalytics from '../Analytics/AgencyAnalytics';
import OrganizerEarnings from './OrganizerEarnings';
import Button from '../UI/Button';
import Card from '../UI/Card';

interface Event {
  _id: string;
  title: string;
  date: string;
  endDate?: string;
  venue: {
    name: string;
    city: string;
  };
  ticketTypes: {
    name: string;
    price: number;
    quantity: number;
    sold: number;
  }[];
  status: string;
  totalTicketsSold: number;
  totalRevenue: number;
  images: string[];
}

interface AgencyStats {
  totalEvents: number;
  activeEvents: number;
  totalTicketsSold: number;
  totalRevenue: number;
  upcomingEvents: number;
}

const AgencyDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch agency events
  const { data: events, isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ['agencyEvents'],
    queryFn: async () => {
      const response = await axios.get('/api/events', {
        params: { organizer: 'me' }
      });
      return response.data.events;
    },
  });

  // Fetch agency stats
  const { data: stats } = useQuery<AgencyStats>({
    queryKey: ['agencyStats'],
    queryFn: async () => {
      const response = await axios.get('/api/analytics/agency');
      const overview = response.data?.analytics?.overview;
      return {
        totalEvents: overview?.totalEvents || 0,
        activeEvents: overview?.activeEvents || 0,
        totalTicketsSold: overview?.totalTicketsSold || 0,
        totalRevenue: overview?.totalRevenue || 0,
        upcomingEvents: 0
      } as AgencyStats;
    }
  });

  const upcomingEvents = events?.filter(event => {
    const now = new Date();
    const end = event.endDate ? new Date(event.endDate) : undefined;
    const start = new Date(event.date);
    return end ? end >= now : start >= now;
  }) || [];

  const pastEvents = events?.filter(event => {
    const now = new Date();
    const end = event.endDate ? new Date(event.endDate) : undefined;
    const start = new Date(event.date);
    return (end ? end < now : start < now) || event.status === 'completed';
  }) || [];

  if (eventsLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header with prominent action button */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-10">
          <div>
            <h1 className="text-4xl font-bold text-neutral-900 mb-3">Organizer Dashboard</h1>
            <p className="text-lg text-neutral-600">Manage your events and track performance</p>
          </div>
          <Link to="/create-event">
            <Button variant="primary" size="lg" icon={<FiPlus className="w-5 h-5" />}>
              Create Event
            </Button>
          </Link>
        </div>

        {/* Stat Cards with icons and clear typography */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <Card variant="elevated" padding="md" hoverable>
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-xl">
                <FiCalendar className="w-6 h-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-600">Total Events</p>
                <p className="text-3xl font-bold text-neutral-900 mt-1">{stats?.totalEvents || 0}</p>
              </div>
            </div>
          </Card>

          <Card variant="elevated" padding="md" hoverable>
            <div className="flex items-center">
              <div className="p-3 bg-success-100 rounded-xl">
                <FiUsers className="w-6 h-6 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-600">Tickets Sold</p>
                <p className="text-3xl font-bold text-neutral-900 mt-1">{stats?.totalTicketsSold || 0}</p>
              </div>
            </div>
          </Card>

          <Card variant="elevated" padding="md" hoverable>
            <div className="flex items-center">
              <div className="p-3 bg-warning-100 rounded-xl">
                <FiDollarSign className="w-6 h-6 text-warning-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-600">Total Revenue</p>
                <p className="text-2xl font-bold text-neutral-900 mt-1">
                  UGX {stats?.totalRevenue?.toLocaleString() || '0'}
                </p>
              </div>
            </div>
          </Card>

          <Card variant="elevated" padding="md" hoverable>
            <div className="flex items-center">
              <div className="p-3 bg-info-100 rounded-xl">
                <FiTrendingUp className="w-6 h-6 text-info-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-600">Active Events</p>
                <p className="text-3xl font-bold text-neutral-900 mt-1">{upcomingEvents.length}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Clean tab navigation with active states */}
        <Card variant="elevated" padding="none">
          <div className="border-b border-neutral-200">
            <nav className="flex space-x-8 px-6 overflow-x-auto" role="tablist" aria-label="Dashboard sections">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'overview'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'overview'}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('upcoming')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'upcoming'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'upcoming'}
              >
                Upcoming Events ({upcomingEvents.length})
              </button>
              <button
                onClick={() => setActiveTab('past')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'past'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'past'}
              >
                Past Events ({pastEvents.length})
              </button>
              <button
                onClick={() => setActiveTab('scanner')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'scanner'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'scanner'}
              >
                Ticket Scanner
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'analytics'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'analytics'}
              >
                Analytics
              </button>
              <button
                onClick={() => setActiveTab('earnings')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'earnings'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'earnings'}
              >
                Earnings
              </button>
            </nav>
          </div>

          <div className="p-8">
            {activeTab === 'overview' && (
              <OverviewTab events={events || []} stats={stats} />
            )}

            {activeTab === 'upcoming' && (
              <EventsList events={upcomingEvents} title="Upcoming Events" />
            )}

            {activeTab === 'past' && (
              <EventsList events={pastEvents} title="Past Events" />
            )}

            {activeTab === 'scanner' && (
              <TicketScanner />
            )}

            {activeTab === 'analytics' && (
              <AgencyAnalytics />
            )}

            {activeTab === 'earnings' && (
              <OrganizerEarnings />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Overview Tab Component - Clean layout with sections for analytics, events, and actions
const OverviewTab: React.FC<{ events: Event[]; stats?: AgencyStats }> = ({ events, stats }) => {
  const recentEvents = events.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Quick Actions Section */}
      <div>
        <h3 className="text-xl font-semibold text-neutral-900 mb-5">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/create-event">
            <Button variant="primary" size="lg" fullWidth icon={<FiPlus className="w-5 h-5" />}>
              Create New Event
            </Button>
          </Link>
          <Button variant="outline" size="lg" fullWidth icon={<FiGrid className="w-5 h-5" />}>
            Scan Tickets
          </Button>
          <Button variant="outline" size="lg" fullWidth icon={<FiBarChart className="w-5 h-5" />}>
            View Analytics
          </Button>
        </div>
      </div>

      {/* Recent Events Section */}
      <div>
        <h3 className="text-xl font-semibold text-neutral-900 mb-5">Recent Events</h3>
        {recentEvents.length > 0 ? (
          <div className="space-y-4">
            {recentEvents.map((event) => (
              <Card key={event._id} variant="default" padding="md" hoverable>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center">
                      <FiCalendar className="w-7 h-7 text-primary-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-neutral-900 text-lg">{event.title}</h4>
                      <p className="text-base text-neutral-600 mt-1">
                        {new Date(event.date).toLocaleDateString('en-US', { 
                          weekday: 'short', 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        })} • {event.venue.name}
                      </p>
                      <p className="text-sm text-neutral-700 mt-1 font-medium">
                        {event.totalTicketsSold || 0} tickets sold
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/event/${event._id}`}>
                      <Button variant="primary" size="md" icon={<FiEye className="w-4 h-4" />}>
                        View
                      </Button>
                    </Link>
                    <Link to={`/edit-event/${event._id}`}>
                      <Button variant="outline" size="md" icon={<FiEdit className="w-4 h-4" />}>
                        Edit
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card variant="default" padding="lg">
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiCalendar className="w-10 h-10 text-neutral-400" />
              </div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-2">No events yet</h3>
              <p className="text-neutral-600 mb-6 text-base">Create your first event to get started!</p>
              <Link to="/create-event">
                <Button variant="primary" size="lg" icon={<FiPlus className="w-5 h-5" />}>
                  Create Event
                </Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

// Events List Component - Compact card layouts with quick action buttons
const EventsList: React.FC<{ events: Event[]; title: string }> = ({ events, title }) => {
  if (events.length === 0) {
    return (
      <Card variant="default" padding="lg">
        <div className="text-center py-8">
          <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiCalendar className="w-10 h-10 text-neutral-400" />
          </div>
          <h3 className="text-xl font-semibold text-neutral-900 mb-2">No {title.toLowerCase()}</h3>
          <p className="text-neutral-600 text-base">You don't have any {title.toLowerCase()} at the moment.</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {events.map((event) => (
        <Card key={event._id} variant="elevated" padding="md" hoverable>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-neutral-900 mb-3">{event.title}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-base text-neutral-600">
                <div className="flex items-center">
                  <FiCalendar className="w-4 h-4 mr-2 text-neutral-500" />
                  <span>{new Date(event.date).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric', 
                    year: 'numeric' 
                  })}</span>
                </div>
                <div className="flex items-center">
                  <FiMapPin className="w-4 h-4 mr-2 text-neutral-500" />
                  <span>{event.venue.name}, {event.venue.city}</span>
                </div>
                <div className="flex items-center">
                  <FiUsers className="w-4 h-4 mr-2 text-neutral-500" />
                  <span className="font-medium">{event.totalTicketsSold || 0} tickets sold</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-neutral-200">
                <span className="text-2xl font-bold text-success-600">
                  UGX {(event.totalRevenue || 0).toLocaleString()}
                </span>
                <span className="text-sm text-neutral-500 ml-2">revenue</span>
              </div>
            </div>
            <div className="flex md:flex-col gap-2">
              <Link to={`/event/${event._id}`}>
                <Button variant="primary" size="md" icon={<FiEye className="w-4 h-4" />}>
                  View
                </Button>
              </Link>
              <Link to={`/edit-event/${event._id}`}>
                <Button variant="outline" size="md" icon={<FiEdit className="w-4 h-4" />}>
                  Edit
                </Button>
              </Link>
              <Link to={`/event/${event._id}/scanner`}>
                <Button variant="ghost" size="md" icon={<FiGrid className="w-4 h-4" />}>
                  Scanner
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

// Ticket Scanner Component
const TicketScanner: React.FC = () => {
  const [selectedEvent, setSelectedEvent] = useState('');
  const [scanResult, setScanResult] = useState<any>(null);

  return (
    <div className="max-w-2xl mx-auto">
      <h3 className="text-2xl font-bold text-neutral-900 mb-8">Ticket Scanner</h3>
      
      <div className="space-y-6">
        <Card variant="default" padding="lg">
          <label className="block text-base font-medium text-neutral-700 mb-3">
            Select Event
          </label>
          <select
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
            className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg text-base transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="">Choose an event...</option>
            <option value="event1">Sample Event 1</option>
            <option value="event2">Sample Event 2</option>
          </select>
        </Card>

        <Card variant="elevated" padding="lg">
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiGrid className="w-10 h-10 text-primary-600" />
            </div>
            <h4 className="text-xl font-semibold text-neutral-900 mb-2">QR Code Scanner</h4>
            <p className="text-neutral-600 mb-6 text-base">
              Use your device camera to scan ticket QR codes
            </p>
            <Button variant="primary" size="lg">
              Start Scanner
            </Button>
          </div>
        </Card>

        {scanResult && (
          <Card variant="default" padding="md" className="bg-success-50 border-success-200">
            <h4 className="text-lg font-semibold text-success-800 mb-2">Scan Result</h4>
            <p className="text-success-700">Ticket validated successfully!</p>
          </Card>
        )}
      </div>
    </div>
  );
};



export default AgencyDashboard;
