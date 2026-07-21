import React from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { FiX, FiAlertCircle, FiRefreshCw, FiHome, FiMail } from 'react-icons/fi';

const PaymentFailed: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const reason = searchParams.get('reason') || 'unknown';
  const reference = searchParams.get('reference');
  const eventId = searchParams.get('eventId');

  const getErrorMessage = () => {
    switch (reason) {
      case 'cancelled':
        return 'You cancelled the payment process.';
      case 'timeout':
        return 'The payment session timed out. Please try again.';
      case 'declined':
        return 'Your payment was declined by the payment provider.';
      case 'insufficient_funds':
        return 'Insufficient funds in your account.';
      case 'invalid_card':
        return 'The card details provided were invalid.';
      case 'verification_failed':
        return 'We could not verify your payment. If you were charged, please contact support.';
      default:
        return 'An error occurred while processing your payment.';
    }
  };

  const handleRetry = () => {
    if (eventId) {
      navigate(`/checkout/${eventId}`);
    } else {
      navigate('/events');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Error Icon */}
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiX className="w-10 h-10 text-red-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Payment Failed
            </h1>
            <p className="text-lg text-gray-600">
              {getErrorMessage()}
            </p>
          </div>

          {/* Reference Number */}
          {reference && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Reference:</span> {reference}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Please quote this reference if you need to contact support
              </p>
            </div>
          )}

          {/* What to do next */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <FiAlertCircle className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-blue-900 mb-2">What should I do?</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Check your payment details and try again</li>
                  <li>• Ensure you have sufficient funds in your account</li>
                  <li>• Try a different payment method</li>
                  <li>• Contact your bank if the issue persists</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleRetry}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center"
            >
              <FiRefreshCw className="w-5 h-5 mr-2" />
              Try Again
            </button>
            
            <Link
              to="/events"
              className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 py-3 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center"
            >
              <FiHome className="w-5 h-5 mr-2" />
              Browse Events
            </Link>

            <Link
              to="/contact"
              className="w-full text-center text-gray-600 hover:text-gray-900 py-2 text-sm flex items-center justify-center"
            >
              <FiMail className="w-4 h-4 mr-2" />
              Contact Support
            </Link>
          </div>

          {/* Additional Help */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="font-medium text-gray-900 mb-2">Need help?</h4>
            <p className="text-sm text-gray-600">
              If you believe you were charged but didn't receive your tickets, please check your email 
              or <Link to="/my-tickets" className="text-orange-600 hover:text-orange-700 font-medium">view your orders</Link>.
              For further assistance, contact our support team.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailed;
