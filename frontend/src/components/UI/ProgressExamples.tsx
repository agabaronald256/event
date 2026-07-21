import React from 'react';
import ProgressBar from './ProgressBar';
import CircularProgress from './CircularProgress';
import MetricCard from './MetricCard';
import { FiCalendar, FiUsers, FiDollarSign, FiTrendingUp } from 'react-icons/fi';

/**
 * Example component demonstrating progress indicators and metric cards
 * This file serves as a visual reference and can be used for testing
 */
const ProgressExamples: React.FC = () => {
  return (
    <div className="p-8 space-y-12 bg-neutral-50 min-h-screen">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">Progress Indicators & Metrics</h1>
        <p className="text-neutral-600">Visual examples of all progress components</p>
      </div>

      {/* Progress Bars */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-neutral-900">Progress Bars</h2>
        
        <div className="bg-white rounded-xl p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Variants</h3>
            <div className="space-y-4">
              <ProgressBar value={75} variant="primary" label="Primary" showLabel />
              <ProgressBar value={85} variant="success" label="Success" showLabel />
              <ProgressBar value={60} variant="warning" label="Warning" showLabel />
              <ProgressBar value={40} variant="error" label="Error" showLabel />
              <ProgressBar value={70} variant="info" label="Info" showLabel />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Dynamic Variant</h3>
            <div className="space-y-4">
              <ProgressBar value={90} variant="dynamic" label="High (≥80%)" showLabel />
              <ProgressBar value={65} variant="dynamic" label="Medium (≥50%)" showLabel />
              <ProgressBar value={35} variant="dynamic" label="Low (<50%)" showLabel />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Sizes</h3>
            <div className="space-y-4">
              <ProgressBar value={70} size="sm" label="Small" showLabel />
              <ProgressBar value={70} size="md" label="Medium" showLabel />
              <ProgressBar value={70} size="lg" label="Large" showLabel />
            </div>
          </div>
        </div>
      </section>

      {/* Circular Progress */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-neutral-900">Circular Progress</h2>
        
        <div className="bg-white rounded-xl p-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-6">Variants & Sizes</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div className="flex flex-col items-center gap-2">
              <CircularProgress value={75} variant="primary" size="sm" />
              <span className="text-sm text-neutral-600">Primary SM</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <CircularProgress value={85} variant="success" size="md" />
              <span className="text-sm text-neutral-600">Success MD</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <CircularProgress value={60} variant="warning" size="lg" />
              <span className="text-sm text-neutral-600">Warning LG</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <CircularProgress value={40} variant="error" size="md" />
              <span className="text-sm text-neutral-600">Error MD</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <CircularProgress value={70} variant="info" size="md" />
              <span className="text-sm text-neutral-600">Info MD</span>
            </div>
          </div>

          <h3 className="text-lg font-semibold text-neutral-900 mb-6 mt-8">Thickness</h3>
          <div className="grid grid-cols-3 gap-8">
            <div className="flex flex-col items-center gap-2">
              <CircularProgress value={75} thickness="thin" />
              <span className="text-sm text-neutral-600">Thin</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <CircularProgress value={75} thickness="medium" />
              <span className="text-sm text-neutral-600">Medium</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <CircularProgress value={75} thickness="thick" />
              <span className="text-sm text-neutral-600">Thick</span>
            </div>
          </div>
        </div>
      </section>

      {/* Metric Cards */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-neutral-900">Metric Cards</h2>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">4-Column Grid</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                label="Total Events"
                value={42}
                icon={<FiCalendar className="w-6 h-6" />}
                iconColor="primary"
                subtext="All time"
              />
              <MetricCard
                label="Tickets Sold"
                value="1,234"
                icon={<FiUsers className="w-6 h-6" />}
                iconColor="success"
                subtext="Across 42 events"
                trend={{ value: 12, isPositive: true }}
              />
              <MetricCard
                label="Total Revenue"
                value="UGX 5.2M"
                icon={<FiDollarSign className="w-6 h-6" />}
                iconColor="warning"
                subtext="Net: UGX 4.8M"
                trend={{ value: 8, isPositive: true }}
              />
              <MetricCard
                label="Active Events"
                value={15}
                icon={<FiTrendingUp className="w-6 h-6" />}
                iconColor="info"
                subtext="Currently running"
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">3-Column Grid</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <MetricCard
                label="This Month"
                value="UGX 2.5M"
                icon={<FiDollarSign className="w-6 h-6" />}
                iconColor="success"
                trend={{ value: 15, isPositive: true }}
              />
              <MetricCard
                label="Last Month"
                value="UGX 2.2M"
                icon={<FiDollarSign className="w-6 h-6" />}
                iconColor="neutral"
              />
              <MetricCard
                label="Growth"
                value="+13.6%"
                icon={<FiTrendingUp className="w-6 h-6" />}
                iconColor="success"
                subtext="Month over month"
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">With Negative Trend</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <MetricCard
                label="Cancellation Rate"
                value="3.2%"
                icon={<FiCalendar className="w-6 h-6" />}
                iconColor="error"
                trend={{ value: 5, isPositive: false }}
                subtext="Last 30 days"
              />
              <MetricCard
                label="Refund Requests"
                value={8}
                icon={<FiDollarSign className="w-6 h-6" />}
                iconColor="warning"
                trend={{ value: 2, isPositive: false }}
                subtext="This week"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Combined Example */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-neutral-900">Combined Example</h2>
        
        <div className="bg-white rounded-xl p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricCard
              label="Event Capacity"
              value="850 / 1000"
              icon={<FiUsers className="w-6 h-6" />}
              iconColor="success"
              subtext="85% filled"
            />
            <div className="flex items-center justify-center">
              <CircularProgress value={85} variant="success" size="lg" thickness="thick" />
            </div>
            <div className="space-y-2">
              <ProgressBar value={85} variant="success" label="Ticket Sales" showLabel />
              <ProgressBar value={72} variant="primary" label="Check-ins" showLabel />
              <ProgressBar value={45} variant="warning" label="Merchandise" showLabel />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProgressExamples;
