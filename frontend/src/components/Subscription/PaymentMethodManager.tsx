import React, { useState } from 'react';
import { FiCreditCard, FiSmartphone, FiDollarSign, FiPlus, FiTrash2 } from 'react-icons/fi';
import LoadingSpinner from '../UI/LoadingSpinner';

interface PaymentMethod {
  type: 'card' | 'mobile_money' | 'bank_transfer';
  last4?: string;
  brand?: string;
  phoneNumber?: string;
  provider?: string;
  accountNumber?: string;
  bankName?: string;
}

interface PaymentMethodManagerProps {
  currentMethod?: PaymentMethod;
  onUpdate: (method: PaymentMethod) => Promise<void>;
}

const PaymentMethodManager: React.FC<PaymentMethodManagerProps> = ({ currentMethod, onUpdate }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedType, setSelectedType] = useState<'card' | 'mobile_money' | 'bank_transfer'>('mobile_money');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form fields
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [provider, setProvider] = useState('MTN');
  const [accountNumber, setAccountNumber] = useState('');
  const [bankName, setBankName] = useState('');

  const handleAddPaymentMethod = async () => {
    try {
      setProcessing(true);
      setError(null);

      let paymentMethod: PaymentMethod;

      if (selectedType === 'card') {
        // In production, this would integrate with Flutterwave/Stripe tokenization
        paymentMethod = {
          type: 'card',
          last4: cardNumber.slice(-4),
          brand: 'Visa' // Would be detected from card number
        };
      } else if (selectedType === 'mobile_money') {
        paymentMethod = {
          type: 'mobile_money',
          phoneNumber,
          provider
        };
      } else {
        paymentMethod = {
          type: 'bank_transfer',
          accountNumber,
          bankName
        };
      }

      await onUpdate(paymentMethod);
      setShowAddModal(false);
      resetForm();
    } catch (error: any) {
      setError(error.message || 'Failed to add payment method');
    } finally {
      setProcessing(false);
    }
  };

  const resetForm = () => {
    setCardNumber('');
    setExpiryDate('');
    setCvv('');
    setPhoneNumber('');
    setProvider('MTN');
    setAccountNumber('');
    setBankName('');
    setError(null);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Payment Method</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors"
        >
          <FiPlus className="w-4 h-4 mr-2" />
          {currentMethod ? 'Update' : 'Add'} Payment Method
        </button>
      </div>

      {currentMethod ? (
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center">
            {currentMethod.type === 'card' && <FiCreditCard className="w-6 h-6 text-gray-600 mr-3" />}
            {currentMethod.type === 'mobile_money' && <FiSmartphone className="w-6 h-6 text-gray-600 mr-3" />}
            {currentMethod.type === 'bank_transfer' && <FiDollarSign className="w-6 h-6 text-gray-600 mr-3" />}
            
            <div>
              <div className="text-sm font-medium text-gray-900 capitalize">
                {currentMethod.type.replace('_', ' ')}
              </div>
              {currentMethod.type === 'card' && (
                <div className="text-sm text-gray-600">
                  {currentMethod.brand} •••• {currentMethod.last4}
                </div>
              )}
              {currentMethod.type === 'mobile_money' && (
                <div className="text-sm text-gray-600">
                  {currentMethod.provider} - {currentMethod.phoneNumber}
                </div>
              )}
              {currentMethod.type === 'bank_transfer' && (
                <div className="text-sm text-gray-600">
                  {currentMethod.bankName} - {currentMethod.accountNumber}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <FiCreditCard className="w-12 h-12 mx-auto mb-3 text-gray-400" />
          <p>No payment method added yet</p>
          <p className="text-sm mt-1">Add a payment method to enable automatic billing</p>
        </div>
      )}

      {/* Add/Update Payment Method Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {currentMethod ? 'Update' : 'Add'} Payment Method
            </h3>

            {/* Payment Type Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Payment Type
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => setSelectedType('mobile_money')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedType === 'mobile_money'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <FiSmartphone className="w-6 h-6 mx-auto mb-1" />
                  <div className="text-xs font-medium">Mobile Money</div>
                </button>
                <button
                  onClick={() => setSelectedType('card')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedType === 'card'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <FiCreditCard className="w-6 h-6 mx-auto mb-1" />
                  <div className="text-xs font-medium">Card</div>
                </button>
                <button
                  onClick={() => setSelectedType('bank_transfer')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    selectedType === 'bank_transfer'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <FiDollarSign className="w-6 h-6 mx-auto mb-1" />
                  <div className="text-xs font-medium">Bank</div>
                </button>
              </div>
            </div>

            {/* Mobile Money Form */}
            {selectedType === 'mobile_money' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Provider
                  </label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    <option value="MTN">MTN Mobile Money</option>
                    <option value="Airtel">Airtel Money</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="256700000000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>
            )}

            {/* Card Form */}
            {selectedType === 'card' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\s/g, ''))}
                    placeholder="1234 5678 9012 3456"
                    maxLength={16}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      placeholder="MM/YY"
                      maxLength={5}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      CVV
                    </label>
                    <input
                      type="text"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      placeholder="123"
                      maxLength={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Bank Transfer Form */}
            {selectedType === 'bank_transfer' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="e.g., Stanbic Bank"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="1234567890"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
                disabled={processing}
                className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddPaymentMethod}
                disabled={processing}
                className="flex-1 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                {processing ? (
                  <>
                    <LoadingSpinner size="sm" />
                    <span className="ml-2">Saving...</span>
                  </>
                ) : (
                  'Save Payment Method'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentMethodManager;
