import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { formatUsingSelectedCurrency, convertFromUGX, formatCurrency, refreshFxRates } from '../utils/format';
import { FiCalendar, FiMapPin, FiClock, FiUser, FiCreditCard, FiShield, FiCheck, FiArrowLeft, FiMinus, FiPlus, FiLock, FiGlobe } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import Button from '../components/UI/Button';
import Card from '../components/UI/Card';
import SkipLink from '../components/UI/SkipLink';
import { useSelectedCurrency } from '../hooks/useSelectedCurrency';

interface TicketSelection {
  ticketType: string;
  quantity: number;
  price: number;
  name: string;
}

const Checkout: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { t } = useTranslation();
  
  const [selectedTickets, setSelectedTickets] = useState<TicketSelection[]>([]);
  const [customerInfo, setCustomerInfo] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [step, setStep] = useState(1); // 1: Tickets, 2: Details, 3: Payment
  const selectedCurrency = useSelectedCurrency();

  // Get event details
  const { data: event, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn: () => axios.get(`/api/events/${id}`).then(res => res.data.event)
  });

  // Check if event is free
  const isFreeEvent = event?.ticketTypes?.every((t: any) => t.price === 0);

  // Restore the selection made on the event page (or through the legacy purchase route).
  useEffect(() => {
    if (!event) return;
    const stateSelection = location.state?.selectedTickets;
    if (stateSelection) {
      const requestedTickets = Array.isArray(stateSelection)
        ? stateSelection
        : Object.entries(stateSelection).map(([ticketType, quantity]) => ({ ticketType, quantity }));
      const validSelection = requestedTickets.flatMap((requested: any) => {
        const ticketType = event.ticketTypes.find((ticket: any) => ticket.name === (requested.ticketType || requested.name));
        if (!ticketType) return [];
        const available = Math.max(0, Number(ticketType.quantity || 0) - Number(ticketType.sold || 0));
        const quantity = Math.max(0, Math.min(available, Number(requested.quantity) || 0));
        return quantity > 0 ? [{ ticketType: ticketType.name, quantity, price: ticketType.price, name: ticketType.name }] : [];
      });
      setSelectedTickets(validSelection);
    } else if (searchParams.get('ticketType')) {
      const ticketTypeName = searchParams.get('ticketType');
      const quantity = parseInt(searchParams.get('quantity') || '1');
      
      const ticketType = event.ticketTypes.find((t: any) => t.name === ticketTypeName);
      if (ticketType) {
        const available = Math.max(0, Number(ticketType.quantity || 0) - Number(ticketType.sold || 0));
        setSelectedTickets(available > 0 ? [{
          ticketType: ticketType.name,
          quantity: Math.max(1, Math.min(quantity, available)),
          price: ticketType.price,
          name: ticketType.name
        }] : []);
      }
    }
  }, [event, location.state, searchParams]);

  // Refresh exchange rates on mount
  useEffect(() => {
    refreshFxRates();
  }, []);

  // Handle currency change
  const handleCurrencyChange = (currency: string) => {
    localStorage.setItem('currency', currency);
    window.dispatchEvent(new CustomEvent('currencychange', { detail: currency }));
  };

  const initiatePaymentMutation = useMutation({
    mutationFn: async ({ eventId, tickets, paymentMethod, currency, customerInfo }: any) => {
      const csrfRes = await axios.get('/api/auth/csrf-token');
      const csrfToken = csrfRes.data.csrfToken;
      
      const res = await axios.post(
        `/api/payments/initiate`,
        { eventId, tickets, paymentMethod, currency, customerInfo },
        { headers: { 'X-CSRF-Token': csrfToken } }
      );
      return res.data;
    },
    onSuccess: (data) => {
      if (data?.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        setPaymentError('We could not start the payment session. Please try again.');
        setIsProcessing(false);
      }
    },
    onError: (error: any) => {
      console.error('Payment initiation failed:', error);
      const serverMessage = error?.response?.data?.message;
      setPaymentError(serverMessage === 'Payment provider is not configured'
        ? 'Online payments are not configured for this local setup yet. Add Flutterwave test credentials to the backend configuration to continue.'
        : serverMessage || 'We could not start your payment. Please check your connection and try again.');
      setIsProcessing(false);
    }
  });

  const updateTicketQuantity = (ticketType: string, newQuantity: number) => {
    if (newQuantity === 0) {
      setSelectedTickets(prev => prev.filter(t => t.ticketType !== ticketType));
    } else {
      setSelectedTickets(prev => 
        prev.map(t => 
          t.ticketType === ticketType 
            ? { ...t, quantity: newQuantity }
            : t
        )
      );
    }
  };

  const addTicketType = (ticketTypeData: any) => {
    const existing = selectedTickets.find(t => t.ticketType === ticketTypeData.name);
    if (existing) {
      updateTicketQuantity(ticketTypeData.name, existing.quantity + 1);
    } else {
      setSelectedTickets(prev => [...prev, {
        ticketType: ticketTypeData.name,
        quantity: 1,
        price: ticketTypeData.price,
        name: ticketTypeData.name
      }]);
    }
  };

  const calculateTotal = () => {
    const subtotal = selectedTickets.reduce((sum, ticket) => sum + (ticket.price * ticket.quantity), 0);
    const platformFee = Math.round(subtotal * 0.035); // 3.5% platform commission (Starter plan default)
    const processingFee = Math.round(subtotal * 0.029); // 2.9% payment processing fee
    const total = subtotal + platformFee + processingFee;
    return {
      subtotal,
      platformFee,
      processingFee,
      total
    };
  };

  const handlePurchase = async () => {
    setPaymentError('');
    if (!user) {
      navigate('/login');
      return;
    }

    setIsProcessing(true);
    const primary = selectedTickets[0];
    if (!primary) {
      setIsProcessing(false);
      return;
    }
    const tickets = selectedTickets.map(t => ({ ticketType: t.ticketType, quantity: t.quantity }));
    
    // Handle free events differently
    if (isFreeEvent) {
      try {
        const response = await axios.post(
          `/api/free-events/${id}/register`,
          { tickets, customerInfo }
        );
        
        if (response.data.success) {
          // Redirect to success page
          navigate(`/purchase-success/${response.data.orderId}`);
        }
      } catch (error) {
        console.error('Free event registration failed:', error);
        setPaymentError((error as any)?.response?.data?.message || 'Registration could not be completed. Please try again.');
        setIsProcessing(false);
      }
    } else {
      // Handle paid events with payment gateway
      initiatePaymentMutation.mutate({
        eventId: id,
        tickets,
        paymentMethod,
        currency: selectedCurrency,
        customerInfo
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-neutral-900 mb-4">Event Not Found</h2>
          <Button variant="primary" size="lg" onClick={() => navigate('/events')}>
            Browse Events
          </Button>
        </div>
      </div>
    );
  }

  const { subtotal, platformFee, processingFee, total } = calculateTotal();
  const eventDate = new Date(event.date);

  // Available currencies
  const currencies = [
    { code: 'UGX', name: 'Ugandan Shilling', symbol: 'UGX' },
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' }
  ];

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <SkipLink />
      
      {/* Live region for ticket quantity updates */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {selectedTickets.length} ticket{selectedTickets.length !== 1 ? 's' : ''} selected
      </div>

      <main id="main-content" tabIndex={-1} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            to={`/events/${event._id}`}
            className="inline-flex items-center text-neutral-600 hover:text-neutral-900 mb-4 transition-colors duration-150"
          >
            <FiArrowLeft className="w-4 h-4 mr-2" />
            {t('backToEvent')}
          </Link>
          <h1 className="text-3xl font-bold text-neutral-900">{t('completeOrder')}</h1>
          
          {/* Progress Indicator */}
          <nav aria-label="Checkout progress" className="mt-6">
            <ol className="flex items-center justify-center space-x-4">
              <li className={`flex items-center ${step >= 1 ? 'text-primary-600' : 'text-neutral-400'}`}>
                <span className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${step >= 1 ? 'border-primary-600 bg-primary-600 text-white' : 'border-neutral-300'} mr-2`}>
                  {step > 1 ? <FiCheck className="w-4 h-4" /> : '1'}
                </span>
                <span className="font-medium">Tickets</span>
              </li>
              <div className={`h-0.5 w-12 ${step >= 2 ? 'bg-primary-600' : 'bg-neutral-300'}`} />
              <li className={`flex items-center ${step >= 2 ? 'text-primary-600' : 'text-neutral-400'}`}>
                <span className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${step >= 2 ? 'border-primary-600 bg-primary-600 text-white' : 'border-neutral-300'} mr-2`}>
                  {step > 2 ? <FiCheck className="w-4 h-4" /> : '2'}
                </span>
                <span className="font-medium">Details</span>
              </li>
              <div className={`h-0.5 w-12 ${step >= 3 ? 'bg-primary-600' : 'bg-neutral-300'}`} />
              <li className={`flex items-center ${step >= 3 ? 'text-primary-600' : 'text-neutral-400'}`}>
                <span className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${step >= 3 ? 'border-primary-600 bg-primary-600 text-white' : 'border-neutral-300'} mr-2`}>
                  3
                </span>
                <span className="font-medium">Payment</span>
              </li>
            </ol>
          </nav>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Currency Selection (only for paid events) */}
            {!isFreeEvent && (
              <Card variant="default" padding="lg">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <FiGlobe className="w-5 h-5 mr-2 text-neutral-600" />
                    <h2 className="text-lg font-semibold text-neutral-900">Select Currency</h2>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {currencies.map((currency) => (
                    <button
                      key={currency.code}
                      onClick={() => handleCurrencyChange(currency.code)}
                      className={`p-3 border-2 rounded-lg text-center transition-all duration-150 ease-in-out ${
                        selectedCurrency === currency.code
                          ? 'border-primary-600 bg-primary-50 text-primary-900'
                          : 'border-neutral-200 hover:border-neutral-300 text-neutral-700'
                      }`}
                    >
                      <div className="font-semibold">{currency.symbol}</div>
                      <div className="text-xs mt-1">{currency.code}</div>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-neutral-500 mt-3">
                  Prices will be converted from UGX using current exchange rates
                </p>
              </Card>
            )}

            {/* Step 1: Ticket Selection */}
            <Card variant="default" padding="lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-neutral-900">{t('selectTickets')}</h2>
                <span className="text-sm text-neutral-500">{t('step1of3')}</span>
              </div>

              <div className="space-y-4">
                {event.ticketTypes.map((ticketType: any, index: number) => {
                  const selectedTicket = selectedTickets.find(t => t.ticketType === ticketType.name);
                  const isAvailable = ticketType.quantity > ticketType.sold;
                  
                  return (
                    <div key={index} className="border border-neutral-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-medium text-neutral-900">{ticketType.name}</h3>
                          {ticketType.description && (
                            <p className="text-sm text-neutral-600 mt-1">{ticketType.description}</p>
                          )}
                          <div className="text-sm text-neutral-500 mt-2">
                            {ticketType.quantity - ticketType.sold} remaining
                          </div>
                        </div>
                        
                        <div className="text-right ml-4">
                          <div className="text-lg font-semibold text-neutral-900 mb-2">
                            {formatUsingSelectedCurrency(ticketType.price)}
                          </div>
                          
                          {!isAvailable ? (
                            <span className="text-sm text-error font-medium">Sold Out</span>
                          ) : selectedTicket ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => updateTicketQuantity(ticketType.name, selectedTicket.quantity - 1)}
                                className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center hover:bg-neutral-50 transition-colors duration-150"
                              >
                                <FiMinus className="w-4 h-4" />
                              </button>
                              <span className="w-8 text-center font-medium">{selectedTicket.quantity}</span>
                              <button
                                onClick={() => updateTicketQuantity(ticketType.name, selectedTicket.quantity + 1)}
                                className="w-8 h-8 rounded-full border border-neutral-300 flex items-center justify-center hover:bg-neutral-50 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={selectedTicket.quantity >= (ticketType.quantity - ticketType.sold)}
                              >
                                <FiPlus className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => addTicketType(ticketType)}
                            >
                              Add
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Step 2: Customer Information */}
            {selectedTickets.length > 0 && (
              <Card variant="default" padding="lg">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-neutral-900">{t('contactInformation')}</h2>
                  <span className="text-sm text-neutral-500">{t('step2of3')}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      First name
                    </label>
                    <input
                      type="text"
                      value={customerInfo.firstName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, firstName: e.target.value }))}
                      className="form-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Last name
                    </label>
                    <input
                      type="text"
                      value={customerInfo.lastName}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, lastName: e.target.value }))}
                      className="form-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Email address
                    </label>
                    <input
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                      className="form-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-2">
                      Phone number
                    </label>
                    <input
                      type="tel"
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                      className="form-input"
                      placeholder="+256 700 000 000"
                      required
                    />
                  </div>
                </div>
              </Card>
            )}

            {/* Step 3: Payment Method (only for paid events) */}
            {selectedTickets.length > 0 && !isFreeEvent && (
              <Card variant="default" padding="lg">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-neutral-900">{t('paymentMethod')}</h2>
                  <span className="text-sm text-neutral-500">{t('step3of3')}</span>
                </div>

                <div className="space-y-4">
                  <label className="flex items-center p-4 border border-neutral-200 rounded-lg cursor-pointer hover:bg-neutral-50 transition-colors duration-150">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-3"
                    />
                    <FiCreditCard className="w-5 h-5 mr-3 text-neutral-600" />
                    <div>
                      <div className="font-medium text-neutral-900">{t('cardPayment')}</div>
                      <div className="text-sm text-neutral-500">{t('cardBrands')}</div>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border border-neutral-200 rounded-lg cursor-pointer hover:bg-neutral-50 transition-colors duration-150">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="mobile_money"
                      checked={paymentMethod === 'mobile_money'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-3"
                    />
                    <div className="w-5 h-5 mr-3 bg-success rounded flex items-center justify-center">
                      <span className="text-white text-xs font-bold">M</span>
                    </div>
                    <div>
                      <div className="font-medium text-neutral-900">{t('mobileMoney')}</div>
                      <div className="text-sm text-neutral-500">{t('mobileMoneyBrands')}</div>
                    </div>
                  </label>
                </div>

                <div className="mt-6 p-4 bg-info/10 rounded-lg border border-info/20">
                  <div className="flex items-center">
                    <FiShield className="w-5 h-5 text-info mr-2" />
                    <span className="text-sm text-info">
                      {t('securePaymentInfo')}
                    </span>
                  </div>
                </div>
              </Card>
            )}
            
            {/* Free Event Notice */}
            {selectedTickets.length > 0 && isFreeEvent && (
              <div className="bg-success/10 rounded-lg border border-success/20 p-6">
                <div className="flex items-center">
                  <FiCheck className="w-6 h-6 text-success mr-3" />
                  <div>
                    <h3 className="font-semibold text-success">Free Event</h3>
                    <p className="text-sm text-success/80 mt-1">
                      This is a free event. No payment required - just complete your registration!
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card variant="default" padding="lg" className="sticky top-8">
              {/* Event Info */}
              <div className="mb-6">
                <h3 className="font-semibold text-neutral-900 mb-3">{event.title}</h3>
                <div className="space-y-2 text-sm text-neutral-600">
                  <div className="flex items-center">
                    <FiCalendar className="w-4 h-4 mr-2 text-neutral-500" />
                    <span>{eventDate.toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}</span>
                  </div>
                  <div className="flex items-center">
                    <FiClock className="w-4 h-4 mr-2 text-neutral-500" />
                    <span>{eventDate.toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true
                    })}</span>
                  </div>
                  <div className="flex items-center">
                    <FiMapPin className="w-4 h-4 mr-2 text-neutral-500" />
                    <span>{event.venue.name}, {event.venue.city}</span>
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              {selectedTickets.length > 0 && (
                <>
                  <div className="border-t border-neutral-200 pt-6 mb-6">
                    <h4 className="font-medium text-neutral-900 mb-4">{t('orderSummary')}</h4>
                    <div className="space-y-3">
                      {selectedTickets.map((ticket, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span className="text-neutral-600">
                            {ticket.name} × {ticket.quantity}
                          </span>
                          <span className="font-medium text-neutral-900">
                            {formatUsingSelectedCurrency(ticket.price * ticket.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-neutral-200 pt-4 space-y-2">
                    {isFreeEvent ? (
                      <div className="flex justify-between text-lg font-semibold">
                        <span className="text-neutral-900">Total</span>
                        <span className="text-success font-bold">FREE</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-neutral-600">Ticket Price</span>
                          <span className="text-neutral-900">{formatCurrency(convertFromUGX(subtotal, selectedCurrency), selectedCurrency)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-neutral-600 flex items-center">
                            Platform Fee (3.5%)
                            <span className="ml-1 text-xs text-neutral-400" title="Platform commission">ⓘ</span>
                          </span>
                          <span className="text-neutral-900">{formatCurrency(convertFromUGX(platformFee, selectedCurrency), selectedCurrency)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-neutral-600 flex items-center">
                            Processing Fee (2.9%)
                            <span className="ml-1 text-xs text-neutral-400" title="Payment gateway fee">ⓘ</span>
                          </span>
                          <span className="text-neutral-900">{formatCurrency(convertFromUGX(processingFee, selectedCurrency), selectedCurrency)}</span>
                        </div>
                        <div className="flex justify-between text-lg font-semibold border-t border-neutral-200 pt-2 mt-2">
                          <span className="text-neutral-900">Total</span>
                          <span className="text-neutral-900">{formatCurrency(convertFromUGX(total, selectedCurrency), selectedCurrency)}</span>
                        </div>
                      </>
                    )}
                  </div>

                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={handlePurchase}
                    disabled={isProcessing || !customerInfo.firstName || !customerInfo.lastName || !customerInfo.email || !customerInfo.phone}
                    icon={isProcessing ? <LoadingSpinner size="sm" /> : (isFreeEvent ? <FiCheck className="w-4 h-4" /> : <FiLock className="w-4 h-4" />)}
                    className="mt-6"
                  >
                    {isProcessing ? (
                      isFreeEvent ? 'Completing Registration...' : t('completePurchase')
                    ) : (
                      isFreeEvent ? 'Complete Registration' : t('completePurchase')
                    )}
                  </Button>

                  {paymentError && (
                    <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800">
                      {paymentError}
                    </div>
                  )}

                  <p className="text-xs text-neutral-500 text-center mt-3">
                    {isFreeEvent ? 'By registering, you agree to our terms and conditions' : t('agreeTerms')}
                  </p>
                </>
              )}

              {selectedTickets.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-neutral-500">{t('selectTicketsToContinue')}</p>
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Checkout;
