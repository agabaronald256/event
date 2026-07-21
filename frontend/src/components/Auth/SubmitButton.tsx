import React from 'react';

interface SubmitButtonProps {
  loading: boolean;
  disabled: boolean;
  children: React.ReactNode;
  loadingText?: string;
}

const SubmitButton: React.FC<SubmitButtonProps> = ({
  loading,
  disabled,
  children,
  loadingText = 'Loading...',
}) => {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      className="w-full px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
    >
      {loading ? (
        <>
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span>{loadingText}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
};

export default SubmitButton;
