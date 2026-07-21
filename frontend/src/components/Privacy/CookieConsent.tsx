import React, { useEffect, useState } from 'react';

const STORAGE_KEY = 'COOKIE_CONSENT_V1';

type Consent = {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
};

const defaultConsent: Consent = {
  essential: true,
  analytics: false,
  marketing: false,
};

const CookieConsent: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState<Consent>(defaultConsent);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        setOpen(true);
      } else {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') {
          setConsent({ ...defaultConsent, ...parsed });
        }
      }
    } catch {
      setOpen(true);
    }
  }, []);

  const saveConsent = (next: Consent) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setConsent(next);
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-8 md:right-auto z-50">
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 md:p-6 max-w-xl">
        <h3 className="font-semibold text-gray-900 mb-2">We use cookies</h3>
        <p className="text-sm text-gray-600 mb-4">
          We use essential cookies to make this site work. We’d also like to set optional cookies for analytics and marketing to improve your experience.
        </p>
        <div className="space-y-2 mb-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked disabled />
            <span className="text-sm">Essential</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={consent.analytics}
              onChange={(e) => setConsent({ ...consent, analytics: e.target.checked })}
            />
            <span className="text-sm">Analytics</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={consent.marketing}
              onChange={(e) => setConsent({ ...consent, marketing: e.target.checked })}
            />
            <span className="text-sm">Marketing</span>
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => saveConsent({ essential: true, analytics: true, marketing: true })}
            className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm"
          >
            Accept all
          </button>
          <button
            onClick={() => saveConsent(consent)}
            className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm"
          >
            Save preferences
          </button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;

export const getConsent = (): Consent => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultConsent;
    const parsed = JSON.parse(stored);
    return { ...defaultConsent, ...parsed };
  } catch {
    return defaultConsent;
  }
};
