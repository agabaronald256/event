import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { 
  FiCalendar, 
  FiMapPin, 
  FiClock, 
  FiUser,
  FiDownload,
  FiShare2,
  FiGrid,
  FiArrowLeft,
  FiCheck,
  FiAlertCircle,
  FiRefreshCw
} from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { formatUsingSelectedCurrency } from '../utils/format';
import { useSelectedCurrency } from '../hooks/useSelectedCurrency';

interface TicketData {
  _id: string;
  event: {
    _id: string;
    title: string;
    description: string;
    date: string;
    startTime: string;
    endTime: string;
    venue: {
      name: string;
      address: string;
      city: string;
      coordinates?: {
        lat: number;
        lng: number;
      };
    };
    images: string[];
    organizer: {
      name: string;
      email: string;
      phone: string;
    };
  };
  ticketType: string;
  quantity: number;
  totalPrice: number;
  status: string;
  qrCode: string;
  ticketNumber: string;
  customerInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  createdAt: string;
  isUsed: boolean;
  usedAt?: string;
}

const TicketView: React.FC = () => {
  const currency = useSelectedCurrency();
  const { ticketId } = useParams<{ ticketId: string }>();
  const [showQRCode, setShowQRCode] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<'pdf' | 'image'>('pdf');

  // Fetch ticket data
  const { data: ticket, isLoading, error, refetch } = useQuery<TicketData>({
    queryKey: ['ticket', ticketId],
    queryFn: async () => {
      const response = await axios.get(`/api/tickets/${ticketId}`);
      return response.data.ticket;
    },
    enabled: !!ticketId
  });

  const handleDownload = async (format: 'pdf' | 'image') => {
    try {
      const response = await axios.get(`/api/tickets/${ticketId}/download?format=${format}`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ticket-${ticket?.ticketNumber}.${format === 'pdf' ? 'pdf' : 'png'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleShare = async () => {
    if (navigator.share && ticket) {
      try {
        await navigator.share({
          title: `${ticket.event.title} - Ticket`,
          text: `I'm attending ${ticket.event.title}!`,
          url: window.location.href
        });
      } catch (error) {
        console.error('Share failed:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Ticket link copied to clipboard!');
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <FiAlertCircle className="w-16 h-16 text-error mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-neutral-900 mb-2">Ticket Not Found</h2>
          <p className="text-neutral-600 mb-6">The ticket you're looking for doesn't exist or you don't have access to it.</p>
          <Link
            to="/my-tickets"
            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
          >
            View My Tickets
          </Link>
        </div>
      </div>
    );
  }

  const isEventPast = new Date(ticket.event.date) < new Date();
  const isEventToday = new Date(ticket.event.date).toDateString() === new Date().toDateString();

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/my-tickets"
            className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors duration-200"
          >
            <FiArrowLeft className="w-5 h-5" />
            <span>Back to My Tickets</span>
          </Link>
          
          <div className="flex gap-3">
            <button
              onClick={() => handleDownload(downloadFormat)}
              className="flex items-center gap-2 bg-info hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
            >
              <FiDownload className="w-4 h-4" />
              Download
            </button>
            <button
              onClick={handleShare}
              className="flex items-center gap-2 bg-neutral-600 hover:bg-neutral-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
            >
              <FiShare2 className="w-4 h-4" />
              Share
            </button>
          </div>
        </div>

        {/* Ticket Card */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Event Image */}
          {ticket.event.images && ticket.event.images.length > 0 && (
            <div className="h-48 bg-gradient-to-r from-orange-500 to-red-500 relative">
              <img
                src={ticket.event.images[0]}
                alt={ticket.event.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-black bg-opacity-40 flex items-end">
                <div className="p-6 text-white">
                  <h1 className="text-3xl font-bold mb-2">{ticket.event.title}</h1>
                  <p className="text-orange-100">Ticket #{ticket.ticketNumber}</p>
                </div>
              </div>
            </div>
          )}

          <div className="p-6">
            {/* Status Badge */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                {ticket.isUsed ? (
                  <span className="flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    <FiCheck className="w-4 h-4" />
                    Used
                  </span>
                ) : isEventPast ? (
                  <span className="flex items-center gap-2 bg-neutral-100 text-neutral-800 px-3 py-1 rounded-full text-sm font-medium">
                    <FiAlertCircle className="w-4 h-4" />
                    Expired
                  </span>
                ) : isEventToday ? (
                  <span className="flex items-center gap-2 bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm font-medium">
                    <FiClock className="w-4 h-4" />
                    Today
                  </span>
                ) : (
                  <span className="flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    <FiCheck className="w-4 h-4" />
                    Valid
                  </span>
                )}
                
                <span className="text-sm text-neutral-500">
                  {ticket.ticketType} • Qty: {ticket.quantity}
                </span>
              </div>
              
              <button
                onClick={() => refetch()}
                className="p-2 text-neutral-400 hover:text-neutral-600 transition-colors duration-200"
                title="Refresh ticket status"
              >
                <FiRefreshCw className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Event Details */}
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-neutral-900 mb-4">Event Details</h2>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <FiCalendar className="w-5 h-5 text-neutral-400 mt-0.5" />
                      <div>
                        <p className="font-medium text-neutral-900">
                          {new Date(ticket.event.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                        <p className="text-sm text-neutral-600">
                          {ticket.event.startTime} - {ticket.event.endTime}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <FiMapPin className="w-5 h-5 text-neutral-400 mt-0.5" />
                      <div>
                        <p className="font-medium text-neutral-900">{ticket.event.venue.name}</p>
                        <p className="text-sm text-neutral-600">
                          {ticket.event.venue.address}, {ticket.event.venue.city}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <FiUser className="w-5 h-5 text-neutral-400 mt-0.5" />
                      <div>
                        <p className="font-medium text-neutral-900">Organizer</p>
                        <p className="text-sm text-neutral-600">{ticket.event.organizer.name}</p>
                        <p className="text-sm text-neutral-600">{ticket.event.organizer.email}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ticket Holder Info */}
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900 mb-3">Ticket Holder</h3>
                  <div className="bg-neutral-50 rounded-lg p-4">
                    <p className="font-medium text-neutral-900">
                      {ticket.customerInfo.firstName} {ticket.customerInfo.lastName}
                    </p>
                    <p className="text-sm text-neutral-600">{ticket.customerInfo.email}</p>
                    <p className="text-sm text-neutral-600">{ticket.customerInfo.phone}</p>
                  </div>
                </div>

                {/* Purchase Info */}
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900 mb-3">Purchase Details</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Ticket Type</span>
                      <span className="font-medium">{ticket.ticketType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Quantity</span>
                      <span className="font-medium">{ticket.quantity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Total Price</span>
                      <span className="font-medium text-success">
                        {formatUsingSelectedCurrency(ticket.totalPrice, {}, currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">Purchase Date</span>
                      <span className="font-medium">
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* QR Code Section */}
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-neutral-900 mb-4">Entry QR Code</h2>
                  
                  {!showQRCode ? (
                    <div className="bg-neutral-100 rounded-lg p-8 text-center">
                      <FiGrid className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-900 mb-2">QR Code Hidden</h3>
                      <p className="text-neutral-600 mb-4">
                        Click to reveal your entry QR code. Show this to event staff for entry.
                      </p>
                      <button
                        onClick={() => setShowQRCode(true)}
                        className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
                      >
                        Show QR Code
                      </button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="bg-white border-2 border-neutral-200 rounded-lg p-6 inline-block">
                        {ticket.qrCode ? (
                          <img
                            src={ticket.qrCode}
                            alt="Ticket QR Code"
                            className="w-48 h-48 mx-auto"
                          />
                        ) : (
                          <div className="w-48 h-48 bg-neutral-100 flex items-center justify-center">
                            <FiGrid className="w-16 h-16 text-neutral-400" />
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-neutral-600 mt-4">
                        Present this QR code at the event entrance
                      </p>
                      <button
                        onClick={() => setShowQRCode(false)}
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium mt-2 transition-colors duration-200"
                      >
                        Hide QR Code
                      </button>
                    </div>
                  )}
                </div>

                {/* Download Options */}
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900 mb-3">Download Options</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        id="pdf"
                        name="format"
                        value="pdf"
                        checked={downloadFormat === 'pdf'}
                        onChange={(e) => setDownloadFormat(e.target.value as 'pdf')}
                        className="text-primary-600"
                      />
                      <label htmlFor="pdf" className="text-neutral-700">PDF Document</label>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        id="image"
                        name="format"
                        value="image"
                        checked={downloadFormat === 'image'}
                        onChange={(e) => setDownloadFormat(e.target.value as 'image')}
                        className="text-primary-600"
                      />
                      <label htmlFor="image" className="text-neutral-700">Image (PNG)</label>
                    </div>
                  </div>
                </div>

                {/* Important Notes */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-800 mb-2">Important Notes</h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• Present this QR code at the event entrance</li>
                    <li>• Each QR code can only be used once</li>
                    <li>• Arrive early to avoid queues</li>
                    <li>• Contact organizer if you have issues</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Event Description */}
        {ticket.event.description && (
          <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6 mt-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-3">About This Event</h3>
            <p className="text-neutral-700 leading-relaxed">{ticket.event.description}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketView;
