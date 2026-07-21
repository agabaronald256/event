import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { 
  FiDollarSign, 
  FiTrendingUp, 
  FiClock, 
  FiCheckCircle,
  FiDownload,
  FiInfo,
  FiCalendar
} from 'react-icons/fi';
import LoadingSpinner from '../UI/LoadingSpinner';

interface Earnings {
  totalGrossSales: number;
  totalCommission: number;
  pendingInEscrow: number;
  availableForPayout: number;
  totalPaidOut: number;
  netEarnings: number;
}

interface Payout {
  _id: string;
  event?: {
    _id: string;
    title: string;
    date: string;
  };
  grossAmount: number;
  totalCommission: number;
  totalProcessingFees: number;
  netAmount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  payoutReference?: string;
  completedAt?: string;
  createdAt: string;
}

interface EventEarnings {
  eventId: string;
  eventTitle: string;
  eventDate: string;
  grossAmount: number;
  platformCommission: number;
  paymentProcessingFee: number;
  netAmount: number;
  transactionCount: number;
  held: number;
  released: number;
  paidOut: number;
}

const OrganizerEarnings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'breakdown'>('overview');

  // Fetch earnings summary
  const { data: earnings, isLoading: earningsLoading } = useQuery<Earnings>({
    queryKey: ['organizerEarnings'],
    queryFn: async () => {
      const response = await axios.get('/api/payouts/earnings');
      return response.data.earnings;
    }
  });

  // Fetch payout history
  const { data: payoutData, isLoading: payoutsLoading } = useQuery<{
    payouts: Payout[];
    pagination: any;
  }>({
    queryKey: ['payoutHistory'],
    queryFn: async () => {
      const response = await axios.get('/api/payouts/history', {
        params: { limit: 50 }
      });
      return response.data;
    },
    enabled: activeTab === 'history'
  });

  // Fetch earnings by event
  const { data: eventEarnings, isLoading: eventEarningsLoading } = useQuery<EventEarnings[]>({
    queryKey: ['earningsByEvent'],
    queryFn: async () => {
      const response = await axios.get('/api/payouts/earnings/by-event');
      return response.data.earnings;
    },
    enabled: activeTab === 'breakdown'
  });

  const formatCurrency = (amount: number, currency: string = 'UGX') => {
    return `${currency} ${amount.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const downloadPayoutReport = async () => {
    try {
      // Create CSV content
      const payouts = payoutData?.payouts || [];
      const csvContent = [
        ['Date', 'Event', 'Gross Amount', 'Commission', 'Processing Fees', 'Net Amount', 'Status', 'Reference'].join(','),
        ...payouts.map(p => [
          formatDate(p.createdAt),
          p.event?.title || 'N/A',
          p.grossAmount,
          p.totalCommission,
          p.totalProcessingFees,
          p.netAmount,
          p.status,
          p.payoutReference || 'N/A'
        ].join(','))
      ].join('\n');

      // Download file
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payout-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading report:', error);
    }
  };

  if (earningsLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Earnings Dashboard</h2>
          <p className="text-gray-600 mt-1">Track your revenue, commissions, and payouts</p>
        </div>
        <button
          onClick={downloadPayoutReport}
          className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
        >
          <FiDownload className="w-4 h-4" />
          Download Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Gross Sales */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FiDollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-600">Total Gross Sales</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(earnings?.totalGrossSales || 0)}
              </p>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            <p>Commission: {formatCurrency(earnings?.totalCommission || 0)}</p>
          </div>
        </div>

        {/* Net Earnings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiTrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-600">Net Earnings</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(earnings?.netEarnings || 0)}
              </p>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            <p>After commission & fees</p>
          </div>
        </div>

        {/* Total Paid Out */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-100 rounded-lg">
              <FiCheckCircle className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-600">Total Paid Out</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(earnings?.totalPaidOut || 0)}
              </p>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            <p>Successfully transferred</p>
          </div>
        </div>
      </div>

      {/* Escrow Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pending in Escrow */}
        <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <FiClock className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-yellow-800">Pending in Escrow</p>
                <p className="text-2xl font-bold text-yellow-900">
                  {formatCurrency(earnings?.pendingInEscrow || 0)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-yellow-700">
                <FiInfo className="w-4 h-4" />
                <span className="text-xs">Held until event date</span>
              </div>
            </div>
          </div>
        </div>

        {/* Available for Payout */}
        <div className="bg-green-50 rounded-lg border border-green-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <FiCheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-green-800">Available for Payout</p>
                <p className="text-2xl font-bold text-green-900">
                  {formatCurrency(earnings?.availableForPayout || 0)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-green-700">
                <FiInfo className="w-4 h-4" />
                <span className="text-xs">Ready to transfer</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" role="tablist">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 ${
                activeTab === 'overview'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 px-1 border-b-2 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 ${
                activeTab === 'history'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
              }`}
            >
              Payout History
            </button>
            <button
              onClick={() => setActiveTab('breakdown')}
              className={`py-4 px-1 border-b-2 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 ${
                activeTab === 'breakdown'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
              }`}
            >
              By Event
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <OverviewTab earnings={earnings} />
          )}

          {activeTab === 'history' && (
            <PayoutHistoryTab 
              payouts={payoutData?.payouts || []} 
              isLoading={payoutsLoading}
              formatCurrency={formatCurrency}
              formatDate={formatDate}
              getStatusBadge={getStatusBadge}
            />
          )}

          {activeTab === 'breakdown' && (
            <EventBreakdownTab 
              earnings={eventEarnings || []}
              isLoading={eventEarningsLoading}
              formatCurrency={formatCurrency}
              formatDate={formatDate}
            />
          )}
        </div>
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{ earnings?: Earnings }> = ({ earnings }) => {
  return (
    <div className="space-y-6">
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Earnings Summary</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Total Gross Sales</span>
            <span className="font-semibold text-gray-900">
              UGX {(earnings?.totalGrossSales || 0).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center text-red-600">
            <span>Platform Commission</span>
            <span className="font-semibold">
              - UGX {(earnings?.totalCommission || 0).toLocaleString()}
            </span>
          </div>
          <div className="border-t border-gray-300 pt-3 flex justify-between items-center">
            <span className="font-semibold text-gray-900">Net Earnings</span>
            <span className="font-bold text-green-600 text-lg">
              UGX {(earnings?.netEarnings || 0).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
          <p className="text-sm text-yellow-800 mb-1">Pending (In Escrow)</p>
          <p className="text-xl font-bold text-yellow-900">
            UGX {(earnings?.pendingInEscrow || 0).toLocaleString()}
          </p>
          <p className="text-xs text-yellow-700 mt-2">
            Funds held until event completion
          </p>
        </div>

        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <p className="text-sm text-green-800 mb-1">Available</p>
          <p className="text-xl font-bold text-green-900">
            UGX {(earnings?.availableForPayout || 0).toLocaleString()}
          </p>
          <p className="text-xs text-green-700 mt-2">
            Ready for payout processing
          </p>
        </div>

        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <p className="text-sm text-blue-800 mb-1">Paid Out</p>
          <p className="text-xl font-bold text-blue-900">
            UGX {(earnings?.totalPaidOut || 0).toLocaleString()}
          </p>
          <p className="text-xs text-blue-700 mt-2">
            Successfully transferred
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <FiInfo className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">How Payouts Work</p>
            <ul className="list-disc list-inside space-y-1 text-blue-700">
              <li>Funds are held in escrow until 24-48 hours after your event date</li>
              <li>Once released, payouts are processed automatically</li>
              <li>Platform commission is deducted based on your subscription plan</li>
              <li>You'll receive an email confirmation when payouts are completed</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

// Payout History Tab Component
interface PayoutHistoryTabProps {
  payouts: Payout[];
  isLoading: boolean;
  formatCurrency: (amount: number, currency?: string) => string;
  formatDate: (date: string) => string;
  getStatusBadge: (status: string) => JSX.Element;
}

const PayoutHistoryTab: React.FC<PayoutHistoryTabProps> = ({
  payouts,
  isLoading,
  formatCurrency,
  formatDate,
  getStatusBadge
}) => {
  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (payouts.length === 0) {
    return (
      <div className="text-center py-12">
        <FiDollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Payout History</h3>
        <p className="text-gray-600">Your payout history will appear here once events are completed.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Date
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Event
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Gross Amount
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Commission
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Net Amount
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Reference
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {payouts.map((payout) => (
            <tr key={payout._id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatDate(payout.completedAt || payout.createdAt)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {payout.event?.title || 'Multiple Events'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {formatCurrency(payout.grossAmount, payout.currency)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                -{formatCurrency(payout.totalCommission + payout.totalProcessingFees, payout.currency)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                {formatCurrency(payout.netAmount, payout.currency)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                {getStatusBadge(payout.status)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {payout.payoutReference || '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Event Breakdown Tab Component
interface EventBreakdownTabProps {
  earnings: EventEarnings[];
  isLoading: boolean;
  formatCurrency: (amount: number, currency?: string) => string;
  formatDate: (date: string) => string;
}

const EventBreakdownTab: React.FC<EventBreakdownTabProps> = ({
  earnings,
  isLoading,
  formatCurrency,
  formatDate
}) => {
  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (earnings.length === 0) {
    return (
      <div className="text-center py-12">
        <FiCalendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Event Earnings</h3>
        <p className="text-gray-600">Earnings breakdown by event will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {earnings.map((event) => (
        <div key={event.eventId} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{event.eventTitle}</h3>
              <p className="text-sm text-gray-600">{formatDate(event.eventDate)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Net Earnings</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(event.netAmount)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <p className="text-xs text-gray-600 mb-1">Gross Sales</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatCurrency(event.grossAmount)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-600 mb-1">Commission</p>
              <p className="text-lg font-semibold text-red-600">
                -{formatCurrency(event.platformCommission)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-600 mb-1">Processing Fees</p>
              <p className="text-lg font-semibold text-red-600">
                -{formatCurrency(event.paymentProcessingFee)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-600 mb-1">Transactions</p>
              <p className="text-lg font-semibold text-gray-900">
                {event.transactionCount}
              </p>
            </div>
          </div>

          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-yellow-400 rounded-full"></span>
              <span className="text-gray-600">Held: {event.held}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-green-400 rounded-full"></span>
              <span className="text-gray-600">Released: {event.released}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-blue-400 rounded-full"></span>
              <span className="text-gray-600">Paid Out: {event.paidOut}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default OrganizerEarnings;
