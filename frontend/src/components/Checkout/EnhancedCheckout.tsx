import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  FiCreditCard, FiLock, FiCheck, FiAlertCircle, FiUser,
  FiMail, FiPhone, FiMapPin, FiCalendar, FiClock, FiUsers,
  FiShield, FiArrowLeft, FiArrowRight, FiInfo, FiGift
} from 'react-icons/fi';

interface CheckoutProps {
  eventId: string;
  selectedTickets: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  eventDetails: {
    title: string;
    date: string;
    venue: {
      name: string;
      city: string;
    };
    featuredImage?: string;
  };
}

const EnhancedCheckout: React.FC<CheckoutProps> = ({
  eventId,
  selectedTickets,
  eventDetails
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mobile' | 'bank'>('card');
  
  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: 'Uganda'
  });

  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    mobileNumber: '',
    mobileProvider: 'mtn'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Calculate totals
  const subtotal = selectedTickets.reduce((sum, ticket) => sum + (ticket.price * ticket.quantity), 0);
  const discount = subtotal * (promoDiscount / 100);
  const serviceFee = Math.max(subtotal * 0.05, 2000); // 5% or minimum 2000 UGX
  const total = subtotal - discount + serviceFee;

  const validateStep = (stepNumber: number) => {
    const newErrors: Record<string, string> = {};

    if (stepNumber === 1) {
      if (!customerInfo.firstName) newErrors.firstName = 'First name is required';
      if (!customerInfo.lastName) newErrors.lastName = 'Last name is required';
      if (!customerInfo.email) newErrors.email = 'Email is required';
      if (!customerInfo.phone) newErrors.phone = 'Phone number is required';
      if (customerInfo.email && !/\S+@\S+\.\S+/.test(customerInfo.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
    }

    if (stepNumber === 2) {
      if (paymentMethod === 'card') {
        if (!paymentInfo.cardNumber) newErrors.cardNumber = 'Card number is required';
        if (!paymentInfo.expiryDate) newErrors.expiryDate = 'Expiry date is required';
        if (!paymentInfo.cvv) newErrors.cvv = 'CVV is required';
        if (!paymentInfo.cardholderName) newErrors.cardholderName = 'Cardholder name is required';
      } else if (paymentMethod === 'mobile') {
        if (!paymentInfo.mobileNumber) newErrors.mobileNumber = 'Mobile number is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handlePrevStep = () => {
    setStep(step - 1);
  };

  const applyPromoCode = async () => {
    // Mock promo code validation
    if (promoCode.toLowerCase() === 'welcome10') {
      setPromoDiscount(10);
    } else if (promoCode.toLowerCase() === 'student20') {
      setPromoDiscount(20);
    } else {
      setErrors({ promoCode: 'Invalid promo code' });
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) return;

    setIsProcessing(true);
    
    try {
      // Mock payment processing
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Navigate to success page
      navigate('/purchase-success', {
        state: {
          orderId: 'ORD-' + Date.now(),
          eventDetails,
          selectedTickets,
          total,
          customerInfo
        }
      });
    } catch (error) {
      setErrors({ payment: 'Payment failed. Please try again.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const steps = [
    { id: 1, title: 'Customer Info', icon: <FiUser /> },
    { id: 2, title: 'Payment', icon: <FiCreditCard /> },
    { id: 3, title: 'Confirmation', icon: <FiCheck /> }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <FiArrowLeft className="w-4 h-4 mr-2" />
            Back to event
          </button>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Purchase</h1>
          <p className="text-gray-600">Secure checkout powered by Evince Events</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center">
            {steps.map((s, i) => (
              <React.Fragment key={s.id}>
                <div className={`flex items-center ${
                  i < step - 1 ? 'text-green-600' : 
                  i === step - 1 ? 'text-orange-600' : 'text-gray-400'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    i < step - 1 ? 'bg-green-600 text-white' : 
                    i === step - 1 ? 'bg-orange-100 text-orange-600 border-2 border-orange-600' : 
                    'bg-gray-100 text-gray-400'
                  }`}>
                    {i < step - 1 ? <FiCheck className="w-5 h-5" /> : s.icon}
                  </div>
                  <span className="ml-2 font-medium">{s.title}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`w-12 h-1 mx-4 ${
                    i < step - 1 ? 'bg-green-600' : 'bg-gray-200'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              {/* Step 1: Customer Information */}
              {step === 1 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-gray-900">Customer Information</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={customerInfo.firstName}
                        onChange={(e) => setCustomerInfo({...customerInfo, firstName: e.target.value})}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                          errors.firstName ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="Enter your first name"
                      />
                      {errors.firstName && (
                        <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={customerInfo.lastName}
                        onChange={(e) => setCustomerInfo({...customerInfo, lastName: e.target.value})}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                          errors.lastName ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="Enter your last name"
                      />
                      {errors.lastName && (
                        <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                          errors.email ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="your.email@example.com"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                    )}
                    <p className="mt-1 text-sm text-gray-500">Your tickets will be sent to this email</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <FiPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="tel"
                        value={customerInfo.phone}
                        onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                        className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                          errors.phone ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder="+256 700 123 456"
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        City
                      </label>
                      <input
                        type="text"
                        value={customerInfo.city}
                        onChange={(e) => setCustomerInfo({...customerInfo, city: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                        placeholder="Kampala"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Country
                      </label>
                      <select
                        value={customerInfo.country}
                        onChange={(e) => setCustomerInfo({...customerInfo, country: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="Uganda">Uganda</option>
                        <option value="Kenya">Kenya</option>
                        <option value="Tanzania">Tanzania</option>
                        <option value="Rwanda">Rwanda</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Payment Information */}
              {step === 2 && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-gray-900">Payment Information</h2>
                  
                  {/* Payment Method Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Choose Payment Method
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <button
                        onClick={() => setPaymentMethod('card')}
                        className={`p-4 border-2 rounded-lg text-left transition-colors ${
                          paymentMethod === 'card' 
                            ? 'border-orange-500 bg-orange-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <FiCreditCard className="w-6 h-6 mb-2 text-gray-700" />
                        <div className="font-medium text-gray-900">Credit/Debit Card</div>
                        <div className="text-sm text-gray-500">Visa, Mastercard</div>
                      </button>

                      <button
                        onClick={() => setPaymentMethod('mobile')}
                        className={`p-4 border-2 rounded-lg text-left transition-colors ${
                          paymentMethod === 'mobile' 
                            ? 'border-orange-500 bg-orange-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <FiPhone className="w-6 h-6 mb-2 text-gray-700" />
                        <div className="font-medium text-gray-900">Mobile Money</div>
                        <div className="text-sm text-gray-500">MTN, Airtel</div>
                      </button>

                      <button
                        onClick={() => setPaymentMethod('bank')}
                        className={`p-4 border-2 rounded-lg text-left transition-colors ${
                          paymentMethod === 'bank' 
                            ? 'border-orange-500 bg-orange-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <FiMapPin className="w-6 h-6 mb-2 text-gray-700" />
                        <div className="font-medium text-gray-900">Bank Transfer</div>
                        <div className="text-sm text-gray-500">Direct transfer</div>
                      </button>
                    </div>
                  </div>

                  {/* Card Payment Form */}
                  {paymentMethod === 'card' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Cardholder Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={paymentInfo.cardholderName}
                          onChange={(e) => setPaymentInfo({...paymentInfo, cardholderName: e.target.value})}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                            errors.cardholderName ? 'border-red-300' : 'border-gray-300'
                          }`}
                          placeholder="John Doe"
                        />
                        {errors.cardholderName && (
                          <p className="mt-1 text-sm text-red-600">{errors.cardholderName}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Card Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={paymentInfo.cardNumber}
                          onChange={(e) => setPaymentInfo({...paymentInfo, cardNumber: e.target.value})}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                            errors.cardNumber ? 'border-red-300' : 'border-gray-300'
                          }`}
                          placeholder="1234 5678 9012 3456"
                        />
                        {errors.cardNumber && (
                          <p className="mt-1 text-sm text-red-600">{errors.cardNumber}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Expiry Date <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={paymentInfo.expiryDate}
                            onChange={(e) => setPaymentInfo({...paymentInfo, expiryDate: e.target.value})}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                              errors.expiryDate ? 'border-red-300' : 'border-gray-300'
                            }`}
                            placeholder="MM/YY"
                          />
                          {errors.expiryDate && (
                            <p className="mt-1 text-sm text-red-600">{errors.expiryDate}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            CVV <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={paymentInfo.cvv}
                            onChange={(e) => setPaymentInfo({...paymentInfo, cvv: e.target.value})}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                              errors.cvv ? 'border-red-300' : 'border-gray-300'
                            }`}
                            placeholder="123"
                          />
                          {errors.cvv && (
                            <p className="mt-1 text-sm text-red-600">{errors.cvv}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Mobile Money Form */}
                  {paymentMethod === 'mobile' && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Mobile Provider
                        </label>
                        <select
                          value={paymentInfo.mobileProvider}
                          onChange={(e) => setPaymentInfo({...paymentInfo, mobileProvider: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="mtn">MTN Mobile Money</option>
                          <option value="airtel">Airtel Money</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Mobile Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="tel"
                          value={paymentInfo.mobileNumber}
                          onChange={(e) => setPaymentInfo({...paymentInfo, mobileNumber: e.target.value})}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                            errors.mobileNumber ? 'border-red-300' : 'border-gray-300'
                          }`}
                          placeholder="+256 700 123 456"
                        />
                        {errors.mobileNumber && (
                          <p className="mt-1 text-sm text-red-600">{errors.mobileNumber}</p>
                        )}
                      </div>

                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start">
                          <FiInfo className="w-5 h-5 text-blue-600 mr-2 mt-0.5" />
                          <div className="text-sm text-blue-800">
                            <p className="font-medium mb-1">How Mobile Money Payment Works:</p>
                            <ol className="list-decimal list-inside space-y-1">
                              <li>You'll receive a payment prompt on your phone</li>
                              <li>Enter your Mobile Money PIN to confirm</li>
                              <li>Your tickets will be sent immediately after payment</li>
                            </ol>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bank Transfer Info */}
                  {paymentMethod === 'bank' && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <h3 className="font-medium text-gray-900 mb-3">Bank Transfer Details</h3>
                      <div className="space-y-2 text-sm text-gray-700">
                        <p><strong>Bank:</strong> Stanbic Bank Uganda</p>
                        <p><strong>Account Name:</strong> Evince Events Ltd</p>
                        <p><strong>Account Number:</strong> 9030012345678</p>
                        <p><strong>Reference:</strong> EVT-{eventId}</p>
                      </div>
                      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                        <p className="text-sm text-yellow-800">
                          <strong>Note:</strong> Please use the reference number above and send proof of payment to support@evinceevents.com
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Security Notice */}
                  <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <FiShield className="w-5 h-5 text-green-600" />
                    <div className="text-sm text-green-800">
                      <p className="font-medium">Secure Payment</p>
                      <p>Your payment information is encrypted and secure</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6 border-t border-gray-200 mt-8">
                {step > 1 ? (
                  <button
                    onClick={handlePrevStep}
                    className="flex items-center px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <FiArrowLeft className="w-4 h-4 mr-2" />
                    Previous
                  </button>
                ) : (
                  <div></div>
                )}

                {step < 2 ? (
                  <button
                    onClick={handleNextStep}
                    className="flex items-center px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors"
                  >
                    Next
                    <FiArrowRight className="w-4 h-4 ml-2" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={isProcessing}
                    className="flex items-center px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors disabled:bg-orange-400"
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <FiLock className="w-4 h-4 mr-2" />
                        Complete Purchase
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              {/* Event Summary */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Event Summary</h3>
                
                <div className="flex gap-4 mb-4">
                  {eventDetails.featuredImage && (
                    <img
                      src={eventDetails.featuredImage}
                      alt={eventDetails.title}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 line-clamp-2">{eventDetails.title}</h4>
                    <div className="flex items-center text-sm text-gray-600 mt-1">
                      <FiCalendar className="w-4 h-4 mr-1" />
                      <span>{new Date(eventDetails.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600 mt-1">
                      <FiMapPin className="w-4 h-4 mr-1" />
                      <span>{eventDetails.venue.name}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ticket Summary */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Summary</h3>
                
                <div className="space-y-3 mb-4">
                  {selectedTickets.map((ticket) => (
                    <div key={ticket.id} className="flex justify-between items-center">
                      <div>
                        <div className="font-medium text-gray-900">{ticket.name}</div>
                        <div className="text-sm text-gray-600">Qty: {ticket.quantity}</div>
                      </div>
                      <div className="font-medium text-gray-900">
                        UGX {(ticket.price * ticket.quantity).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Promo Code */}
                <div className="border-t border-gray-200 pt-4 mb-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Promo code"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <button
                      onClick={applyPromoCode}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {errors.promoCode && (
                    <p className="mt-1 text-sm text-red-600">{errors.promoCode}</p>
                  )}
                  {promoDiscount > 0 && (
                    <p className="mt-1 text-sm text-green-600">
                      {promoDiscount}% discount applied!
                    </p>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>UGX {subtotal.toLocaleString()}</span>
                  </div>
                  
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({promoDiscount}%)</span>
                      <span>-UGX {discount.toLocaleString()}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-gray-600">
                    <span>Service Fee</span>
                    <span>UGX {serviceFee.toLocaleString()}</span>
                  </div>
                  
                  <div className="flex justify-between text-lg font-semibold text-gray-900 pt-2 border-t border-gray-200">
                    <span>Total</span>
                    <span>UGX {total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Security Badge */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="flex items-center gap-3">
                  <FiShield className="w-6 h-6 text-green-600" />
                  <div>
                    <div className="font-medium text-gray-900">Secure Checkout</div>
                    <div className="text-sm text-gray-600">SSL encrypted payment</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedCheckout;