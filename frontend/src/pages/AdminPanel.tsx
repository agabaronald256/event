import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { FiUsers, FiCalendar, FiCheck, FiX, FiEye, FiTrendingUp, FiSearch, FiFilter } from 'react-icons/fi';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import Button from '../components/UI/Button';
import Card from '../components/UI/Card';
import Input from '../components/UI/Input';
import MetricCard from '../components/UI/MetricCard';
import SkipLink from '../components/UI/SkipLink';
import toast from 'react-hot-toast';

const asDateInput = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const csvCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;

const downloadCommissionReport = (report: any) => {
  const rows: Array<[string, string | number]> = [
    ['Report period start', new Date(report.period.start).toLocaleString()],
    ['Report period end', new Date(report.period.end).toLocaleString()],
    ['Generated at', new Date(report.generatedAt).toLocaleString()],
    ['Gross sales', report.totalGrossSales],
    ['Platform commission', report.totalCommission],
    ['Processing fees', report.totalProcessingFees],
    ['Completed payouts', report.totalPayouts],
    ['Refunds', report.totalRefunds],
    ['Current held escrow balance', report.totalEscrowBalance],
    ['Transactions', report.transactionCount],
    ['Organizers', report.organizerCount],
    ...Object.entries(report.commissionByPlan || {}).map(([plan, amount]) => [`Commission by plan: ${plan}`, Number(amount)] as [string, number]),
    ...Object.entries(report.commissionByGateway || {}).map(([gateway, amount]) => [`Commission by gateway: ${gateway}`, Number(amount)] as [string, number]),
  ];
  const csv = rows.map(row => row.map(csvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `commission-report-${report.period.start.slice(0, 10)}-to-${report.period.end.slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [reportStartDate, setReportStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 29);
    return asDateInput(date);
  });
  const [reportEndDate, setReportEndDate] = useState(() => asDateInput(new Date()));
  const [commissionReport, setCommissionReport] = useState<any>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const queryClient = useQueryClient();

  const handleGenerateCommissionReport = async () => {
    if (!reportStartDate || !reportEndDate) {
      toast.error('Select both report dates');
      return;
    }
    const start = new Date(`${reportStartDate}T00:00:00.000Z`);
    const end = new Date(`${reportEndDate}T23:59:59.999Z`);
    if (start > end) {
      toast.error('Start date must be on or before end date');
      return;
    }

    setIsGeneratingReport(true);
    try {
      const response = await axios.post('/api/analytics/admin/commission-report', {
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      });
      setCommissionReport(response.data.report);
      queryClient.invalidateQueries({ queryKey: ['adminFinancialAnalytics'] });
      toast.success('Commission report generated');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to generate commission report');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Fetch all users
  const { data: allUsersData, isLoading: allUsersLoading } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => axios.get('/api/users').then(res => res.data)
  });

  // Fetch pending agencies
  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['users', { role: 'agency' }],
    queryFn: () => axios.get('/api/users?role=agency').then(res => res.data)
  });

  // Fetch all events
  const { data: eventsData, isLoading: eventsLoading } = useQuery({
    queryKey: ['allEvents'],
    queryFn: () => axios.get('/api/events?all=true').then(res => res.data)
  });

  // Fetch analytics data
  const { data: analyticsData } = useQuery({
    queryKey: ['adminAnalytics'],
    queryFn: () => axios.get('/api/analytics/admin').then(res => res.data).catch(() => null)
  });

  // Fetch financial analytics data
  const { data: financialData, isLoading: financialLoading, isError: financialError, refetch: refetchFinancial } = useQuery({
    queryKey: ['adminFinancialAnalytics'],
    queryFn: () => axios.get('/api/analytics/admin/financial').then(res => res.data),
    enabled: activeTab === 'financial'
  });

  // Approve agency mutation
  const approveAgencyMutation = useMutation({
    mutationFn: (userId: string) => axios.put(`/api/users/${userId}/approve-agency`),
    onSuccess: () => {
      toast.success('Agency approved successfully!');
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => {
      toast.error('Failed to approve agency');
    }
  });

  // Approve event mutation
  const approveEventMutation = useMutation({
    mutationFn: (eventId: string) => axios.put(`/api/events/${eventId}/approve`),
    onSuccess: () => {
      toast.success('Event approved successfully!');
      queryClient.invalidateQueries({ queryKey: ['allEvents'] });
    },
    onError: () => {
      toast.error('Failed to approve event');
    }
  });

  // Verify user mutation
  const verifyUserMutation = useMutation({
    mutationFn: (userId: string) => axios.put(`/api/users/${userId}/verify`),
    onSuccess: () => {
      toast.success('User verified successfully!');
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
    onError: () => {
      toast.error('Failed to verify user');
    }
  });

  const handleApproveAgency = (userId: string) => {
    approveAgencyMutation.mutate(userId);
  };

  const handleApproveEvent = (eventId: string) => {
    approveEventMutation.mutate(eventId);
  };

  const handleVerifyUser = (userId: string) => {
    verifyUserMutation.mutate(userId);
  };

  const pendingAgencies = usersData?.users?.filter((user: any) => 
    user.role === 'agency' && !user.agencyDetails?.isApproved
  ) || [];

  const approvedAgencies = usersData?.users?.filter((user: any) => 
    user.role === 'agency' && user.agencyDetails?.isApproved
  ) || [];

  const pendingEvents = eventsData?.events?.filter((event: any) => !event.isApproved) || [];
  const approvedEvents = eventsData?.events?.filter((event: any) => event.isApproved) || [];

  const totalUsers = allUsersData?.users?.length || 0;
  const regularUsers = allUsersData?.users?.filter((u: any) => u.role === 'user').length || 0;
  const totalRevenue = eventsData?.events?.reduce((sum: number, e: any) => sum + (e.revenue || 0), 0) || 0;
  const totalTicketsSold = eventsData?.events?.reduce((sum: number, e: any) => sum + (e.soldTickets || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-neutral-50 py-12">
      <SkipLink />
      
      <main id="main-content" tabIndex={-1} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Sophisticated Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-neutral-900 mb-3">Admin Panel</h1>
          <p className="text-lg text-neutral-600">Manage agencies, events, users, and platform analytics</p>
        </div>

        {/* Professional Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <MetricCard
            label="Pending Reviews"
            value={pendingAgencies.length + pendingEvents.length}
            icon={<FiCheck className="w-7 h-7" />}
            iconColor="warning"
            subtext={`${pendingAgencies.length} agencies, ${pendingEvents.length} events`}
          />
          
          <MetricCard
            label="Total Users"
            value={totalUsers}
            icon={<FiUsers className="w-7 h-7" />}
            iconColor="primary"
            subtext={`${regularUsers} regular users`}
          />
          
          <MetricCard
            label="Total Events"
            value={eventsData?.events?.length || 0}
            icon={<FiCalendar className="w-7 h-7" />}
            iconColor="info"
            subtext={`${approvedEvents.length} approved`}
          />
          
          <MetricCard
            label="Platform Revenue"
            value={`UGX ${(totalRevenue / 1000000).toFixed(1)}M`}
            icon={<FiTrendingUp className="w-7 h-7" />}
            iconColor="success"
            subtext={`${totalTicketsSold} tickets sold`}
          />
        </div>

        {/* Clear Navigation Tabs */}
        <Card variant="elevated" padding="none">
          <div className="border-b border-neutral-200">
            <nav className="flex space-x-8 px-6 overflow-x-auto" role="tablist" aria-label="Admin sections">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'overview'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'overview'}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('agencies')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'agencies'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'agencies'}
              >
                Agency Management
              </button>
              <button
                onClick={() => setActiveTab('events')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'events'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'events'}
              >
                Event Management
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'users'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'users'}
              >
                Users
              </button>
              <button
                onClick={() => setActiveTab('financial')}
                className={`py-4 px-1 border-b-2 font-medium text-base transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                  activeTab === 'financial'
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-neutral-600 hover:text-neutral-900 hover:border-neutral-300'
                }`}
                aria-pressed={activeTab === 'financial'}
              >
                Financial Dashboard
              </button>
            </nav>
          </div>

          <div className="p-8">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Platform Overview</h2>
                
                {/* Extended Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-medium text-blue-900">Total Users</h3>
                      <FiUsers className="w-6 h-6 text-blue-600" />
                    </div>
                    <p className="text-3xl font-bold text-blue-900">{totalUsers}</p>
                    <p className="text-sm text-blue-700 mt-2">{regularUsers} regular users</p>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-medium text-green-900">Total Revenue</h3>
                      <FiTrendingUp className="w-6 h-6 text-green-600" />
                    </div>
                    <p className="text-3xl font-bold text-green-900">
                      UGX {totalRevenue.toLocaleString()}
                    </p>
                    <p className="text-sm text-green-700 mt-2">{totalTicketsSold} tickets sold</p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-medium text-purple-900">Active Events</h3>
                      <FiCalendar className="w-6 h-6 text-purple-600" />
                    </div>
                    <p className="text-3xl font-bold text-purple-900">
                      {approvedEvents.filter((e: any) => e.status === 'published').length}
                    </p>
                    <p className="text-sm text-purple-700 mt-2">
                      {eventsData?.events?.length || 0} total events
                    </p>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Recent Events */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Events</h3>
                    <div className="space-y-3">
                      {eventsData?.events?.slice(0, 5).map((event: any) => (
                        <div key={event._id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 text-sm">{event.title}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(event.date).toLocaleDateString()} • {event.venue.city}
                            </p>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            event.isApproved 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {event.isApproved ? 'Approved' : 'Pending'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Agencies */}
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Agencies</h3>
                    <div className="space-y-3">
                      {usersData?.users?.slice(0, 5).map((agency: any) => (
                        <div key={agency._id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 text-sm">
                              {agency.agencyDetails?.companyName}
                            </p>
                            <p className="text-xs text-gray-500">{agency.email}</p>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            agency.agencyDetails?.isApproved 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {agency.agencyDetails?.isApproved ? 'Approved' : 'Pending'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="mt-8 bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                      onClick={() => setActiveTab('agencies')}
                      className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-4 text-left transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <FiUsers className="w-5 h-5 text-orange-600" />
                        <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2 py-1 rounded-full">
                          {pendingAgencies.length}
                        </span>
                      </div>
                      <p className="font-medium text-gray-900">Review Agencies</p>
                      <p className="text-sm text-gray-600">Pending approvals</p>
                    </button>

                    <button
                      onClick={() => setActiveTab('events')}
                      className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-4 text-left transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <FiCalendar className="w-5 h-5 text-orange-600" />
                        <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2 py-1 rounded-full">
                          {pendingEvents.length}
                        </span>
                      </div>
                      <p className="font-medium text-gray-900">Review Events</p>
                      <p className="text-sm text-gray-600">Pending approvals</p>
                    </button>

                    <button
                      onClick={() => setActiveTab('users')}
                      className="bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-4 text-left transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <FiUsers className="w-5 h-5 text-orange-600" />
                        <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2 py-1 rounded-full">
                          {totalUsers}
                        </span>
                      </div>
                      <p className="font-medium text-gray-900">Manage Users</p>
                      <p className="text-sm text-gray-600">View all users</p>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Agency Management Tab */}
            {activeTab === 'agencies' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Agency Management</h2>
                
                {usersLoading ? (
                  <div className="flex justify-center">
                    <LoadingSpinner size="lg" />
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Pending Agencies */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Pending Approvals ({pendingAgencies.length})
                      </h3>
                      {pendingAgencies.length === 0 ? (
                        <p className="text-gray-500">No pending agency approvals</p>
                      ) : (
                        <div className="space-y-4">
                          {pendingAgencies.map((agency: any) => (
                            <div key={agency._id} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <h4 className="text-lg font-medium text-gray-900">
                                    {agency.agencyDetails?.companyName}
                                  </h4>
                                  <p className="text-sm text-gray-600 mb-2">
                                    {agency.firstName} {agency.lastName} - {agency.email}
                                  </p>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                      <span className="font-medium">Business Registration:</span>
                                      <p className="text-gray-600">{agency.agencyDetails?.businessRegistration}</p>
                                    </div>
                                    <div>
                                      <span className="font-medium">Address:</span>
                                      <p className="text-gray-600">{agency.agencyDetails?.address}</p>
                                    </div>
                                    {agency.agencyDetails?.website && (
                                      <div>
                                        <span className="font-medium">Website:</span>
                                        <p className="text-gray-600">{agency.agencyDetails.website}</p>
                                      </div>
                                    )}
                                    {agency.agencyDetails?.description && (
                                      <div className="md:col-span-2">
                                        <span className="font-medium">Description:</span>
                                        <p className="text-gray-600">{agency.agencyDetails.description}</p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <div className="ml-4 flex space-x-2">
                                  <button
                                    onClick={() => handleApproveAgency(agency._id)}
                                    disabled={approveAgencyMutation.isPending}
                                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center disabled:opacity-50"
                                  >
                                    <FiCheck className="w-4 h-4 mr-2" />
                                    Approve
                                  </button>
                                  <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center">
                                    <FiX className="w-4 h-4 mr-2" />
                                    Reject
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Approved Agencies */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Approved Agencies ({approvedAgencies.length})
                      </h3>
                      {approvedAgencies.length === 0 ? (
                        <p className="text-gray-500">No approved agencies yet</p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {approvedAgencies.map((agency: any) => (
                            <div key={agency._id} className="border border-gray-200 rounded-lg p-4">
                              <h4 className="text-lg font-medium text-gray-900">
                                {agency.agencyDetails?.companyName}
                              </h4>
                              <p className="text-sm text-gray-600">
                                {agency.firstName} {agency.lastName}
                              </p>
                              <p className="text-sm text-gray-600">{agency.email}</p>
                              <div className="mt-2">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  <FiCheck className="w-3 h-3 mr-1" />
                                  Approved
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Event Management Tab */}
            {activeTab === 'events' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Event Management</h2>
                
                {eventsLoading ? (
                  <div className="flex justify-center">
                    <LoadingSpinner size="lg" />
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Pending Events */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Pending Approvals ({pendingEvents.length})
                      </h3>
                      {pendingEvents.length === 0 ? (
                        <p className="text-gray-500">No pending event approvals</p>
                      ) : (
                        <div className="space-y-4">
                          {pendingEvents.map((event: any) => (
                            <div key={event._id} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <h4 className="text-lg font-medium text-gray-900">{event.title}</h4>
                                  <p className="text-sm text-gray-600 mb-2">
                                    by {event.organizer?.agencyDetails?.companyName || 
                                        `${event.organizer?.firstName} ${event.organizer?.lastName}`}
                                  </p>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                    <div>
                                      <span className="font-medium">Date:</span>
                                      <p className="text-gray-600">{new Date(event.date).toLocaleDateString()}</p>
                                    </div>
                                    <div>
                                      <span className="font-medium">Venue:</span>
                                      <p className="text-gray-600">{event.venue.name}</p>
                                    </div>
                                    <div>
                                      <span className="font-medium">Category:</span>
                                      <p className="text-gray-600 capitalize">{event.category}</p>
                                    </div>
                                  </div>
                                  <div className="mt-2">
                                    <span className="font-medium">Description:</span>
                                    <p className="text-gray-600 text-sm">{event.description}</p>
                                  </div>
                                </div>
                                <div className="ml-4 flex space-x-2">
                                  <button
                                    onClick={() => handleApproveEvent(event._id)}
                                    disabled={approveEventMutation.isPending}
                                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center disabled:opacity-50"
                                  >
                                    <FiCheck className="w-4 h-4 mr-2" />
                                    Approve
                                  </button>
                                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center">
                                    <FiEye className="w-4 h-4 mr-2" />
                                    View
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Approved Events */}
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Recent Approved Events ({Math.min(approvedEvents.length, 5)})
                      </h3>
                      {approvedEvents.length === 0 ? (
                        <p className="text-gray-500">No approved events yet</p>
                      ) : (
                        <div className="space-y-3">
                          {approvedEvents.slice(0, 5).map((event: any) => (
                            <div key={event._id} className="border border-gray-200 rounded-lg p-3">
                              <div className="flex justify-between items-center">
                                <div>
                                  <h4 className="font-medium text-gray-900">{event.title}</h4>
                                  <p className="text-sm text-gray-600">
                                    {new Date(event.date).toLocaleDateString()} - {event.venue.city}
                                  </p>
                                </div>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  <FiCheck className="w-3 h-3 mr-1" />
                                  Approved
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">User Management</h2>
                
                {allUsersLoading ? (
                  <div className="flex justify-center">
                    <LoadingSpinner size="lg" />
                  </div>
                ) : (
                  <div>
                    {/* User Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm font-medium text-blue-900">Regular Users</p>
                        <p className="text-2xl font-bold text-blue-900 mt-1">{regularUsers}</p>
                      </div>
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-sm font-medium text-green-900">Agencies</p>
                        <p className="text-2xl font-bold text-green-900 mt-1">
                          {usersData?.users?.length || 0}
                        </p>
                      </div>
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <p className="text-sm font-medium text-purple-900">Total Users</p>
                        <p className="text-2xl font-bold text-purple-900 mt-1">{totalUsers}</p>
                      </div>
                    </div>

                    {/* Users Table */}
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                User
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Email
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Role
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Joined
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {allUsersData?.users?.map((user: any) => (
                              <tr key={user._id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                    <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center text-white font-semibold">
                                      {user.firstName?.[0]}{user.lastName?.[0]}
                                    </div>
                                    <div className="ml-4">
                                      <div className="text-sm font-medium text-gray-900">
                                        {user.firstName} {user.lastName}
                                      </div>
                                      {user.role === 'agency' && user.agencyDetails?.companyName && (
                                        <div className="text-xs text-gray-500">
                                          {user.agencyDetails.companyName}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-gray-900">{user.email}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    user.role === 'owner' ? 'bg-purple-100 text-purple-800' :
                                    user.role === 'agency' ? 'bg-blue-100 text-blue-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {user.role}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex flex-col gap-1">
                                    {user.isVerified ? (
                                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                        Verified
                                      </span>
                                    ) : (
                                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                        Unverified
                                      </span>
                                    )}
                                    {user.role === 'agency' && (
                                      user.agencyDetails?.isApproved ? (
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                          Approved
                                        </span>
                                      ) : (
                                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-orange-100 text-orange-800">
                                          Pending
                                        </span>
                                      )
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {new Date(user.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                  <div className="flex gap-2">
                                    {!user.isVerified && (
                                      <button
                                        onClick={() => handleVerifyUser(user._id)}
                                        disabled={verifyUserMutation.isPending}
                                        className="text-green-600 hover:text-green-900 font-medium disabled:opacity-50"
                                      >
                                        Verify
                                      </button>
                                    )}
                                    {user.role === 'agency' && !user.agencyDetails?.isApproved && (
                                      <button
                                        onClick={() => handleApproveAgency(user._id)}
                                        disabled={approveAgencyMutation.isPending}
                                        className="text-blue-600 hover:text-blue-900 font-medium disabled:opacity-50"
                                      >
                                        Approve
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Financial Dashboard Tab */}
            {activeTab === 'financial' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Financial Dashboard</h2>
                
                {financialLoading ? (
                  <div className="flex justify-center">
                    <LoadingSpinner size="lg" />
                  </div>
                ) : financialError ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-6 py-8 text-center">
                    <p className="font-medium text-amber-950">Financial data couldn’t be loaded.</p>
                    <p className="mt-2 text-sm text-amber-800">Please try again. If this continues, check the API logs.</p>
                    <button
                      type="button"
                      onClick={() => refetchFinancial()}
                      className="mt-4 rounded-lg bg-amber-900 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
                    >
                      Try again
                    </button>
                  </div>
                ) : financialData ? (
                  <div className="space-y-6">
                    {/* Financial Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6">
                        <h3 className="text-sm font-medium text-green-900 mb-2">Total Platform Revenue</h3>
                        <p className="text-3xl font-bold text-green-900">
                          UGX {(financialData.financialAnalytics.summary.totalPlatformRevenue || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-green-700 mt-2">
                          Avg Rate: {((financialData.financialAnalytics.summary.averageCommissionRate || 0) * 100).toFixed(2)}%
                        </p>
                      </div>

                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6">
                        <h3 className="text-sm font-medium text-blue-900 mb-2">Total Gross Sales</h3>
                        <p className="text-3xl font-bold text-blue-900">
                          UGX {(financialData.financialAnalytics.summary.totalGrossSales || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-blue-700 mt-2">All-time ticket sales</p>
                      </div>

                      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-6">
                        <h3 className="text-sm font-medium text-yellow-900 mb-2">Escrow Balance</h3>
                        <p className="text-3xl font-bold text-yellow-900">
                          UGX {(financialData.financialAnalytics.summary.currentEscrowBalance || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-yellow-700 mt-2">Funds held in escrow</p>
                      </div>

                      <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6">
                        <h3 className="text-sm font-medium text-orange-900 mb-2">Pending Payouts</h3>
                        <p className="text-3xl font-bold text-orange-900">
                          UGX {(financialData.financialAnalytics.summary.totalPendingPayoutAmount || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-orange-700 mt-2">
                          {financialData.financialAnalytics.pendingPayouts?.length || 0} pending
                        </p>
                      </div>
                    </div>

                    {/* Commission Breakdown */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Commission by Plan */}
                      <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Commission by Plan</h3>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                              <span className="text-sm font-medium text-gray-700">Starter (3.5%)</span>
                            </div>
                            <span className="text-sm font-bold text-gray-900">
                              UGX {(financialData.financialAnalytics.commissionByPlan?.starter || 0).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className="w-3 h-3 bg-purple-500 rounded-full mr-3"></div>
                              <span className="text-sm font-medium text-gray-700">Professional (2.9%)</span>
                            </div>
                            <span className="text-sm font-bold text-gray-900">
                              UGX {(financialData.financialAnalytics.commissionByPlan?.professional || 0).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                              <span className="text-sm font-medium text-gray-700">Enterprise (2.5%)</span>
                            </div>
                            <span className="text-sm font-bold text-gray-900">
                              UGX {(financialData.financialAnalytics.commissionByPlan?.enterprise || 0).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Escrow Balance Breakdown */}
                      <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Escrow Balance Breakdown</h3>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                              <span className="text-sm font-medium text-gray-700">Held</span>
                            </div>
                            <span className="text-sm font-bold text-gray-900">
                              UGX {(financialData.financialAnalytics.escrowBalances?.held || 0).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                              <span className="text-sm font-medium text-gray-700">Released</span>
                            </div>
                            <span className="text-sm font-bold text-gray-900">
                              UGX {(financialData.financialAnalytics.escrowBalances?.released || 0).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                              <span className="text-sm font-medium text-gray-700">Paid Out</span>
                            </div>
                            <span className="text-sm font-bold text-gray-900">
                              UGX {(financialData.financialAnalytics.escrowBalances?.paid_out || 0).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                              <span className="text-sm font-medium text-gray-700">Refunded</span>
                            </div>
                            <span className="text-sm font-bold text-gray-900">
                              UGX {(financialData.financialAnalytics.escrowBalances?.refunded || 0).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Monthly Commission Chart */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Commission Revenue</h3>
                      <div className="space-y-3">
                        {financialData.financialAnalytics.monthlyCommission?.map((month: any, index: number) => (
                          <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{month.month}</p>
                              <p className="text-xs text-gray-500">
                                {month.transactionCount} transactions
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-gray-900">
                                UGX {(month.commission || 0).toLocaleString()}
                              </p>
                              <p className="text-xs text-gray-500">
                                Gross: UGX {(month.grossSales || 0).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Pending Payouts */}
                    {financialData.financialAnalytics.pendingPayouts && financialData.financialAnalytics.pendingPayouts.length > 0 && (
                      <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                          Pending Payouts ({financialData.financialAnalytics.pendingPayouts.length})
                        </h3>
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Organizer</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Event</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attempts</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {financialData.financialAnalytics.pendingPayouts.map((payout: any) => (
                                <tr key={payout.id} className="hover:bg-gray-50">
                                  <td className="px-4 py-3 text-sm text-gray-900">{payout.organizerName}</td>
                                  <td className="px-4 py-3 text-sm text-gray-600">{payout.eventTitle || 'Multiple Events'}</td>
                                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                    {payout.currency} {payout.amount.toLocaleString()}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className={`px-2 py-1 text-xs rounded-full ${
                                      payout.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                      payout.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                                      'bg-gray-100 text-gray-800'
                                    }`}>
                                      {payout.status}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600">{payout.attempts}</td>
                                  <td className="px-4 py-3 text-sm text-gray-600">
                                    {new Date(payout.createdAt).toLocaleDateString()}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Failed Payouts Alert */}
                    {financialData.financialAnalytics.failedPayouts && financialData.financialAnalytics.failedPayouts.length > 0 && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                        <div className="flex items-center mb-4">
                          <FiX className="w-5 h-5 text-red-600 mr-2" />
                          <h3 className="text-lg font-semibold text-red-900">
                            Failed Payouts ({financialData.financialAnalytics.failedPayouts.length})
                          </h3>
                        </div>
                        <div className="space-y-3">
                          {financialData.financialAnalytics.failedPayouts.map((payout: any) => (
                            <div key={payout.id} className="bg-white rounded-lg p-4 border border-red-200">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <p className="font-medium text-gray-900">{payout.organizerName}</p>
                                  <p className="text-sm text-gray-600">{payout.organizerEmail}</p>
                                  <p className="text-sm text-gray-600 mt-1">Event: {payout.eventTitle || 'Multiple Events'}</p>
                                  <p className="text-sm text-red-600 mt-2">
                                    <span className="font-medium">Reason:</span> {payout.failureReason || 'Unknown error'}
                                  </p>
                                </div>
                                <div className="text-right ml-4">
                                  <p className="text-lg font-bold text-gray-900">
                                    {payout.currency} {payout.amount.toLocaleString()}
                                  </p>
                                  <p className="text-xs text-gray-500 mt-1">
                                    {payout.attempts} attempts
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    Last: {new Date(payout.lastAttemptAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Top Earning Organizers */}
                    {financialData.financialAnalytics.topOrganizers && financialData.financialAnalytics.topOrganizers.length > 0 && (
                      <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Earning Organizers</h3>
                        <div className="space-y-3">
                          {financialData.financialAnalytics.topOrganizers.map((org: any, index: number) => (
                            <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                              <div className="flex items-center flex-1">
                                <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                                  {index + 1}
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-gray-900">{org.organizerName}</p>
                                  <p className="text-xs text-gray-500">{org.transactionCount} transactions</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-bold text-green-600">
                                  UGX {(org.totalCommission || 0).toLocaleString()}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Gross: UGX {(org.totalGross || 0).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Commission Report Generation */}
                    <div className="bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate Commission Report</h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Generate and download a commission summary for the selected date range
                      </p>
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                        <label className="block text-sm font-medium text-gray-700">
                          Start date
                          <input
                            type="date"
                            value={reportStartDate}
                            max={reportEndDate || undefined}
                            onChange={event => setReportStartDate(event.target.value)}
                            className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
                          />
                        </label>
                        <label className="block text-sm font-medium text-gray-700">
                          End date
                          <input
                            type="date"
                            value={reportEndDate}
                            min={reportStartDate || undefined}
                            max={asDateInput(new Date())}
                            onChange={event => setReportEndDate(event.target.value)}
                            className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={handleGenerateCommissionReport}
                          disabled={isGeneratingReport}
                          className="rounded-lg bg-orange-600 px-6 py-2 font-medium text-white transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isGeneratingReport ? 'Generating…' : 'Generate Report'}
                        </button>
                      </div>
                      {commissionReport && (
                        <div className="mt-6 rounded-lg border border-orange-200 bg-white p-5" aria-live="polite">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <h4 className="font-semibold text-gray-900">Commission report ready</h4>
                              <p className="mt-1 text-sm text-gray-600">
                                {new Date(commissionReport.period.start).toLocaleDateString()} – {new Date(commissionReport.period.end).toLocaleDateString()}
                                {' · '}{commissionReport.transactionCount} transactions across {commissionReport.organizerCount} organizers
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => downloadCommissionReport(commissionReport)}
                              className="rounded-lg border border-orange-600 px-4 py-2 text-sm font-medium text-orange-700 hover:bg-orange-50"
                            >
                              Download CSV
                            </button>
                          </div>
                          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {[
                              ['Gross sales', commissionReport.totalGrossSales],
                              ['Commission', commissionReport.totalCommission],
                              ['Processing fees', commissionReport.totalProcessingFees],
                              ['Payouts', commissionReport.totalPayouts],
                              ['Refunds', commissionReport.totalRefunds],
                              ['Held escrow balance', commissionReport.totalEscrowBalance],
                            ].map(([label, amount]) => (
                              <div key={String(label)} className="rounded-md bg-gray-50 p-3">
                                <p className="text-xs text-gray-500">{label}</p>
                                <p className="mt-1 font-semibold text-gray-900">UGX {Number(amount || 0).toLocaleString()}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500">No financial data available yet</p>
                    <p className="mt-2 text-sm text-gray-400">Summary figures will appear after ticket payments and payouts are recorded.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
};

export default AdminPanel;
