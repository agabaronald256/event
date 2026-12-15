import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const ResetPassword: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) return setError('This reset link is missing its token. Request a new link.');
    if (password !== confirm) return setError('The passwords do not match.');
    setBusy(true);
    setError('');
    try {
      await axios.put(`/api/auth/reset-password/${encodeURIComponent(token)}`, { password });
      navigate('/login', { replace: true, state: { message: 'Password updated. Sign in with your new password.' } });
    } catch (requestError: any) {
      setError(requestError.response?.data?.message || 'This reset link is invalid or expired. Request a new one.');
    } finally {
      setBusy(false);
    }
  };

  return <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-16">
    <section className="w-full rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-neutral-900">Choose a new password</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-neutral-700" htmlFor="new-password">New password</label>
        <input id="new-password" type="password" minLength={8} required autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-md border border-neutral-300 px-3 py-2" />
        <label className="block text-sm font-medium text-neutral-700" htmlFor="confirm-password">Confirm password</label>
        <input id="confirm-password" type="password" minLength={8} required autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} className="w-full rounded-md border border-neutral-300 px-3 py-2" />
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-md bg-orange-600 px-4 py-2 font-semibold text-white disabled:opacity-60">{busy ? 'Updating…' : 'Update password'}</button>
      </form>
      <p className="mt-5 text-sm text-neutral-600"><Link to="/forgot-password" className="font-medium text-orange-700">Request another link</Link></p>
    </section>
  </main>;
};

export default ResetPassword;
