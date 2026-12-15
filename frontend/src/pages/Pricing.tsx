import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FiCheck, FiX, FiStar, FiUsers, FiTrendingUp, FiShield,
  FiCreditCard, FiBarChart, FiMail, FiPhone, FiGlobe,
  FiZap, FiTarget, FiAward, FiHelpCircle, FiArrowRight
} from 'react-icons/fi';
import { formatUsingSelectedCurrency } from '../utils/format';
import { useSelectedCurrency } from '../hooks/useSelectedCurrency';
import { useAuth } from '../contexts/AuthContext';

const Pricing: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const currency = useSelectedCurrency();
  const navigate = useNavigate();
  const { user } = useAuth();

  const choosePlan = (plan: string) => {
    const query = new URLSearchParams({ plan, billingCycle }).toString();
    if (user?.role === 'agency') {
      navigate(`/agency/payment?${query}`);
      return;
    }
    navigate(`/register?${query}`);
  };

  const plans = [
    {
      id: 'starter',
      name: 'Starter',
      description: 'Perfect for small events and first-time organizers',
      price: { monthly: 0, yearly: 0 },
      ticketFee: 3.5,
      features: [
        'Up to 100 tickets per event',
        'Basic event page',
        'Email support',
        'Mobile money payments',
        'QR code tickets',
        'Basic analytics',
        'Social media sharing'
      ],
      limitations: [
        'Limited customization',
        'Basic support only',
        'No advanced analytics'
      ],
      popular: false,
      color: 'gray'
    },
    {
      id: 'professional',
      name: 'Professional',
      description: 'Ideal for growing event organizers and agencies',
      price: { monthly: 49000, yearly: 490000 },
      ticketFee: 2.9,
      features: [
        'Up to 1,000 tickets per event',
        'Custom event pages',
        'Priority email & phone support',
        'All payment methods',
        'Advanced QR features',
        'Detailed analytics & reports',
        'Email marketing tools',
        'Discount codes & promotions',
        'Custom branding',
        'Attendee management'
      ],
      limitations: [],
      popular: true,
      color: 'orange'
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'For large-scale events and organizations',
      price: { monthly: 149000, yearly: 1490000 },
      ticketFee: 2.5,
      features: [
        'Unlimited tickets',
        'White-label solution',
        'Dedicated account manager',
        '24/7 priority support',
        'All payment methods + invoicing',
        'Advanced security features',
        'Custom integrations',
        'API access',
        'Advanced analytics & BI',
        'Multi-user accounts',
        'Custom reporting',
        'Onsite support available'
      ],
      limitations: [],
      popular: false,
      color: 'purple'
    }
  ];

  const addOns = [
    {
      name: 'SMS Marketing',
      description: 'Send SMS notifications to attendees',
      price: 15000,
      icon: <FiMail className="w-5 h-5" />
    },
    {
      name: 'Advanced Analytics',
      description: 'Detailed insights and custom reports',
      price: 25000,
      icon: <FiBarChart className="w-5 h-5" />
    },
    {
      name: 'White-label Branding',
      description: 'Remove Evince branding completely',
      price: 35000,
      icon: <FiAward className="w-5 h-5" />
    },
    {
      name: 'API Access',
      description: 'Integrate with your existing systems',
      price: 45000,
      icon: <FiGlobe className="w-5 h-5" />
    }
  ];

  const faqs = [
    {
      question: 'How does the ticket fee work?',
      answer: 'The ticket fee is charged per ticket sold and is automatically deducted from your payout. This covers payment processing, platform maintenance, and customer support.'
    },
    {
      question: 'When do I get paid?',
      answer: 'Payouts are processed within 24-48 hours after your event ends. You can choose between mobile money, bank transfer, or check payments.'
    },
    {
      question: 'Can I change my plan anytime?',
      answer: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, and we\'ll prorate any charges.'
    },
    {
      question: 'What payment methods do you support?',
      answer: 'We support Mobile Money (MTN, Airtel), Visa/Mastercard, bank transfers, and for Enterprise clients, we also support invoicing and custom payment terms.'
    },
    {
      question: 'Is there a setup fee?',
      answer: 'No setup fees for any plan. You only pay the monthly subscription (if applicable) and per-ticket fees when you sell tickets.'
    },
    {
      question: 'Do you offer refunds?',
      answer: 'Monthly subscriptions can be cancelled anytime. Annual subscriptions are refundable within the first 30 days. Ticket fees are non-refundable.'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Nakamya',
      company: 'Kampala Arts Festival',
      image: 'https://randomuser.me/api/portraits/women/32.jpg',
      quote: 'Evince Events helped us sell 2,000+ tickets with zero technical issues. The analytics are incredible!',
      plan: 'Professional'
    },
    {
      name: 'David Mukasa',
      company: 'Uganda Tech Summit',
      image: 'https://randomuser.me/api/portraits/men/45.jpg',
      quote: 'The Enterprise plan gives us everything we need for our large conferences. Excellent support team!',
      plan: 'Enterprise'
    }
  ];

  const getColorClasses = (color: string, variant: 'bg' | 'text' | 'border' | 'ring') => {
    const colors = {
      gray: {
        bg: 'bg-gray-600',
        text: 'text-gray-600',
        border: 'border-gray-300',
        ring: 'ring-gray-500'
      },
      orange: {
        bg: 'bg-orange-600',
        text: 'text-orange-600',
        border: 'border-orange-300',
        ring: 'ring-orange-500'
      },
      purple: {
        bg: 'bg-purple-600',
        text: 'text-purple-600',
        border: 'border-purple-300',
        ring: 'ring-purple-500'
      }
    };
    return colors[color as keyof typeof colors][variant];
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-[#17232f] py-16 text-white sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-36 h-[28rem] w-[28rem] rounded-full bg-orange-500/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-24 h-[24rem] w-[24rem] rounded-full bg-amber-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-orange-200">Clear pricing for ambitious organizers</span>
          <h1 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            Simple plans.<br className="hidden sm:block" /> More room to grow.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
            Start free, then choose the tools and support that fit your events. No hidden fees.
          </p>
          
          {/* Billing Toggle */}
          <div className="mt-8 flex items-center justify-center gap-3">
            <span className={`text-sm font-semibold ${billingCycle === 'monthly' ? 'text-white' : 'text-slate-400'}`}>
              Monthly
            </span>
            <button
              type="button"
              aria-label="Toggle yearly billing"
              aria-pressed={billingCycle === 'yearly'}
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
              className="relative inline-flex h-7 w-12 items-center rounded-full border border-white/15 bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`text-sm font-semibold ${billingCycle === 'yearly' ? 'text-white' : 'text-slate-400'}`}>
              Yearly
            </span>
            {billingCycle === 'yearly' && (
              <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-bold text-emerald-200">
                Save 17%
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="relative py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3 lg:gap-7">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`relative flex h-full flex-col rounded-3xl border bg-white shadow-[0_18px_50px_rgba(23,35,47,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(23,35,47,0.12)] ${
                  plan.popular 
                    ? 'z-10 border-primary-400 ring-4 ring-primary-500/10 md:-translate-y-2'
                    : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="flex items-center rounded-full bg-primary-600 px-4 py-1.5 text-xs font-bold tracking-wide text-white shadow-lg shadow-primary-900/15">
                      <FiStar className="w-4 h-4 mr-1" />
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="flex h-full flex-col p-6 sm:p-8">
                  {/* Plan Header */}
                  <div className="text-center mb-8">
                    <h3 className="font-display mb-2 text-2xl font-extrabold tracking-tight text-neutral-900">{plan.name}</h3>
                    <p className="text-gray-600 mb-6">{plan.description}</p>
                    
                    <div className="mb-4">
                      <span className="font-display text-4xl font-extrabold tracking-tight text-neutral-900">
                        {plan.price[billingCycle] === 0 ? 'Free' : formatUsingSelectedCurrency(plan.price[billingCycle], {}, currency)}
                      </span>
                      {plan.price[billingCycle] > 0 && (
                        <span className="text-gray-500">/{billingCycle === 'monthly' ? 'month' : 'year'}</span>
                      )}
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-6">
                      + {plan.ticketFee}% per ticket sold
                    </div>

                    <button
                      type="button"
                      onClick={() => choosePlan(plan.id)}
                      className={`w-full rounded-xl px-6 py-3.5 font-bold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-200 ${
                        plan.popular
                          ? 'bg-orange-600 hover:bg-orange-700 text-white'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                      }`}
                    >
                      {plan.price[billingCycle] === 0 ? 'Get Started Free' : 'Choose Plan'}
                    </button>
                  </div>

                  {/* Features */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-900">What's included:</h4>
                    <ul className="space-y-3">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <FiCheck className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {plan.limitations.length > 0 && (
                      <>
                        <h4 className="font-semibold text-gray-900 mt-6">Limitations:</h4>
                        <ul className="space-y-3">
                          {plan.limitations.map((limitation, index) => (
                            <li key={index} className="flex items-start">
                              <FiX className="w-5 h-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
                              <span className="text-gray-700">{limitation}</span>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Add-ons Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Add-ons & Extras</h2>
            <p className="text-xl text-gray-600">Enhance your plan with additional features</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {addOns.map((addon, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-6 text-center hover:bg-gray-100 transition-colors">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 text-orange-600 rounded-lg mb-4">
                  {addon.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{addon.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{addon.description}</p>
                <div className="text-lg font-bold text-gray-900">
                  {formatUsingSelectedCurrency(addon.price, {}, currency)}/month
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Feature Comparison</h2>
            <p className="text-xl text-gray-600">See what's included in each plan</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Features</th>
                    <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">Starter</th>
                    <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">Professional</th>
                    <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">Enterprise</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {[
                    { feature: 'Monthly fee', starter: 'Free', professional: formatUsingSelectedCurrency(49000, {}, currency), enterprise: formatUsingSelectedCurrency(149000, {}, currency) },
                    { feature: 'Ticket fee', starter: '3.5%', professional: '2.9%', enterprise: '2.5%' },
                    { feature: 'Max tickets per event', starter: '100', professional: '1,000', enterprise: 'Unlimited' },
                    { feature: 'Custom branding', starter: false, professional: true, enterprise: true },
                    { feature: 'Advanced analytics', starter: false, professional: true, enterprise: true },
                    { feature: 'API access', starter: false, professional: false, enterprise: true },
                    { feature: 'Dedicated support', starter: false, professional: false, enterprise: true },
                    { feature: 'White-label solution', starter: false, professional: false, enterprise: true }
                  ].map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{row.feature}</td>
                      <td className="px-6 py-4 text-center text-sm text-gray-700">
                        {typeof row.starter === 'boolean' ? (
                          row.starter ? (
                            <FiCheck className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            <FiX className="w-5 h-5 text-red-500 mx-auto" />
                          )
                        ) : (
                          row.starter
                        )}
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-gray-700">
                        {typeof row.professional === 'boolean' ? (
                          row.professional ? (
                            <FiCheck className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            <FiX className="w-5 h-5 text-red-500 mx-auto" />
                          )
                        ) : (
                          row.professional
                        )}
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-gray-700">
                        {typeof row.enterprise === 'boolean' ? (
                          row.enterprise ? (
                            <FiCheck className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            <FiX className="w-5 h-5 text-red-500 mx-auto" />
                          )
                        ) : (
                          row.enterprise
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">What Our Customers Say</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full mr-4"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-gray-600 text-sm">{testimonial.company}</p>
                    <span className="inline-block bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full mt-1">
                      {testimonial.plan} Plan
                    </span>
                  </div>
                </div>
                <blockquote className="text-gray-700 italic">
                  "{testimonial.quote}"
                </blockquote>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <FiHelpCircle className="w-5 h-5 text-orange-600 mr-2" />
                  {faq.question}
                </h3>
                <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-orange-600 to-red-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Start Selling Tickets?
          </h2>
          <p className="text-xl text-orange-100 mb-8">
            Join thousands of event organizers who trust Evince Events
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="bg-white text-orange-600 px-8 py-4 rounded-lg font-semibold hover:bg-orange-50 transition-colors flex items-center justify-center"
            >
              Start with the free Starter plan
              <FiArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link
              to="/contact"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white hover:text-orange-600 transition-colors"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Pricing;
