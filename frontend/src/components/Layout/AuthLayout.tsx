import React from 'react';
import { FiArrowUpRight, FiCalendar, FiMapPin, FiUsers } from 'react-icons/fi';

interface AuthLayoutProps {
  children: React.ReactNode;
  imageSide?: 'left' | 'right';
  imageUrl?: string;
  imageOverlay?: boolean;
  useGlassmorphism?: boolean;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  imageSide = 'left',
  imageUrl,
  imageOverlay = true,
}) => {
  const promo = (
    <aside className={`relative hidden min-h-screen overflow-hidden bg-[#17232f] px-10 py-12 text-white lg:flex lg:w-[44%] lg:flex-col lg:justify-between xl:px-16 ${imageSide === 'right' ? 'order-2' : ''}`}>
      {imageUrl && <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${imageUrl})` }} />}
      {imageUrl && imageOverlay && <div className="absolute inset-0 bg-[#17232f]/80" />}
      <div className="absolute -right-28 top-20 h-96 w-96 rounded-full bg-primary-500/20 blur-3xl" aria-hidden="true" />
      <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-primary-600/25 blur-3xl" aria-hidden="true" />

      <div className="relative z-10 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-500 text-xl font-extrabold text-white">E</div>
        <span className="font-display text-xl font-extrabold tracking-tight text-white">Evince Events</span>
      </div>

      <div className="relative z-10 max-w-xl py-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-orange-100 backdrop-blur-sm"><FiCalendar aria-hidden="true" /> Moments worth showing up for</span>
        <h2 className="mt-7 text-4xl font-extrabold leading-[1.08] tracking-tight text-white xl:text-6xl">Make room for<br /><span className="text-orange-300">something great.</span></h2>
        <p className="mt-6 max-w-md text-lg leading-8 text-slate-300">Find the people, places and experiences that make your city feel alive.</p>

        <div className="mt-10 grid max-w-md grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm"><FiMapPin className="h-5 w-5 text-orange-300" /><p className="mt-3 text-sm font-semibold text-white">Discover nearby</p><p className="mt-1 text-xs text-slate-300">Experiences across Uganda</p></div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm"><FiUsers className="h-5 w-5 text-orange-300" /><p className="mt-3 text-sm font-semibold text-white">Bring people together</p><p className="mt-1 text-xs text-slate-300">Create something memorable</p></div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between text-sm text-slate-400">
        <span>Made in Uganda for the world</span>
        <span className="inline-flex items-center gap-1 text-slate-300">Explore events <FiArrowUpRight aria-hidden="true" /></span>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-neutral-50 lg:flex">
      {imageSide === 'left' && promo}
      <main className={`flex min-h-screen flex-1 items-center justify-center px-4 py-8 sm:px-8 lg:px-12 ${imageSide === 'right' ? 'lg:order-1' : ''}`}>
        <div className="w-full max-w-[30rem] rounded-[1.75rem] border border-neutral-200 bg-white px-6 py-8 shadow-xl shadow-slate-900/[0.06] sm:px-10 sm:py-10">
          {children}
        </div>
      </main>
      {imageSide === 'right' && promo}
    </div>
  );
};

export default AuthLayout;
