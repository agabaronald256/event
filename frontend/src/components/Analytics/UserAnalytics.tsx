import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { 
  FiTrendingUp, 
  FiDollarSign, 
  FiCalendar, 
  FiPieChart,
  FiActivity,
  FiBarChart
} from 'react-icons/fi';
import LoadingSpinner from '../UI/LoadingSpinner';

interface UserAnalytics {
  overview: {
    totalTickets: number;
    upcomingEvents: number;
    pastEvents: number;
    totalSpent: number;
  };
  monthlySpending: {
    month: string;
    amount: number;
    orders: number;
  }[];
  categoryStats: Record<string, number>;
  recentActivity: {
    id: string;
    eventTitle: string;
    date: string;
    amount: number;
    createdAt: string;
  }[];
}

const UserAnalytics: React.FC = () => {
  const { data: analytics, isLoading } = useQuery<UserAnalytics>({
    queryKey: ['userAnalytics'],
    queryFn: async () => {
      const response = await axios.get('/api/analytics/user');
      return response.data.analytics;
    },
  });

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!analytics) {
    return (
      <div className="text-center py-8">
        <FiBarChart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No analytics data available</p>
      </div>
    );
  }

  const maxSpending = Math.max(...analytics.monthlySpending.map(m => m.amount));

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Your Event Analytics</h3>
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiCalendar className="w-5 h-5 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Total Tickets</p>
              <p className="text-xl font-bold text-gray-900">{analytics.overview.totalTickets}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiTrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Upcoming</p>
              <p className="text-xl font-bold text-gray-900">{analytics.overview.upcomingEvents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiActivity className="w-5 h-5 text-purple-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Attended</p>
              <p className="text-xl font-bold text-gray-900">{analytics.overview.pastEvents}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <FiDollarSign className="w-5 h-5 text-orange-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Total Spent</p>
              <p className="text-xl font-bold text-gray-900">
                UGX {analytics.overview.totalSpent.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Spending Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-semibold text-gray-900 mb-4">Monthly Spending</h4>
          <div className="space-y-3">
            {analytics.monthlySpending.map((month, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-gray-700 w-16">{month.month}</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2 w-32">
                    <div 
                      className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: maxSpending > 0 ? `${(month.amount / maxSpending) * 100}%` : '0%' 
                      }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    UGX {month.amount.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500">
                    {month.orders} order{month.orders !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Event Categories */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-semibold text-gray-900 mb-4">Event Categories</h4>
          {Object.keys(analytics.categoryStats).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(analytics.categoryStats)
                .sort(([,a], [,b]) => b - a)
                .map(([category, count], index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <FiPieChart className="w-4 h-4 text-gray-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {category}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {count} ticket{count !== 1 ? 's' : ''}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <FiPieChart className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">No category data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-md font-semibold text-gray-900 mb-4">Recent Activity</h4>
        {analytics.recentActivity.length > 0 ? (
          <div className="space-y-3">
            {analytics.recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{activity.eventTitle}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(activity.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-green-600">
                    UGX {activity.amount.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-4">
            <FiActivity className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">No recent activity</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserAnalytics;