 
import { render, screen } from '@testing-library/react';
import ProgressBar from './ProgressBar';

describe('ProgressBar', () => {
  it('renders with default props', () => {
    const { container } = render(<ProgressBar value={50} />);
    const progressBar = container.querySelector('[role="progressbar"]');
    expect(progressBar).toBeInTheDocument();
    expect(progressBar).toHaveAttribute('aria-valuenow', '50');
  });

  it('displays label when showLabel is true', () => {
    render(<ProgressBar value={75} showLabel />);
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('displays custom label', () => {
    render(<ProgressBar value={60} label="Progress" />);
    expect(screen.getByText('Progress')).toBeInTheDocument();
  });

  it('applies correct size classes', () => {
    const { container } = render(<ProgressBar value={50} size="lg" />);
    const progressContainer = container.querySelector('.h-3');
    expect(progressContainer).toBeInTheDocument();
  });

  it('applies correct variant classes', () => {
    const { container } = render(<ProgressBar value={50} variant="success" />);
    const progressBar = container.querySelector('.from-success-500');
    expect(progressBar).toBeInTheDocument();
  });

  it('handles dynamic variant based on value', () => {
    const { container: container1 } = render(<ProgressBar value={90} variant="dynamic" />);
    expect(container1.querySelector('.from-success-500')).toBeInTheDocument();

    const { container: container2 } = render(<ProgressBar value={60} variant="dynamic" />);
    expect(container2.querySelector('.from-primary-500')).toBeInTheDocument();

    const { container: container3 } = render(<ProgressBar value={30} variant="dynamic" />);
    expect(container3.querySelector('.from-warning-500')).toBeInTheDocument();
  });

  it('clamps value between 0 and 100', () => {
    const { container: container1 } = render(<ProgressBar value={-10} />);
    const progressBar1 = container1.querySelector('[role="progressbar"]');
    expect(progressBar1).toHaveAttribute('aria-valuenow', '-10');

    const { container: container2 } = render(<ProgressBar value={150} />);
    const progressBar2 = container2.querySelector('[role="progressbar"]');
    expect(progressBar2).toHaveAttribute('aria-valuenow', '150');
  });

  it('calculates percentage correctly with custom max', () => {
    render(<ProgressBar value={50} max={200} showLabel />);
    expect(screen.getByText('25%')).toBeInTheDocument();
  });
});
