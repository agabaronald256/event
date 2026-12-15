import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import Home from './pages/Home';
import Events from './pages/Events';
import CategoryPage from './pages/Category';
import EventDetails from './pages/EventDetails';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import VerifyEmail from './pages/Auth/VerifyEmail';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import TicketPurchase from './pages/TicketPurchase';
import Checkout from './pages/Checkout';
import PurchaseSuccess from './pages/PurchaseSuccess';
import PaymentCallback from './pages/PaymentCallback';
import MyTickets from './pages/MyTickets';
import TicketView from './pages/TicketView';
import QRScanner from './components/Scanner/QRScanner';
import AgencyPayment from './pages/AgencyPayment';
import AgencyPaymentCallback from './pages/AgencyPaymentCallback';
import CreateEvent from './pages/CreateEvent';
import ManageEvents from './pages/ManageEvents';
import Analytics from './pages/Analytics';
import AdminPanel from './pages/AdminPanel';
import EditEvent from './pages/EditEvent';
import About from './pages/About';
import Contact from './pages/Contact';
import Help from './pages/Help';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Pricing from './pages/Pricing';
import StyleGuide from './pages/StyleGuide';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import LoadingSpinner from './components/UI/LoadingSpinner';
import SkipLink from './components/UI/SkipLink';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const { loading } = useAuth();
  const location = useLocation();

  // Check if current route is an authentication page
  const isAuthPage = ['/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname) || location.pathname.startsWith('/verify-email/');

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      try {
        window.history.scrollRestoration = 'manual';
      } catch {}
    }
  }, []);

  useEffect(() => {
    // Preserve native behavior for in-page anchors
    if (location.hash) {
      return;
    }
    // Smooth scroll to top on route changes
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    } catch {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.search]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SkipLink />
      {!isAuthPage && <Navbar />}
      <main id="main-content" tabIndex={-1} className={isAuthPage ? '' : 'flex-grow'}>
        <ErrorBoundary>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/category/:slug" element={<CategoryPage />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/help" element={<Help />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/style-guide" element={<StyleGuide />} />
          <Route path="/payment/callback" element={<PaymentCallback />} />

          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/my-tickets" element={
            <ProtectedRoute>
              <MyTickets />
            </ProtectedRoute>
          } />
          <Route path="/ticket/:ticketId" element={
            <ProtectedRoute>
              <TicketView />
            </ProtectedRoute>
          } />
          <Route path="/events/:id/purchase" element={
            <ProtectedRoute>
              <TicketPurchase />
            </ProtectedRoute>
          } />
          <Route path="/events/:id/checkout" element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          } />
          <Route path="/purchase-success/:orderId" element={
            <ProtectedRoute>
              <PurchaseSuccess />
            </ProtectedRoute>
          } />

          {/* Agency Routes */}
          <Route path="/agency/payment" element={
            <ProtectedRoute allowedRoles={['agency']}>
              <AgencyPayment />
            </ProtectedRoute>
          } />
          <Route path="/agency/payment-callback" element={
            <ProtectedRoute allowedRoles={['agency']}>
              <AgencyPaymentCallback />
            </ProtectedRoute>
          } />
          <Route path="/create-event" element={
            <ProtectedRoute allowedRoles={['agency']}>
              <CreateEvent />
            </ProtectedRoute>
          } />
          <Route path="/manage-events" element={
            <ProtectedRoute allowedRoles={['agency']}>
              <ManageEvents />
            </ProtectedRoute>
          } />
          <Route path="/event/:eventId/scanner" element={
            <ProtectedRoute allowedRoles={['agency']}>
              <QRScanner />
            </ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute allowedRoles={['agency', 'owner']}>
              <Analytics />
            </ProtectedRoute>
          } />

          {/* Owner Routes */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['owner']}>
              <AdminPanel />
            </ProtectedRoute>
          } />

          {/* Edit Event Route */}
          <Route path="/events/:id/edit" element={
            <ProtectedRoute allowedRoles={['agency']}>
              <EditEvent />
            </ProtectedRoute>
          } />

        </Routes>
        </ErrorBoundary>
      </main>
      {!isAuthPage && <Footer />}
    </div>
  );
}

export default App;
