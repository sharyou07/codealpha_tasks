import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { organizerService, EventRegistrationsData } from '../../services/organizerService';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { Badge } from '../../components/common/Badge';
import {
  Users,
  ArrowLeft,
  Calendar,
  MapPin,
  Search,
  Mail,
  User,
  CheckCircle2,
  XCircle,
  Download
} from 'lucide-react';

export const EventRegistrationsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<EventRegistrationsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchRegistrations = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const response = await organizerService.getEventRegistrations(id);
      setData(response);
    } catch (err: any) {
      console.error('Failed to load event registrations:', err);
      setError(
        err.response?.data?.message || 'Failed to retrieve event attendee registrations.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  if (loading) {
    return <LoadingSpinner fullPage message="Loading attendee roster..." />;
  }

  if (error || !data) {
    return (
      <div style={{ maxWidth: '800px', margin: '2rem auto' }}>
        <ErrorMessage message={error || 'Registrations unavailable'} onRetry={fetchRegistrations} />
        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <Link to="/organizer/events" className="btn btn-secondary">
            <ArrowLeft size={16} /> Back to Manage Events
          </Link>
        </div>
      </div>
    );
  }

  const { event, registrations } = data;

  const filteredRegistrations = registrations.filter((reg) => {
    const u = reg.user as any;
    if (!u) return false;
    const q = searchQuery.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      reg.status?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      {/* Back Link */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link
          to="/organizer/events"
          className="btn btn-ghost btn-sm"
          id="btn-back-manage-events"
          style={{ gap: '0.4rem', color: 'var(--text-secondary)' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Manage Events</span>
        </Link>
      </div>

      {/* Header Banner & Event Summary */}
      <div
        className="card"
        style={{
          padding: '1.75rem',
          marginBottom: '2rem',
          border: '1px solid rgba(99, 102, 241, 0.25)'
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1rem'
          }}
        >
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#818CF8', textTransform: 'uppercase' }}>
              Attendee Roster
            </span>
            <h1 style={{ fontSize: '1.85rem', color: 'var(--text-primary)' }}>{event.title}</h1>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', textAlign: 'right' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#38BDF8' }}>
                {event.registrationCount} / {event.capacity}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Available</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#34D399' }}>
                {event.availableSeats}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1.5rem',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
            paddingTop: '0.75rem'
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Calendar size={14} style={{ color: '#818CF8' }} />
            {new Date(event.date).toLocaleDateString()}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <MapPin size={14} style={{ color: '#34D399' }} />
            {event.venue}
          </span>
        </div>
      </div>

      {/* Search Bar for Attendees */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}
      >
        <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }}
          />
          <input
            type="text"
            placeholder="Search attendee by name or email..."
            className="form-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.75rem' }}
          />
        </div>

        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Showing <strong>{filteredRegistrations.length}</strong> of <strong>{registrations.length}</strong> attendee{registrations.length === 1 ? '' : 's'}
        </div>
      </div>

      {/* Attendees Table */}
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        {registrations.length === 0 ? (
          <EmptyState
            title="No registrations yet"
            description="When users register for this event, their names and details will appear here."
            icon={<Users size={28} />}
          />
        ) : filteredRegistrations.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No attendees match the search "{searchQuery}".
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: 'rgba(255, 255, 255, 0.03)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem 1.25rem' }}>#</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Attendee Name</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Email Address</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Registration Date</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrations.map((reg, index) => {
                  const u = reg.user as any;
                  return (
                    <tr
                      key={reg._id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                        transition: 'background var(--transition-fast)'
                      }}
                    >
                      <td style={{ padding: '1rem 1.25rem', color: 'var(--text-muted)' }}>{index + 1}</td>
                      <td style={{ padding: '1rem 1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <div
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: 'var(--primary-light)',
                              color: '#818CF8',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.85rem'
                            }}
                          >
                            {u?.name ? u.name.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                              {u?.name || 'Unknown User'}
                            </div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {u?.role || 'USER'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '1rem 1.25rem', color: 'var(--text-secondary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <Mail size={14} style={{ color: 'var(--text-muted)' }} />
                          <span>{u?.email || 'N/A'}</span>
                        </div>
                      </td>
                      <td style={{ padding: '1rem 1.25rem', color: 'var(--text-secondary)' }}>
                        {new Date(reg.registrationDate).toLocaleString()}
                      </td>
                      <td style={{ padding: '1rem 1.25rem' }}>
                        {reg.status === 'REGISTERED' ? (
                          <Badge variant="success" icon={<CheckCircle2 size={12} />}>
                            Confirmed
                          </Badge>
                        ) : (
                          <Badge variant="danger" icon={<XCircle size={12} />}>
                            Cancelled
                          </Badge>
                        )}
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
