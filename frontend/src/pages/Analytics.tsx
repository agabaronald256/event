import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import AgencyAnalytics from '../components/Analytics/AgencyAnalytics';
import AdminAnalytics from '../components/Analytics/AdminAnalytics';

const Analytics: React.FC = () => {
  const { user } = useAuth();

  if (user?.role === 'owner' || user?.role === 'admin') {
    return <AdminAnalytics />;
  }

  return <AgencyAnalytics />;
};

export default Analytics;