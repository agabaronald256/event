import React from 'react';
import GlassCard from '../components/UI/GlassCard';
import { getContrastRatio, GLASS_TEXT_COLORS } from '../utils/contrastValidator';

/**
 * Glassmorphism Example Page
 * 
 * This page demonstrates proper usage of glassmorphism effects with
 * text contrast that meets WCAG AA accessibility standards.
 * 
 * This is a reference implementation showing:
 * - Correct text colors for each glass variant
 * - Proper contrast ratios
 * - Real-world usage examples
 */

const GlassmorphismExample: React.FC = () => {
  return (
    <div className="min-h-screen bg-neutral-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-neutral-900 mb-2">
          Glassmorphism with Proper Text Contrast
        </h1>
        <p className="text-neutral-600 mb-12">
          Examples demonstrating WCAG AA compliant text on glass backgrounds
        </p>

        {/* Light Glass Examples */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold text-neutral-800 mb-6">
            Light Glass (glass-light)
          </h2>
          <div className="bg-white p-8 rounded-xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <GlassCard variant="light">
                <h3 className="text-neutral-800 text-xl font-semibold mb-2">
                  Heading Text
                </h3>
                <p className="text-neutral-700 mb-3">
                  Primary text content with {getContrastRatio('#404040', '#FFFFFF').toFixed(1)}:1 contrast ratio.
                </p>
                <p className="text-neutral-600 text-sm">
                  Secondary text with {getContrastRatio('#525252', '#FFFFFF').toFixed(1)}:1 contrast ratio.
                </p>
              </GlassCard>

              <GlassCard variant="light">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold">
                    42
                  </div>
                  <div className="ml-4">
                    <h4 className="text-neutral-800 font-semibold">Total Events</h4>
                    <p className="text-neutral-600 text-sm">+12% this month</p>
                  </div>
                </div>
                <p className="text-neutral-700 text-sm">
                  Stat card example with proper contrast
                </p>
              </GlassCard>

              <GlassCard variant="light">
                <h4 className="text-neutral-800 font-semibold mb-3">Navigation Example</h4>
                <nav className="space-y-2">
                  <a href="#" className="block text-neutral-700 hover:text-neutral-900 transition-colors">
                    Dashboard
                  </a>
                  <a href="#" className="block text-neutral-700 hover:text-neutral-900 transition-colors">
                    Events
                  </a>
                  <a href="#" className="block text-neutral-700 hover:text-neutral-900 transition-colors">
                    Settings
                  </a>
                </nav>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* Dark Glass Examples */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold text-neutral-800 mb-6">
            Dark Glass (glass-dark)
          </h2>
          <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-8 rounded-xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <GlassCard variant="dark">
                <h3 className="text-white text-xl font-semibold mb-2">
                  Heading Text
                </h3>
                <p className="text-neutral-50 mb-3">
                  Primary text content with {getContrastRatio('#FAFAFA', '#000000').toFixed(1)}:1 contrast ratio.
                </p>
                <p className="text-neutral-100 text-sm">
                  Secondary text with {getContrastRatio('#F5F5F5', '#000000').toFixed(1)}:1 contrast ratio.
                </p>
              </GlassCard>

              <GlassCard variant="dark">
                <h4 className="text-white font-semibold mb-3">Search Events</h4>
                <input
                  type="search"
                  placeholder="Search..."
                  className="w-full px-4 py-2 rounded-lg bg-white/90 text-neutral-800 placeholder-neutral-500"
                />
                <p className="text-neutral-100 text-sm mt-3">
                  Search bar on dark glass background
                </p>
              </GlassCard>

              <GlassCard variant="dark">
                <div className="text-center">
                  <div className="text-4xl font-bold text-white mb-2">
                    $12,450
                  </div>
                  <p className="text-neutral-50 mb-1">Total Revenue</p>
                  <p className="text-neutral-100 text-sm">Last 30 days</p>
                </div>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* Colored Glass Examples */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold text-neutral-800 mb-6">
            Colored Glass (glass-colored)
          </h2>
          <div className="bg-gradient-to-br from-primary-500 to-primary-700 p-8 rounded-xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <GlassCard variant="colored">
                <h3 className="text-neutral-900 text-xl font-semibold mb-2">
                  Heading Text
                </h3>
                <p className="text-neutral-800 mb-3">
                  Primary text content with {getContrastRatio('#262626', '#FB923C').toFixed(1)}:1 contrast ratio.
                </p>
                <p className="text-neutral-700 text-sm">
                  Secondary text with {getContrastRatio('#404040', '#FB923C').toFixed(1)}:1 contrast ratio.
                </p>
              </GlassCard>

              <GlassCard variant="colored">
                <h4 className="text-neutral-900 font-semibold mb-3">Featured Event</h4>
                <p className="text-neutral-800 mb-2">Summer Music Festival</p>
                <p className="text-neutral-700 text-sm mb-3">July 15, 2024</p>
                <button className="w-full bg-white text-primary-600 font-semibold py-2 px-4 rounded-lg hover:bg-neutral-50 transition-colors">
                  View Details
                </button>
              </GlassCard>

              <GlassCard variant="colored">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-800 font-medium">Tickets Sold</span>
                    <span className="text-neutral-900 font-bold">156</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-800 font-medium">Revenue</span>
                    <span className="text-neutral-900 font-bold">$3,120</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-800 font-medium">Attendees</span>
                    <span className="text-neutral-900 font-bold">142</span>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* Contrast Information */}
        <section className="bg-white p-8 rounded-xl">
          <h2 className="text-2xl font-semibold text-neutral-800 mb-6">
            Recommended Text Colors
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-neutral-800 mb-3">Light Glass</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between">
                  <span className="text-neutral-600">Heading:</span>
                  <code className="bg-neutral-100 px-2 py-1 rounded">{GLASS_TEXT_COLORS.light.heading}</code>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-600">Primary:</span>
                  <code className="bg-neutral-100 px-2 py-1 rounded">{GLASS_TEXT_COLORS.light.primary}</code>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-600">Secondary:</span>
                  <code className="bg-neutral-100 px-2 py-1 rounded">{GLASS_TEXT_COLORS.light.secondary}</code>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-neutral-800 mb-3">Dark Glass</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between">
                  <span className="text-neutral-600">Heading:</span>
                  <code className="bg-neutral-100 px-2 py-1 rounded">{GLASS_TEXT_COLORS.dark.heading}</code>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-600">Primary:</span>
                  <code className="bg-neutral-100 px-2 py-1 rounded">{GLASS_TEXT_COLORS.dark.primary}</code>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-600">Secondary:</span>
                  <code className="bg-neutral-100 px-2 py-1 rounded">{GLASS_TEXT_COLORS.dark.secondary}</code>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-neutral-800 mb-3">Colored Glass</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex justify-between">
                  <span className="text-neutral-600">Heading:</span>
                  <code className="bg-neutral-100 px-2 py-1 rounded">{GLASS_TEXT_COLORS.colored.heading}</code>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-600">Primary:</span>
                  <code className="bg-neutral-100 px-2 py-1 rounded">{GLASS_TEXT_COLORS.colored.primary}</code>
                </li>
                <li className="flex justify-between">
                  <span className="text-neutral-600">Secondary:</span>
                  <code className="bg-neutral-100 px-2 py-1 rounded">{GLASS_TEXT_COLORS.colored.secondary}</code>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="text-blue-900 font-semibold mb-2">WCAG AA Standards</h4>
            <p className="text-blue-800 text-sm">
              All text colors shown above meet or exceed WCAG AA contrast requirements:
            </p>
            <ul className="text-blue-800 text-sm mt-2 space-y-1">
              <li>• Normal text (&lt; 18px): 4.5:1 minimum contrast ratio</li>
              <li>• Large text (≥ 18px or ≥ 14px bold): 3:1 minimum contrast ratio</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};

export default GlassmorphismExample;
