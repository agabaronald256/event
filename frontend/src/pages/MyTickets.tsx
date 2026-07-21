import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiCalendar, FiMapPin, FiClock, FiDownload, FiShare2, FiGrid, FiFilter, FiSearch } from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { formatUsingSelectedCurrency } from '../utils/format';

const MyTickets: React.FC = () => {
  const [filter, setFilter] = useState('all'); // all, upcoming, past
  const [searchTerm, setSearchTerm] = useState('');

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['userTickets'],
    queryFn: () => axios.get('/api/user/tickets').then(res => res.data.tickets)
  });

  const filteredTickets = tickets?.filter((ticket: any) => {
    const eventDate = new Date(ticket.event.date);
    const now = new Date();

    // Filter by time
    let timeMatch = true;
    if (filter === 'upcoming') {
      timeMatch = eventDate >= now;
    } else if (filter === 'past') {
      timeMatch = eventDate < now;
    }

    // Filter by search term
    const searchMatch = !searchTerm ||
      ticket.event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.event.venue.city.toLowerCase().includes(searchTerm.toLowerCase());

    return timeMatch && searchMatch;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Tickets</h1>
          <p className="text-gray-600">Manage your event tickets and access QR codes</p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${filter === 'all'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('upcoming')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${filter === 'upcoming'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                Upcoming
              </button>
              <button
                onClick={() => setFilter('past')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${filter === 'past'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                Past
              </button>
            </div>
          </div>
        </div>

        {/* Tickets List */}
        {filteredTickets && filteredTickets.length > 0 ? (
          <div className="space-y-6">
            {filteredTickets.map((ticket: any, index: number) => {
              const eventDate = new Date(ticket.event.date);
              const isUpcoming = eventDate >= new Date();

              return (
                <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="p-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                      {/* Event Image */}
                      <div className="lg:w-48 h-32 lg:h-auto bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center flex-shrink-0 relative">
                        <div className="absolute top-2 left-2">
                          <div className="bg-white rounded-md px-2 py-1 text-xs font-semibold text-gray-900">
                            {eventDate.toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })}
                          </div>
                        </div>
                        <div className="absolute bottom-2 left-2">
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${isUpcoming
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                            }`}>
                            {isUpcoming ? 'Upcoming' : 'Past Event'}
                          </span>
                        </div>
                      </div>

                      {/* Event Details */}
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                              {ticket.event.title}
                            </h3>
                            <div className="space-y-1 text-sm text-gray-600">
                              <div className="flex items-center">
                                <FiCalendar className="w-4 h-4 mr-2" />
                                <span>{eventDate.toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}</span>
                              </div>
                              <div className="flex items-center">
                                <FiClock className="w-4 h-4 mr-2" />
                                <span>{eventDate.toLocaleTimeString('en-US', {
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  hour12: true
                                })}</span>
                              </div>
                              <div className="flex items-center">
                                <FiMapPin className="w-4 h-4 mr-2" />
                                <span>{ticket.event.venue.name}, {ticket.event.venue.city}</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="text-sm text-gray-500 mb-1">Order #{ticket.orderId}</div>
                            <div className="font-semibold text-gray-900">
                              {ticket.quantity} ticket{ticket.quantity > 1 ? 's' : ''}
                            </div>
                            <div className="text-sm text-gray-600">
                              {ticket.ticketType}
                            </div>
                            <div className="text-sm font-medium text-green-600 mt-1">
                              {formatUsingSelectedCurrency(ticket.totalPrice)}
                            </div>
                          </div>
                        </div>

                        {/* Ticket Actions */}
                        <div className="flex flex-wrap gap-3">
                          <button className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                            <FiGrid className="w-4 h-4" />
                            View QR Code
                          </button>

                          <button className="flex items-center gap-2 border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg font-medium transition-colors">
                            <FiDownload className="w-4 h-4" />
                            Download
                          </button>

                          <button className="flex items-center gap-2 border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg font-medium transition-colors">
                            <FiShare2 className="w-4 h-4" />
                            Share
                          </button>

                          <Link
                            to={`/events/${ticket.event._id}`}
                            className="flex items-center gap-2 text-orange-600 hover:text-orange-700 px-4 py-2 rounded-lg font-medium transition-colors"
                          >
                            View Event
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* QR Code Section (expandable) */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {Array.from({ length: ticket.quantity }, (_, i) => (
                          <div key={i} className="text-center p-4 bg-gray-50 rounded-lg">
                            <div className="w-24 h-24 bg-white border-2 border-gray-300 rounded-lg mx-auto mb-2 flex items-center justify-center">
                              <div className="w-16 h-16 bg-gray-200 rounded"></div>
                            </div>
                            <div className="text-xs text-gray-600">
                              Ticket #{i + 1}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              ID: {ticket._id}-{i + 1}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <FiCalendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchTerm || filter !== 'all' ? 'No tickets found' : 'No tickets yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || filter !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : "You haven't purchased any tickets yet. Discover amazing events happening near you!"
              }
            </p>
            {!searchTerm && filter === 'all' && (
              <Link
                to="/events"
                className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Browse Events
              </Link>
            )}
          </div>
        )}

        {/* Help Section */}
        <div className="mt-12 bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">Need help with your tickets?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div>
              <h4 className="font-medium mb-2">At the event:</h4>
              <ul className="space-y-1">
                <li>• Show your QR code at the entrance</li>
                <li>• Have a backup screenshot ready</li>
                <li>• Bring a valid ID for verification</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Having issues?</h4>
              <ul className="space-y-1">
                <li>• Check your email for ticket confirmation</li>
                <li>• Contact event organizer directly</li>
                <li>• Reach out to our support team</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyTickets;
