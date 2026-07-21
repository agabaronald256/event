import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import UserDashboard from '../components/Dashboard/UserDashboard';
import AgencyDashboard from '../components/Dashboard/AgencyDashboard';
import AdminDashboard from '../components/Dashboard/AdminDashboard';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return <LoadingSpinner />;
  }

  // Route to appropriate dashboard based on user role
  if (user.role === 'user') {
    return <UserDashboard />;
  }

  if (user.role === 'agency') {
    return <AgencyDashboard />;
  }

  if (user.role === 'admin' || user.role === 'owner') {
    return <AdminDashboard />;
  }

  // Default fallback
  return <UserDashboard />;
};

export default Dashboard;