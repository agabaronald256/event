import React, { useState } from 'react';
import { 
  FiShare2, FiFacebook, FiTwitter, FiMail, FiLink, 
  FiLinkedin, FiInstagram, FiMessageSquare, FiCopy, FiCheck 
} from 'react-icons/fi';

interface ShareEventProps {
  eventId: string;
  eventTitle: string;
  eventImage?: string;
  eventUrl: string;
  onShare?: (platform: string) => void;
}

const ShareEvent: React.FC<ShareEventProps> = ({
  eventId,
  eventTitle,
  eventImage,
  eventUrl,
  onShare
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareOptions = [
    { 
      name: 'Facebook', 
      icon: <FiFacebook className="w-5 h-5" />,
      color: 'bg-blue-600',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}`
    },
    { 
      name: 'Twitter', 
      icon: <FiTwitter className="w-5 h-5" />,
      color: 'bg-sky-500',
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out ${eventTitle}`)}&url=${encodeURIComponent(eventUrl)}`
    },
    { 
      name: 'LinkedIn', 
      icon: <FiLinkedin className="w-5 h-5" />,
      color: 'bg-blue-700',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(eventUrl)}`
    },
    { 
      name: 'WhatsApp', 
      icon: <FiMessageSquare className="w-5 h-5" />,
      color: 'bg-green-500',
      url: `https://wa.me/?text=${encodeURIComponent(`${eventTitle} ${eventUrl}`)}`
    },
    { 
      name: 'Email', 
      icon: <FiMail className="w-5 h-5" />,
      color: 'bg-gray-600',
      url: `mailto:?subject=${encodeURIComponent(`Check out this event: ${eventTitle}`)}&body=${encodeURIComponent(`I thought you might be interested in this event: ${eventUrl}`)}`
    }
  ];

  const handleShare = (platform: string, url: string) => {
    window.open(url, '_blank');
    if (onShare) onShare(platform);
    setIsOpen(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(eventUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
      >
        <FiShare2 className="w-5 h-5" />
        <span>Share</span>
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-medium text-gray-900">Share this event</h3>
            </div>
            <div className="p-4 space-y-4">
              {/* Social Share Options */}
              <div className="grid grid-cols-5 gap-2">
                {shareOptions.map((option) => (
                  <button
                    key={option.name}
                    onClick={() => handleShare(option.name, option.url)}
                    className={`${option.color} text-white p-3 rounded-full hover:opacity-90 transition-opacity flex items-center justify-center`}
                    title={`Share on ${option.name}`}
                  >
                    {option.icon}
                  </button>
                ))}
              </div>

              {/* Copy Link */}
              <div className="flex items-center gap-2 mt-4 border border-gray-200 rounded-lg overflow-hidden">
                <input
                  type="text"
                  value={eventUrl}
                  readOnly
                  className="flex-1 px-3 py-2 text-sm text-gray-700 bg-gray-50 border-none focus:outline-none"
                />
                <button
                  onClick={copyToClipboard}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  {copied ? (
                    <FiCheck className="w-5 h-5 text-green-600" />
                  ) : (
                    <FiCopy className="w-5 h-5 text-gray-600" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ShareEvent;