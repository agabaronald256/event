import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  FiCheck, FiX, FiCreditCard, FiCalendar, FiAlertCircle,
  FiTrendingUp, FiTrendingDown, FiClock, FiDollarSign
} from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import PaymentMethodManager from '../components/Subscription/PaymentMethodManager';

interface PlanConfig {
  maxTicketsPerEvent: number;
  maxEventsPerMonth: number;
  customBranding: boolean;
  advancedAnalytics: boolean;
  emailMarketing: boolean;
  apiAccess: boolean;
  whiteLabel: boolean;
  dedicatedSupport: boolean;
  commissionRate: number;
  monthlyFee: number;
}

interface Subscription {
  _id: string;
  plan: 'starter' | 'professional' | 'enterprise';
  status: 'trial' | 'active' | 'past_due' | 'cancelled' | 'expired';
  billingCycle: 'monthly' | 'yearly';
  amount: number;
  currency: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  trialStart?: Date;
  trialEnd?: Date;
  cancelledAt?: Date;
  cancelAtPeriodEnd: boolean;
  paymentMethod?: {
    type: 'card' | 'mobile_money' | 'bank_transfer';
    last4?: string;
    brand?: string;
  };
}

const Subscription: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [plans, setPlans] = useState<Record<string, PlanConfig>>({});
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showDowngradeModal, setShowDowngradeModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSubscriptionData();
  }, []);

  const fetchSubscriptionData = async () => {
    try {
      setLoading(true);
      const subResponse = await fetch(`${import.meta.env.VITE_API_URL}/api/subscriptions/current`, {
        credentials: 'include'
      });
      const subData = await subResponse.json();
      
      if (subData.success && subData.subscription) {
        setSubscription(subData.subscription);
        setBillingCycle(subData.subscription.billingCycle);
      }

      // Fetch available plans
      const plansResponse = await fetch(`${import.meta.env.VITE_API_URL}/api/subscriptions/plans`);
      const plansData = await plansResponse.json();
      
      if (plansData.success) {
        setPlans(plansData.plans);
      }
    } catch (error) {
      console.error('Error fetching subscription data:', error);
      setError('Failed to load subscription data');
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

  const calculateProratedAmount = (newPlan: string): number => {
    if (!subscription || !plans[newPlan]) return 0;

    const currentPlanConfig = plans[subscription.plan];
    const newPlanConfig = plans[newPlan];

    const daysRemaining = Math.ceil(
      (new Date(subscription.currentPeriodEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    const totalDays = subscription.billingCycle === 'monthly' ? 30 : 365;
    
    const proratedCredit = (subscription.amount / totalDays) * daysRemaining;
    const newAmount = billingCycle === 'yearly' 
      ? newPlanConfig.monthlyFee * 10 
      : newPlanConfig.monthlyFee;

    return Math.max(0, newAmount - proratedCredit);
  };

  const handleUpgrade = async () => {
    if (!selectedPlan) return;

    try {
      setProcessing(true);
      setError(null);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/subscriptions/upgrade`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          newPlan: selectedPlan,
          billingCycle
        })
      });

      const data = await response.json();

      if (data.success) {
        setShowUpgradeModal(false);
        await fetchSubscriptionData();
        alert('Plan upgraded successfully!');
      } else {
        setError(data.message || 'Failed to upgrade plan');
      }
    } catch (error) {
      console.error('Error upgrading plan:', error);
      setError('Failed to upgrade plan');
    } finally {
      setProcessing(false);
    }
  };

  const handleDowngrade = async () => {
    if (!selectedPlan) return;

    try {
      setProcessing(true);
      setError(null);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/subscriptions/downgrade`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          newPlan: selectedPlan
        })
      });

      const data = await response.json();

      if (data.success) {
        setShowDowngradeModal(false);
        await fetchSubscriptionData();
        alert('Plan downgrade scheduled for end of billing period');
      } else {
        setError(data.message || 'Failed to downgrade plan');
      }
    } catch (error) {
      console.error('Error downgrading plan:', error);
      setError('Failed to downgrade plan');
    } finally {
      setProcessing(false);
    }
  };

  const handleCancel = async () => {
    try {
      setProcessing(true);
      setError(null);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/subscriptions/cancel`, {
        method: 'POST',
        credentials: 'include'
      });

      const data = await response.json();

      if (data.success) {
        setShowCancelModal(false);
        await fetchSubscriptionData();
        alert('Subscription cancelled. Access will continue until end of billing period.');
      } else {
        setError(data.message || 'Failed to cancel subscription');
      }
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      setError('Failed to cancel subscription');
    } finally {
      setProcessing(false);
    }
  };

  const handleUpdatePaymentMethod = async (paymentMethod: any) => {
    // In production, this would update the payment method via API
    // For now, we'll just log it
    console.log('Updating payment method:', paymentMethod);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Refresh subscription data
    await fetchSubscriptionData();
  };

  const openUpgradeModal = (plan: string) => {
    setSelectedPlan(plan);
    setShowUpgradeModal(true);
  };

  const openDowngradeModal = (plan: string) => {
    setSelectedPlan(plan);
    setShowDowngradeModal(true);
  };

  const getPlanFeatures = (plan: string): string[] => {
    const config = plans[plan];
    if (!config) return [];

    const features = [
      `${config.maxTicketsPerEvent === Infinity ? 'Unlimited' : config.maxTicketsPerEvent} tickets per event`,
      `${config.maxEventsPerMonth === Infinity ? 'Unlimited' : config.maxEventsPerMonth} events per month`,
      `${config.commissionRate * 100}% platform commission`
    ];

    if (config.customBranding) features.push('Custom branding');
    if (config.advancedAnalytics) features.push('Advanced analytics');
    if (config.emailMarketing) features.push('Email marketing tools');
    if (config.apiAccess) features.push('API access');
    if (config.whiteLabel) features.push('White-label solution');
    if (config.dedicatedSupport) features.push('Dedicated support');

    return features;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const trialDaysRemaining = calculateTrialDaysRemaining();
  const isOnTrial = subscription?.status === 'trial';

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Subscription Management</h1>
          <p className="text-gray-600 mt-2">Manage your plan and billing settings</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
            <FiAlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-red-800 font-medium">Error</h3>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Current Subscription Status */}
        {subscription && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Current Plan</h2>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                subscription.status === 'active' ? 'bg-green-100 text-green-800' :
                subscription.status === 'trial' ? 'bg-blue-100 text-blue-800' :
                subscription.status === 'cancelled' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Plan Details */}
              <div>
                <div className="text-sm text-gray-600 mb-1">Plan</div>
                <div className="text-2xl font-bold text-gray-900 capitalize">
                  {subscription.plan}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {subscription.billingCycle === 'monthly' ? 'Monthly' : 'Yearly'} billing
                </div>
              </div>

              {/* Billing Amount */}
              <div>
                <div className="text-sm text-gray-600 mb-1">Amount</div>
                <div className="text-2xl font-bold text-gray-900">
                  {subscription.currency} {subscription.amount.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  per {subscription.billingCycle === 'monthly' ? 'month' : 'year'}
                </div>
              </div>

              {/* Renewal Date */}
              <div>
                <div className="text-sm text-gray-600 mb-1">
                  {subscription.cancelAtPeriodEnd ? 'Expires on' : 'Renews on'}
                </div>
                <div className="text-lg font-semibold text-gray-900">
                  {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                </div>
                {subscription.cancelAtPeriodEnd && (
                  <div className="text-sm text-yellow-600 mt-1">
                    Cancellation scheduled
                  </div>
                )}
              </div>
            </div>

            {/* Trial Period Warning */}
            {isOnTrial && trialDaysRemaining > 0 && (
              <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start">
                <FiClock className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="text-blue-800 font-medium">Trial Period Active</h3>
                  <p className="text-blue-700 text-sm mt-1">
                    You have {trialDaysRemaining} day{trialDaysRemaining !== 1 ? 's' : ''} remaining in your free trial.
                    Add a payment method to continue after the trial ends.
                  </p>
                </div>
              </div>
            )}

            {/* Payment Method */}
            {subscription.paymentMethod && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Payment Method</h3>
                <div className="flex items-center">
                  <FiCreditCard className="w-5 h-5 text-gray-400 mr-3" />
                  <div>
                    <div className="text-sm text-gray-900 capitalize">
                      {subscription.paymentMethod.type.replace('_', ' ')}
                      {subscription.paymentMethod.brand && ` - ${subscription.paymentMethod.brand}`}
                    </div>
                    {subscription.paymentMethod.last4 && (
                      <div className="text-sm text-gray-600">
                        •••• {subscription.paymentMethod.last4}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Available Plans */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Available Plans</h2>
            
            {/* Billing Cycle Toggle */}
            <div className="flex items-center">
              <span className={`mr-3 text-sm ${billingCycle === 'monthly' ? 'text-gray-900 font-medium' : 'text-gray-600'}`}>
                Monthly
              </span>
              <button
                onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className={`ml-3 text-sm ${billingCycle === 'yearly' ? 'text-gray-900 font-medium' : 'text-gray-600'}`}>
                Yearly
              </span>
              {billingCycle === 'yearly' && (
                <span className="ml-2 bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                  Save 17%
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(plans).map(([planName, planConfig]) => {
              const isCurrentPlan = subscription?.plan === planName;
              const canUpgrade = subscription && 
                ((subscription.plan === 'starter' && planName !== 'starter') ||
                 (subscription.plan === 'professional' && planName === 'enterprise'));
              const canDowngrade = subscription &&
                ((subscription.plan === 'enterprise' && planName !== 'enterprise') ||
                 (subscription.plan === 'professional' && planName === 'starter'));

              const monthlyPrice = planConfig.monthlyFee;
              const yearlyPrice = planConfig.monthlyFee * 10;
              const displayPrice = billingCycle === 'monthly' ? monthlyPrice : yearlyPrice;

              return (
                <div
                  key={planName}
                  className={`bg-white rounded-lg shadow-md p-6 border-2 transition-all ${
                    isCurrentPlan 
                      ? 'border-orange-500 ring-2 ring-orange-500/20' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold text-gray-900 capitalize mb-2">
                      {planName}
                    </h3>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      UGX {displayPrice.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">
                      per {billingCycle === 'monthly' ? 'month' : 'year'}
                    </div>
                    <div className="text-sm text-gray-600 mt-2">
                      + {planConfig.commissionRate * 100}% per ticket
                    </div>
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-6">
                    {getPlanFeatures(planName).map((feature, index) => (
                      <li key={index} className="flex items-start text-sm">
                        <FiCheck className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Action Button */}
                  {isCurrentPlan ? (
                    <button
                      disabled
                      className="w-full py-2 px-4 bg-gray-100 text-gray-600 rounded-lg font-medium cursor-not-allowed"
                    >
                      Current Plan
                    </button>
                  ) : canUpgrade ? (
                    <button
                      onClick={() => openUpgradeModal(planName)}
                      className="w-full py-2 px-4 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center"
                    >
                      <FiTrendingUp className="w-4 h-4 mr-2" />
                      Upgrade
                    </button>
                  ) : canDowngrade ? (
                    <button
                      onClick={() => openDowngradeModal(planName)}
                      className="w-full py-2 px-4 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center"
                    >
                      <FiTrendingDown className="w-4 h-4 mr-2" />
                      Downgrade
                    </button>
                  ) : (
                    <button
                      disabled
                      className="w-full py-2 px-4 bg-gray-100 text-gray-400 rounded-lg font-medium cursor-not-allowed"
                    >
                      Not Available
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment Method Management */}
        {subscription && subscription.plan !== 'starter' && (
          <div className="mb-8">
            <PaymentMethodManager
              currentMethod={subscription.paymentMethod}
              onUpdate={handleUpdatePaymentMethod}
            />
          </div>
        )}

        {/* Cancel Subscription */}
        {subscription && !subscription.cancelAtPeriodEnd && subscription.plan !== 'starter' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Cancel Subscription</h2>
            <p className="text-gray-600 mb-4">
              If you cancel your subscription, you'll continue to have access to your current plan
              until the end of your billing period on {new Date(subscription.currentPeriodEnd).toLocaleDateString()}.
            </p>
            <button
              onClick={() => setShowCancelModal(true)}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
            >
              Cancel Subscription
            </button>
          </div>
        )}

        {/* Upgrade Modal */}
        {showUpgradeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Confirm Upgrade</h3>
              
              <div className="mb-6">
                <p className="text-gray-700 mb-4">
                  You're upgrading to the <span className="font-semibold capitalize">{selectedPlan}</span> plan.
                </p>
                
                {subscription && (
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Current plan:</span>
                      <span className="font-medium capitalize">{subscription.plan}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">New plan:</span>
                      <span className="font-medium capitalize">{selectedPlan}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Billing cycle:</span>
                      <span className="font-medium capitalize">{billingCycle}</span>
                    </div>
                    <div className="border-t border-gray-200 pt-2 mt-2">
                      <div className="flex justify-between">
                        <span className="text-gray-900 font-medium">Prorated charge:</span>
                        <span className="text-gray-900 font-bold">
                          UGX {calculateProratedAmount(selectedPlan).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <p className="text-sm text-gray-600 mt-4">
                  Your new plan features will be available immediately after upgrade.
                </p>
              </div>

              {error && (
                <div className="mb-4 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowUpgradeModal(false);
                    setError(null);
                  }}
                  disabled={processing}
                  className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpgrade}
                  disabled={processing}
                  className="flex-1 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {processing ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span className="ml-2">Processing...</span>
                    </>
                  ) : (
                    'Confirm Upgrade'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Downgrade Modal */}
        {showDowngradeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Confirm Downgrade</h3>
              
              <div className="mb-6">
                <p className="text-gray-700 mb-4">
                  You're downgrading to the <span className="font-semibold capitalize">{selectedPlan}</span> plan.
                </p>
                
                {subscription && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <div className="flex items-start">
                      <FiAlertCircle className="w-5 h-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-yellow-800">
                        <p className="font-medium mb-1">Important:</p>
                        <p>
                          Your downgrade will take effect on {new Date(subscription.currentPeriodEnd).toLocaleDateString()}.
                          You'll continue to have access to your current plan features until then.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Current plan:</span>
                    <span className="font-medium capitalize">{subscription?.plan}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">New plan:</span>
                    <span className="font-medium capitalize">{selectedPlan}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Effective date:</span>
                    <span className="font-medium">
                      {subscription && new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mt-4">
                  Your existing event data will be preserved, but some features may become unavailable.
                </p>
              </div>

              {error && (
                <div className="mb-4 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowDowngradeModal(false);
                    setError(null);
                  }}
                  disabled={processing}
                  className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDowngrade}
                  disabled={processing}
                  className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {processing ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span className="ml-2">Processing...</span>
                    </>
                  ) : (
                    'Confirm Downgrade'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cancel Modal */}
        {showCancelModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Cancel Subscription</h3>
              
              <div className="mb-6">
                <p className="text-gray-700 mb-4">
                  Are you sure you want to cancel your subscription?
                </p>
                
                {subscription && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                    <div className="flex items-start">
                      <FiAlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-red-800">
                        <p className="font-medium mb-1">What happens next:</p>
                        <ul className="list-disc list-inside space-y-1">
                          <li>Your subscription will remain active until {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</li>
                          <li>After that, you'll be downgraded to the Starter plan</li>
                          <li>You won't be charged again</li>
                          <li>Your event data will be preserved</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                <p className="text-sm text-gray-600">
                  You can reactivate your subscription at any time before the end of your billing period.
                </p>
              </div>

              {error && (
                <div className="mb-4 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowCancelModal(false);
                    setError(null);
                  }}
                  disabled={processing}
                  className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  Keep Subscription
                </button>
                <button
                  onClick={handleCancel}
                  disabled={processing}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {processing ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span className="ml-2">Processing...</span>
                    </>
                  ) : (
                    'Cancel Subscription'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Subscription;
