import React from 'react';
import { Link } from 'react-router-dom';
import { FiShield, FiEye, FiLock, FiUsers, FiGlobe, FiMail } from 'react-icons/fi';

const Privacy: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiShield className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Privacy Policy
          </h1>
          <p className="text-xl text-blue-100 mb-4">
            Your privacy is important to us. Learn how we collect, use, and protect your information.
          </p>
          <p className="text-blue-200">
            Last updated: January 15, 2024
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Quick Navigation */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-12">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Navigation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <a href="#information-we-collect" className="text-orange-600 hover:text-orange-700 text-sm">
              Information We Collect
            </a>
            <a href="#how-we-use" className="text-orange-600 hover:text-orange-700 text-sm">
              How We Use Information
            </a>
            <a href="#information-sharing" className="text-orange-600 hover:text-orange-700 text-sm">
              Information Sharing
            </a>
            <a href="#data-security" className="text-orange-600 hover:text-orange-700 text-sm">
              Data Security
            </a>
            <a href="#your-rights" className="text-orange-600 hover:text-orange-700 text-sm">
              Your Rights
            </a>
            <a href="#contact-us" className="text-orange-600 hover:text-orange-700 text-sm">
              Contact Us
            </a>
          </div>
        </div>

        {/* Introduction */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Introduction</h2>
          <div className="prose prose-gray max-w-none">
            <p className="text-gray-700 leading-relaxed mb-4">
              Welcome to Evince Events ("we," "our," or "us"). We are committed to protecting your privacy 
              and ensuring the security of your personal information. This Privacy Policy explains how we 
              collect, use, disclose, and safeguard your information when you use our event ticketing platform.
            </p>
            <p className="text-gray-700 leading-relaxed">
              By using our services, you agree to the collection and use of information in accordance with 
              this policy. We will not use or share your information with anyone except as described in this 
              Privacy Policy.
            </p>
          </div>
        </div>

        {/* Information We Collect */}
        <div id="information-we-collect" className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
              <FiEye className="w-6 h-6 text-orange-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Information We Collect</h2>
          </div>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Personal Information</h3>
              <p className="text-gray-700 mb-3">We collect information you provide directly to us, including:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>Name, email address, and phone number</li>
                <li>Payment information (processed securely by our payment partners)</li>
                <li>Event preferences and attendance history</li>
                <li>Profile information and preferences</li>
                <li>Communications with our support team</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Automatically Collected Information</h3>
              <p className="text-gray-700 mb-3">When you use our platform, we automatically collect:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>Device information (IP address, browser type, operating system)</li>
                <li>Usage data (pages visited, time spent, clicks)</li>
                <li>Location information (with your permission)</li>
                <li>Cookies and similar tracking technologies</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Event Organizer Information</h3>
              <p className="text-gray-700 mb-3">For event organizers, we additionally collect:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>Business information and registration details</li>
                <li>Bank account and payout information</li>
                <li>Event details and attendee data</li>
                <li>Marketing and promotional materials</li>
              </ul>
            </div>
          </div>
        </div>

        {/* How We Use Information */}
        <div id="how-we-use" className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
              <FiUsers className="w-6 h-6 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">How We Use Your Information</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <h4 className="font-semibold text-gray-900">Provide and Improve Services</h4>
                <p className="text-gray-700 text-sm">Process transactions, manage events, and enhance user experience</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <h4 className="font-semibold text-gray-900">Communication</h4>
                <p className="text-gray-700 text-sm">Send confirmations, updates, and important service notifications</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <h4 className="font-semibold text-gray-900">Marketing</h4>
                <p className="text-gray-700 text-sm">Send promotional content and event recommendations (with your consent)</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <h4 className="font-semibold text-gray-900">Security and Compliance</h4>
                <p className="text-gray-700 text-sm">Prevent fraud, ensure platform security, and comply with legal requirements</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div>
                <h4 className="font-semibold text-gray-900">Analytics</h4>
                <p className="text-gray-700 text-sm">Analyze usage patterns to improve our platform and services</p>
              </div>
            </div>
          </div>
        </div>

        {/* Information Sharing */}
        <div id="information-sharing" className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
              <FiGlobe className="w-6 h-6 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Information Sharing and Disclosure</h2>
          </div>
          
          <div className="space-y-6">
            <p className="text-gray-700 leading-relaxed">
              We do not sell, trade, or otherwise transfer your personal information to third parties except 
              in the following circumstances:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Service Providers</h4>
                <p className="text-gray-700 text-sm">
                  Payment processors, email services, and analytics providers who help us operate our platform.
                </p>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Event Organizers</h4>
                <p className="text-gray-700 text-sm">
                  Basic attendee information necessary for event management and communication.
                </p>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Legal Requirements</h4>
                <p className="text-gray-700 text-sm">
                  When required by law, court order, or to protect our rights and safety.
                </p>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Business Transfers</h4>
                <p className="text-gray-700 text-sm">
                  In connection with mergers, acquisitions, or sale of assets (with notice to users).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Data Security */}
        <div id="data-security" className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
              <FiLock className="w-6 h-6 text-purple-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Data Security</h2>
          </div>
          
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              We implement industry-standard security measures to protect your personal information:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <FiShield className="w-5 h-5 text-green-500 mr-3" />
                <span className="text-gray-700">SSL/TLS encryption for data transmission</span>
              </div>
              <div className="flex items-center">
                <FiShield className="w-5 h-5 text-green-500 mr-3" />
                <span className="text-gray-700">Secure data storage and access controls</span>
              </div>
              <div className="flex items-center">
                <FiShield className="w-5 h-5 text-green-500 mr-3" />
                <span className="text-gray-700">Regular security audits and updates</span>
              </div>
              <div className="flex items-center">
                <FiShield className="w-5 h-5 text-green-500 mr-3" />
                <span className="text-gray-700">PCI DSS compliance for payment data</span>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
              <p className="text-yellow-800 text-sm">
                <strong>Important:</strong> While we strive to protect your information, no method of 
                transmission over the internet is 100% secure. We cannot guarantee absolute security.
              </p>
            </div>
          </div>
        </div>

        {/* Your Rights */}
        <div id="your-rights" className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Privacy Rights</h2>
          
          <div className="space-y-6">
            <p className="text-gray-700 leading-relaxed">
              You have the following rights regarding your personal information:
            </p>

            <div className="space-y-4">
              <div className="border-l-4 border-orange-500 pl-4">
                <h4 className="font-semibold text-gray-900">Access and Portability</h4>
                <p className="text-gray-700 text-sm">Request a copy of your personal data in a portable format</p>
              </div>
              <div className="border-l-4 border-blue-500 pl-4">
                <h4 className="font-semibold text-gray-900">Correction</h4>
                <p className="text-gray-700 text-sm">Update or correct inaccurate personal information</p>
              </div>
              <div className="border-l-4 border-green-500 pl-4">
                <h4 className="font-semibold text-gray-900">Deletion</h4>
                <p className="text-gray-700 text-sm">Request deletion of your personal data (subject to legal requirements)</p>
              </div>
              <div className="border-l-4 border-purple-500 pl-4">
                <h4 className="font-semibold text-gray-900">Opt-out</h4>
                <p className="text-gray-700 text-sm">Unsubscribe from marketing communications at any time</p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800 text-sm">
                To exercise these rights, please contact us at{' '}
                <a href="mailto:privacy@evinceevents.com" className="font-medium underline">
                  privacy@evinceevents.com
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Cookies and Tracking */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Cookies and Tracking Technologies</h2>
          
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              We use cookies and similar technologies to enhance your experience on our platform:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 border border-gray-200 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Essential Cookies</h4>
                <p className="text-gray-700 text-sm">Required for basic platform functionality</p>
              </div>
              <div className="text-center p-4 border border-gray-200 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Analytics Cookies</h4>
                <p className="text-gray-700 text-sm">Help us understand how you use our platform</p>
              </div>
              <div className="text-center p-4 border border-gray-200 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Marketing Cookies</h4>
                <p className="text-gray-700 text-sm">Used to show relevant advertisements</p>
              </div>
            </div>

            <p className="text-gray-700 text-sm">
              You can control cookies through your browser settings. Note that disabling certain cookies 
              may affect platform functionality.
            </p>
          </div>
        </div>

        {/* International Transfers */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">International Data Transfers</h2>
          
          <p className="text-gray-700 leading-relaxed mb-4">
            As we expand globally, your information may be transferred to and processed in countries 
            other than Uganda. We ensure appropriate safeguards are in place to protect your data 
            during international transfers.
          </p>
          
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-gray-700 text-sm">
              We comply with applicable data protection laws and use standard contractual clauses 
              or other approved mechanisms for international transfers.
            </p>
          </div>
        </div>

        {/* Children's Privacy */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Children's Privacy</h2>
          
          <p className="text-gray-700 leading-relaxed">
            Our services are not intended for children under 13 years of age. We do not knowingly 
            collect personal information from children under 13. If you are a parent or guardian and 
            believe your child has provided us with personal information, please contact us immediately.
          </p>
        </div>

        {/* Updates to Policy */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Updates to This Policy</h2>
          
          <p className="text-gray-700 leading-relaxed mb-4">
            We may update this Privacy Policy from time to time. We will notify you of any changes 
            by posting the new Privacy Policy on this page and updating the "Last updated" date.
          </p>
          
          <p className="text-gray-700 leading-relaxed">
            We encourage you to review this Privacy Policy periodically for any changes. Changes 
            to this Privacy Policy are effective when they are posted on this page.
          </p>
        </div>

        {/* Contact Information */}
        <div id="contact-us" className="bg-gradient-to-r from-orange-600 to-red-600 rounded-lg p-8 text-white">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mr-4">
              <FiMail className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold">Contact Us About Privacy</h2>
          </div>
          
          <p className="text-orange-100 mb-6">
            If you have any questions about this Privacy Policy or our data practices, please contact us:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Email</h4>
              <a href="mailto:privacy@evinceevents.com" className="text-orange-100 hover:text-white">
                privacy@evinceevents.com
              </a>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Address</h4>
              <p className="text-orange-100">
                Evince Events<br />
                Privacy Officer<br />
                Plot 123, Kampala Road<br />
                Kampala, Uganda
              </p>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-orange-400">
            <p className="text-orange-100 text-sm">
              For general inquiries, please visit our{' '}
              <Link to="/contact" className="text-white font-medium underline">
                Contact Page
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;