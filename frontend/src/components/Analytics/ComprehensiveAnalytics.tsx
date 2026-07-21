import React, { useState, useEffect } from 'react';
import { 
  FiTrendingUp, FiUsers, FiDollarSign, FiCalendar, FiMapPin,
  FiEye, FiHeart, FiShare2, FiDownload, FiFilter, FiRefreshCw,
  FiBarChart, FiPieChart, FiActivity, FiTarget, FiAward,
  FiClock, FiMail, FiPhone, FiGlobe, FiArrowUp, FiArrowDown
} from 'react-icons/fi';

interface AnalyticsData {
  overview: {
    totalRevenue: number;
    totalTicketsSold: number;
    totalEvents: number;
    averageTicketPrice: number;
    conversionRate: number;
    refundRate: number;
  };
  revenueData: Array<{
    date: string;
    revenue: number;
    tickets: number;
  }>;
  eventPerformance: Array<{
    id: string;
    title: string;
    ticketsSold: number;
    revenue: number;
    capacity: number;
    conversionRate: number;
    views: number;
  }>;
  audienceInsights: {
    demographics: {
      ageGroups: Record<string, number>;
      genders: Record<string, number>;
      locations: Record<string, number>;
    };
    behavior: {
      averageOrderValue: number;
      repeatCustomers: number;
      socialShares: number;
      emailOpens: number;
    };
  };
  salesChannels: Record<string, number>;
  topPerformingEvents: Array<{
    id: string;
    title: string;
    revenue: number;
    ticketsSold: number;
  }>;
}

