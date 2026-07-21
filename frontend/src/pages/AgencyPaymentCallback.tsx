import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { FiCheck, FiX, FiLoader } from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const AgencyPaymentCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'processing' | 'success' | 'failed'>('processing');

  // Handle payment callback mutation
  const handleCallbackMutation = useMutation({
    mutationFn: async (paymentData: any) => {
      const response = await axios.post(
        '/api/agency/callback',
        paymentData
      );
      return response.data;
    },
    onSuccess: (data) => {
      setStatus('success');
      toast.success('Payment confirmed! Your agency account is now active.');
      
      // Update user context if needed
      // You might want to refresh the user data here
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);
    },
    onError: (error: any) => {
      setStatus('failed');
      toast.error(error.response?.data?.message || 'Payment verification failed');
    }
  });

  useEffect(() => {
    // Get payment parameters from URL
    const reference = searchParams.get('tx_ref');
    const status = searchParams.get('status');
    const transaction_id = searchParams.get('transaction_id');

    if (reference && status && transaction_id) {
      // Process the payment callback
      handleCallbackMutation.mutate({
        reference,
        status,
        transaction_id
      });
    } else {
      setStatus('failed');
      toast.error('Invalid payment callback parameters');
    }
  }, [searchParams]);

  const renderContent = () => {
    switch (status) {
      case 'processing':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiLoader className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Processing Your Payment
            </h2>
            <p className="text-gray-600 mb-6">
              Please wait while we confirm your payment and activate your agency account...
            </p>
            <LoadingSpinner />
          </div>
        );

      case 'success':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiCheck className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              🎉 Payment Successful!
            </h2>
            <p className="text-gray-600 mb-6">
              Your agency account has been automatically approved and is now active. 
              You can start creating events immediately!
            </p>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-green-800 mb-3">What's Next?</h3>
              <ul className="text-left text-green-700 space-y-2">
                <li>✅ Access your agency dashboard</li>
                <li>✅ Create your first event</li>
                <li>✅ Start selling tickets</li>
                <li>✅ Use advanced analytics tools</li>
              </ul>
            </div>

            <button
              onClick={() => navigate('/dashboard')}
              className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
            >
              Go to Dashboard
            </button>
            
            <p className="text-sm text-gray-500 mt-4">
              Redirecting automatically in a few seconds...
            </p>
          </div>
        );

      case 'failed':
        return (
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiX className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Payment Failed
            </h2>
            <p className="text-gray-600 mb-6">
              We couldn't process your payment. Please try again or contact support if the issue persists.
            </p>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-red-800 mb-3">What You Can Do:</h3>
              <ul className="text-left text-red-700 space-y-2">
                <li>• Check your payment method and try again</li>
                <li>• Ensure you have sufficient funds</li>
                <li>• Contact your bank if payment was declined</li>
                <li>• Reach out to our support team for help</li>
              </ul>
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={() => navigate('/agency/payment')}
                className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate('/contact')}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Contact Support
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default AgencyPaymentCallback;