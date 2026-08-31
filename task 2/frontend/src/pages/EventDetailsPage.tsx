import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { EventItem } from '../types';
import { eventService } from '../services/eventService';
import { registrationService } from '../services/registrationService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  User,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  XCircle,
  Sparkles
} from 'lucide-react';

export const EventDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Registration states
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [isCancelling, setIsCancelling] = useState<boolean>(false);
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);

  const fetchEventDetails = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await eventService.getEvent(id);
      setEvent(data);
    } catch (err: any) {
      console.error('Failed to load event:', err);
      setError(err.response?.data?.message || 'Event not found or failed to load.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEventDetails();
  }, [fetchEventDetails]);

  // Handle Event Registration
  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(`/events/${id}`)}`);
      return;
    }

    if (!id || !event) return;

    setIsRegistering(true);
    try {
      await registrationService.register(id);
      showToast('🎉 Successfully registered for the event!', 'success');
      navigate('/my-registrations');
    } catch (err: any) {
      console.error('Registration failed:', err);
      showToast(err.response?.data?.message || 'Failed to register for this event', 'error');
      // Re-fetch to update seats state
      fetchEventDetails();
    } finally {
      setIsRegistering(false);
    }
  };

  // Handle Registration Cancellation
  const handleCancelRegistration = async () => {
    if (!id) return;

    setIsCancelling(true);
    try {
      await registrationService.cancel(id);
      showToast('Registration cancelled successfully', 'info');
      setShowCancelModal(false);
      fetchEventDetails();
    } catch (err: any) {
      console.error('Cancellation failed:', err);
      showToast(err.response?.data?.message || 'Failed to cancel registration', 'error');
    } finally {
      setIsCancelling(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage message="Loading event details..." />;
  }

  if (error || !event) {
    return (
      <div style={{ maxWidth: '800px', margin: '2rem auto' }}>
        <ErrorMessage
          message={error || 'Event details are unavailable'}
          onRetry={fetchEventDetails}
        />
        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <Link to="/events" className="btn btn-secondary">
            <ArrowLeft size={16} /> Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const availableSeats =
    event.availableSeats !== undefined
      ? event.availableSeats
      : Math.max(0, event.capacity - (event.registrationCount || 0));

  const isFull = availableSeats <= 0;
  const isPastOrCancelled =
    event.status === 'COMPLETED' || event.status === 'CANCELLED';

  const organizerName =
    typeof event.organizer === 'object' && event.organizer !== null
      ? event.organizer.name
      : 'TechEvents Team';

  const organizerEmail =
    typeof event.organizer === 'object' && event.organizer !== null
      ? event.organizer.email
      : '';

  const percentFilled = Math.min(
    100,
    Math.round(((event.registrationCount || 0) / (event.capacity || 1)) * 100)
  );

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      {/* Back Link */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link
          to="/events"
          className="btn btn-ghost btn-sm"
          id="btn-back-events"
          style={{ gap: '0.4rem', color: 'var(--text-secondary)' }}
        >
          <ArrowLeft size={16} />
          <span>Back to All Events</span>
        </Link>
      </div>

      {/* Hero Visual Container */}
      <div
        style={{
          position: 'relative',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          height: '340px',
          background: '#1E293B',
          marginBottom: '2rem',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        <img
          src={
            event.image ||
            'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80'
          }
          alt={event.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80';
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to top, rgba(11, 15, 25, 0.95) 0%, rgba(11, 15, 25, 0.4) 60%, transparent 100%)'
          }}
        />

        <div
          style={{
            position: 'absolute',
            bottom: '1.5rem',
            left: '1.75rem',
            right: '1.75rem',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.65rem' }}>
              <Badge variant="primary">{event.category}</Badge>
              {event.status === 'UPCOMING' && <Badge variant="success">Upcoming Event</Badge>}
              {event.status === 'ONGOING' && <Badge variant="warning">Live Now</Badge>}
              {event.status === 'COMPLETED' && <Badge variant="neutral">Completed</Badge>}
              {event.status === 'CANCELLED' && <Badge variant="danger">Cancelled</Badge>}
            </div>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.5rem)', color: '#FFFFFF', lineHeight: 1.2 }}>
              {event.title}
            </h1>
          </div>
        </div>
      </div>

      {/* Main Grid: Details + Registration Card */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2rem',
          alignItems: 'start'
        }}
      >
        {/* Left Column: Description & Metadata */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>About This Event</h2>
            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: '1rem',
                lineHeight: 1.7,
                whiteSpace: 'pre-line'
              }}
            >
              {event.description}
            </p>
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.35rem', marginBottom: '1.25rem' }}>Date, Time & Venue</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--primary-light)',
                    color: '#818CF8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Calendar size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Date</div>
                  <div style={{ fontWeight: 600 }}>
                    {new Date(event.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--accent-cyan-light)',
                    color: '#06B6D4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Clock size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Schedule Time</div>
                  <div style={{ fontWeight: 600 }}>
                    {event.startTime} - {event.endTime}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--success-light)',
                    color: '#10B981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <MapPin size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Venue & Location</div>
                  <div style={{ fontWeight: 600 }}>{event.venue}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    {event.location}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <User size={20} />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Organized By</div>
                  <div style={{ fontWeight: 600 }}>{organizerName}</div>
                  {organizerEmail && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {organizerEmail}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Registration Card */}
        <div style={{ position: 'sticky', top: '5.5rem' }}>
          <div className="card" style={{ padding: '1.75rem', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Registration Status</h3>

            {/* Capacity Meter */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.875rem',
                  marginBottom: '0.4rem'
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>Capacity Filled:</span>
                <span style={{ fontWeight: 700 }}>
                  {event.registrationCount || 0} / {event.capacity} ({percentFilled}%)
                </span>
              </div>

              <div
                style={{
                  width: '100%',
                  height: '8px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: 'var(--radius-full)',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    width: `${percentFilled}%`,
                    height: '100%',
                    background:
                      percentFilled >= 100
                        ? '#EF4444'
                        : percentFilled > 75
                        ? '#F59E0B'
                        : 'linear-gradient(90deg, #6366F1, #06B6D4)',
                    borderRadius: 'var(--radius-full)',
                    transition: 'width 0.4s ease'
                  }}
                />
              </div>

              <div
                style={{
                  marginTop: '0.65rem',
                  fontSize: '0.85rem',
                  color: isFull ? '#F87171' : '#34D399',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <Users size={16} />
                <span>
                  {isFull
                    ? 'All seats are currently booked'
                    : `${availableSeats} seats remaining`}
                </span>
              </div>
            </div>

            {/* Dynamic CTA Button & Registration Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {event.isRegistered ? (
                <>
                  <div
                    style={{
                      background: 'var(--success-light)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      color: '#34D399'
                    }}
                  >
                    <CheckCircle2 size={20} />
                    <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                      You are confirmed for this event!
                    </div>
                  </div>

                  <button
                    onClick={() => setShowCancelModal(true)}
                    disabled={isCancelling || isPastOrCancelled}
                    className="btn btn-danger"
                    id="btn-cancel-registration"
                    style={{ width: '100%' }}
                  >
                    <XCircle size={16} />
                    <span>{isCancelling ? 'Cancelling...' : 'Cancel Registration'}</span>
                  </button>
                </>
              ) : isPastOrCancelled ? (
                <button disabled className="btn btn-secondary" style={{ width: '100%' }}>
                  Registration Closed
                </button>
              ) : isFull ? (
                <button disabled className="btn btn-secondary" style={{ width: '100%' }}>
                  Event Full
                </button>
              ) : isAuthenticated ? (
                <button
                  onClick={handleRegister}
                  disabled={isRegistering}
                  className="btn btn-primary btn-lg"
                  id="btn-register-now"
                  style={{ width: '100%' }}
                >
                  <Sparkles size={18} />
                  <span>{isRegistering ? 'Registering...' : 'Register Now'}</span>
                </button>
              ) : (
                <button
                  onClick={handleRegister}
                  className="btn btn-primary btn-lg"
                  id="btn-signin-to-register"
                  style={{ width: '100%' }}
                >
                  <span>Sign In to Register</span>
                </button>
              )}

              {isAuthenticated && (
                <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                  <Link
                    to="/my-registrations"
                    style={{ fontSize: '0.85rem', color: '#818CF8', textDecoration: 'underline' }}
                  >
                    View all my registered events
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cancellation Confirmation Modal */}
      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Confirm Registration Cancellation"
        footer={
          <>
            <button
              onClick={() => setShowCancelModal(false)}
              className="btn btn-secondary btn-sm"
              disabled={isCancelling}
            >
              Keep My Spot
            </button>
            <button
              onClick={handleCancelRegistration}
              className="btn btn-danger btn-sm"
              id="btn-confirm-cancel-reg"
              disabled={isCancelling}
            >
              {isCancelling ? 'Cancelling...' : 'Yes, Cancel Registration'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#FBBF24' }}>
            <AlertTriangle size={24} />
            <span style={{ fontWeight: 600 }}>Are you sure you want to cancel?</span>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Cancelling will release your reserved seat for <strong>{event.title}</strong> back to the public. You can register again later if spots remain available.
          </p>
        </div>
      </Modal>
    </div>
  );
};
