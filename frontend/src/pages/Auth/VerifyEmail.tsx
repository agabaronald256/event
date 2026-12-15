import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';

const VerifyEmail: React.FC = () => {
  const { token = '' } = useParams();
  const [state, setState] = useState<{ loading: boolean; message: string; success: boolean }>({ loading: true, message: 'Verifying your email…', success: false });

  useEffect(() => {
    let active = true;
    axios.get(`/api/auth/verify-email/${encodeURIComponent(token)}`)
      .then(response => active && setState({ loading: false, message: response.data.message || 'Email verified.', success: true }))
      .catch(error => active && setState({ loading: false, message: error.response?.data?.message || 'This verification link is invalid or expired.', success: false }));
    return () => { active = false; };
  }, [token]);

  return <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-16">
    <section className="w-full rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-neutral-900">Email verification</h1>
      <p role={state.loading ? 'status' : 'alert'} className={`mt-4 text-sm ${state.success ? 'text-green-700' : state.loading ? 'text-neutral-600' : 'text-red-700'}`}>{state.message}</p>
      {!state.loading && <Link to="/login" className="mt-6 inline-block font-medium text-orange-700">Continue to login</Link>}
    </section>
  </main>;
};

export default VerifyEmail;
