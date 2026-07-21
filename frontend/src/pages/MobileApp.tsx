import React from 'react';
import { Link } from 'react-router-dom';
import { FiSmartphone, FiDownload, FiStar, FiCheck, FiBell, FiCreditCard, FiGrid, FiMapPin } from 'react-icons/fi';

const MobileApp: React.FC = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero Section */}
            <section className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                                Events in Your Pocket
                            </h1>
                            <p className="text-xl text-purple-100 mb-8 leading-relaxed">
                                The Evince Events mobile app brings the power of event discovery and ticket management
                                right to your smartphone. Coming soon to iOS and Android.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 mb-8">
                                <button className="bg-black text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center hover:bg-gray-800 transition-colors">
                                    <FiDownload className="w-5 h-5 mr-2" />
                                    Download on App Store
                                </button>
                                <button className="bg-black text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center hover:bg-gray-800 transition-colors">
                                    <FiDownload className="w-5 h-5 mr-2" />
                                    Get it on Google Play
                                </button>
                            </div>

                            <div className="flex items-center space-x-6 text-purple-200">
                                <div className="flex items-center">
                                    <FiStar className="w-5 h-5 mr-1 text-yellow-400" />
                                    <span>4.8 Rating</span>
                                </div>
                                <div>50K+ Downloads</div>
                                <div>Free to Use</div>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="relative z-10">
                                <div className="w-80 h-96 bg-gray-900 rounded-3xl mx-auto p-4 shadow-2xl">
                                    <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center">
                                        <div className="text-center text-white">
                                            <FiSmartphone className="w-16 h-16 mx-auto mb-4" />
                                            <h3 className="text-xl font-bold mb-2">Evince Events</h3>
                                            <p className="text-orange-100">Mobile App Preview</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Elements */}
                            <div className="absolute top-10 -left-10 w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                <FiBell className="w-8 h-8" />
                            </div>
                            <div className="absolute bottom-20 -right-10 w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                <FiGrid className="w-6 h-6" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Everything You Need in One App
                        </h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Discover events, buy tickets, and manage your event experience seamlessly on mobile
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <div className="text-center p-6">
                            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FiMapPin className="w-8 h-8 text-orange-600" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-3">Location-Based Discovery</h3>
                            <p className="text-gray-600">
                                Find events happening near you with GPS-powered location services and interactive maps.
                            </p>
                        </div>

                        <div className="text-center p-6">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FiGrid className="w-8 h-8 text-blue-600" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-3">Digital Tickets</h3>
                            <p className="text-gray-600">
                                Store all your tickets securely in the app with QR codes for quick and easy event entry.
                            </p>
                        </div>

                        <div className="text-center p-6">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FiBell className="w-8 h-8 text-green-600" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-3">Smart Notifications</h3>
                            <p className="text-gray-600">
                                Get personalized event recommendations and reminders for events you're interested in.
                            </p>
                        </div>

                        <div className="text-center p-6">
                            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FiCreditCard className="w-8 h-8 text-purple-600" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-3">Mobile Payments</h3>
                            <p className="text-gray-600">
                                Pay with Mobile Money, cards, or digital wallets with enhanced security and convenience.
                            </p>
                        </div>

                        <div className="text-center p-6">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FiStar className="w-8 h-8 text-red-600" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-3">Personalized Feed</h3>
                            <p className="text-gray-600">
                                AI-powered recommendations based on your interests, location, and event history.
                            </p>
                        </div>

                        <div className="text-center p-6">
                            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FiSmartphone className="w-8 h-8 text-yellow-600" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-3">Offline Access</h3>
                            <p className="text-gray-600">
                                Access your tickets and event details even when you're offline or have poor connectivity.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Screenshots Section */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Beautiful Design, Seamless Experience
                        </h2>
                        <p className="text-xl text-gray-600">
                            Take a peek at what's coming to your mobile device
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="w-64 h-96 bg-gray-900 rounded-3xl mx-auto p-4 shadow-xl mb-6">
                                <div className="w-full h-full bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center">
                                    <div className="text-white text-center">
                                        <FiMapPin className="w-12 h-12 mx-auto mb-4" />
                                        <h4 className="font-bold text-lg">Discover</h4>
                                        <p className="text-orange-100 text-sm">Find events near you</p>
                                    </div>
                                </div>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Event Discovery</h3>
                            <p className="text-gray-600 text-sm">Browse events with beautiful cards and smart filters</p>
                        </div>

                        <div className="text-center">
                            <div className="w-64 h-96 bg-gray-900 rounded-3xl mx-auto p-4 shadow-xl mb-6">
                                <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center">
                                    <div className="text-white text-center">
                                        <FiCreditCard className="w-12 h-12 mx-auto mb-4" />
                                        <h4 className="font-bold text-lg">Purchase</h4>
                                        <p className="text-blue-100 text-sm">Quick & secure checkout</p>
                                    </div>
                                </div>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Easy Checkout</h3>
                            <p className="text-gray-600 text-sm">Buy tickets in seconds with saved payment methods</p>
                        </div>

                        <div className="text-center">
                            <div className="w-64 h-96 bg-gray-900 rounded-3xl mx-auto p-4 shadow-xl mb-6">
                                <div className="w-full h-full bg-gradient-to-br from-green-400 to-teal-500 rounded-2xl flex items-center justify-center">
                                    <div className="text-white text-center">
                                        <FiGrid className="w-12 h-12 mx-auto mb-4" />
                                        <h4 className="font-bold text-lg">Attend</h4>
                                        <p className="text-green-100 text-sm">Show your digital ticket</p>
                                    </div>
                                </div>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Digital Tickets</h3>
                            <p className="text-gray-600 text-sm">QR codes and offline access for seamless entry</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Coming Soon Features */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Coming Soon
                        </h2>
                        <p className="text-xl text-gray-600">
                            Exciting features we're working on for future releases
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg p-8 border border-purple-200">
                            <h3 className="text-xl font-semibold text-gray-900 mb-4">Social Features</h3>
                            <ul className="space-y-3">
                                <li className="flex items-center">
                                    <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                                    <span className="text-gray-700">Share events with friends</span>
                                </li>
                                <li className="flex items-center">
                                    <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                                    <span className="text-gray-700">See who's attending events</span>
                                </li>
                                <li className="flex items-center">
                                    <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                                    <span className="text-gray-700">Create event groups</span>
                                </li>
                                <li className="flex items-center">
                                    <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                                    <span className="text-gray-700">Event reviews and ratings</span>
                                </li>
                            </ul>
                        </div>

                        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-lg p-8 border border-orange-200">
                            <h3 className="text-xl font-semibold text-gray-900 mb-4">Smart Features</h3>
                            <ul className="space-y-3">
                                <li className="flex items-center">
                                    <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                                    <span className="text-gray-700">AI event recommendations</span>
                                </li>
                                <li className="flex items-center">
                                    <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                                    <span className="text-gray-700">Calendar integration</span>
                                </li>
                                <li className="flex items-center">
                                    <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                                    <span className="text-gray-700">Weather-based suggestions</span>
                                </li>
                                <li className="flex items-center">
                                    <FiCheck className="w-5 h-5 text-green-500 mr-3" />
                                    <span className="text-gray-700">Voice search and commands</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            {/* Beta Signup */}
            <section className="py-20 bg-gradient-to-r from-orange-600 to-red-600 text-white">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">
                        Be the First to Experience It
                    </h2>
                    <p className="text-xl text-orange-100 mb-8 max-w-2xl mx-auto">
                        Join our beta program and get early access to the Evince Events mobile app.
                        Help us shape the future of event discovery in Africa.
                    </p>

                    <div className="max-w-md mx-auto mb-8">
                        <div className="flex">
                            <input
                                type="email"
                                placeholder="Enter your email for beta access"
                                className="flex-1 px-4 py-3 rounded-l-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-300"
                            />
                            <button className="bg-white text-orange-600 px-6 py-3 rounded-r-lg font-semibold hover:bg-gray-100 transition-colors">
                                Join Beta
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            to="/register"
                            className="bg-white text-orange-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                        >
                            Create Account Now
                        </Link>
                        <Link
                            to="/events"
                            className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-orange-600 transition-colors"
                        >
                            Browse Web Version
                        </Link>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">
                            Frequently Asked Questions
                        </h2>
                    </div>

                    <div className="space-y-8">
                        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">
                                When will the mobile app be available?
                            </h3>
                            <p className="text-gray-600">
                                We're targeting a beta release in Q2 2024, with the full public release planned for Q3 2024.
                                Join our beta program to get early access!
                            </p>
                        </div>

                        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">
                                Will the app be free to download?
                            </h3>
                            <p className="text-gray-600">
                                Yes! The Evince Events mobile app will be completely free to download and use.
                                We make money through service fees on ticket sales, not app downloads.
                            </p>
                        </div>

                        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">
                                Which platforms will be supported?
                            </h3>
                            <p className="text-gray-600">
                                We're developing native apps for both iOS (iPhone/iPad) and Android devices.
                                The apps will support devices running iOS 13+ and Android 8.0+.
                            </p>
                        </div>

                        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">
                                Will my web account work with the mobile app?
                            </h3>
                            <p className="text-gray-600">
                                Absolutely! Your existing Evince Events account will sync seamlessly with the mobile app.
                                All your tickets, preferences, and event history will be available across all devices.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default MobileApp;