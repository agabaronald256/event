 
import { render, screen } from '@testing-library/react';
import MetricCard from './MetricCard';
import { FiDollarSign } from 'react-icons/fi';

describe('MetricCard', () => {
  it('renders with required props', () => {
    render(<MetricCard label="Total Revenue" value="$10,000" />);
    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    expect(screen.getByText('$10,000')).toBeInTheDocument();
  });

  it('renders with icon', () => {
    const { container } = render(
      <MetricCard 
        label="Revenue" 
        value="$10,000" 
        icon={<FiDollarSign className="w-6 h-6" />}
      />
    );
    const icon = container.querySelector('.w-6.h-6');
    expect(icon).toBeInTheDocument();
  });

  it('displays subtext when provided', () => {
    render(
      <MetricCard 
        label="Revenue" 
        value="$10,000" 
        subtext="Last 30 days"
      />
    );
    expect(screen.getByText('Last 30 days')).toBeInTheDocument();
  });

  it('displays positive trend', () => {
    render(
      <MetricCard 
        label="Revenue" 
        value="$10,000" 
        trend={{ value: 15, isPositive: true }}
      />
    );
    expect(screen.getByText(/↑ 15%/)).toBeInTheDocument();
    expect(screen.getByText('vs last period')).toBeInTheDocument();
  });

  it('displays negative trend', () => {
    render(
      <MetricCard 
        label="Revenue" 
        value="$10,000" 
        trend={{ value: 10, isPositive: false }}
      />
    );
    expect(screen.getByText(/↓ 10%/)).toBeInTheDocument();
  });

  it('applies correct icon color', () => {
    const { container } = render(
      <MetricCard 
        label="Revenue" 
        value="$10,000" 
        icon={<FiDollarSign />}
        iconColor="success"
      />
    );
    const iconContainer = container.querySelector('.bg-success-100');
    expect(iconContainer).toBeInTheDocument();
  });

  it('renders numeric values', () => {
    render(<MetricCard label="Count" value={1234} />);
    expect(screen.getByText('1234')).toBeInTheDocument();
  });
});
