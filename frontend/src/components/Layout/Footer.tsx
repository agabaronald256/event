import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import Logo from '../UI/Logo';

const Footer: React.FC = () => {
  const { t } = useTranslation();
  return (
  <footer className="mt-auto border-t border-neutral-800 bg-[#17232f] text-white">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-8 lg:py-16">
      <div>
        <Link to="/" className="inline-flex rounded-lg" aria-label="Evince Events home"><Logo size="medium" showText className="text-white" /></Link>
        <p className="mt-4 max-w-sm text-sm leading-7 text-slate-300">
          {t('footerTagline')}
        </p>
        <p className="mt-5 inline-flex items-center gap-2 text-sm text-slate-300"><FiMapPin className="text-orange-300" aria-hidden="true" /> Kampala, Uganda</p>
      </div>

      <div>
        <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-white">{t('explore')}</h2>
        <ul className="mt-4 space-y-3 text-sm">
          <li><Link className="text-slate-300 transition hover:text-white" to="/events">{t('browseEvents')}</Link></li>
          <li><Link className="text-slate-300 transition hover:text-white" to="/pricing">{t('pricing')}</Link></li>
          <li><Link className="text-slate-300 transition hover:text-white" to="/register">{t('createAccount')}</Link></li>
        </ul>
      </div>

      <div>
        <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-white">{t('company')}</h2>
        <ul className="mt-4 space-y-3 text-sm">
          <li><Link className="text-slate-300 transition hover:text-white" to="/about">{t('aboutEvince')}</Link></li>
          <li><Link className="text-slate-300 transition hover:text-white" to="/contact">{t('contactUs')}</Link></li>
          <li><Link className="text-slate-300 transition hover:text-white" to="/help">{t('helpCenter')}</Link></li>
        </ul>
      </div>

      <div>
        <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-white">{t('legal')}</h2>
        <ul className="mt-4 space-y-3 text-sm">
          <li><Link className="text-slate-300 transition hover:text-white" to="/terms">{t('termsOfService')}</Link></li>
          <li><Link className="text-slate-300 transition hover:text-white" to="/privacy">{t('privacyPolicy')}</Link></li>
          <li><a className="inline-flex items-center gap-1 text-slate-300 transition hover:text-white" href="mailto:support@evinceevents.com">{t('supportEmail')} <FiArrowUpRight aria-hidden="true" /></a></li>
        </ul>
      </div>
    </div>

    <div className="border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-400 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <span>© {new Date().getFullYear()} Evince Events</span>
        <span>{t('madeInUganda')}</span>
      </div>
    </div>
  </footer>
  );
};

export default Footer;
