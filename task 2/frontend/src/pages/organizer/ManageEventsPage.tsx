import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { EventItem } from '../../types';
import { organizerService } from '../../services/organizerService';
import { eventService } from '../../services/eventService';
import { useToast } from '../../hooks/useToast';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Calendar,
  PlusCircle,
  Edit,
  Trash2,
  Users,
  Eye,
  AlertTriangle,
  MapPin,
  Clock
} from 'lucide-react';

export const ManageEventsPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Cancellation / Deletion modal state
  const [eventToCancel, setEventToCancel] = useState<EventItem | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const { showToast } = useToast();

  const fetchOrganizerEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await organizerService.getMyEvents();
      setEvents(response.events || []);
    } catch (err: any) {
      console.error('Failed to load organizer events:', err);
      setError(
        err.response?.data?.message || 'Failed to load your organized events.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrganizerEvents();
  }, [fetchOrganizerEvents]);

  const handleCancelEvent = async () => {
    if (!eventToCancel) return;

    setIsDeleting(true);
    try {
      await eventService.deleteEvent(eventToCancel._id);
      showToast(`Event "${eventToCancel.title}" was marked as CANCELLED.`, 'info');
      setEventToCancel(null);
      fetchOrganizerEvents();
    } catch (err: any) {
      console.error('Failed to cancel event:', err);
      showToast(err.response?.data?.message || 'Failed to cancel event', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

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
            <Calendar size={28} style={{ color: 'var(--primary)' }} />
            <h1 style={{ fontSize: '2.2rem' }}>Manage Your Events</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
            Update event schedules, track capacity, and review attendee registrations.
          </p>
        </div>

        <Link to="/organizer/events/create" className="btn btn-primary" id="btn-manage-create-event">
          <PlusCircle size={16} />
          <span>Create New Event</span>
        </Link>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner message="Loading your events..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchOrganizerEvents} />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events created yet"
          description="You have not published any events. Create your first event to start accepting attendee registrations."
          icon={<Calendar size={28} />}
          action={
            <Link to="/organizer/events/create" className="btn btn-primary btn-sm">
              Create Your First Event
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {events.map((event) => {
            const availableSeats = Math.max(0, event.capacity - (event.registrationCount || 0));
            const percentFilled = Math.min(
              100,
              Math.round(((event.registrationCount || 0) / (event.capacity || 1)) * 100)
            );

            return (
              <div
                key={event._id}
                className="card"
                id={`manage-event-card-${event._id}`}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1.5rem',
                  padding: '1.5rem'
                }}
              >
                {/* Event Information */}
                <div style={{ flex: '1 1 380px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <Badge variant="primary">{event.category}</Badge>
                    {event.status === 'UPCOMING' && <Badge variant="success">Upcoming</Badge>}
                    {event.status === 'ONGOING' && <Badge variant="warning">Ongoing</Badge>}
                    {event.status === 'COMPLETED' && <Badge variant="neutral">Completed</Badge>}
                    {event.status === 'CANCELLED' && <Badge variant="danger">Cancelled</Badge>}
                  </div>

                  <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                    {event.title}
                  </h3>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '1.25rem',
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '1rem'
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

                  {/* Mini Progress Bar */}
                  <div style={{ maxWidth: '320px' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.8rem',
                        marginBottom: '0.25rem'
                      }}
                    >
                      <span style={{ color: 'var(--text-muted)' }}>Registered Attendees</span>
                      <span style={{ fontWeight: 600 }}>
                        {event.registrationCount || 0} / {event.capacity} ({percentFilled}%)
                      </span>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: '6px',
                        background: 'rgba(255, 255, 255, 0.08)',
                        borderRadius: 'var(--radius-full)',
                        overflow: 'hidden'
                      }}
                    >
                      <div
                        style={{
                          width: `${percentFilled}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #6366F1, #06B6D4)',
                          borderRadius: 'var(--radius-full)'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Management Action Buttons */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.6rem'
                  }}
                >
                  <Link
                    to={`/events/${event._id}`}
                    className="btn btn-secondary btn-sm"
                    id={`btn-view-public-${event._id}`}
                    title="View public page"
                  >
                    <Eye size={14} />
                    <span>View</span>
                  </Link>

                  <Link
                    to={`/organizer/events/${event._id}/registrations`}
                    className="btn btn-secondary btn-sm"
                    id={`btn-attendees-${event._id}`}
                    style={{ background: 'var(--primary-light)', color: '#A5B4FC', borderColor: 'rgba(99, 102, 241, 0.3)' }}
                  >
                    <Users size={14} />
                    <span>Attendees ({event.registrationCount || 0})</span>
                  </Link>

                  <Link
                    to={`/organizer/events/${event._id}/edit`}
                    className="btn btn-secondary btn-sm"
                    id={`btn-edit-event-${event._id}`}
                  >
                    <Edit size={14} />
                    <span>Edit</span>
                  </Link>

                  {event.status !== 'CANCELLED' && (
                    <button
                      onClick={() => setEventToCancel(event)}
                      className="btn btn-danger btn-sm"
                      id={`btn-delete-event-${event._id}`}
                      title="Cancel this event"
                    >
                      <Trash2 size={14} />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Event Modal */}
      <Modal
        isOpen={!!eventToCancel}
        onClose={() => setEventToCancel(null)}
        title="Cancel Event"
        footer={
          <>
            <button
              onClick={() => setEventToCancel(null)}
              className="btn btn-secondary btn-sm"
              disabled={isDeleting}
            >
              Close
            </button>
            <button
              onClick={handleCancelEvent}
              className="btn btn-danger btn-sm"
              id="btn-confirm-cancel-event"
              disabled={isDeleting}
            >
              {isDeleting ? 'Cancelling...' : 'Confirm Event Cancellation'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#EF4444' }}>
            <AlertTriangle size={24} />
            <span style={{ fontWeight: 600 }}>Cancel "{eventToCancel?.title}"?</span>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Marking this event as cancelled will inform attendees and halt further registrations. This action soft-cancels the event in the database.
          </p>
        </div>
      </Modal>
    </div>
  );
};
