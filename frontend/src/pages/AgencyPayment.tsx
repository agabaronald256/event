import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { FiCheck, FiCreditCard, FiShield, FiStar } from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

type PlanId = 'starter' | 'professional' | 'enterprise';
type BillingCycle = 'monthly' | 'yearly';

interface SubscriptionPlan {
  id: PlanId;
  name: string;
  price: number;
  monthlyFee: number;
  yearlyFee: number;
  commissionRate: number;
  maxTicketsPerEvent: number | null;
  featureList: string[];
}

type SubscriptionPlans = Record<PlanId, SubscriptionPlan>;

const formatUGX = (amount: number) => new Intl.NumberFormat('en-UG', {
  style: 'currency', currency: 'UGX', maximumFractionDigits: 0
}).format(amount);

const AgencyPayment: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const requestedPlan = searchParams.get('plan');
  const requestedCycle = searchParams.get('billingCycle');
  const [selectedPlan, setSelectedPlan] = useState<PlanId>(
    requestedPlan === 'professional' || requestedPlan === 'enterprise' ? requestedPlan : 'starter'
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(requestedCycle === 'yearly' ? 'yearly' : 'monthly');

  const { data: plansData, isLoading, isError } = useQuery<{ plans: SubscriptionPlans }>({
    queryKey: ['organizerSubscriptionPlans'],
    queryFn: async () => (await axios.get('/api/agency/plans')).data
  });

  const initiatePaymentMutation = useMutation({
    mutationFn: async () => (await axios.post('/api/agency/initiate', { plan: selectedPlan, billingCycle })).data,
    onSuccess: data => {
      if (!data.paymentUrl) {
        toast.error('The payment provider did not return a checkout link.');
        return;
      }
      window.location.assign(data.paymentUrl);
    },
    onError: (error: any) => toast.error(error.response?.data?.message || 'Could not start secure checkout. Please try again.')
  });

  if (isLoading) return <LoadingSpinner />;
  if (isError || !plansData?.plans) {
    return <div className="mx-auto my-16 max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-800">We couldn’t load the current plans. Please refresh and try again.</div>;
  }

  const plans = plansData.plans;
  const chosenPlan = plans[selectedPlan];
  const amount = billingCycle === 'yearly' ? chosenPlan.yearlyFee : chosenPlan.monthlyFee;

  const continueWithPlan = () => {
    if (selectedPlan === 'starter') {
      navigate('/dashboard');
      return;
    }
    initiatePaymentMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-700">Organizer plans</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">Choose the plan for your events</h1>
          <p className="mx-auto mt-3 max-w-2xl text-neutral-600">Plan limits and ticket fees match the rules applied by the platform.</p>
        </div>

        <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
          <span className={billingCycle === 'monthly' ? 'font-semibold text-neutral-900' : 'text-neutral-500'}>Monthly</span>
          <button type="button" aria-label="Toggle yearly billing" aria-pressed={billingCycle === 'yearly'} onClick={() => setBillingCycle(cycle => cycle === 'monthly' ? 'yearly' : 'monthly')} className="relative h-7 w-12 rounded-full bg-neutral-300 transition aria-pressed:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
          <span className={billingCycle === 'yearly' ? 'font-semibold text-neutral-900' : 'text-neutral-500'}>Yearly</span>
          {billingCycle === 'yearly' && <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">2 months free</span>}
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {(['starter', 'professional', 'enterprise'] as PlanId[]).map(planId => {
            const plan = plans[planId];
            const planPrice = billingCycle === 'yearly' ? plan.yearlyFee : plan.monthlyFee;
            const isSelected = selectedPlan === planId;
            return (
              <article key={planId} className={`relative flex flex-col rounded-3xl border bg-white p-7 shadow-sm transition ${isSelected ? 'border-orange-500 ring-2 ring-orange-100' : 'border-neutral-200'}`}>
                {planId === 'professional' && <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-orange-600 px-3 py-1 text-xs font-bold text-white"><FiStar /> Most popular</span>}
                <h2 className="text-center text-2xl font-bold text-neutral-900">{plan.name}</h2>
                <p className="mt-4 text-center text-3xl font-extrabold text-neutral-900">{planPrice === 0 ? 'Free' : formatUGX(planPrice)}<span className="text-sm font-medium text-neutral-500">{planPrice > 0 ? `/${billingCycle === 'monthly' ? 'month' : 'year'}` : ''}</span></p>
                <p className="mt-2 text-center text-sm text-neutral-600">{(plan.commissionRate * 100).toFixed(1)}% fee per ticket sold</p>
                <p className="mt-1 text-center text-xs text-neutral-500">{plan.maxTicketsPerEvent == null ? 'Unlimited' : plan.maxTicketsPerEvent.toLocaleString()} tickets per event</p>
                <ul className="my-7 flex-1 space-y-3">
                  {plan.featureList.map(feature => <li key={feature} className="flex items-start gap-2 text-sm text-neutral-700"><FiCheck aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-600" />{feature}</li>)}
                </ul>
                <button type="button" aria-pressed={isSelected} onClick={() => setSelectedPlan(planId)} className={`w-full rounded-xl px-5 py-3 font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200 ${isSelected ? 'bg-orange-600 text-white hover:bg-orange-700' : 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200'}`}>
                  {isSelected ? 'Selected plan' : 'Choose plan'}
                </button>
              </article>
            );
          })}
        </div>

        <section className="mx-auto mt-8 max-w-2xl rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex items-center gap-3">
            <span className="rounded-xl bg-orange-50 p-3 text-orange-700"><FiShield className="h-5 w-5" /></span>
            <div><h2 className="text-xl font-bold text-neutral-900">{selectedPlan === 'starter' ? 'Starter is ready' : 'Secure checkout'}</h2><p className="text-sm text-neutral-600">{selectedPlan === 'starter' ? 'No subscription payment is needed.' : 'You’ll pay Flutterwave in UGX. Your plan activates after payment verification.'}</p></div>
          </div>
          <div className="mb-5 flex items-center justify-between border-y border-neutral-100 py-4">
            <span className="font-semibold text-neutral-800">{chosenPlan.name} · {billingCycle}</span>
            <span className="text-xl font-extrabold text-neutral-900">{amount === 0 ? 'Free' : formatUGX(amount)}</span>
          </div>
          <button type="button" onClick={continueWithPlan} disabled={initiatePaymentMutation.isPending} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 font-bold text-white transition hover:bg-orange-700 disabled:cursor-wait disabled:opacity-60">
            {initiatePaymentMutation.isPending ? <LoadingSpinner /> : <><FiCreditCard />{selectedPlan === 'starter' ? 'Continue to dashboard' : 'Pay securely with Flutterwave'}</>}
          </button>
          {selectedPlan !== 'starter' && <p className="mt-3 text-center text-xs text-neutral-500">Amount charged: {formatUGX(amount)} · {billingCycle} billing</p>}
        </section>
      </div>
    </div>
  );
};

export default AgencyPayment;
