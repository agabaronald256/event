import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../UI/LoadingSpinner';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to the main admin panel
    navigate('/admin', { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );
};

export default AdminDashboard;