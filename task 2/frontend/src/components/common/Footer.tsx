import React from 'react';
import { Sparkles, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(11, 15, 25, 0.9)',
        padding: '2rem 1.5rem',
        marginTop: 'auto',
        color: 'var(--text-secondary)',
        fontSize: '0.875rem'
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={18} style={{ color: 'var(--primary)' }} />
          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>EventHub Platform</span>
          <span>&copy; {new Date().getFullYear()} All Rights Reserved.</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            Built with <Heart size={14} style={{ color: '#EF4444' }} /> for Full-Stack Event Registration
          </span>
        </div>
      </div>
    </footer>
  );
};
