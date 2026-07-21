import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { FiCalendar, FiMapPin, FiShield, FiClock, FiSearch, FiMusic, FiAward, FiFeather, FiBriefcase, FiCoffee, FiHeart, FiCpu, FiBook, FiUsers, FiMoon, FiShoppingBag, FiFilm, FiGift, FiHome, FiGrid as FiGridIcon } from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const Home: React.FC = () => {
  const { data: featuredEvents, isLoading } = useQuery({
    queryKey: ['featuredEvents'],
    queryFn: () => axios.get('/api/events/featured').then(res => res.data.events)
  });

  return (
    <div className="min-h-screen">
      {/* Hero Section - Simplified and Balanced */}
      <section className="relative min-h-[600px] lg:min-h-[700px] flex items-center justify-center overflow-hidden">
        {/* Background Image with Optimized Loading */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80')`
          }}
          role="img"
          aria-label="Event venue background"
        >
          {/* Improved gradient overlay - darker at bottom for better text contrast */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary-900/60 via-primary-800/70 to-primary-900/80"></div>
        </div>
        
        {/* Minimal Content - Focused on Search */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white w-full">
          <div className="fade-in space-y-8">
            {/* Simplified Heading */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight text-white">
              Discover Events
            </h1>
            
            {/* Minimal Subheading */}
            <p className="text-lg sm:text-xl md:text-2xl text-white/90 max-w-2xl mx-auto font-medium">
              Find and book amazing experiences
            </p>
            
            {/* Prominent Search Bar with Glassmorphism */}
            <div className="max-w-3xl mx-auto pt-4">
              <div className="glass-light rounded-2xl shadow-2xl p-3 border border-white/30">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-500 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search for events, artists, or venues..."
                      className="w-full pl-12 pr-4 py-4 border-0 focus:outline-none focus:ring-2 focus:ring-primary-500 text-base text-neutral-900 placeholder-neutral-500 rounded-xl bg-white"
                      aria-label="Search events"
                    />
                  </div>
                  <Link
                    to="/events"
                    className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 whitespace-nowrap"
                    aria-label="Search for events"
                  >
                    Search
                  </Link>
                </div>
              </div>
            </div>
            
            {/* Minimal CTA - Single Primary Action */}
            <div className="pt-4">
              <Link 
                to="/events" 
                className="inline-block bg-white text-primary-600 px-10 py-4 rounded-xl font-semibold hover:bg-neutral-50 transition-all duration-200 shadow-xl hover:shadow-2xl hover:scale-105"
                aria-label="Browse all events"
              >
                Browse All Events
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 bg-gradient-to-br from-neutral-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 fade-in">
            <h2 className="text-4xl md:text-5xl font-bold text-neutral-900 mb-6">
              Browse by <span className="gradient-text">Category</span>
            </h2>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
              Explore popular categories and find events that match your interests
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {[
              { name: 'Music', icon: <FiMusic className="w-6 h-6" /> },
              { name: 'Sports', icon: <FiAward className="w-6 h-6" /> },
              { name: 'Arts & Culture', icon: <FiFeather className="w-6 h-6" /> },
              { name: 'Business', icon: <FiBriefcase className="w-6 h-6" /> },
              { name: 'Food & Drink', icon: <FiCoffee className="w-6 h-6" /> },
              { name: 'Health & Wellness', icon: <FiHeart className="w-6 h-6" /> },
              { name: 'Technology', icon: <FiCpu className="w-6 h-6" /> },
              { name: 'Education', icon: <FiBook className="w-6 h-6" /> },
              { name: 'Community', icon: <FiUsers className="w-6 h-6" /> },
              { name: 'Nightlife', icon: <FiMoon className="w-6 h-6" /> },
              { name: 'Fashion', icon: <FiShoppingBag className="w-6 h-6" /> },
              { name: 'Film & Media', icon: <FiFilm className="w-6 h-6" /> },
              { name: 'Charity', icon: <FiGift className="w-6 h-6" /> },
              { name: 'Religion', icon: <FiGridIcon className="w-6 h-6" /> },
              { name: 'Family', icon: <FiHome className="w-6 h-6" /> },
              { name: 'Other', icon: <FiGridIcon className="w-6 h-6" /> }
            ].map((cat, idx) => (
              <Link
                key={cat.name}
                to={`/events/category/${encodeURIComponent(cat.name)}`}
                className="card-hover bg-white rounded-xl p-4 sm:p-6 shadow-md border border-neutral-200 flex items-center gap-3 sm:gap-4 slide-up"
                style={{ animationDelay: `${(idx % 6) * 0.05}s` }}
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-700">
                  {cat.icon}
                </div>
                <div className="flex-1">
                  <div className="text-sm sm:text-base font-semibold text-neutral-900">{cat.name}</div>
                  <div className="text-xs sm:text-sm text-neutral-600">Explore events</div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/events" className="btn-modern border border-neutral-300 px-6 py-3 rounded-lg text-neutral-700 hover:bg-neutral-50">
              View all categories
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gradient-to-br from-neutral-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 fade-in">
            <h2 className="text-4xl md:text-5xl font-bold text-neutral-900 mb-6">
              Why Choose <span className="gradient-text">Evince Events?</span>
            </h2>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
              We make event discovery and booking simple, secure, and enjoyable for everyone in Uganda
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="card-hover bg-white rounded-xl p-6 sm:p-8 text-center shadow-md border border-neutral-200 slide-up">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 glow">
                <FiCalendar className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-neutral-900">Easy Discovery</h3>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                Find events that match your interests with our smart search and filtering system designed for Uganda.
              </p>
            </div>
            
            <div className="card-hover bg-white rounded-xl p-6 sm:p-8 text-center shadow-md border border-neutral-200 slide-up" style={{animationDelay: '0.2s'}}>
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-success to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 glow">
                <FiShield className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-neutral-900">Secure Payments</h3>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                Book with confidence using our secure payment system powered by Flutterwave and Mobile Money.
              </p>
            </div>
            
            <div className="card-hover bg-white rounded-xl p-6 sm:p-8 text-center shadow-md border border-neutral-200 slide-up sm:col-span-2 md:col-span-1" style={{animationDelay: '0.4s'}}>
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-info to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 glow">
                <FiClock className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-neutral-900">Instant Tickets</h3>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                Get your tickets instantly with QR codes for quick and easy event entry anywhere in Uganda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="py-24 bg-white relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-500 to-transparent"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16 fade-in">
            <h2 className="text-4xl md:text-5xl font-bold text-neutral-900 mb-6">
              Featured <span className="gradient-text">Events</span>
            </h2>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
              Don't miss out on these amazing upcoming events happening across Uganda
            </p>
          </div>
          
          {isLoading ? (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {featuredEvents?.map((event: any, index: number) => (
                <div 
                  key={event._id} 
                  className="card-hover bg-white rounded-xl shadow-md overflow-hidden border border-neutral-200 slide-up"
                  style={{animationDelay: `${index * 0.1}s`}}
                >
                  <div className="relative h-56 overflow-hidden">
                    {event.featuredImage ? (
                      <img
                        src={event.featuredImage.startsWith('/uploads') && (axios.defaults.baseURL || '').length > 0 ? `${axios.defaults.baseURL}${event.featuredImage}` : event.featuredImage}
                        alt={event.title}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-primary-400 via-primary-500 to-primary-600" />
                    )}
                    <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                    <div className="absolute top-4 right-4 backdrop-blur-sm bg-white/90 px-3 py-1 rounded-full border border-white/20">
                      <span className="text-sm font-semibold text-primary-600 capitalize">{event.category}</span>
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="flex items-center mb-2">
                        <FiCalendar className="w-4 h-4 mr-2" />
                        <span className="text-sm font-medium">{new Date(event.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center">
                        <FiMapPin className="w-4 h-4 mr-2" />
                        <span className="text-sm font-medium">{event.venue.city}, {event.venue.state}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-3 text-neutral-900 line-clamp-2">{event.title}</h3>
                    <p className="text-neutral-600 mb-4 line-clamp-2 leading-relaxed">{event.description}</p>
                    
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-sm text-neutral-500">Starting from</span>
                        <div className="text-2xl font-bold text-primary-600">
                          UGX {Math.min(...event.ticketTypes.map((t: any) => t.price)).toLocaleString()}
                        </div>
                      </div>
                      <Link
                        to={`/events/${event._id}`}
                        className="btn-modern bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-all duration-200 shadow-lg"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div className="text-center mt-16 scale-in">
            <Link 
              to="/events" 
              className="btn-modern bg-gradient-to-r from-primary-600 to-primary-700 text-white px-10 py-4 rounded-lg font-bold text-lg hover:from-primary-700 hover:to-primary-800 transition-all duration-200 shadow-xl"
            >
              View All Events
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800 text-white relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full float"></div>
          <div className="absolute bottom-10 right-10 w-24 h-24 bg-white rounded-full float" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-white rounded-full float" style={{animationDelay: '2s'}}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center">
            <div className="scale-in">
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold mb-2 sm:mb-4 gradient-text bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">10K+</div>
              <div className="text-sm sm:text-base md:text-lg text-blue-100 font-medium">Events Hosted</div>
            </div>
            <div className="scale-in" style={{animationDelay: '0.1s'}}>
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold mb-2 sm:mb-4 gradient-text bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">50K+</div>
              <div className="text-sm sm:text-base md:text-lg text-blue-100 font-medium">Happy Customers</div>
            </div>
            <div className="scale-in" style={{animationDelay: '0.2s'}}>
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold mb-2 sm:mb-4 gradient-text bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">500+</div>
              <div className="text-sm sm:text-base md:text-lg text-blue-100 font-medium">Event Organizers</div>
            </div>
            <div className="scale-in" style={{animationDelay: '0.3s'}}>
              <div className="text-4xl sm:text-5xl md:text-6xl font-bold mb-2 sm:mb-4 gradient-text bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">25+</div>
              <div className="text-sm sm:text-base md:text-lg text-blue-100 font-medium">Districts Covered</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-neutral-50 to-white relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500 rounded-full -translate-y-48 translate-x-48"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-300 rounded-full translate-y-48 -translate-x-48"></div>
        </div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="fade-in">
            <h2 className="text-4xl md:text-5xl font-bold text-neutral-900 mb-6">
              Ready to Get <span className="gradient-text">Started?</span>
            </h2>
            <p className="text-xl text-neutral-600 mb-12 max-w-2xl mx-auto leading-relaxed">
              Join thousands of event-goers and organizers who trust Evince Events for their ticketing needs across Uganda.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center scale-in" style={{animationDelay: '0.3s'}}>
            <Link 
              to="/register" 
              className="btn-modern bg-gradient-to-r from-primary-600 to-primary-700 text-white px-10 py-4 rounded-lg font-bold text-lg hover:from-primary-700 hover:to-primary-800 transition-all duration-200 shadow-xl"
            >
              Create Account
            </Link>
            <Link 
              to="/events" 
              className="btn-modern border-2 border-primary-600 text-primary-600 px-10 py-4 rounded-lg font-bold text-lg hover:bg-primary-600 hover:text-white transition-all duration-200"
            >
              Browse Events
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
