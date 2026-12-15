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
      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-6 py-3 font-bold text-white shadow-sm transition-all duration-200 hover:bg-primary-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-100 disabled:cursor-not-allowed disabled:opacity-55"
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
