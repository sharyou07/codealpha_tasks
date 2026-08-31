import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { organizerService, OrganizerDashboardData } from '../../services/organizerService';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { Badge } from '../../components/common/Badge';
import {
  LayoutDashboard,
  Calendar,
  Users,
  CheckCircle,
  AlertCircle,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  Ticket
} from 'lucide-react';

export const OrganizerDashboardPage: React.FC = () => {
  const [data, setData] = useState<OrganizerDashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await organizerService.getDashboard();
      setData(response);
    } catch (err: any) {
      console.error('Failed to load organizer dashboard:', err);
      setError(
        err.response?.data?.message || 'Failed to load organizer dashboard metrics.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner fullPage message="Loading organizer metrics..." />;
  }

  if (error || !data) {
    return (
      <div style={{ maxWidth: '800px', margin: '2rem auto' }}>
        <ErrorMessage message={error || 'Dashboard unavailable'} onRetry={fetchDashboardData} />
      </div>
    );
  }

  const { stats, recentRegistrations } = data;

  return (
    <div>
      {/* Header Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '2rem'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
            <LayoutDashboard size={28} style={{ color: 'var(--primary)' }} />
            <h1 style={{ fontSize: '2.2rem' }}>Organizer Dashboard</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
            Real-time analytics, event capacities, and recent attendee registrations.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/organizer/events" className="btn btn-secondary" id="btn-dash-manage-events">
            <Calendar size={16} />
            <span>Manage Events</span>
          </Link>
          <Link to="/organizer/events/create" className="btn btn-primary" id="btn-dash-create-event">
            <PlusCircle size={16} />
            <span>Create New Event</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2.5rem'
        }}
      >
        {/* Total Events */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Total Events
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--primary-light)',
                color: '#818CF8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Calendar size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {stats.totalEvents}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Upcoming Events
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--success-light)',
                color: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <CheckCircle size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#34D399' }}>
            {stats.upcomingEvents}
          </div>
        </div>

        {/* Total Registrations */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Total Registrations
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-cyan-light)',
                color: '#06B6D4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Users size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#38BDF8' }}>
            {stats.totalRegistrations}
          </div>
        </div>

        {/* Available Seats */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Available Seats
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255, 255, 255, 0.08)',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <TrendingUp size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {stats.availableSeats}
          </div>
        </div>

        {/* Cancelled Events */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Cancelled Events
            </span>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--danger-light)',
                color: '#EF4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <AlertCircle size={18} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#F87171' }}>
            {stats.cancelledEvents}
          </div>
        </div>
      </div>

      {/* Recent Registrations Table */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '1.25rem'
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>Recent Registrations</h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Latest attendees who registered for your events
            </p>
          </div>
          <Link to="/organizer/events" className="btn btn-secondary btn-sm" style={{ gap: '0.35rem' }}>
            <span>View All Events</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {recentRegistrations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No recent registrations found yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>Attendee</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Event Title</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Date Registered</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentRegistrations.map((reg) => {
                  const u = reg.user as any;
                  const e = reg.event as any;
                  return (
                    <tr
                      key={reg._id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                        transition: 'background var(--transition-fast)'
                      }}
                    >
                      <td style={{ padding: '0.9rem 1rem' }}>
                        <div style={{ fontWeight: 600 }}>{u?.name || 'Attendee'}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u?.email}</div>
                      </td>
                      <td style={{ padding: '0.9rem 1rem', fontWeight: 500 }}>
                        {e?.title || 'Event'}
                      </td>
                      <td style={{ padding: '0.9rem 1rem', color: 'var(--text-secondary)' }}>
                        {new Date(reg.registrationDate).toLocaleString()}
                      </td>
                      <td style={{ padding: '0.9rem 1rem' }}>
                        <Badge variant={reg.status === 'REGISTERED' ? 'success' : 'danger'}>
                          {reg.status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
