import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit, FiEye, FiTrash2, FiCalendar, FiMapPin, FiUsers, FiDollarSign, FiMoreVertical } from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const ManageEvents: React.FC = () => {
  const [filter, setFilter] = useState('all');

  const { data: eventsData, isLoading, refetch } = useQuery({
    queryKey: ['myEvents', filter],
    queryFn: async () => {
      const response = await axios.get('/api/events', {
        params: { organizer: 'me', status: filter === 'all' ? undefined : filter }
      });
      return response.data;
    }
  });

  const handleStatusUpdate = async (eventId: string, newStatus: string) => {
    try {
      const response = await axios.put(`/api/events/${eventId}/status`, {
        status: newStatus
      });
      
      if (response.data.success) {
        toast.success(`Event status updated to ${newStatus}`);
        refetch(); // Refresh the events list
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update status';
      toast.error(message);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      try {
        const response = await axios.delete(`/api/events/${eventId}`);
        
        if (response.data.success) {
          toast.success('Event deleted successfully');
          refetch(); // Refresh the events list
        }
      } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to delete event';
        toast.error(message);
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'published': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX'
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Events</h1>
            <p className="text-gray-600">Create, edit, and manage your events</p>
          </div>
          <Link
            to="/create-event"
            className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center mt-4 sm:mt-0"
          >
            <FiPlus className="w-4 h-4 mr-2" />
            Create Event
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {['all', 'draft', 'published', 'cancelled', 'completed'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === status
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Events List */}
        {eventsData?.events?.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <FiCalendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all' 
                ? "You haven't created any events yet. Get started by creating your first event!"
                : `No ${filter} events found. Try changing the filter or create a new event.`
              }
            </p>
            <Link to="/create-event" className="btn-primary">
              Create Your First Event
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {eventsData?.events?.map((event: any) => (
              <div key={event._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    {/* Event Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">{event.title}</h3>
                        
                        {/* Status Dropdown */}
                        <select
                          value={event.status}
                          onChange={(e) => handleStatusUpdate(event._id, e.target.value)}
                          className={`px-2 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${getStatusColor(event.status)}`}
                        >
                          <option value="draft">Draft</option>
                          <option value="published">Published</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="completed">Completed</option>
                        </select>
                        
                        {!event.isApproved && event.status === 'published' && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            Pending Approval
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div className="flex items-center text-gray-600">
                          <FiCalendar className="w-4 h-4 mr-2" />
                          <span className="text-sm">{formatDate(event.date)}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <FiMapPin className="w-4 h-4 mr-2" />
                          <span className="text-sm">{event.venue.city}, {event.venue.state}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <FiUsers className="w-4 h-4 mr-2" />
                          <span className="text-sm">{event.soldTickets}/{event.totalTickets} sold</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <FiDollarSign className="w-4 h-4 mr-2" />
                          <span className="text-sm">{formatCurrency(event.revenue || 0)}</span>
                        </div>
                      </div>

                      <p className="text-gray-600 text-sm line-clamp-2">{event.description}</p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-4 lg:mt-0 lg:ml-6">
                      <Link
                        to={`/events/${event._id}`}
                        className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        title="View Event"
                      >
                        <FiEye className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/events/${event._id}/edit`}
                        className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit Event"
                      >
                        <FiEdit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDeleteEvent(event._id)}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Event"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Ticket Types Summary */}
                  {event.ticketTypes && event.ticketTypes.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Ticket Types:</h4>
                      <div className="flex flex-wrap gap-2">
                        {event.ticketTypes.map((ticket: any, index: number) => (
                          <div
                            key={index}
                            className="bg-gray-50 px-3 py-1 rounded-full text-xs"
                          >
                            <span className="font-medium">{ticket.name}</span>
                            <span className="text-gray-600 ml-1">
                              {formatCurrency(ticket.price)} • {ticket.sold}/{ticket.quantity}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageEvents;