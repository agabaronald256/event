import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await axios.post('/api/auth/forgot-password', { email });
      setMessage(response.data.message);
    } catch {
      setError('We could not process that request. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-16">
    <section className="w-full rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-neutral-900">Reset your password</h1>
      <p className="mt-2 text-sm text-neutral-600">Enter your account email and we’ll send a reset link if an account matches.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-neutral-700" htmlFor="reset-email">Email address</label>
        <input id="reset-email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full rounded-md border border-neutral-300 px-3 py-2" />
        {message && <p role="status" className="text-sm text-green-700">{message}</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-md bg-orange-600 px-4 py-2 font-semibold text-white disabled:opacity-60">{busy ? 'Sending…' : 'Send reset link'}</button>
      </form>
      <p className="mt-5 text-sm text-neutral-600"><Link to="/login" className="font-medium text-orange-700">Back to login</Link></p>
    </section>
  </main>;
};

export default ForgotPassword;
