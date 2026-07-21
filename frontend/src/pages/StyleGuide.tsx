import React from 'react';
import { Button, Card, Input, ProgressBar, CircularProgress, MetricCard, Alert, Skeleton, Logo } from '../components/UI';

const StyleGuide: React.FC = () => {
  return (
    <div id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <header className="mb-10">
        <h1 className="h2">Design System</h1>
        <p className="text-lead mt-2">Reusable UI components, tokens, and patterns for a consistent, accessible experience.</p>
      </header>

      <section className="mb-12">
        <h2 className="h3 mb-4">Branding</h2>
        <div className="flex items-center gap-6">
          <Logo size="medium" showText={true} />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-600" aria-label="Primary color" />
            <div className="w-10 h-10 rounded-lg bg-primary-400" />
            <div className="w-10 h-10 rounded-lg bg-neutral-800" aria-label="Neutral color" />
            <div className="w-10 h-10 rounded-lg bg-neutral-200" />
          </div>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="h3 mb-4">Buttons</h2>
        <div className="flex flex-wrap gap-4">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button size="lg" className="btn-modern">Large CTA</Button>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="h3 mb-4">Inputs & Forms</h2>
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input id="email" type="email" label="Email" required placeholder="you@example.com" />
            <Input id="password" type="password" label="Password" required placeholder="••••••••" />
            <Input id="search" type="text" label="Search" placeholder="Search events" />
          </div>
          <div className="mt-6 flex gap-3">
            <Button>Submit</Button>
            <Button variant="secondary">Cancel</Button>
          </div>
        </Card>
      </section>

      <section className="mb-12">
        <h2 className="h3 mb-4">Cards & Layout</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="card-hover">
            <h4 className="h5 mb-2">Standard Card</h4>
            <p className="text-small">Use cards to group related content with ample spacing.</p>
          </Card>
          <Card className="card-glass card-hover">
            <h4 className="h5 mb-2">Glass Card</h4>
            <p className="text-small">Glassmorphism effect with maintained text contrast.</p>
          </Card>
          <Card className="shadow-md">
            <h4 className="h5 mb-2">Elevated Card</h4>
            <p className="text-small">Higher elevation for emphasis and hierarchy.</p>
          </Card>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="h3 mb-4">Feedback & States</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Alert variant="info" title="Information" description="General information for the user." />
          <Alert variant="success" title="Success" description="Action completed successfully." />
          <Alert variant="warning" title="Warning" description="Pay attention to this state." />
          <Alert variant="error" title="Error" description="Something went wrong. Please try again." />
        </div>
        <div className="mt-6 flex items-center gap-6">
          <Skeleton width={200} height={24} />
          <Skeleton width={60} height={60} circle />
          <ProgressBar value={60} />
          <CircularProgress value={75} />
        </div>
      </section>

      <section className="mb-12">
        <h2 className="h3 mb-4">Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard label="Tickets Sold" value="1,245" trend={{ value: 12, isPositive: true }} />
          <MetricCard label="Revenue" value="UGX 12,500,000" trend={{ value: 8, isPositive: true }} />
          <MetricCard label="Refunds" value="12" trend={{ value: 3, isPositive: false }} />
        </div>
      </section>

      <section>
        <h2 className="h3 mb-4">Typography</h2>
        <div className="space-y-4">
          <h1 className="h1">Heading 1</h1>
          <h2 className="h2">Heading 2</h2>
          <h3 className="h3">Heading 3</h3>
          <p className="text-lead">Lead paragraph for introductions and summaries.</p>
          <p>Body text for general content across pages.</p>
          <p className="text-small">Small supporting text with muted styling.</p>
        </div>
      </section>
    </div>
  );
};

export default StyleGuide;
