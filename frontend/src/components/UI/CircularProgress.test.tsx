 
import { render, screen } from '@testing-library/react';
import CircularProgress from './CircularProgress';

describe('CircularProgress', () => {
  it('renders with default props', () => {
    const { container } = render(<CircularProgress value={50} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('displays percentage label by default', () => {
    render(<CircularProgress value={75} />);
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('hides label when showLabel is false', () => {
    render(<CircularProgress value={75} showLabel={false} />);
    expect(screen.queryByText('75%')).not.toBeInTheDocument();
  });

  it('applies correct size', () => {
    const { container } = render(<CircularProgress value={50} size="lg" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '96');
    expect(svg).toHaveAttribute('height', '96');
  });

  it('applies correct variant color class', () => {
    const { container } = render(<CircularProgress value={50} variant="success" />);
    const circle = container.querySelector('.text-success-600');
    expect(circle).toBeInTheDocument();
  });

  it('clamps value between 0 and 100', () => {
    const { rerender } = render(<CircularProgress value={-10} />);
    expect(screen.getByText('0%')).toBeInTheDocument();

    rerender(<CircularProgress value={150} />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('applies correct thickness', () => {
    const { container } = render(<CircularProgress value={50} thickness="thick" />);
    const circles = container.querySelectorAll('circle');
    circles.forEach(circle => {
      expect(circle).toHaveAttribute('stroke-width', '8');
    });
  });
});
