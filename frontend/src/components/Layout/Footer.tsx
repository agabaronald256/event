import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import Logo from '../UI/Logo';

const Footer: React.FC = () => (
  <footer className="mt-auto border-t border-neutral-800 bg-[#17232f] text-white">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-8 lg:py-16">
      <div>
        <Link to="/" className="inline-flex rounded-lg" aria-label="Evince Events home"><Logo size="medium" showText className="text-white" /></Link>
        <p className="mt-4 max-w-sm text-sm leading-7 text-slate-300">
          Find your next great experience or bring your community together. Discover events across Uganda and beyond.
        </p>
        <p className="mt-5 inline-flex items-center gap-2 text-sm text-slate-300"><FiMapPin className="text-orange-300" aria-hidden="true" /> Kampala, Uganda</p>
      </div>

      <div>
        <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-white">Explore</h2>
        <ul className="mt-4 space-y-3 text-sm">
          <li><Link className="text-slate-300 transition hover:text-white" to="/events">Browse events</Link></li>
          <li><Link className="text-slate-300 transition hover:text-white" to="/pricing">Pricing</Link></li>
          <li><Link className="text-slate-300 transition hover:text-white" to="/register">Create an account</Link></li>
        </ul>
      </div>

      <div>
        <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-white">Company</h2>
        <ul className="mt-4 space-y-3 text-sm">
          <li><Link className="text-slate-300 transition hover:text-white" to="/about">About Evince</Link></li>
          <li><Link className="text-slate-300 transition hover:text-white" to="/contact">Contact</Link></li>
          <li><Link className="text-slate-300 transition hover:text-white" to="/help">Help center</Link></li>
        </ul>
      </div>

      <div>
        <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-white">Legal</h2>
        <ul className="mt-4 space-y-3 text-sm">
          <li><Link className="text-slate-300 transition hover:text-white" to="/terms">Terms of service</Link></li>
          <li><Link className="text-slate-300 transition hover:text-white" to="/privacy">Privacy policy</Link></li>
          <li><a className="inline-flex items-center gap-1 text-slate-300 transition hover:text-white" href="mailto:support@evinceevents.com">Support email <FiArrowUpRight aria-hidden="true" /></a></li>
        </ul>
      </div>
    </div>

    <div className="border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-400 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <span>© {new Date().getFullYear()} Evince Events</span>
        <span>Made in Uganda for the world</span>
      </div>
    </div>
  </footer>
);

export default Footer;
