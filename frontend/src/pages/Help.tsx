import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiBook, FiUsers, FiCreditCard, FiSettings, FiHelpCircle, FiPhone, FiMail, FiMessageCircle } from 'react-icons/fi';

const Help: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All Topics', icon: FiBook },
    { id: 'getting-started', name: 'Getting Started', icon: FiUsers },
    { id: 'events', name: 'Creating Events', icon: FiBook },
    { id: 'tickets', name: 'Tickets & Sales', icon: FiCreditCard },
    { id: 'account', name: 'Account Settings', icon: FiSettings },
    { id: 'payments', name: 'Payments & Billing', icon: FiCreditCard },
  ];

  const articles = [
    {
      id: 1,
      title: 'How to create your first event',
      category: 'getting-started',
      description: 'Step-by-step guide to setting up your first event on Evince Events',
      readTime: '5 min read',
      popular: true
    },
    {
      id: 2,
      title: 'Setting up Mobile Money payments',
      category: 'payments',
      description: 'Learn how to accept MTN and Airtel Money payments for your events',
      readTime: '3 min read',
      popular: true
    },
    {
      id: 3,
      title: 'Understanding ticket types and pricing',
      category: 'tickets',
      description: 'How to create different ticket types and set optimal pricing',
      readTime: '4 min read',
      popular: false
    },
    {
      id: 4,
      title: 'Managing event attendees',
      category: 'events',
      description: 'Tools and tips for managing your event attendees effectively',
      readTime: '6 min read',
      popular: true
    },
    {
      id: 5,
      title: 'Getting your agency approved',
      category: 'getting-started',
      description: 'Requirements and process for agency account approval',
      readTime: '3 min read',
      popular: false
    },
    {
      id: 6,
      title: 'Customizing your event page',
      category: 'events',
      description: 'Make your event page stand out with custom branding and content',
      readTime: '5 min read',
      popular: false
    },
    {
      id: 7,
      title: 'Understanding service fees',
      category: 'payments',
      description: 'How our pricing works and what fees apply to your events',
      readTime: '2 min read',
      popular: true
    },
    {
      id: 8,
      title: 'QR code tickets and check-in',
      category: 'tickets',
      description: 'How to use QR codes for seamless event check-in',
      readTime: '4 min read',
      popular: false
    }
  ];

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const popularArticles = articles.filter(article => article.popular);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-orange-600 to-red-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            How can we help you?
          </h1>
          <p className="text-xl text-orange-100 mb-8">
            Find answers to your questions and get the most out of Evince Events
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search for help articles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-300"
            />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 sticky top-8">
              <h3 className="font-semibold text-gray-900 mb-4">Browse by Category</h3>
              <nav className="space-y-2">
                {categories.map((category) => {
                  const Icon = category.icon;
                  return (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`w-full flex items-center px-3 py-2 rounded-lg text-left transition-colors ${
                        selectedCategory === category.id
                          ? 'bg-orange-100 text-orange-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-3" />
                      {category.name}
                    </button>
                  );
                })}
              </nav>

              {/* Contact Support */}
              <div className="mt-8 pt-8 border-t border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-4">Need More Help?</h4>
                <div className="space-y-3">
                  <Link
                    to="/contact"
                    className="flex items-center text-sm text-gray-600 hover:text-orange-600 transition-colors"
                  >
                    <FiMail className="w-4 h-4 mr-2" />
                    Email Support
                  </Link>
                  <a
                    href="tel:+256700123456"
                    className="flex items-center text-sm text-gray-600 hover:text-orange-600 transition-colors"
                  >
                    <FiPhone className="w-4 h-4 mr-2" />
                    Call Us
                  </a>
                  <button className="flex items-center text-sm text-gray-600 hover:text-orange-600 transition-colors">
                    <FiMessageCircle className="w-4 h-4 mr-2" />
                    Live Chat
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Popular Articles */}
            {selectedCategory === 'all' && !searchTerm && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Popular Articles</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {popularArticles.map((article) => (
                    <div key={article.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-orange-600 cursor-pointer">
                        {article.title}
                      </h3>
                      <p className="text-gray-600 mb-3">{article.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">{article.readTime}</span>
                        <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
                          Popular
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* All Articles */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {searchTerm ? `Search Results (${filteredArticles.length})` : 'All Articles'}
                </h2>
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="text-orange-600 hover:text-orange-700 text-sm font-medium"
                  >
                    Clear search
                  </button>
                )}
              </div>

              {filteredArticles.length === 0 ? (
                <div className="text-center py-12">
                  <FiHelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No articles found</h3>
                  <p className="text-gray-600 mb-4">
                    Try adjusting your search terms or browse by category.
                  </p>
                  <Link
                    to="/contact"
                    className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                  >
                    Contact Support
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredArticles.map((article) => (
                    <div key={article.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-orange-600 cursor-pointer">
                            {article.title}
                          </h3>
                          <p className="text-gray-600 mb-3">{article.description}</p>
                          <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-500">{article.readTime}</span>
                            <span className="text-sm text-gray-500 capitalize">
                              {categories.find(c => c.id === article.category)?.name}
                            </span>
                            {article.popular && (
                              <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded-full">
                                Popular
                              </span>
                            )}
                          </div>
                        </div>
                        <button className="ml-4 text-orange-600 hover:text-orange-700 font-medium">
                          Read →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Start Guide */}
        <div className="mt-16">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              Quick Start Guide
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-orange-600">1</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Create Account</h3>
                <p className="text-gray-600 text-sm">
                  Sign up as an event organizer and get your agency approved to start creating events.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-blue-600">2</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Create Event</h3>
                <p className="text-gray-600 text-sm">
                  Use our intuitive event builder to create your event with all the details and ticket types.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-green-600">3</span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Start Selling</h3>
                <p className="text-gray-600 text-sm">
                  Publish your event and start selling tickets with our secure payment system.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Support CTA */}
        <div className="mt-16 bg-gradient-to-r from-orange-600 to-red-600 rounded-lg p-8 text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Still need help?</h2>
          <p className="text-orange-100 mb-6">
            Our support team is here to help you succeed. Get in touch and we'll respond within 24 hours.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/contact"
              className="bg-white text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Contact Support
            </Link>
            <a
              href="mailto:support@evinceevents.com"
              className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-orange-600 transition-colors"
            >
              Email Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;