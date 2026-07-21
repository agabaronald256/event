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
  FiTarget
} from 'react-icons/fi';
import LoadingSpinner from '../UI/LoadingSpinner';
import Card from '../UI/Card';

interface AgencyAnalytics {
  overview: {
    totalEvents: number;
    activeEvents: number;
    totalTicketsSold: number;
    totalRevenue: number;
    netRevenue: number;
    platformFees: number;
  };
  monthlyRevenue: {
    month: string;
    revenue: number;
    tickets: number;
    events: number;
  }[];
  eventPerformance: {
    id: string;
    title: string;
    date: string;
    status: string;
    soldTickets: number;
    totalCapacity: number;
    sellRate: number;
    revenue: number;
  }[];
  recentSales: {
    id: string;
    eventTitle: string;
    customerName: string;
    amount: number;
    date: string;
  }[];
}

const AgencyAnalytics: React.FC = () => {
  const { data: analytics, isLoading } = useQuery<AgencyAnalytics>({
    queryKey: ['agencyAnalytics'],
    queryFn: async () => {
      const response = await axios.get('/api/analytics/agency');
      return response.data.analytics;
    },
  });

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!analytics) {
    return (
      <Card variant="default" padding="lg">
        <div className="text-center py-8">
          <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiBarChart className="w-10 h-10 text-neutral-400" />
          </div>
          <p className="text-neutral-600 text-base">No analytics data available</p>
        </div>
      </Card>
    );
  }

  const maxRevenue = Math.max(...analytics.monthlyRevenue.map(m => m.revenue));

  return (
    <div className="space-y-8">
      <h3 className="text-2xl font-bold text-neutral-900">Agency Performance Analytics</h3>
      
      {/* Overview Metrics in Grid Layout - Requirement 18.5 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card variant="elevated" padding="md" hoverable>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Total Revenue</p>
              <p className="text-3xl font-bold text-neutral-900 mt-2">
                UGX {analytics.overview.totalRevenue.toLocaleString()}
              </p>
              <p className="text-sm text-neutral-500 mt-2">
                Net: UGX {analytics.overview.netRevenue.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-success-100 rounded-xl">
              <FiDollarSign className="w-7 h-7 text-success-600" />
            </div>
          </div>
        </Card>

        <Card variant="elevated" padding="md" hoverable>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Tickets Sold</p>
              <p className="text-3xl font-bold text-neutral-900 mt-2">{analytics.overview.totalTicketsSold}</p>
              <p className="text-sm text-neutral-500 mt-2">
                Across {analytics.overview.totalEvents} events
              </p>
            </div>
            <div className="p-3 bg-primary-100 rounded-xl">
              <FiUsers className="w-7 h-7 text-primary-600" />
            </div>
          </div>
        </Card>

        <Card variant="elevated" padding="md" hoverable>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Active Events</p>
              <p className="text-3xl font-bold text-neutral-900 mt-2">{analytics.overview.activeEvents}</p>
              <p className="text-sm text-neutral-500 mt-2">
                Platform fees: UGX {analytics.overview.platformFees.toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-warning-100 rounded-xl">
              <FiCalendar className="w-7 h-7 text-warning-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart - Time-series with tooltips (Requirement 18.4) */}
        <Card variant="elevated" padding="lg">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-lg font-semibold text-neutral-900">Monthly Revenue Trend</h4>
            <div className="p-2 bg-success-100 rounded-lg">
              <FiTrendingUp className="w-5 h-5 text-success-600" />
            </div>
          </div>
          <div className="space-y-4">
            {analytics.monthlyRevenue.map((month, index) => (
              <div key={index} className="space-y-2 group">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-neutral-700">{month.month}</span>
                  <span className="text-sm font-semibold text-neutral-900">
                    UGX {month.revenue.toLocaleString()}
                  </span>
                </div>
                {/* Progress Bar - Requirement 18.2 */}
                <div className="relative">
                  <div className="flex items-center space-x-3">
                    <div className="flex-1 bg-neutral-200 rounded-full h-3 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-success-500 to-success-600 h-3 rounded-full transition-all duration-500 ease-out hover:from-success-600 hover:to-success-700"
                        style={{ 
                          width: maxRevenue > 0 ? `${(month.revenue / maxRevenue) * 100}%` : '0%' 
                        }}
                      />
                    </div>
                    <span className="text-xs text-neutral-600 font-medium w-20 text-right">
                      {month.tickets} tickets
                    </span>
                  </div>
                  {/* Tooltip on hover */}
                  <div className="absolute left-0 -top-8 bg-neutral-900 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                    {month.events} events • {month.tickets} tickets
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Performing Events - Comparison visualization with labels (Requirement 18.3) */}
        <Card variant="elevated" padding="lg">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-lg font-semibold text-neutral-900">Top Performing Events</h4>
            <div className="p-2 bg-primary-100 rounded-lg">
              <FiTarget className="w-5 h-5 text-primary-600" />
            </div>
          </div>
          {analytics.eventPerformance.length > 0 ? (
            <div className="space-y-4">
              {analytics.eventPerformance.map((event, index) => (
                <Card key={index} variant="default" padding="md" hoverable>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h5 className="font-semibold text-neutral-900 text-base">{event.title}</h5>
                      <p className="text-sm text-neutral-500 mt-1">
                        {new Date(event.date).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}
                      </p>
                    </div>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                      event.status === 'published' ? 'bg-success-100 text-success-800' :
                      event.status === 'draft' ? 'bg-warning-100 text-warning-800' :
                      event.status === 'cancelled' ? 'bg-error-100 text-error-800' :
                      event.status === 'completed' ? 'bg-info-100 text-info-800' :
                      'bg-neutral-100 text-neutral-800'
                    }`}>
                      {event.status}
                    </span>
                  </div>
                  
                  {/* Comparison metrics with clear labels */}
                  <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                    <div>
                      <p className="text-neutral-600 mb-1">Tickets Sold</p>
                      <p className="font-semibold text-neutral-900">{event.soldTickets}/{event.totalCapacity}</p>
                    </div>
                    <div>
                      <p className="text-neutral-600 mb-1">Revenue</p>
                      <p className="font-semibold text-success-600">
                        UGX {event.revenue.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  
                  {/* Circular Progress Indicator - Requirement 18.2 */}
                  <div className="mt-3 pt-3 border-t border-neutral-200">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-neutral-600 font-medium">Sell Rate</span>
                      <span className="text-neutral-900 font-bold">{event.sellRate}%</span>
                    </div>
                    <div className="relative">
                      <div className="bg-neutral-200 rounded-full h-2.5 overflow-hidden">
                        <div 
                          className={`h-2.5 rounded-full transition-all duration-500 ease-out ${
                            event.sellRate >= 80 ? 'bg-gradient-to-r from-success-500 to-success-600' :
                            event.sellRate >= 50 ? 'bg-gradient-to-r from-primary-500 to-primary-600' :
                            'bg-gradient-to-r from-warning-500 to-warning-600'
                          }`}
                          style={{ width: `${event.sellRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <FiTarget className="w-8 h-8 text-neutral-400" />
              </div>
              <p className="text-sm text-neutral-600">No event performance data</p>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Sales - Data table with proper styling */}
      <Card variant="elevated" padding="lg">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-lg font-semibold text-neutral-900">Recent Sales</h4>
          <div className="p-2 bg-info-100 rounded-lg">
            <FiActivity className="w-5 h-5 text-info-600" />
          </div>
        </div>
        {analytics.recentSales.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b-2 border-neutral-200">
                  <th className="text-left py-3 px-2 text-xs font-semibold text-neutral-600 uppercase tracking-wider">Event</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-neutral-600 uppercase tracking-wider">Customer</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-neutral-600 uppercase tracking-wider">Amount</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-neutral-600 uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {analytics.recentSales.map((sale, index) => (
                  <tr key={index} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-4 px-2 text-sm font-medium text-neutral-900">
                      {sale.eventTitle}
                    </td>
                    <td className="py-4 px-2 text-sm text-neutral-600">
                      {sale.customerName}
                    </td>
                    <td className="py-4 px-2 text-sm font-semibold text-success-600">
                      UGX {sale.amount.toLocaleString()}
                    </td>
                    <td className="py-4 px-2 text-sm text-neutral-500">
                      {new Date(sale.date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <FiActivity className="w-8 h-8 text-neutral-400" />
            </div>
            <p className="text-sm text-neutral-600">No recent sales</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AgencyAnalytics;
