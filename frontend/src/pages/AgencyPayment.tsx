import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { formatUsingSelectedCurrency } from '../utils/format';
import { useSelectedCurrency } from '../hooks/useSelectedCurrency';
import {
  FiCheck,
  FiStar,
  FiCreditCard,
  FiShield,
  FiTrendingUp,
  FiUsers,
  FiBarChart,
  FiHeadphones
} from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

interface SubscriptionPlan {
  name: string;
  price: number;
  features: string[];
  duration: number;
}

interface SubscriptionPlans {
  basic: SubscriptionPlan;
  premium: SubscriptionPlan;
  enterprise: SubscriptionPlan;
}

const AgencyPayment: React.FC = () => {
  const currency = useSelectedCurrency();
  const [selectedPlan, setSelectedPlan] = useState<string>('basic');
  const navigate = useNavigate();

  // Fetch subscription plans
  const { data: plansData, isLoading } = useQuery<{ plans: SubscriptionPlans }>({
    queryKey: ['subscriptionPlans'],
    queryFn: async () => {
      const response = await axios.get('/api/agency/plans');
      return response.data;
    }
  });

  // Initiate payment mutation
  const initiatePaymentMutation = useMutation({
    mutationFn: async (plan: string) => {
      const response = await axios.post(
        '/api/agency/initiate',
        { plan }
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success('Payment initiated successfully!');
      // In a real implementation, redirect to Flutterwave
      window.location.href = data.paymentUrl;
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Payment initiation failed');
    }
  });

  const handlePayment = () => {
    initiatePaymentMutation.mutate(selectedPlan);
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const plans = plansData?.plans;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Agency Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Select a subscription plan to activate your agency account and start creating events immediately after payment confirmation.
          </p>
        </div>

        {/* Benefits Section */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-lg p-8 text-white mb-12">
          <h2 className="text-2xl font-bold mb-6 text-center">Why Choose Evince Events?</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <FiTrendingUp className="w-8 h-8 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Low Fees</h3>
              <p className="text-orange-100 text-sm">Only 5% platform fee vs 10-15% competitors</p>
            </div>
            <div className="text-center">
              <FiShield className="w-8 h-8 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Instant Approval</h3>
              <p className="text-orange-100 text-sm">Auto-approved after payment confirmation</p>
            </div>
            <div className="text-center">
              <FiUsers className="w-8 h-8 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Local Market</h3>
              <p className="text-orange-100 text-sm">Access to Ugandan event-goers</p>
            </div>
            <div className="text-center">
              <FiBarChart className="w-8 h-8 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Pro Tools</h3>
              <p className="text-orange-100 text-sm">Advanced analytics & QR scanning</p>
            </div>
          </div>
        </div>

        {/* Pricing Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {plans && Object.entries(plans).map(([planKey, plan]) => (
            <div
              key={planKey}
              className={`relative bg-white rounded-lg shadow-lg border-2 transition-all duration-200 ${selectedPlan === planKey
                ? 'border-orange-500 transform scale-105'
                : 'border-gray-200 hover:border-orange-300'
                }`}
            >
              {planKey === 'premium' && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-medium flex items-center">
                    <FiStar className="w-4 h-4 mr-1" />
                    Most Popular
                  </span>
                </div>
              )}

              <div className="p-8">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <div className="text-4xl font-bold text-orange-600 mb-2">
                    {formatUsingSelectedCurrency(plan.price, {}, currency)}
                  </div>
                  <p className="text-gray-600">per month</p>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <FiCheck className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setSelectedPlan(planKey)}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${selectedPlan === planKey
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  {selectedPlan === planKey ? 'Selected' : 'Select Plan'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Payment Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Complete Your Payment
          </h2>

          {plans && (
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Selected Plan:</h3>
              <div className="flex justify-between items-center">
                <span className="text-lg text-gray-700">
                  {plans[selectedPlan as keyof SubscriptionPlans].name}
                </span>
                <span className="text-2xl font-bold text-orange-600">
                  {formatUsingSelectedCurrency(plans[selectedPlan as keyof SubscriptionPlans].price, {}, currency)}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Monthly subscription • Auto-renewal
              </p>
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div className="flex items-center p-4 bg-green-50 border border-green-200 rounded-lg">
              <FiShield className="w-5 h-5 text-green-600 mr-3" />
              <div>
                <p className="font-medium text-green-800">Instant Activation</p>
                <p className="text-sm text-green-600">Your account will be approved immediately after payment</p>
              </div>
            </div>

            <div className="flex items-center p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <FiHeadphones className="w-5 h-5 text-blue-600 mr-3" />
              <div>
                <p className="font-medium text-blue-800">24/7 Support</p>
                <p className="text-sm text-blue-600">Get help whenever you need it</p>
              </div>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={initiatePaymentMutation.isPending}
            className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white py-4 px-6 rounded-lg font-medium text-lg transition-colors flex items-center justify-center"
          >
            {initiatePaymentMutation.isPending ? (
              <LoadingSpinner />
            ) : (
              <>
                <FiCreditCard className="w-5 h-5 mr-2" />
                Pay Now & Activate Account
              </>
            )}
          </button>

          <p className="text-center text-sm text-gray-600 mt-4">
            Secure payment powered by Flutterwave • Mobile Money, Cards & Bank Transfer accepted
          </p>
        </div>

        {/* FAQ Section */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Frequently Asked Questions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">
                How quickly is my account approved?
              </h3>
              <p className="text-gray-600">
                Your agency account is automatically approved immediately after successful payment confirmation. No waiting period!
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">
                What payment methods are accepted?
              </h3>
              <p className="text-gray-600">
                We accept Mobile Money (MTN, Airtel), Visa/Mastercard, and bank transfers through our secure Flutterwave integration.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">
                Can I change my plan later?
              </h3>
              <p className="text-gray-600">
                Yes! You can upgrade or downgrade your plan at any time. Changes take effect on your next billing cycle.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-3">
                What's the platform fee?
              </h3>
              <p className="text-gray-600">
                We charge only 5% per ticket sale, which is significantly lower than competitors who charge 10-15%.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgencyPayment;
