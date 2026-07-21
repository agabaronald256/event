import React from 'react';
import { Link } from 'react-router-dom';
import { FiFileText, FiUsers, FiCreditCard, FiShield, FiAlertTriangle, FiMail } from 'react-icons/fi';

const Terms: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiFileText className="w-8 h-8" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Terms of Service
          </h1>
          <p className="text-xl text-blue-100 mb-4">
            Please read these terms carefully before using our platform.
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
            <a href="#acceptance" className="text-orange-600 hover:text-orange-700 text-sm">
              Acceptance of Terms
            </a>
            <a href="#services" className="text-orange-600 hover:text-orange-700 text-sm">
              Our Services
            </a>
            <a href="#user-accounts" className="text-orange-600 hover:text-orange-700 text-sm">
              User Accounts
            </a>
            <a href="#payments" className="text-orange-600 hover:text-orange-700 text-sm">
              Payments & Fees
            </a>
            <a href="#prohibited-uses" className="text-orange-600 hover:text-orange-700 text-sm">
              Prohibited Uses
            </a>
            <a href="#liability" className="text-orange-600 hover:text-orange-700 text-sm">
              Limitation of Liability
            </a>
          </div>
        </div>

        {/* Acceptance of Terms */}
        <div id="acceptance" className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
              <FiFileText className="w-6 h-6 text-orange-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Acceptance of Terms</h2>
          </div>
          
          <div className="prose prose-gray max-w-none">
            <p className="text-gray-700 leading-relaxed mb-4">
              Welcome to Evince Events ("we," "our," or "us"). These Terms of Service ("Terms") govern 
              your use of our event ticketing platform and services. By accessing or using our platform, 
              you agree to be bound by these Terms.
            </p>
            <p className="text-gray-700 leading-relaxed mb-4">
              If you do not agree to these Terms, please do not use our services. We reserve the right 
              to modify these Terms at any time, and such modifications will be effective immediately 
              upon posting.
            </p>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <p className="text-orange-800 text-sm">
                <strong>Important:</strong> By creating an account or using our services, you confirm 
                that you are at least 18 years old and have the legal capacity to enter into these Terms.
              </p>
            </div>
          </div>
        </div>

        {/* Our Services */}
        <div id="services" className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
              <FiUsers className="w-6 h-6 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Our Services</h2>
          </div>
          
          <div className="space-y-6">
            <p className="text-gray-700 leading-relaxed">
              Evince Events provides an online platform that enables event organizers to create, 
              promote, and sell tickets for events, and allows users to discover and purchase tickets 
              for events.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">For Event Organizers</h4>
                <ul className="text-gray-700 text-sm space-y-1">
                  <li>• Event creation and management tools</li>
                  <li>• Ticket sales and payment processing</li>
                  <li>• Attendee management and analytics</li>
                  <li>• Marketing and promotional tools</li>
                </ul>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">For Event Attendees</h4>
                <ul className="text-gray-700 text-sm space-y-1">
                  <li>• Event discovery and search</li>
                  <li>• Secure ticket purchasing</li>
                  <li>• Digital ticket management</li>
                  <li>• Event recommendations</li>
                </ul>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800 text-sm">
                <strong>Service Availability:</strong> We strive to maintain 99.9% uptime, but cannot 
                guarantee uninterrupted service. We may temporarily suspend services for maintenance 
                or updates with reasonable notice.
              </p>
            </div>
          </div>
        </div>

        {/* User Accounts */}
        <div id="user-accounts" className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">User Accounts and Responsibilities</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Account Creation</h3>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>You must provide accurate and complete information when creating an account</li>
                <li>You are responsible for maintaining the confidentiality of your account credentials</li>
                <li>You must notify us immediately of any unauthorized use of your account</li>
                <li>One person or entity may not maintain multiple accounts</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Event Organizer Requirements</h3>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800 text-sm mb-3">
                  <strong>Agency Approval Process:</strong> Event organizers must complete our 
                  verification process before creating events.
                </p>
                <ul className="list-disc list-inside text-yellow-800 text-sm space-y-1 ml-4">
                  <li>Valid business registration (where applicable)</li>
                  <li>Verified contact information</li>
                  <li>Compliance with local event regulations</li>
                  <li>Agreement to our organizer code of conduct</li>
                </ul>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Account Termination</h3>
              <p className="text-gray-700 mb-3">
                We reserve the right to suspend or terminate accounts that violate these Terms, 
                including but not limited to:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>Fraudulent or deceptive practices</li>
                <li>Violation of applicable laws or regulations</li>
                <li>Abuse of our platform or other users</li>
                <li>Non-payment of fees or chargebacks</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Payments and Fees */}
        <div id="payments" className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
              <FiCreditCard className="w-6 h-6 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Payments and Fees</h2>
          </div>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Service Fees</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border border-gray-200 rounded-lg p-4 text-center">
                  <h4 className="font-semibold text-gray-900 mb-2">Starter Plan</h4>
                  <p className="text-2xl font-bold text-orange-600 mb-1">8%</p>
                  <p className="text-gray-600 text-sm">per ticket sold</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 text-center">
                  <h4 className="font-semibold text-gray-900 mb-2">Professional Plan</h4>
                  <p className="text-2xl font-bold text-orange-600 mb-1">6%</p>
                  <p className="text-gray-600 text-sm">per ticket sold</p>
                </div>
                <div className="border border-gray-200 rounded-lg p-4 text-center">
                  <h4 className="font-semibold text-gray-900 mb-2">Enterprise Plan</h4>
                  <p className="text-2xl font-bold text-orange-600 mb-1">4%</p>
                  <p className="text-gray-600 text-sm">per ticket sold</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Payment Processing</h3>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>All payments are processed through secure, PCI-compliant payment processors</li>
                <li>We support Mobile Money (MTN, Airtel), credit/debit cards, and bank transfers</li>
                <li>Payment processing fees are included in our service fees</li>
                <li>Refunds are subject to our refund policy and event organizer terms</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Payout Terms</h3>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <ul className="list-disc list-inside text-green-800 text-sm space-y-1">
                  <li>Payouts are processed within 3-5 business days after event completion</li>
                  <li>Minimum payout threshold: UGX 50,000</li>
                  <li>Service fees are automatically deducted from gross ticket sales</li>
                  <li>Tax reporting and compliance are the responsibility of event organizers</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Prohibited Uses */}
        <div id="prohibited-uses" className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mr-4">
              <FiAlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Prohibited Uses</h2>
          </div>
          
          <div className="space-y-6">
            <p className="text-gray-700 leading-relaxed">
              You agree not to use our platform for any of the following prohibited activities:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Illegal Activities</h4>
                <ul className="list-disc list-inside text-gray-700 text-sm space-y-1 ml-4">
                  <li>Events that violate local, national, or international laws</li>
                  <li>Promotion of illegal substances or activities</li>
                  <li>Money laundering or fraud</li>
                  <li>Copyright or trademark infringement</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Harmful Content</h4>
                <ul className="list-disc list-inside text-gray-700 text-sm space-y-1 ml-4">
                  <li>Hate speech or discriminatory content</li>
                  <li>Violence or threats of violence</li>
                  <li>Adult content or services</li>
                  <li>Spam or misleading information</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Platform Abuse</h4>
                <ul className="list-disc list-inside text-gray-700 text-sm space-y-1 ml-4">
                  <li>Attempting to circumvent security measures</li>
                  <li>Creating fake events or accounts</li>
                  <li>Manipulating reviews or ratings</li>
                  <li>Unauthorized data scraping</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Financial Misconduct</h4>
                <ul className="list-disc list-inside text-gray-700 text-sm space-y-1 ml-4">
                  <li>Chargebacks or payment disputes in bad faith</li>
                  <li>Ticket scalping or unauthorized resale</li>
                  <li>Price manipulation or false advertising</li>
                  <li>Tax evasion or non-compliance</li>
                </ul>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">
                <strong>Enforcement:</strong> Violation of these prohibited uses may result in 
                immediate account suspension, event cancellation, and legal action where appropriate.
              </p>
            </div>
          </div>
        </div>

        {/* Intellectual Property */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Intellectual Property Rights</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Our Intellectual Property</h3>
              <p className="text-gray-700 leading-relaxed mb-3">
                The Evince Events platform, including its design, functionality, trademarks, and content, 
                is owned by us and protected by intellectual property laws. You may not:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>Copy, modify, or distribute our platform or content</li>
                <li>Use our trademarks or branding without permission</li>
                <li>Reverse engineer or attempt to extract source code</li>
                <li>Create derivative works based on our platform</li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Your Content</h3>
              <p className="text-gray-700 leading-relaxed mb-3">
                You retain ownership of content you upload to our platform (event descriptions, images, etc.), 
                but grant us a license to use, display, and distribute this content as necessary to provide our services.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800 text-sm">
                  You represent that you have all necessary rights to the content you upload and that 
                  it does not infringe on any third-party rights.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Limitation of Liability */}
        <div id="liability" className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
              <FiShield className="w-6 h-6 text-purple-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Limitation of Liability</h2>
          </div>
          
          <div className="space-y-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800 text-sm font-semibold mb-2">IMPORTANT LEGAL NOTICE</p>
              <p className="text-yellow-800 text-sm">
                Please read this section carefully as it limits our liability to you.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Service Disclaimer</h3>
              <p className="text-gray-700 leading-relaxed mb-3">
                Our platform is provided "as is" and "as available" without warranties of any kind. 
                We do not guarantee that our services will be uninterrupted, error-free, or secure.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Event Responsibility</h3>
              <p className="text-gray-700 leading-relaxed mb-3">
                We are not responsible for the quality, safety, or legality of events listed on our platform. 
                Event organizers are solely responsible for their events and compliance with applicable laws.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Limitation of Damages</h3>
              <p className="text-gray-700 leading-relaxed">
                To the maximum extent permitted by law, our total liability to you for any claims 
                arising from your use of our services shall not exceed the amount of fees paid by 
                you to us in the 12 months preceding the claim.
              </p>
            </div>
          </div>
        </div>

        {/* Dispute Resolution */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Dispute Resolution</h2>
          
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              We encourage users to contact us directly to resolve any disputes. If a dispute cannot 
              be resolved through direct communication, the following process applies:
            </p>
            
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mr-4 mt-1 flex-shrink-0">
                  <span className="text-orange-600 font-bold text-sm">1</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Informal Resolution</h4>
                  <p className="text-gray-700 text-sm">Contact our support team within 30 days of the dispute arising</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mr-4 mt-1 flex-shrink-0">
                  <span className="text-orange-600 font-bold text-sm">2</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Mediation</h4>
                  <p className="text-gray-700 text-sm">If informal resolution fails, disputes may be submitted to mediation</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mr-4 mt-1 flex-shrink-0">
                  <span className="text-orange-600 font-bold text-sm">3</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Governing Law</h4>
                  <p className="text-gray-700 text-sm">These Terms are governed by the laws of Uganda</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modifications and Termination */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Modifications and Termination</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Changes to Terms</h3>
              <p className="text-gray-700 leading-relaxed">
                We reserve the right to modify these Terms at any time. We will provide notice of 
                material changes through our platform or via email. Continued use of our services 
                after changes constitutes acceptance of the new Terms.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Service Termination</h3>
              <p className="text-gray-700 leading-relaxed">
                We may terminate or suspend our services at any time, with or without cause, with 
                reasonable notice. Upon termination, these Terms will remain in effect for any 
                outstanding obligations.
              </p>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 text-white">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mr-4">
              <FiMail className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold">Questions About These Terms?</h2>
          </div>
          
          <p className="text-blue-100 mb-6">
            If you have any questions about these Terms of Service, please contact us:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Legal Department</h4>
              <a href="mailto:legal@evinceevents.com" className="text-blue-100 hover:text-white">
                legal@evinceevents.com
              </a>
            </div>
            <div>
              <h4 className="font-semibold mb-2">General Support</h4>
              <Link to="/contact" className="text-blue-100 hover:text-white underline">
                Contact Support Team
              </Link>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-blue-400">
            <p className="text-blue-100 text-sm">
              These Terms of Service are effective as of January 15, 2024, and will remain in effect 
              until modified or terminated in accordance with the terms herein.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;