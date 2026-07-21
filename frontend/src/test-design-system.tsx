import React from 'react';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';

/**
 * Test component to verify design system implementation
 * This file validates that:
 * 1. Tailwind configuration is correctly set up with custom design tokens
 * 2. CSS variables for glassmorphism are accessible
 * 3. ThemeProvider works correctly
 */

const DesignSystemTest: React.FC = () => {
  const { theme } = useTheme();

  return (
    <div className="p-8 bg-neutral-50">
      <h1 className="text-4xl font-bold text-neutral-900 mb-8">Design System Test</h1>

      {/* Color Palette Test */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-neutral-700 mb-4">Primary Colors</h2>
        <div className="flex gap-2">
          <div className="w-16 h-16 bg-primary-50 rounded-lg"></div>
          <div className="w-16 h-16 bg-primary-100 rounded-lg"></div>
          <div className="w-16 h-16 bg-primary-200 rounded-lg"></div>
          <div className="w-16 h-16 bg-primary-300 rounded-lg"></div>
          <div className="w-16 h-16 bg-primary-400 rounded-lg"></div>
          <div className="w-16 h-16 bg-primary-500 rounded-lg"></div>
          <div className="w-16 h-16 bg-primary-600 rounded-lg"></div>
          <div className="w-16 h-16 bg-primary-700 rounded-lg"></div>
          <div className="w-16 h-16 bg-primary-800 rounded-lg"></div>
          <div className="w-16 h-16 bg-primary-900 rounded-lg"></div>
        </div>
      </section>

      {/* Button Test */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-neutral-700 mb-4">Buttons</h2>
        <div className="flex gap-4 flex-wrap">
          <button className="btn-primary">Primary Button</button>
          <button className="btn-secondary">Secondary Button</button>
          <button className="btn-outline">Outline Button</button>
          <button className="btn-ghost">Ghost Button</button>
          <button className="btn-danger">Danger Button</button>
        </div>
      </section>

      {/* Card Test */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-neutral-700 mb-4">Cards</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-2">Default Card</h3>
            <p className="text-neutral-600">This is a default card with base shadow.</p>
          </div>
          <div className="card-elevated">
            <h3 className="text-lg font-semibold mb-2">Elevated Card</h3>
            <p className="text-neutral-600">This is an elevated card with medium shadow.</p>
          </div>
          <div className="card-glass">
            <h3 className="text-lg font-semibold mb-2">Glass Card</h3>
            <p className="text-neutral-600">This is a glass card with glassmorphism effect.</p>
          </div>
        </div>
      </section>

      {/* Glassmorphism Test */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-neutral-700 mb-4">Glassmorphism</h2>
        <div className="relative h-64 rounded-xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #7C2D12 0%, #EA580C 50%, #FB923C 100%)' }}>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="glass-light p-8 rounded-xl">
              <h3 className="text-xl font-semibold mb-2">Light Glass Effect</h3>
              <p>This demonstrates the glassmorphism effect on a gradient background.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Input Test */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-neutral-700 mb-4">Form Inputs</h2>
        <div className="max-w-md">
          <input 
            type="text" 
            placeholder="Enter text..." 
            className="input-field mb-4"
          />
          <select className="form-select mb-4">
            <option>Select an option</option>
            <option>Option 1</option>
            <option>Option 2</option>
          </select>
          <button className="form-button">Submit</button>
        </div>
      </section>

      {/* Typography Test */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-neutral-700 mb-4">Typography</h2>
        <h1 className="text-5xl font-bold text-neutral-900 mb-2">Heading 1</h1>
        <h2 className="text-4xl font-bold text-neutral-800 mb-2">Heading 2</h2>
        <h3 className="text-3xl font-semibold text-neutral-700 mb-2">Heading 3</h3>
        <h4 className="text-2xl font-semibold text-neutral-700 mb-2">Heading 4</h4>
        <h5 className="text-xl font-medium text-neutral-600 mb-2">Heading 5</h5>
        <h6 className="text-lg font-medium text-neutral-600 mb-4">Heading 6</h6>
        <p className="text-base text-neutral-600 leading-normal mb-2">
          This is body text with a font size of 16px and line height of 1.5 for optimal readability.
        </p>
        <p className="text-sm text-neutral-500">This is small text at 14px.</p>
      </section>

      {/* Theme Context Test */}
      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-neutral-700 mb-4">Theme Context</h2>
        <div className="card">
          <p className="text-neutral-600 mb-2">Primary 600: {theme.colors.primary[600]}</p>
          <p className="text-neutral-600 mb-2">Neutral 500: {theme.colors.neutral[500]}</p>
          <p className="text-neutral-600 mb-2">Success: {theme.colors.success}</p>
          <p className="text-neutral-600 mb-2">Spacing 4: {theme.spacing[4]}</p>
          <p className="text-neutral-600">Border Radius lg: {theme.borderRadius.lg}</p>
        </div>
      </section>
    </div>
  );
};

const DesignSystemTestWrapper: React.FC = () => {
  return (
    <ThemeProvider>
      <DesignSystemTest />
    </ThemeProvider>
  );
};

export default DesignSystemTestWrapper;
