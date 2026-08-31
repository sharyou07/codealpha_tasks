import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, Calendar } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '55vh',
        textAlign: 'center',
        padding: '2rem 1rem'
      }}
    >
      <div
        style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: 'var(--primary-light)',
          color: '#818CF8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1.25rem'
        }}
      >
        <Compass size={32} />
      </div>

      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>404 - Page Not Found</h1>
      <p
        style={{
          fontSize: '1rem',
          color: 'var(--text-secondary)',
          maxWidth: '460px',
          marginBottom: '1.75rem'
        }}
      >
        The page you are searching for might have been moved, renamed, or does not exist on EventHub.
      </p>

      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <Link to="/" className="btn btn-secondary">
          <Home size={16} />
          <span>Home Page</span>
        </Link>
        <Link to="/events" className="btn btn-primary">
          <Calendar size={16} />
          <span>Explore Events</span>
        </Link>
      </div>
    </div>
  );
};
