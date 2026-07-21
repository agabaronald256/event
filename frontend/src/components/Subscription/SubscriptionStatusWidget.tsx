import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCreditCard, FiAlertCircle, FiCheckCircle, FiClock } from 'react-icons/fi';

interface Subscription {
  plan: 'starter' | 'professional' | 'enterprise';
  status: 'trial' | 'active' | 'past_due' | 'cancelled' | 'expired';
  currentPeriodEnd: Date;
  trialEnd?: Date;
  cancelAtPeriodEnd: boolean;
}

const SubscriptionStatusWidget: React.FC = () => {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubscription();
  }, []);

  const fetchSubscription = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/subscriptions/current`, {
        credentials: 'include'
      });
      const data = await response.json();
      
      if (data.success && data.subscription) {
        setSubscription(data.subscription);
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTrialDaysRemaining = (): number => {
    if (!subscription?.trialEnd) return 0;
    const now = new Date();
    const trialEnd = new Date(subscription.trialEnd);
    const diff = trialEnd.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  if (loading) {
    return null;
  }

  if (!subscription) {
    return null;
  }

  const isOnTrial = subscription.status === 'trial';
  const trialDaysRemaining = calculateTrialDaysRemaining();
  const showTrialWarning = isOnTrial && trialDaysRemaining <= 7;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center">
          <FiCreditCard className="w-5 h-5 text-gray-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">Subscription</h3>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          subscription.status === 'active' ? 'bg-green-100 text-green-800' :
          subscription.status === 'trial' ? 'bg-blue-100 text-blue-800' :
          subscription.status === 'cancelled' ? 'bg-yellow-100 text-yellow-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
        </span>
      </div>

      <div className="space-y-3">
        <div>
          <div className="text-sm text-gray-600">Current Plan</div>
          <div className="text-xl font-bold text-gray-900 capitalize">
            {subscription.plan}
          </div>
        </div>

        {isOnTrial && (
          <div className={`flex items-start p-3 rounded-lg ${
            showTrialWarning ? 'bg-yellow-50 border border-yellow-200' : 'bg-blue-50 border border-blue-200'
          }`}>
            <FiClock className={`w-5 h-5 mr-2 mt-0.5 flex-shrink-0 ${
              showTrialWarning ? 'text-yellow-600' : 'text-blue-600'
            }`} />
            <div>
              <div className={`text-sm font-medium ${
                showTrialWarning ? 'text-yellow-800' : 'text-blue-800'
              }`}>
                Trial Period
              </div>
              <div className={`text-sm ${
                showTrialWarning ? 'text-yellow-700' : 'text-blue-700'
              }`}>
                {trialDaysRemaining} day{trialDaysRemaining !== 1 ? 's' : ''} remaining
              </div>
            </div>
          </div>
        )}

        {subscription.cancelAtPeriodEnd && (
          <div className="flex items-start p-3 rounded-lg bg-yellow-50 border border-yellow-200">
            <FiAlertCircle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-sm font-medium text-yellow-800">
                Cancellation Scheduled
              </div>
              <div className="text-sm text-yellow-700">
                Expires {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
              </div>
            </div>
          </div>
        )}

        {!subscription.cancelAtPeriodEnd && subscription.status === 'active' && (
          <div className="text-sm text-gray-600">
            Renews on {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
          </div>
        )}
      </div>

      <Link
        to="/subscription"
        className="mt-4 block w-full text-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-lg font-medium transition-colors"
      >
        Manage Subscription
      </Link>
    </div>
  );
};

export default SubscriptionStatusWidget;
