import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FiMenu, FiX, FiPlus } from 'react-icons/fi';
import Logo from '../UI/Logo';
import { useTranslation } from 'react-i18next';
import { useScrollDetection } from '../../hooks/useScrollDetection';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  
  // Use optimized scroll detection hook
  const { isScrolled } = useScrollDetection(10);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsProfileMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProfileMenu = () => {
    setIsProfileMenuOpen(!isProfileMenuOpen);
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('lang', lng);
  };

  return (
    <nav 
      className={`sticky top-0 z-50 transition-all duration-200 ${
        isScrolled 
          ? 'backdrop-blur-lg bg-white/90 shadow-sm border-b border-neutral-200' 
          : 'bg-white border-b border-neutral-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              <Logo size="medium" showText={true} />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/events" 
              className="text-neutral-700 hover:text-neutral-900 font-medium transition-colors duration-200"
            >
              {t('findEvents')}
            </Link>
            
            {user?.role === 'agency' && (
              <Link 
                to="/create-event" 
                className="flex items-center gap-2 text-neutral-700 hover:text-neutral-900 font-medium transition-colors duration-200"
              >
                <FiPlus className="w-4 h-4" />
                {t('createEvents')}
              </Link>
            )}
            
            {user ? (
              <div className="flex items-center space-x-4">
                {/* Create Event Button for Agencies */}
                {user.role === 'agency' && (
                  <Link
                    to="/create-event"
                    className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                  >
                    {t('createEvent')}
                  </Link>
                )}
                
                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={toggleProfileMenu}
                    className="flex items-center space-x-2 text-neutral-700 hover:text-neutral-900 transition-colors duration-200 min-h-[44px] py-2"
                    aria-label="User menu"
                  >
                    <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {user.firstName?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="font-medium">{user.firstName}</span>
                  </button>
                  
                  {isProfileMenuOpen && (
                    <>
                      {/* Backdrop */}
                      <div 
                        className="fixed inset-0 z-10" 
                        onClick={() => setIsProfileMenuOpen(false)}
                      ></div>
                      
                      {/* Dropdown Menu */}
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-neutral-200 py-2 z-20">
                        <div className="px-4 py-3 border-b border-neutral-100">
                          <p className="text-sm font-medium text-neutral-900">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-sm text-neutral-500">{user.email}</p>
                        </div>
                        
                        <div className="py-2">
                          <Link
                            to="/dashboard"
                            className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors duration-200"
                            onClick={() => setIsProfileMenuOpen(false)}
                          >
                            {t('dashboard')}
                          </Link>
                          <Link
                            to="/my-tickets"
                            className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors duration-200"
                            onClick={() => setIsProfileMenuOpen(false)}
                          >
                            {t('myTickets')}
                          </Link>
                          <Link
                            to="/profile"
                            className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors duration-200"
                            onClick={() => setIsProfileMenuOpen(false)}
                          >
                            {t('accountSettings')}
                          </Link>
                          
                          {user.role === 'agency' && (
                            <>
                              <div className="border-t border-neutral-100 my-2"></div>
                              <Link
                                to="/manage-events"
                                className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors duration-200"
                                onClick={() => setIsProfileMenuOpen(false)}
                              >
                                {t('manageEvents')}
                              </Link>
                              <Link
                                to="/analytics"
                                className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors duration-200"
                                onClick={() => setIsProfileMenuOpen(false)}
                              >
                                {t('analytics')}
                              </Link>
                              <Link
                                to="/subscription"
                                className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors duration-200"
                                onClick={() => setIsProfileMenuOpen(false)}
                              >
                                Subscription
                              </Link>
                            </>
                          )}
                          
                          {user.role === 'owner' && (
                            <>
                              <div className="border-t border-neutral-100 my-2"></div>
                              <Link
                                to="/admin"
                                className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors duration-200"
                                onClick={() => setIsProfileMenuOpen(false)}
                              >
                              {t('adminPanel')}
                            </Link>
                            </>
                          )}
                        </div>
                        
                        <div className="border-t border-neutral-100 py-2">
                          <button
                            onClick={handleLogout}
                            className="block w-full text-left px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors duration-200"
                          >
                            {t('signOut')}
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-neutral-700 hover:text-neutral-900 font-medium transition-colors duration-200"
                >
                  {t('logIn')}
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
                >
                  {t('signUp')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={toggleMenu}
              className="text-neutral-700 hover:text-neutral-900 transition-colors duration-200 p-3 min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {isMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" 
              onClick={() => setIsMenuOpen(false)}
            ></div>
            
            {/* Mobile Menu */}
            <div className="absolute top-16 left-0 right-0 bg-white border-b border-neutral-200 shadow-lg z-50 md:hidden">
              <div className="px-4 py-4 space-y-3">
                <Link
                  to="/events"
                  className="block py-2 text-neutral-700 hover:text-neutral-900 font-medium transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {t('findEvents')}
                </Link>
                
                {user ? (
                  <>
                    <div className="border-t border-neutral-200 pt-3">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-medium">
                            {user.firstName?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-neutral-900">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-sm text-neutral-500">{user.email}</p>
                        </div>
                      </div>
                    </div>
                    
                    <Link
                      to="/dashboard"
                      className="block py-3 text-neutral-700 hover:text-neutral-900 transition-colors duration-200 min-h-[44px] flex items-center"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {t('dashboard')}
                    </Link>
                    <Link
                      to="/my-tickets"
                      className="block py-3 text-neutral-700 hover:text-neutral-900 transition-colors duration-200 min-h-[44px] flex items-center"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {t('myTickets')}
                    </Link>
                    
                    {user.role === 'agency' && (
                      <>
                        <Link
                          to="/create-event"
                          className="block py-3 text-neutral-700 hover:text-neutral-900 transition-colors duration-200 min-h-[44px] flex items-center"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          {t('createEvent')}
                        </Link>
                        <Link
                          to="/manage-events"
                          className="block py-3 text-neutral-700 hover:text-neutral-900 transition-colors duration-200 min-h-[44px] flex items-center"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          {t('manageEvents')}
                        </Link>
                      </>
                    )}
                    
                    <div className="border-t border-neutral-200 pt-3">
                      <button
                        onClick={() => {
                          handleLogout();
                          setIsMenuOpen(false);
                        }}
                        className="block w-full text-left py-3 text-neutral-700 hover:text-neutral-900 transition-colors duration-200 min-h-[44px] flex items-center"
                      >
                        {t('signOut')}
                      </button>
                
                {/* Language Switcher */}
                <div className="hidden md:flex items-center gap-2">
                  <span className="text-sm text-neutral-600">{t('language')}:</span>
                  <select
                    className="border border-neutral-300 rounded px-2 py-1 text-sm"
                    value={i18n.language}
                    onChange={(e) => changeLanguage(e.target.value)}
                  >
                    <option value="en">EN</option>
                    <option value="sw">SW</option>
                    <option value="lg">LG</option>
                    <option value="fr">FR</option>
                    <option value="es">ES</option>
                    <option value="ar">AR</option>
                  </select>
                </div>

                {/* Currency Selector */}
                <div className="hidden md:flex items-center gap-2">
                  <span className="text-sm text-neutral-600">Currency:</span>
                  <select
                    className="border border-neutral-300 rounded px-2 py-1 text-sm"
                    defaultValue={localStorage.getItem('currency') || 'UGX'}
                    onChange={(e) => localStorage.setItem('currency', e.target.value)}
                  >
                    <option value="UGX">UGX</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </select>
                </div>
                    </div>
                  </>
                ) : (
                  <div className="border-t border-neutral-200 pt-3 space-y-3">
                    <Link
                      to="/login"
                      className="block py-3 text-neutral-700 hover:text-neutral-900 font-medium transition-colors duration-200 min-h-[44px] flex items-center"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {t('logIn')}
                    </Link>
                    <Link
                      to="/register"
                      className="block bg-primary-600 hover:bg-primary-700 text-white px-4 py-3 rounded-lg font-medium transition-colors duration-200 text-center min-h-[44px] flex items-center justify-center"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {t('signUp')}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
