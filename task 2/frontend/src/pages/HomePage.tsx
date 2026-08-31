import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EventItem } from '../types';
import { eventService } from '../services/eventService';
import { EventCard } from '../components/events/EventCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Sparkles, Calendar, Users, ShieldCheck, ArrowRight, Zap } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const HomePage: React.FC = () => {
  const [featuredEvents, setFeaturedEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const data = await eventService.getEvents({ limit: 3, status: 'UPCOMING' });
        setFeaturedEvents(data.events);
      } catch (err) {
        console.error('Failed to load featured events', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section
        style={{
          textAlign: 'center',
          padding: '4rem 1rem 3rem',
          maxWidth: '900px',
          margin: '0 auto'
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.4rem 1rem',
            borderRadius: 'var(--radius-full)',
            background: 'var(--primary-light)',
            color: '#A5B4FC',
            fontSize: '0.85rem',
            fontWeight: 700,
            marginBottom: '1.5rem',
            border: '1px solid rgba(99, 102, 241, 0.3)'
          }}
        >
          <Sparkles size={16} />
          <span>Next-Gen Full-Stack Event Registration Platform</span>
        </div>

        <h1
          style={{
            fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            marginBottom: '1.25rem',
            background: 'linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 50%, #94A3B8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          Discover, Register & Experience World-Class Events
        </h1>

        <p
          style={{
            fontSize: '1.15rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            marginBottom: '2.25rem',
            maxWidth: '700px',
            margin: '0 auto 2.25rem'
          }}
        >
          Join tech workshops, code hackathons, cultural festivals, and university conferences. Real-time seat tracking, instant confirmations, and intuitive organizer dashboards.
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          <Link to="/events" className="btn btn-primary btn-lg" id="hero-btn-explore">
            <Calendar size={18} />
            <span>Explore All Events</span>
            <ArrowRight size={18} />
          </Link>

          {isAuthenticated ? (
            user?.role === 'ORGANIZER' || user?.role === 'ADMIN' ? (
              <Link to="/organizer/events/create" className="btn btn-secondary btn-lg" id="hero-btn-create">
                <Zap size={18} style={{ color: '#FBBF24' }} />
                <span>Create New Event</span>
              </Link>
            ) : (
              <Link to="/my-registrations" className="btn btn-secondary btn-lg" id="hero-btn-my-registrations">
                <span>View My Registrations</span>
              </Link>
            )
          ) : (
            <Link to="/register" className="btn btn-secondary btn-lg" id="hero-btn-register">
              <span>Create Account</span>
            </Link>
          )}
        </div>
      </section>

      {/* Feature Badges */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1.5rem',
          margin: '3.5rem 0'
        }}
      >
        <div className="card" style={{ padding: '1.75rem' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--primary-light)',
              color: '#818CF8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem'
            }}
          >
            <Zap size={22} />
          </div>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Instant Registrations</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            One-click registration with real-time seat availability updates and duplicate registration prevention.
          </p>
        </div>

        <div className="card" style={{ padding: '1.75rem' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-cyan-light)',
              color: '#06B6D4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem'
            }}
          >
            <Users size={22} />
          </div>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Organizer Portals</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Organizers have complete tools to create events, monitor attendee lists, manage capacity, and track attendance.
          </p>
        </div>

        <div className="card" style={{ padding: '1.75rem' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--success-light)',
              color: '#10B981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem'
            }}
          >
            <ShieldCheck size={22} />
          </div>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Persistent & Secure</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            MongoDB indexed persistence, JWT token authentication, and role-based access control protecting all routes.
          </p>
        </div>
      </section>

      {/* Featured Events Section */}
      <section style={{ margin: '4rem 0 2rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.5rem'
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>Featured Upcoming Events</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Handpicked experiences and conferences happening soon
            </p>
          </div>

          <Link to="/events" className="btn btn-secondary btn-sm" style={{ gap: '0.4rem' }}>
            <span>View All</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner message="Loading upcoming events..." />
        ) : (
          <div className="events-grid">
            {featuredEvents.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
