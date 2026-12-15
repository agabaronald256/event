import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';

const PaymentCallback: React.FC = () => {
  const [params] = useSearchParams();
  const reference = params.get('tx_ref') || params.get('ref');
  const transactionId = params.get('transaction_id');
  const providerStatus = params.get('status');
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [message, setMessage] = useState('Confirming your payment with the payment provider…');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setFailed(true);
      setMessage('Sign in with the account used for this purchase, then return to your payment link.');
      return;
    }
    if (!reference && !transactionId) {
      setFailed(true);
      setMessage('The payment provider did not return a transaction reference. Check your tickets before trying again.');
      return;
    }
    if (providerStatus && providerStatus !== 'successful') {
      setFailed(true);
      setMessage('The payment was not completed. If you were charged, contact support with your transaction details.');
      return;
    }

    let active = true;
    const pathReference = encodeURIComponent(reference || transactionId || '');
    const query = transactionId ? `?transaction_id=${encodeURIComponent(transactionId)}` : '';
    axios.post(`/api/payments/verify/${pathReference}${query}`)
      .then(response => {
        if (!active) return;
        if (response.data?.success && response.data.orderId) {
          navigate(`/purchase-success/${response.data.orderId}`, { replace: true });
          return;
        }
        setFailed(true);
        setMessage(response.data?.message || 'We could not confirm this payment. Check your tickets or contact support before retrying.');
      })
      .catch(error => {
        if (!active) return;
        setFailed(true);
        setMessage(error.response?.data?.message || 'We could not confirm this payment. Check your tickets or contact support before retrying.');
      });
    return () => { active = false; };
  }, [loading, user, reference, transactionId, providerStatus, navigate]);

  return <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-4 py-16">
    <section className="w-full rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
      {!failed && <div className="mb-4 flex justify-center"><LoadingSpinner size="lg" /></div>}
      <h1 className="text-2xl font-bold text-neutral-900">{failed ? 'Payment needs attention' : 'Payment processing'}</h1>
      <p role={failed ? 'alert' : 'status'} className="mt-3 text-neutral-600">{message}</p>
      {failed && <p className="mt-6 text-sm"><Link to="/my-tickets" className="font-medium text-orange-700">Check My Tickets</Link></p>}
    </section>
  </main>;
};

export default PaymentCallback;
