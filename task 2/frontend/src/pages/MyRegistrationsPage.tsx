import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { RegistrationItem } from '../types';
import { registrationService, MyRegistrationsResponse } from '../services/registrationService';
import { useToast } from '../hooks/useToast';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import {
  Ticket,
  Calendar,
  Clock,
  MapPin,
  XCircle,
  ExternalLink,
  AlertTriangle,
  History,
  CheckCircle2,
  CalendarX2
} from 'lucide-react';

type TabType = 'upcoming' | 'past' | 'cancelled';

export const MyRegistrationsPage: React.FC = () => {
  const [data, setData] = useState<MyRegistrationsResponse>({
    upcoming: [],
    past: [],
    cancelled: [],
    total: 0
  });
  const [activeTab, setActiveTab] = useState<TabType>('upcoming');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Cancellation modal state
  const [selectedReg, setSelectedReg] = useState<RegistrationItem | null>(null);
  const [isCancelling, setIsCancelling] = useState<boolean>(false);

  const { showToast } = useToast();

  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await registrationService.getMyRegistrations();
      setData(response);
    } catch (err: any) {
      console.error('Failed to load user registrations:', err);
      setError(
        err.response?.data?.message || 'Failed to load your event registrations.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  const handleConfirmCancel = async () => {
    if (!selectedReg || !selectedReg.event) return;

    setIsCancelling(true);
    try {
      await registrationService.cancel(selectedReg.event._id);
      showToast('Registration cancelled successfully', 'info');
      setSelectedReg(null);
      fetchRegistrations();
    } catch (err: any) {
      console.error('Cancellation failed:', err);
      showToast(err.response?.data?.message || 'Failed to cancel registration', 'error');
    } finally {
      setIsCancelling(false);
    }
  };

  const currentList =
    activeTab === 'upcoming'
      ? data.upcoming
      : activeTab === 'past'
      ? data.past
      : data.cancelled;

  return (
    <div>
      {/* Header Banner */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
          <Ticket size={28} style={{ color: 'var(--primary)' }} />
          <h1 style={{ fontSize: '2.2rem' }}>My Event Registrations</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
          Manage your booked event tickets, schedules, and past participation history.
        </p>
      </div>

      {/* Tabs Row */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          gap: '1rem',
          marginBottom: '1.75rem'
        }}
      >
        <button
          onClick={() => setActiveTab('upcoming')}
          id="tab-upcoming-registrations"
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'upcoming' ? '2px solid #6366F1' : '2px solid transparent',
            color: activeTab === 'upcoming' ? '#A5B4FC' : 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: '1rem',
            padding: '0.75rem 1rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all var(--transition-fast)'
          }}
        >
          <CheckCircle2 size={18} />
          <span>Upcoming Events</span>
          <span className="badge badge-primary">{data.upcoming.length}</span>
        </button>

        <button
          onClick={() => setActiveTab('past')}
          id="tab-past-registrations"
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'past' ? '2px solid #6366F1' : '2px solid transparent',
            color: activeTab === 'past' ? '#A5B4FC' : 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: '1rem',
            padding: '0.75rem 1rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all var(--transition-fast)'
          }}
        >
          <History size={18} />
          <span>Past Events</span>
          <span className="badge badge-neutral">{data.past.length}</span>
        </button>

        <button
          onClick={() => setActiveTab('cancelled')}
          id="tab-cancelled-registrations"
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'cancelled' ? '2px solid #6366F1' : '2px solid transparent',
            color: activeTab === 'cancelled' ? '#A5B4FC' : 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: '1rem',
            padding: '0.75rem 1rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all var(--transition-fast)'
          }}
        >
          <CalendarX2 size={18} />
          <span>Cancelled</span>
          <span className="badge badge-danger">{data.cancelled.length}</span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner message="Loading your tickets and registrations..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchRegistrations} />
      ) : currentList.length === 0 ? (
        <EmptyState
          title={`No ${activeTab} registrations`}
          description={
            activeTab === 'upcoming'
              ? 'You have not registered for any upcoming events yet.'
              : activeTab === 'past'
              ? 'You do not have any past completed events in your history.'
              : 'You have not cancelled any registrations.'
          }
          icon={<Ticket size={28} />}
          action={
            activeTab === 'upcoming' ? (
              <Link to="/events" className="btn btn-primary btn-sm">
                Explore Available Events
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {currentList.map((reg) => {
            const event = reg.event;
            if (!event) return null;

            return (
              <div
                key={reg._id}
                className="card"
                id={`reg-item-${reg._id}`}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1.25rem',
                  padding: '1.25rem 1.5rem'
                }}
              >
                {/* Event Info */}
                <div style={{ flex: '1 1 350px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <Badge variant={reg.status === 'CANCELLED' ? 'danger' : 'success'}>
                      {reg.status}
                    </Badge>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Registered on {new Date(reg.registrationDate).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                    {event.title}
                  </h3>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '1.25rem',
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)'
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Calendar size={14} style={{ color: '#818CF8' }} />
                      {new Date(event.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>

                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Clock size={14} style={{ color: '#38BDF8' }} />
                      {event.startTime} - {event.endTime}
                    </span>

                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={14} style={{ color: '#34D399' }} />
                      {event.venue}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Link
                    to={`/events/${event._id}`}
                    className="btn btn-secondary btn-sm"
                    id={`btn-view-reg-${reg._id}`}
                    style={{ gap: '0.35rem' }}
                  >
                    <ExternalLink size={14} />
                    <span>View Event</span>
                  </Link>

                  {activeTab === 'upcoming' && reg.status === 'REGISTERED' && (
                    <button
                      onClick={() => setSelectedReg(reg)}
                      className="btn btn-danger btn-sm"
                      id={`btn-cancel-reg-${reg._id}`}
                      style={{ gap: '0.35rem' }}
                    >
                      <XCircle size={14} />
                      <span>Cancel Registration</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={!!selectedReg}
        onClose={() => setSelectedReg(null)}
        title="Cancel Event Registration"
        footer={
          <>
            <button
              onClick={() => setSelectedReg(null)}
              className="btn btn-secondary btn-sm"
              disabled={isCancelling}
            >
              Keep Registration
            </button>
            <button
              onClick={handleConfirmCancel}
              className="btn btn-danger btn-sm"
              id="btn-modal-confirm-cancel"
              disabled={isCancelling}
            >
              {isCancelling ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#FBBF24' }}>
            <AlertTriangle size={24} />
            <span style={{ fontWeight: 600 }}>Are you sure you want to cancel your registration?</span>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            You are about to cancel your ticket for <strong>{selectedReg?.event?.title}</strong>. Your spot will immediately be made available to other attendees.
          </p>
        </div>
      </Modal>
    </div>
  );
};
