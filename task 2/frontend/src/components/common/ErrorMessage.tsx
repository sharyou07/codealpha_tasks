import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorMessageProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message = 'Something went wrong while fetching data. Please try again.',
  onRetry
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.5rem 1.5rem',
        textAlign: 'center',
        background: 'rgba(239, 68, 68, 0.08)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid rgba(239, 68, 68, 0.25)',
        margin: '1.5rem 0',
        color: '#F87171'
      }}
    >
      <AlertCircle size={36} style={{ marginBottom: '0.75rem' }} />
      <h3 style={{ fontSize: '1.1rem', marginBottom: '0.35rem', color: '#FCA5A5' }}>
        Unable to complete request
      </h3>
      <p style={{ fontSize: '0.9rem', maxWidth: '450px', marginBottom: onRetry ? '1.25rem' : '0' }}>
        {message}
      </p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-secondary btn-sm" style={{ gap: '0.4rem' }}>
          <RotateCcw size={14} /> Try Again
        </button>
      )}
    </div>
  );
};
