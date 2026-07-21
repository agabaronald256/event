import React from 'react';

const PaymentCallback: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Payment Processing</h1>
          <p className="text-gray-600">Processing your payment...</p>
        </div>
      </div>
    </div>
  );
};

export default PaymentCallback;
