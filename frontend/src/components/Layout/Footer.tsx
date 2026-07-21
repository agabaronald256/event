import React from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin, FiFacebook, FiTwitter, FiInstagram, FiLinkedin, FiGlobe } from 'react-icons/fi';
import Logo from '../UI/Logo';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <div className="mb-4">
              <Logo size="medium" showText={true} className="text-white" />
            </div>
            <p className="text-gray-300 mb-6 max-w-md leading-relaxed">
              Your global destination for discovering and booking amazing events. 
              Starting in Uganda and expanding worldwide - we make event ticketing simple, secure, and accessible to everyone.
            </p>
            
            {/* Global Reach */}
            <div className="flex items-center mb-6 text-gray-300">
              <FiGlobe className="w-5 h-5 mr-2 text-orange-400" />
              <span className="text-sm">Your Internet</span>
            </div>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-300 hover:text-white hover:bg-orange-600 transition-all duration-200"
              >
                <FiFacebook className="w-5 h-5" />
              </a>
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-300 hover:text-white hover:bg-orange-600 transition-all duration-200"
              >
                <FiTwitter className="w-5 h-5" />
              </a>
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-300 hover:text-white hover:bg-orange-600 transition-all duration-200"
              >
                <FiInstagram className="w-5 h-5" />
              </a>
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-300 hover:text-white hover:bg-orange-600 transition-all duration-200"
              >
                <FiLinkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Platform</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/events" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Browse Events
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/create-event" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Create Events
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/mobile-app" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Mobile App
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Support</h3>
            <ul className="space-y-3 mb-6">
              <li>
                <Link to="/help" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Help Center
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/community" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Community
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Blog
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-gray-300 hover:text-orange-400 transition-colors text-sm">
                  Privacy Policy
                </Link>
              </li>
            </ul>

            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <FiMail className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <span className="text-gray-300 text-sm">support@evinceevents.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <FiPhone className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <span className="text-gray-300 text-sm">+256 (0) 788 433 163</span>
              </div>
              <div className="flex items-center space-x-3">
                <FiMapPin className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <span className="text-gray-300 text-sm">Kampala, Uganda</span>
              </div>
            </div>
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="max-w-md mx-auto text-center">
            <h3 className="text-lg font-semibold mb-2 text-white">Stay Updated</h3>
            <p className="text-gray-300 text-sm mb-4">
              Get the latest events and updates delivered to your inbox
            </p>
            <div className="flex">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-white placeholder-gray-400"
              />
              <button className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-r-lg font-medium transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-6">
            <p className="text-gray-300 text-sm">
              © 2025 Evince Events. All rights reserved.
            </p>
            <div className="flex items-center space-x-1 text-gray-400 text-xs">
              <span>Made with</span>
              <span className="text-red-400">♥</span>
              <span>in Uganda for the world</span>
            </div>
          </div>
          
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/privacy" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">
              Terms
            </Link>
            <Link to="/cookies" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">
              Cookies
            </Link>
            <Link to="/accessibility" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">
              Accessibility
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;