interface ComprehensiveAnalyticsProps {
  organizerId?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

const ComprehensiveAnalytics: React.FC<ComprehensiveAnalyticsProps> = ({
  organizerId,
  dateRange
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'events' | 'audience' | 'revenue'>('overview');
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<AnalyticsData | null>(null);

  // Mock data - replace with actual API calls
  useEffect(() => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setData({
        overview: {
          totalRevenue: 45000000,
          totalTicketsSold: 1250,
          totalEvents: 15,
          averageTicketPrice: 36000,
          conversionRate: 3.2,
          refundRate: 2.1
        },
        revenueData: [
          { date: '2024-01-01', revenue: 2500000, tickets: 75 },
          { date: '2024-01-02', revenue: 3200000, tickets: 95 },
          { date: '2024-01-03', revenue: 1800000, tickets: 52 },
          { date: '2024-01-04', revenue: 4100000, tickets: 118 },
          { date: '2024-01-05', revenue: 2900000, tickets: 83 },
          { date: '2024-01-06', revenue: 3600000, tickets: 102 },
          { date: '2024-01-07', revenue: 2800000, tickets: 78 }
        ],
        eventPerformance: [
          {
            id: '1',
            title: 'Kampala Music Festival 2024',
            ticketsSold: 450,
            revenue: 18000000,
            capacity: 500,
            conversionRate: 4.2,
            views: 12500
          },
          {
            id: '2',
            title: 'Tech Conference Uganda',
            ticketsSold: 280,
            revenue: 14000000,
            capacity: 300,
            conversionRate: 3.8,
            views: 8900
          },
          {
            id: '3',
            title: 'Food & Wine Festival',
            ticketsSold: 320,
            revenue: 9600000,
            capacity: 400,
            conversionRate: 2.9,
            views: 15200
          }
        ],
        audienceInsights: {
          demographics: {
            ageGroups: {
              '18-24': 25,
              '25-34': 35,
              '35-44': 22,
              '45-54': 12,
              '55+': 6
            },
            genders: {
              'Male': 52,
              'Female': 46,
              'Other': 2
            },
            locations: {
              'Kampala': 45,
              'Entebbe': 18,
              'Jinja': 12,
              'Mbarara': 8,
              'Other': 17
            }
          },
          behavior: {
            averageOrderValue: 36000,
            repeatCustomers: 28,
            socialShares: 1250,
            emailOpens: 68
          }
        },
        salesChannels: {
          'Direct Website': 65,
          'Social Media': 20,
          'Email Marketing': 10,
          'Partner Sites': 5
        },
        topPerformingEvents: [
          { id: '1', title: 'Kampala Music Festival 2024', revenue: 18000000, ticketsSold: 450 },
          { id: '2', title: 'Tech Conference Uganda', revenue: 14000000, ticketsSold: 280 },
          { id: '3', title: 'Food & Wine Festival', revenue: 9600000, ticketsSold: 320 }
        ]
      });
      setIsLoading(false);
    }, 1000);
  }, [timeframe, organizerId, dateRange]);

  const formatCurrency = (amount: number) => {
    return `UGX ${amount.toLocaleString()}`;
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const StatCard: React.FC<{
    title: string;
    value: string;
    change?: number;
    icon: React.ReactNode;
    color?: string;
  }> = ({ title, value, change, icon, color = 'orange' }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change !== undefined && (
            <div className={`flex items-center mt-2 text-sm ${
              change >= 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {change >= 0 ? <FiArrowUp className="w-4 h-4 mr-1" /> : <FiArrowDown className="w-4 h-4 mr-1" />}
              <span>{Math.abs(change)}% from last period</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-full bg-${color}-100`}>
          <div className={`text-${color}-600`}>
            {icon}
          </div>
        </div>
      </div>
    </div>
  );

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600">Track your event performance and audience insights</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Timeframe Selector */}
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          
          <button className="flex items-center gap-2 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors">
            <FiDownload className="w-4 h-4" />
            Export
          </button>
          
          <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <FiRefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: <FiBarChart className="w-4 h-4" /> },
            { id: 'events', label: 'Events', icon: <FiCalendar className="w-4 h-4" /> },
            { id: 'audience', label: 'Audience', icon: <FiUsers className="w-4 h-4" /> },
            { id: 'revenue', label: 'Revenue', icon: <FiDollarSign className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Revenue"
              value={formatCurrency(data.overview.totalRevenue)}
              change={12.5}
              icon={<FiDollarSign className="w-6 h-6" />}
              color="green"
            />
            <StatCard
              title="Tickets Sold"
              value={data.overview.totalTicketsSold.toLocaleString()}
              change={8.3}
              icon={<FiUsers className="w-6 h-6" />}
              color="blue"
            />
            <StatCard
              title="Total Events"
              value={data.overview.totalEvents.toString()}
              change={25.0}
              icon={<FiCalendar className="w-6 h-6" />}
              color="purple"
            />
            <StatCard
              title="Avg. Ticket Price"
              value={formatCurrency(data.overview.averageTicketPrice)}
              change={-2.1}
              icon={<FiTarget className="w-6 h-6" />}
              color="orange"
            />
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversion Rate</h3>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-gray-900">{formatPercentage(data.overview.conversionRate)}</div>
                  <div className="text-sm text-gray-600 mt-1">Visitors to buyers</div>
                </div>
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                  <FiTrendingUp className="w-8 h-8 text-orange-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Refund Rate</h3>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-gray-900">{formatPercentage(data.overview.refundRate)}</div>
                  <div className="text-sm text-gray-600 mt-1">Tickets refunded</div>
                </div>
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                  <FiActivity className="w-8 h-8 text-red-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Top Performing Events */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Events</h3>
            <div className="space-y-4">
              {data.topPerformingEvents.map((event, index) => (
                <div key={event.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-orange-600">#{index + 1}</span>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{event.title}</h4>
                      <p className="text-sm text-gray-600">{event.ticketsSold} tickets sold</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">{formatCurrency(event.revenue)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Events Tab */}
      {activeTab === 'events' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Event Performance</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Event
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tickets Sold
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Revenue
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Capacity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Conversion
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Views
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.eventPerformance.map((event) => (
                    <tr key={event.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{event.title}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-gray-900">{event.ticketsSold}</div>
                        <div className="text-sm text-gray-500">
                          {((event.ticketsSold / event.capacity) * 100).toFixed(1)}% sold
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{formatCurrency(event.revenue)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-gray-900">{event.capacity}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-gray-900">{formatPercentage(event.conversionRate)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-gray-900">{event.views.toLocaleString()}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Audience Tab */}
      {activeTab === 'audience' && (
        <div className="space-y-6">
          {/* Demographics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Age Groups */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Age Groups</h3>
              <div className="space-y-3">
                {Object.entries(data.audienceInsights.demographics.ageGroups).map(([age, percentage]) => (
                  <div key={age} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{age}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-200 rounded-full">
                        <div 
                          className="h-full bg-orange-500 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-900">{percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Gender Distribution */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Gender Distribution</h3>
              <div className="space-y-3">
                {Object.entries(data.audienceInsights.demographics.genders).map(([gender, percentage]) => (
                  <div key={gender} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{gender}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-200 rounded-full">
                        <div 
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-900">{percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Locations */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Locations</h3>
              <div className="space-y-3">
                {Object.entries(data.audienceInsights.demographics.locations).map(([location, percentage]) => (
                  <div key={location} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{location}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-200 rounded-full">
                        <div 
                          className="h-full bg-green-500 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-900">{percentage}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Behavior Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Avg. Order Value"
              value={formatCurrency(data.audienceInsights.behavior.averageOrderValue)}
              icon={<FiDollarSign className="w-6 h-6" />}
              color="green"
            />
            <StatCard
              title="Repeat Customers"
              value={`${data.audienceInsights.behavior.repeatCustomers}%`}
              icon={<FiUsers className="w-6 h-6" />}
              color="blue"
            />
            <StatCard
              title="Social Shares"
              value={data.audienceInsights.behavior.socialShares.toLocaleString()}
              icon={<FiShare2 className="w-6 h-6" />}
              color="purple"
            />
            <StatCard
              title="Email Open Rate"
              value={`${data.audienceInsights.behavior.emailOpens}%`}
              icon={<FiMail className="w-6 h-6" />}
              color="orange"
            />
          </div>

          {/* Sales Channels */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Channels</h3>
            <div className="space-y-4">
              {Object.entries(data.salesChannels).map(([channel, percentage]) => (
                <div key={channel} className="flex items-center justify-between">
                  <span className="text-gray-700">{channel}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-3 bg-gray-200 rounded-full">
                      <div 
                        className="h-full bg-orange-500 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-12">{percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Revenue Tab */}
      {activeTab === 'revenue' && (
        <div className="space-y-6">
          {/* Revenue Chart Placeholder */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend</h3>
            <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <FiBarChart className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Revenue chart visualization would go here</p>
                <p className="text-sm text-gray-400">Integration with charting library needed</p>
              </div>
            </div>
          </div>

          {/* Revenue Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue by Event Type</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Music Events</span>
                  <span className="font-medium">{formatCurrency(18000000)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Business Events</span>
                  <span className="font-medium">{formatCurrency(14000000)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Food & Drink</span>
                  <span className="font-medium">{formatCurrency(9600000)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Other</span>
                  <span className="font-medium">{formatCurrency(3400000)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Methods</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Mobile Money</span>
                  <span className="font-medium">65%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Credit/Debit Card</span>
                  <span className="font-medium">25%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Bank Transfer</span>
                  <span className="font-medium">10%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComprehensiveAnalytics;
