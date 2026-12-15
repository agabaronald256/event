import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { 
  FiCalendar, 
  FiMapPin, 
  FiGrid, 
  FiHeart,
  FiTrendingUp,
  FiStar,
  FiDownload,
  FiShare2,
  FiEye,
  FiSearch
} from 'react-icons/fi';
import LoadingSpinner from '../UI/LoadingSpinner';
import UserAnalytics from '../Analytics/UserAnalytics';
import Button from '../UI/Button';
import Card from '../UI/Card';
import Input from '../UI/Input';
import { formatUsingSelectedCurrency } from '../../utils/format';
import { useSelectedCurrency } from '../../hooks/useSelectedCurrency';

interface Ticket {
  _id: string;
  event: {
    _id: string;
    title: string;
    date: string;
    venue: {
      name: string;
      city: string;
    };
    images: string[];
  };
  ticketType: string;
  quantity: number;
  totalPrice: number;
  status: string;
  qrCode: string;
  ticketNumber: string;
  createdAt: string;
}

interface UserStats {
  totalTickets: number;
  upcomingEvents: number;
  pastEvents: number;
  totalSpent: number;
}

const UserDashboard: React.FC = () => {
  const currency = useSelectedCurrency();
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch user tickets
  const { data: tickets, isLoading: ticketsLoading } = useQuery<Ticket[]>({
    queryKey: ['userTickets'],
    queryFn: async () => {
      const response = await axios.get('/api/tickets/my-tickets');
      return response.data.tickets;
    },
  });

  // Fetch user stats
  const { data: stats } = useQuery<UserStats>({
    queryKey: ['userStats'],
    queryFn: async () => {
      const response = await axios.get('/api/analytics/user');
      const overview = response.data?.analytics?.overview;
      return {
        totalTickets: overview?.totalTickets || 0,
        upcomingEvents: overview?.upcomingEvents || 0,
        pastEvents: overview?.pastEvents || 0,
        totalSpent: overview?.totalSpent || 0
      } as UserStats;
    }
  });

  // Sort tickets chronologically (upcoming events first, then by date)
  const upcomingTickets = tickets?.filter(ticket => 
    new Date(ticket.event.date) > new Date()
  ).sort((a, b) => new Date(a.event.date).getTime() - new Date(b.event.date).getTime()) || [];

  const pastTickets = tickets?.filter(ticket => 
    new Date(ticket.event.date) <= new Date()
  ).sort((a, b) => new Date(b.event.date).getTime() - new Date(a.event.date).getTime()) || [];

  if (ticketsLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcoming Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-neutral-900 mb-3">Welcome back! 👋</h1>
          <p className="text-lg text-neutral-600">Manage your tickets and discover amazing events</p>
        </div>

        {/* Stats Cards - Using Card component */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <Card variant="elevated" padding="md" hoverable>
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-xl">
                <FiGrid className="w-6 h-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-600">Total Tickets</p>
                <p className="text-3xl font-bold text-neutral-900 mt-1">{stats?.totalTickets || 0}</p>
              </div>
            </div>
          </Card>

          <Card variant="elevated" padding="md" hoverable>
            <div className="flex items-center">
              <div className="p-3 bg-success-100 rounded-xl">
                <FiCalendar className="w-6 h-6 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-600">Upcoming Events</p>
                <p className="text-3xl font-bold text-neutral-900 mt-1">{upcomingTickets.length}</p>
              </div>
            </div>
          </Card>

          <Card variant="elevated" padding="md" hoverable>
            <div className="flex items-center">
              <div className="p-3 bg-neutral-100 rounded-xl">
                <FiTrendingUp className="w-6 h-6 text-neutral-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-600">Past Events</p>
                <p className="text-3xl font-bold text-neutral-900 mt-1">{pastTickets.length}</p>
              </div>
            </div>
          </Card>

          <Card variant="elevated" padding="md" hoverable>
            <div className="flex items-center">
              <div className="p-3 bg-warning-100 rounded-xl">
                <FiStar className="w-6 h-6 text-warning-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-neutral-600">Total Spent</p>
                <p className="text-2xl font-bold text-neutral-900 mt-1">
                  {formatUsingSelectedCurrency(stats?.totalSpent || 0, {}, currency)}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Navigation Tabs - Using Card component */}
        <Card variant="elevated" padding="none">
          <div className="border-b border-neutral-200">
            <nav className="flex space-x-8 px-6" role="tablist" aria-label="Dashboard sections">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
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
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'upcoming'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'upcoming'}
              >
                Upcoming Events ({upcomingTickets.length})
              </button>
              <button
                onClick={() => setActiveTab('past')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'past'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'past'}
              >
                Past Events ({pastTickets.length})
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'analytics'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'analytics'}
              >
                Analytics
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'profile'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'profile'}
              >
                Profile Settings
              </button>
            </nav>
          </div>

          <div className="p-8">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Quick Actions - Prominent action buttons */}
                <div>
                  <h3 className="text-xl font-semibold text-neutral-900 mb-5">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Link to="/events">
                      <Button variant="primary" size="lg" fullWidth icon={<FiSearch className="w-5 h-5" />}>
                        Browse Events
                      </Button>
                    </Link>
                    <Link to="/my-tickets">
                      <Button variant="outline" size="lg" fullWidth icon={<FiGrid className="w-5 h-5" />}>
                        View All Tickets
                      </Button>
                    </Link>
                    <Button variant="outline" size="lg" fullWidth icon={<FiHeart className="w-5 h-5" />}>
                      Saved Events
                    </Button>
                  </div>
                </div>

                {/* Recent Tickets */}
                <div>
                  <h3 className="text-xl font-semibold text-neutral-900 mb-5">Recent Tickets</h3>
                  {tickets && tickets.length > 0 ? (
                    <div className="space-y-4">
                      {tickets.slice(0, 3).map((ticket) => (
                        <Card key={ticket._id} variant="default" padding="md" hoverable>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center">
                                <FiCalendar className="w-7 h-7 text-primary-600" />
                              </div>
                              <div>
                                <h4 className="font-semibold text-neutral-900 text-lg">{ticket.event.title}</h4>
                                <p className="text-base text-neutral-600 mt-1">
                                  {new Date(ticket.event.date).toLocaleDateString('en-US', { 
                                    weekday: 'short', 
                                    year: 'numeric', 
                                    month: 'short', 
                                    day: 'numeric' 
                                  })} • {ticket.event.venue.name}
                                </p>
                              </div>
                            </div>
                            <Link to={`/ticket/${ticket._id}`}>
                              <Button variant="primary" size="md" icon={<FiEye className="w-4 h-4" />}>
                                View Ticket
                              </Button>
                            </Link>
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card variant="default" padding="lg">
                      <div className="text-center py-8">
                        <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <FiGrid className="w-10 h-10 text-neutral-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-neutral-900 mb-2">No tickets yet</h3>
                        <p className="text-neutral-600 mb-6 text-base">Start exploring events and get your first ticket!</p>
                        <Link to="/events">
                          <Button variant="primary" size="lg" icon={<FiSearch className="w-5 h-5" />}>
                            Browse Events
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'upcoming' && (
              <TicketsList tickets={upcomingTickets} title="Upcoming Events" />
            )}

            {activeTab === 'past' && (
              <TicketsList tickets={pastTickets} title="Past Events" />
            )}

            {activeTab === 'analytics' && (
              <UserAnalytics />
            )}

            {activeTab === 'profile' && (
              <ProfileSettings />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

// Tickets List Component - Visually appealing ticket cards with QR codes
const TicketsList: React.FC<{ tickets: Ticket[]; title: string }> = ({ tickets, title }) => {
  const currency = useSelectedCurrency();
  if (tickets.length === 0) {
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {tickets.map((ticket) => (
        <Card key={ticket._id} variant="elevated" padding="none" hoverable>
          <div className="flex flex-col md:flex-row">
            {/* Event Image */}
            <div className="md:w-1/3 h-48 md:h-auto relative overflow-hidden rounded-t-xl md:rounded-l-xl md:rounded-tr-none">
              {ticket.event.images && ticket.event.images.length > 0 ? (
                <img 
                  src={ticket.event.images[0]} 
                  alt={ticket.event.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                  <FiCalendar className="w-12 h-12 text-white" />
                </div>
              )}
            </div>

            {/* Ticket Details */}
            <div className="flex-1 p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-neutral-900 mb-3">{ticket.event.title}</h3>
                  <div className="space-y-2 text-base text-neutral-600">
                    <div className="flex items-center">
                      <FiCalendar className="w-4 h-4 mr-2 text-neutral-500" />
                      <span>{new Date(ticket.event.date).toLocaleDateString('en-US', { 
                        weekday: 'short', 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}</span>
                    </div>
                    <div className="flex items-center">
                      <FiMapPin className="w-4 h-4 mr-2 text-neutral-500" />
                      <span>{ticket.event.venue.name}, {ticket.event.venue.city}</span>
                    </div>
                    <div className="flex items-center">
                      <FiGrid className="w-4 h-4 mr-2 text-neutral-500" />
                      <span className="font-medium">{ticket.ticketType}</span>
                      <span className="mx-2">•</span>
                      <span>Qty: {ticket.quantity}</span>
                    </div>
                  </div>
                </div>

                {/* QR Code Placeholder */}
                {ticket.qrCode && (
                  <div className="ml-4 p-2 bg-white border-2 border-neutral-200 rounded-lg">
                    <img 
                      src={ticket.qrCode} 
                      alt="QR Code"
                      className="w-16 h-16"
                    />
                  </div>
                )}
              </div>

              {/* Price and Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-neutral-200">
                <div>
                  <p className="text-sm text-neutral-600 mb-1">Total Price</p>
                  <p className="text-2xl font-bold text-neutral-900">
                    {formatUsingSelectedCurrency(ticket.totalPrice, {}, currency)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link to={`/ticket/${ticket._id}`}>
                    <Button variant="primary" size="md" icon={<FiEye className="w-4 h-4" />}>
                      View
                    </Button>
                  </Link>
                  <Button variant="outline" size="md" icon={<FiDownload className="w-4 h-4" />}>
                    Download
                  </Button>
                  <Button variant="ghost" size="md" icon={<FiShare2 className="w-4 h-4" />}>
                    Share
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

// Profile Settings Component - Using design system components
const ProfileSettings: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle profile update
    console.log('Profile update:', formData);
  };

  return (
    <div className="max-w-3xl">
      <h3 className="text-2xl font-bold text-neutral-900 mb-8">Profile Settings</h3>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        <Card variant="default" padding="lg">
          <h4 className="text-lg font-semibold text-neutral-900 mb-6">Personal Information</h4>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="First Name"
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="Enter your first name"
              />
              <Input
                label="Last Name"
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="Enter your last name"
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="your.email@example.com"
            />

            <Input
              label="Phone Number"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+256 700 000 000"
            />
          </div>
        </Card>

        <Card variant="default" padding="lg">
          <h4 className="text-lg font-semibold text-neutral-900 mb-6">Change Password</h4>
          <div className="space-y-6">
            <Input
              label="Current Password"
              type="password"
              value={formData.currentPassword}
              onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
              placeholder="Enter current password"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="New Password"
                type="password"
                value={formData.newPassword}
                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                placeholder="Enter new password"
              />
              <Input
                label="Confirm New Password"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="Confirm new password"
              />
            </div>
          </div>
        </Card>

        <div className="flex gap-4">
          <Button type="submit" variant="primary" size="lg">
            Save Changes
          </Button>
          <Button type="button" variant="secondary" size="lg">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default UserDashboard;
