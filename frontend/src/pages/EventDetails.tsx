import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { 
  FiCalendar, 
  FiMapPin, 
  FiClock, 
  FiUser, 
  FiHeart,
  FiShare2,
  FiExternalLink,
  FiChevronDown,
  FiChevronUp,
  FiAlertCircle,
  FiTag,
  FiUsers,
  FiMail,
  FiMinus,
  FiPlus
} from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import EventGallery from '../components/Events/EventGallery';
import EventReviews from '../components/Events/EventReviews';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { formatUsingSelectedCurrency } from '../utils/format';
import { useSelectedCurrency } from '../hooks/useSelectedCurrency';

const EventDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(false);
  const currency = useSelectedCurrency();
  const [activeSection, setActiveSection] = useState<string>('about');
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [selectedTickets, setSelectedTickets] = useState<{ [id: string]: number }>({});

  const { data: event, isLoading, error } = useQuery({
    queryKey: ['event', id],
    queryFn: () => axios.get(`/api/events/${id}`).then(res => res.data.event),
    enabled: !!id
  });

  const { data: similarEvents } = useQuery({
    queryKey: ['similarEvents', id],
    queryFn: () => axios.get(`/api/events/${id}/similar`).then(res => res.data.events),
    enabled: !!id
  });

  const { data: reviews } = useQuery({
    queryKey: ['eventReviews', id],
    queryFn: () => axios.get(`/api/events/${id}/reviews`).then(res => res.data),
    enabled: !!id
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const handleSaveEvent = () => {
    if (!user) {
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }
    setIsSaved(!isSaved);
  };

  const handleProceedToCheckout = () => {
    const selected = (event?.ticketTypes || [])
      .filter((ticket: any) => (selectedTickets[ticket.name] || 0) > 0)
      .map((ticket: any) => ({
        ticketType: ticket.name,
        quantity: selectedTickets[ticket.name],
        price: ticket.price,
        name: ticket.name
      }));
    if (selected.length === 0) {
      return;
    }
    navigate(`/events/${id}/checkout`, { state: { selectedTickets: selected } });
  };

  const changeTicketQuantity = (ticket: any, change: number) => {
    const available = Math.max(0, Number(ticket.quantity || 0) - Number(ticket.sold || 0));
    setSelectedTickets(current => {
      const nextQuantity = Math.max(0, Math.min(available, (current[ticket.name] || 0) + change));
      const next = { ...current };
      if (nextQuantity === 0) delete next[ticket.name];
      else next[ticket.name] = nextQuantity;
      return next;
    });
  };

  const selectedTicketCount = Object.values(selectedTickets).reduce((total, quantity) => total + quantity, 0);
  const selectedTicketTotal = (event?.ticketTypes || []).reduce(
    (total: number, ticket: any) => total + Number(ticket.price || 0) * (selectedTickets[ticket.name] || 0),
    0
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    return timeString;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FiAlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Event Not Found</h2>
          <p className="text-gray-600 mb-6">The event you're looking for doesn't exist or has been removed.</p>
          <Link
            to="/events"
            className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  const eventDate = new Date(event.date);
  const isEventPast = eventDate < new Date();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Event Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              {/* Breadcrumbs */}
              <div className="flex items-center text-sm text-gray-500 mb-4">
                <Link to="/events" className="hover:text-orange-600 transition-colors">{t('eventsBreadcrumb')}</Link>
                <span className="mx-2">›</span>
                <Link to={`/events?category=${event.category}`} className="hover:text-orange-600 transition-colors">{event.category}</Link>
                <span className="mx-2">›</span>
                <span className="text-gray-700">{event.title}</span>
              </div>
              {/* Title */}
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{event.title}</h1>
              {/* Event Meta */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-gray-600">
                <div className="flex items-center">
                  <FiCalendar className="w-4 h-4 mr-2" />
                  <span>{formatDate(event.date)}</span>
                </div>
                <div className="flex items-center">
                  <FiClock className="w-4 h-4 mr-2" />
                  <span>{formatTime(event.startTime)} - {formatTime(event.endTime)}</span>
                </div>
                <div className="flex items-center">
                  <FiMapPin className="w-4 h-4 mr-2" />
                  <span>{event.venue?.name}, {event.venue?.city}</span>
                </div>
                <div className="flex items-center">
                  <FiUser className="w-4 h-4 mr-2" />
                  <span>By {event.organizer?.firstName} {event.organizer?.lastName}</span>
                </div>
              </div>
            </div>
            {/* Action Buttons */}
            <div className="flex items-center gap-4">
              <button
                onClick={handleSaveEvent}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                  isSaved
                    ? 'bg-red-50 border-red-200 text-red-600'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FiHeart className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
              <button className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors">
                <FiShare2 className="w-5 h-5" />
                <span>{t('share') || 'Share'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Event Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Event Gallery */}
            <EventGallery
              images={event.images || []}
              featuredImage={event.featuredImage}
              eventTitle={event.title}
            />

            {/* Navigation Tabs */}
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8">
                <button
                  onClick={() => setActiveSection('about')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeSection === 'about'
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {t('aboutThisEvent')}
                </button>
                <button
                  onClick={() => setActiveSection('location')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeSection === 'location'
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {t('location')}
                </button>
                <button
                  onClick={() => setActiveSection('reviews')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeSection === 'reviews'
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {t('reviews')} ({reviews?.totalReviews || 0})
                </button>
                <button
                  onClick={() => setActiveSection('organizer')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeSection === 'organizer'
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {t('organizer')}
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            <div>
              {/* About Section */}
              {activeSection === 'about' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('aboutThisEvent')}</h2>
                    <div className={`prose max-w-none text-gray-700 ${!showFullDescription && 'line-clamp-6'}`}>
                      <p>{event.description}</p>
                    </div>
                    {event.description && event.description.length > 300 && (
                      <button
                        onClick={() => setShowFullDescription(!showFullDescription)}
                        className="mt-2 text-orange-600 hover:text-orange-700 font-medium flex items-center"
                      >
                        {showFullDescription ? (
                          <>
                            {t('showLess')}
                            <FiChevronUp className="ml-1" />
                          </>
                        ) : (
                          <>
                            {t('showMore')}
                            <FiChevronDown className="ml-1" />
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Tags */}
                  {event.tags && event.tags.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">{t('tags')}</h3>
                      <div className="flex flex-wrap gap-2">
                        {event.tags.map((tag: string, index: number) => (
                          <Link
                            key={index}
                            to={`/events?tag=${tag}`}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm transition-colors flex items-center"
                          >
                            <FiTag className="w-3 h-3 mr-1" />
                            {tag}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Attendees */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">{t('attendees')}</h3>
                    <div className="flex items-center">
                      <div className="flex -space-x-2 mr-3">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center"
                          >
                            <FiUser className="w-4 h-4 text-gray-500" />
                          </div>
                        ))}
                      </div>
                      <div className="text-gray-600">
                        <span className="font-medium">{event.soldTickets || 0}</span> {t('attendees')}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Location Section */}
              {activeSection === 'location' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('location')}</h2>
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-900 mb-2">{event.venue?.name}</h3>
                    <p className="text-gray-600 mb-4">{event.venue?.address}, {event.venue?.city}, {event.venue?.state}</p>
                    {/* Map Placeholder */}
                    <div className="aspect-video bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                      <span className="text-gray-500">Map view coming soon</span>
                    </div>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(
                        `${event.venue?.name}, ${event.venue?.address}, ${event.venue?.city}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium"
                    >
                      <FiExternalLink className="w-4 h-4" />
                      {t('viewOnGoogleMaps')}
                    </a>
                  </div>
                </div>
              )}

              {/* Reviews Section */}
              {activeSection === 'reviews' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('reviews')}</h2>
                  {reviews ? (
                    <EventReviews
                      eventId={event._id}
                      reviews={reviews.reviews || []}
                      averageRating={reviews.averageRating || 0}
                      totalReviews={reviews.totalReviews || 0}
                      ratingDistribution={reviews.ratingDistribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }}
                    />
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-600">{t('noReviewsYet')}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Organizer Section */}
              {activeSection === 'organizer' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('organizer')}</h2>
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                        {event.organizer?.avatar ? (
                          <img
                            src={event.organizer.avatar.startsWith('/uploads') && (axios.defaults.baseURL || '').length > 0 ? `${axios.defaults.baseURL}${event.organizer.avatar}` : event.organizer.avatar}
                            alt={`${event.organizer.firstName} ${event.organizer.lastName}`}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <FiUser className="w-8 h-8 text-gray-500" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{event.organizer?.firstName} {event.organizer?.lastName}</h3>
                        <p className="text-gray-600">{t('organizer')}</p>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-4">
                      {event.organizer?.description || 'This organizer has not provided a description yet.'}
                    </p>
                    <div className="flex items-center gap-4">
                      <Link
                        to={`/organizers/${event.organizer?._id}`}
                        className="text-orange-600 hover:text-orange-700 font-medium"
                      >
                        {t('viewProfile')}
                      </Link>
                      <Link
                        to={`/organizers/${event.organizer?._id}/events`}
                        className="text-orange-600 hover:text-orange-700 font-medium"
                      >
                        {t('seeAllEvents')}
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Ticket Selection */}
          <div>
            <div className="sticky top-8">
              {isEventPast ? (
                <div className="bg-gray-100 rounded-lg p-6 text-center">
                  <FiAlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">{t('eventHasEnded')}</h3>
                  <p className="text-gray-600 mb-4">
                    {t('checkUpcoming')}
                  </p>
                  <Link
                    to="/events"
                    className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                  >
                    {t('browseEvents')}
                  </Link>
                </div>
              ) : (
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <div className="p-6 border-b border-gray-200">
                    <h3 className="text-xl font-semibold text-gray-900">{t('getTickets')}</h3>
                  </div>
                  <div className="p-6">
                    <div className="space-y-4">
                      {event.ticketTypes && event.ticketTypes.length > 0 ? (
                        <div className="space-y-4">
                          {event.ticketTypes.map((ticket: any, index: number) => {
                            const available = Math.max(0, Number(ticket.quantity || 0) - Number(ticket.sold || 0));
                            const quantity = selectedTickets[ticket.name] || 0;
                            return (
                            <div key={ticket.id || ticket.name || index} className="border-b border-gray-200 pb-4 last:border-0">
                              <div className="flex justify-between items-start mb-2">
                                <div className="flex-1">
                                  <h4 className="font-medium text-gray-900">{ticket.name}</h4>
                                  {ticket.description && (
                                    <p className="text-sm text-gray-600 mt-1">{ticket.description}</p>
                                  )}
                                  {ticket.benefits && ticket.benefits.length > 0 && (
                                    <ul className="text-xs text-gray-500 mt-2 space-y-1">
                                      {ticket.benefits.map((benefit: string, i: number) => (
                                        <li key={i}>• {benefit}</li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                                <div className="text-right ml-4">
                                  <div className="font-bold text-lg text-gray-900">
                                    {ticket.price === 0 ? 'FREE' : formatUsingSelectedCurrency(ticket.price, {}, currency)}
                                  </div>
                                  <p className="text-xs text-gray-500">
                                    {available} left
                                  </p>
                                </div>
                              </div>
                              <div className="mt-4 flex items-center justify-between">
                                <span className="text-sm text-gray-500">Quantity</span>
                                <div className="inline-flex items-center gap-3 rounded-full border border-gray-200 p-1">
                                  <button type="button" aria-label={`Remove one ${ticket.name} ticket`} onClick={() => changeTicketQuantity(ticket, -1)} disabled={quantity === 0} className="flex h-9 w-9 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"><FiMinus /></button>
                                  <span className="min-w-5 text-center font-semibold tabular-nums">{quantity}</span>
                                  <button type="button" aria-label={`Add one ${ticket.name} ticket`} onClick={() => changeTicketQuantity(ticket, 1)} disabled={quantity >= available} className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-800 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"><FiPlus /></button>
                                </div>
                              </div>
                            </div>
                          );})}
                          <button
                            onClick={handleProceedToCheckout}
                            disabled={selectedTicketCount === 0}
                            className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 px-6 rounded-lg font-semibold transition-colors mt-4 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600"
                          >
                            {selectedTicketCount > 0
                              ? `Continue with ${selectedTicketCount} ticket${selectedTicketCount === 1 ? '' : 's'} · ${formatUsingSelectedCurrency(selectedTicketTotal, {}, currency)}`
                              : 'Select tickets to continue'}
                          </button>
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-4">{t('noTickets')}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Refund Policy */}
              <div className="mt-6 bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-900 mb-2">{t('refundPolicy')}</h3>
                <p className="text-sm text-gray-600">
                  {t('refundPolicyText')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Events */}
        {similarEvents && similarEvents.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Similar Events</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarEvents.slice(0, 3).map((similarEvent: any) => (
                <Link
                  key={similarEvent._id}
                  to={`/events/${similarEvent._id}`}
                  className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="aspect-video bg-gray-200 relative">
                    {similarEvent.featuredImage && (
                      <img
                        src={similarEvent.featuredImage.startsWith('/uploads') && (axios.defaults.baseURL || '').length > 0 ? `${axios.defaults.baseURL}${similarEvent.featuredImage}` : similarEvent.featuredImage}
                        alt={similarEvent.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute bottom-3 left-3">
                      <span className="bg-black/70 text-white px-2 py-1 rounded text-xs font-medium backdrop-blur-sm">
                        {similarEvent.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{similarEvent.title}</h3>
                    <div className="flex items-center text-sm text-gray-600 mb-2">
                      <FiCalendar className="w-4 h-4 mr-1" />
                      <span>{new Date(similarEvent.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <FiMapPin className="w-4 h-4 mr-1" />
                      <span>{similarEvent.venue?.city}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetails;
