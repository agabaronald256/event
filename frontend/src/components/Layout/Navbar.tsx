import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiChevronDown, FiGlobe, FiMenu, FiPlus, FiUser, FiX } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../UI/Logo';
import { useSelectedCurrency } from '../../hooks/useSelectedCurrency';

const languages = [
  ['en', 'English'], ['sw', 'Kiswahili'], ['lg', 'Luganda'], ['fr', 'Français'], ['es', 'Español'], ['ar', 'العربية'],
];
const currencies = ['UGX', 'USD', 'EUR', 'GBP'];

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const currency = useSelectedCurrency();

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage || i18n.language || 'en';
    document.documentElement.dir = (i18n.resolvedLanguage || i18n.language) === 'ar' ? 'rtl' : 'ltr';
  }, [i18n, i18n.language, i18n.resolvedLanguage]);

  const closeMenus = () => { setMobileOpen(false); setProfileOpen(false); };
  const changeLanguage = (language: string) => {
    i18n.changeLanguage(language);
    localStorage.setItem('lang', language);
  };
  const changeCurrency = (nextCurrency: string) => {
    localStorage.setItem('currency', nextCurrency);
    window.dispatchEvent(new CustomEvent('currencychange', { detail: nextCurrency }));
  };
  const handleLogout = async () => {
    await logout();
    closeMenus();
    navigate('/');
  };

  const navLinkClass = 'rounded-lg px-3 py-2 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-900';
  const mobileLinkClass = 'flex min-h-12 items-center rounded-xl px-4 text-base font-semibold text-neutral-800 transition hover:bg-neutral-100';

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200/80 bg-white/95 shadow-sm backdrop-blur-xl">
      <nav className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <Link to="/" className="shrink-0 rounded-lg focus-visible:outline-offset-4" onClick={closeMenus} aria-label="Evince Events home">
          <Logo size="medium" showText />
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          <Link to="/events" className={navLinkClass}>{t('findEvents')}</Link>
          <Link to="/about" className={navLinkClass}>{t('about')}</Link>
          {user?.role === 'agency' && <Link to="/create-event" className={navLinkClass}>{t('createEvents')}</Link>}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <label className="sr-only" htmlFor="nav-language">Language</label>
          <select id="nav-language" className="h-10 rounded-xl border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-700 focus:border-primary-500 focus:ring-4 focus:ring-primary-100" value={i18n.language} onChange={event => changeLanguage(event.target.value)}>
            {languages.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
          </select>
          <label className="sr-only" htmlFor="nav-currency">Currency</label>
          <select id="nav-currency" className="h-10 rounded-xl border border-neutral-200 bg-white px-3 text-sm font-semibold text-neutral-700 focus:border-primary-500 focus:ring-4 focus:ring-primary-100" value={currency} onChange={event => changeCurrency(event.target.value)}>
            {currencies.map(code => <option key={code} value={code}>{code}</option>)}
          </select>

          {user ? (
            <div className="relative ml-1">
              <button type="button" className="flex min-h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-neutral-800 shadow-sm transition hover:border-neutral-300 hover:bg-neutral-50" aria-expanded={profileOpen} aria-haspopup="menu" onClick={() => setProfileOpen(open => !open)}>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-100 text-sm font-bold text-primary-800">{user.firstName?.charAt(0).toUpperCase() || <FiUser aria-hidden="true" />}</span>
                <span className="max-w-28 truncate">{user.firstName}</span>
                <FiChevronDown className={`h-4 w-4 transition-transform ${profileOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {profileOpen && (
                <>
                  <button className="fixed inset-0 z-10 cursor-default" aria-label="Close account menu" onClick={() => setProfileOpen(false)} />
                  <div role="menu" className="absolute right-0 z-20 mt-3 w-64 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl">
                    <div className="border-b border-neutral-100 px-3 py-3">
                      <p className="font-semibold text-neutral-900">{user.firstName} {user.lastName}</p>
                      <p className="mt-0.5 truncate text-sm text-neutral-500">{user.email}</p>
                    </div>
                    <div className="py-2">
                      <Link role="menuitem" to="/dashboard" className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50" onClick={closeMenus}>{t('dashboard')}</Link>
                      <Link role="menuitem" to="/my-tickets" className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50" onClick={closeMenus}>{t('myTickets')}</Link>
                      <Link role="menuitem" to="/profile" className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50" onClick={closeMenus}>{t('accountSettings')}</Link>
                      {user.role === 'agency' && <>
                        <Link role="menuitem" to="/manage-events" className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50" onClick={closeMenus}>{t('manageEvents')}</Link>
                        <Link role="menuitem" to="/analytics" className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50" onClick={closeMenus}>{t('analytics')}</Link>
                      </>}
                      {user.role === 'owner' && <Link role="menuitem" to="/admin" className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50" onClick={closeMenus}>{t('adminPanel')}</Link>}
                    </div>
                    <button role="menuitem" type="button" onClick={handleLogout} className="w-full rounded-lg border-t border-neutral-100 px-3 py-3 text-left text-sm font-semibold text-primary-700 hover:bg-primary-50">{t('signOut')}</button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="ml-1 flex items-center gap-2">
              <Link to="/login" className="rounded-xl px-4 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100">{t('logIn')}</Link>
              <Link to="/register" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700 hover:shadow-md"><FiPlus aria-hidden="true" />{t('signUp')}</Link>
            </div>
          )}
        </div>

        <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-800 shadow-sm transition hover:bg-neutral-50 md:hidden" aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={mobileOpen} onClick={() => setMobileOpen(open => !open)}>
          {mobileOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
          <div className="mx-auto grid max-w-7xl gap-1">
            <Link to="/events" className={mobileLinkClass} onClick={closeMenus}>{t('findEvents')}</Link>
            <Link to="/about" className={mobileLinkClass} onClick={closeMenus}>{t('about')}</Link>
            {user ? <>
              <div className="my-2 border-t border-neutral-200" />
              <div className="rounded-xl bg-neutral-50 px-4 py-3">
                <p className="font-semibold text-neutral-900">{user.firstName} {user.lastName}</p>
                <p className="text-sm text-neutral-500">{user.email}</p>
              </div>
              <Link to="/dashboard" className={mobileLinkClass} onClick={closeMenus}>{t('dashboard')}</Link>
              <Link to="/my-tickets" className={mobileLinkClass} onClick={closeMenus}>{t('myTickets')}</Link>
              <Link to="/profile" className={mobileLinkClass} onClick={closeMenus}>{t('accountSettings')}</Link>
              {user.role === 'agency' && <>
                <Link to="/create-event" className={mobileLinkClass} onClick={closeMenus}>{t('createEvent')}</Link>
                <Link to="/manage-events" className={mobileLinkClass} onClick={closeMenus}>{t('manageEvents')}</Link>
                <Link to="/analytics" className={mobileLinkClass} onClick={closeMenus}>{t('analytics')}</Link>
              </>}
              {user.role === 'owner' && <Link to="/admin" className={mobileLinkClass} onClick={closeMenus}>{t('adminPanel')}</Link>}
              <button type="button" className="mt-1 min-h-12 rounded-xl bg-primary-50 px-4 text-left font-semibold text-primary-800" onClick={handleLogout}>{t('signOut')}</button>
            </> : <div className="grid grid-cols-2 gap-2 pt-2">
              <Link to="/login" className="flex min-h-12 items-center justify-center rounded-xl border border-neutral-200 font-semibold text-neutral-800" onClick={closeMenus}>{t('logIn')}</Link>
              <Link to="/register" className="flex min-h-12 items-center justify-center rounded-xl bg-primary-600 font-semibold text-white" onClick={closeMenus}>{t('signUp')}</Link>
            </div>}
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-neutral-200 pt-4">
              <label className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-neutral-500"><span><FiGlobe className="mr-1 inline" aria-hidden="true" />Language</span><select className="h-11 rounded-xl border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-800" value={i18n.language} onChange={event => changeLanguage(event.target.value)}>{languages.map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select></label>
              <label className="grid gap-1 text-xs font-semibold uppercase tracking-wide text-neutral-500"><span>Currency</span><select className="h-11 rounded-xl border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-800" value={currency} onChange={event => changeCurrency(event.target.value)}>{currencies.map(code => <option key={code} value={code}>{code}</option>)}</select></label>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
