import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { 
  FiTrendingUp, 
  FiDollarSign, 
  FiCalendar, 
  FiUsers,
  FiActivity,
  FiBarChart,
  FiPieChart,
  FiShield
} from 'react-icons/fi';
import LoadingSpinner from '../UI/LoadingSpinner';

interface AdminAnalytics {
  overview: {
    totalUsers: number;
    totalEvents: number;
    totalTickets: number;
    totalRevenue: number;
    platformRevenue: number;
    agencies: number;
    approvedAgencies: number;
    pendingAgencies: number;
    approvedEvents: number;
    pendingEvents: number;
  };
  monthlyGrowth: {
    month: string;
    users: number;
    events: number;
    revenue: number;
    orders: number;
  }[];
  userRoles: Record<string, number>;
  eventCategories: Record<string, number>;
  recentActivity: {
    users: {
      _id: string;
      firstName: string;
      lastName: string;
      email: string;
      role: string;
      createdAt: string;
    }[];
    events: {
      _id: string;
      title: string;
      organizer: {
        firstName: string;
        lastName: string;
      };
      status: string;
      createdAt: string;
    }[];
  };
}

const AdminAnalytics: React.FC = () => {
  const { data: analytics, isLoading } = useQuery<AdminAnalytics>({
    queryKey: ['adminAnalytics'],
    queryFn: async () => {
      const response = await axios.get('/api/analytics/admin');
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

  const maxGrowth = Math.max(...analytics.monthlyGrowth.map(m => Math.max(m.users, m.events, m.orders)));

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Platform Analytics</h3>
      
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.overview.totalUsers}</p>
              <p className="text-xs text-gray-500 mt-1">
                {analytics.overview.agencies} agencies
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <FiUsers className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Events</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.overview.totalEvents}</p>
              <p className="text-xs text-gray-500 mt-1">
                {analytics.overview.approvedEvents} approved
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <FiCalendar className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Platform Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                UGX {analytics.overview.platformRevenue.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                5% of UGX {analytics.overview.totalRevenue.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <FiDollarSign className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Approvals</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics.overview.pendingAgencies + analytics.overview.pendingEvents}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {analytics.overview.pendingAgencies} users, {analytics.overview.pendingEvents} events
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-lg">
              <FiShield className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Growth Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-semibold text-gray-900 mb-4">Monthly Growth</h4>
          <div className="space-y-4">
            {analytics.monthlyGrowth.map((month, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{month.month}</span>
                  <div className="text-xs text-gray-500">
                    {month.users}U • {month.events}E • {month.orders}O
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-blue-600 w-12">Users</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ 
                          width: maxGrowth > 0 ? `${(month.users / maxGrowth) * 100}%` : '0%' 
                        }}
                      />
                    </div>
                    <span className="text-xs text-gray-600 w-8">{month.users}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-green-600 w-12">Events</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-green-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ 
                          width: maxGrowth > 0 ? `${(month.events / maxGrowth) * 100}%` : '0%' 
                        }}
                      />
                    </div>
                    <span className="text-xs text-gray-600 w-8">{month.events}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-purple-600 w-12">Orders</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                      <div 
                        className="bg-purple-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ 
                          width: maxGrowth > 0 ? `${(month.orders / maxGrowth) * 100}%` : '0%' 
                        }}
                      />
                    </div>
                    <span className="text-xs text-gray-600 w-8">{month.orders}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* User Roles & Event Categories */}
        <div className="space-y-6">
          {/* User Roles Distribution */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h4 className="text-md font-semibold text-gray-900 mb-4">User Roles</h4>
            {Object.keys(analytics.userRoles).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(analytics.userRoles)
                  .sort(([,a], [,b]) => b - a)
                  .map(([role, count], index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        role === 'user' ? 'bg-blue-100' :
                        role === 'agency' ? 'bg-green-100' :
                        role === 'admin' ? 'bg-purple-100' :
                        'bg-gray-100'
                      }`}>
                        <FiUsers className={`w-4 h-4 ${
                          role === 'user' ? 'text-blue-600' :
                          role === 'agency' ? 'text-green-600' :
                          role === 'admin' ? 'text-purple-600' :
                          'text-gray-600'
                        }`} />
                      </div>
                      <span className="text-sm font-medium text-gray-700 capitalize">
                        {role}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {count}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <FiPieChart className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">No user data available</p>
              </div>
            )}
          </div>

          {/* Event Categories */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Event Categories</h4>
            {Object.keys(analytics.eventCategories).length > 0 ? (
              <div className="space-y-3">
                {Object.entries(analytics.eventCategories)
                  .sort(([,a], [,b]) => b - a)
                  .map(([category, count], index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <FiCalendar className="w-4 h-4 text-orange-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-700 capitalize">
                        {category}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {count}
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
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-semibold text-gray-900 mb-4">Recent Users</h4>
          {analytics.recentActivity.users.length > 0 ? (
            <div className="space-y-3">
              {analytics.recentActivity.users.map((user, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      user.role === 'user' ? 'bg-blue-100 text-blue-800' :
                      user.role === 'agency' ? 'bg-green-100 text-green-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {user.role}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <FiUsers className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">No recent users</p>
            </div>
          )}
        </div>

        {/* Recent Events */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-semibold text-gray-900 mb-4">Recent Events</h4>
          {analytics.recentActivity.events.length > 0 ? (
            <div className="space-y-3">
              {analytics.recentActivity.events.map((event, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{event.title}</p>
                    <p className="text-xs text-gray-500">
                      by {event.organizer.firstName} {event.organizer.lastName}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      event.status === 'approved' ? 'bg-green-100 text-green-800' :
                      event.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {event.status}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(event.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <FiCalendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">No recent events</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;