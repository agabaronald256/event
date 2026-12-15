import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { FiCheck, FiCalendar, FiMapPin, FiClock, FiDownload, FiMail, FiShare2, FiInfo } from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { formatUsingSelectedCurrency, formatCurrency, convertFromUGX } from '../utils/format';
import { useSelectedCurrency } from '../hooks/useSelectedCurrency';

const PurchaseSuccess: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const selectedCurrency = useSelectedCurrency();
  
  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => axios.get(`/api/orders/${orderId}`).then(res => res.data.order),
    enabled: !!orderId
  });

  const handleDownloadAll = async () => {
    try {
      const ticketsRes = await axios.get('/api/user/tickets');
      const tickets = ticketsRes.data?.tickets || [];
      const orderTickets = tickets.filter((t: any) => t.orderId === order._id);
      for (const t of orderTickets) {
        const resp = await axios.get(`/api/tickets/${t._id}/download?format=pdf`, {
          responseType: 'blob'
        });
        const blob = new Blob([resp.data]);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ticket-${t.ticketNumber}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Bulk download failed:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Not Found</h2>
          <Link to="/events" className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-semibold">
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  const eventDate = new Date(order.event.date);
  // Calculate fee breakdown
  const calculateFees = () => {
    const subtotal = order.subtotal || 0;
    const platformFee = Math.round(subtotal * 0.035); // 3.5% platform commission
    const processingFee = Math.round(subtotal * 0.029); // 2.9% payment processing fee
    return { platformFee, processingFee };
  };

  const { platformFee, processingFee } = calculateFees();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiCheck className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Order confirmed!
          </h1>
          <p className="text-lg text-gray-600">
            Your tickets have been sent to {order.customerInfo.email}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Event Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Event details</h2>
              
              <div className="flex items-start space-x-4">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <div className="text-center text-white">
                    <div className="text-xs font-semibold uppercase">
                      {eventDate.toLocaleDateString('en-US', { month: 'short' })}
                    </div>
                    <div className="text-lg font-bold">
                      {eventDate.getDate()}
                    </div>
                  </div>
                </div>
                
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {order.event.title}
                  </h3>
                  
                  <div className="space-y-2 text-sm text-gray-600">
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
                      <span>{order.event.venue.name}, {order.event.venue.city}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tickets */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Your tickets</h2>
              
              <div className="space-y-4">
                {order.tickets.map((ticket: any, index: number) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-medium text-gray-900">{ticket.ticketType}</h3>
                        <p className="text-sm text-gray-600">Quantity: {ticket.quantity}</p>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900">
                          {formatUsingSelectedCurrency(ticket.price * ticket.quantity)}
                        </div>
                      </div>
                    </div>
                    
                    {/* QR Code Placeholder */}
                    <div className="flex items-center justify-center h-32 bg-gray-100 rounded-lg mb-3">
                      <div className="text-center">
                        <div className="w-16 h-16 bg-gray-300 rounded mx-auto mb-2"></div>
                        <p className="text-sm text-gray-600">QR Code</p>
                      </div>
                    </div>
                    
                    <div className="text-center">
                      <p className="text-xs text-gray-500 mb-2">
                        Ticket ID: {ticket.ticketId || `TKT-${order._id}-${index + 1}`}
                      </p>
                      <button className="text-orange-600 hover:text-orange-700 text-sm font-medium">
                        Download ticket
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Customer information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Name:</span>
                  <span className="ml-2 text-gray-900 font-medium">
                    {order.customerInfo.firstName} {order.customerInfo.lastName}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Email:</span>
                  <span className="ml-2 text-gray-900 font-medium">
                    {order.customerInfo.email}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Phone:</span>
                  <span className="ml-2 text-gray-900 font-medium">
                    {order.customerInfo.phone}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Order ID:</span>
                  <span className="ml-2 text-gray-900 font-medium">
                    {order._id}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order summary</h3>
              
              <div className="space-y-3 mb-4">
                {order.tickets.map((ticket: any, index: number) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {ticket.ticketType} × {ticket.quantity}
                    </span>
                    <span className="font-medium text-gray-900">
                      {formatUsingSelectedCurrency(ticket.price * ticket.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Ticket Price</span>
                  <span className="text-gray-900">{formatCurrency(convertFromUGX(order.subtotal, selectedCurrency), selectedCurrency)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 flex items-center">
                    Platform Fee
                    <FiInfo className="w-3 h-3 ml-1 text-gray-400" title="3.5% platform commission" />
                  </span>
                  <span className="text-gray-900">{formatCurrency(convertFromUGX(platformFee, selectedCurrency), selectedCurrency)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 flex items-center">
                    Processing Fee
                    <FiInfo className="w-3 h-3 ml-1 text-gray-400" title="2.9% payment gateway fee" />
                  </span>
                  <span className="text-gray-900">{formatCurrency(convertFromUGX(processingFee, selectedCurrency), selectedCurrency)}</span>
                </div>
                <div className="flex justify-between text-lg font-semibold border-t border-gray-200 pt-2 mt-2">
                  <span className="text-gray-900">Total Paid</span>
                  <span className="text-gray-900">{formatCurrency(convertFromUGX(order.total, selectedCurrency), selectedCurrency)}</span>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button onClick={handleDownloadAll} className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center">
                  <FiDownload className="w-4 h-4 mr-2" />
                  Download all tickets
                </button>
                
                <button className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center">
                  <FiMail className="w-4 h-4 mr-2" />
                  Email tickets
                </button>
                
                <button className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center">
                  <FiShare2 className="w-4 h-4 mr-2" />
                  Share event
                </button>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">What's next?</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Check your email for ticket confirmation</li>
                  <li>• Download the mobile app for easy access</li>
                  <li>• Show your QR code at the event entrance</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 text-center space-x-4">
          <Link
            to="/my-tickets"
            className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            View My Tickets
          </Link>
          <Link
            to="/events"
            className="border border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Browse More Events
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PurchaseSuccess;
