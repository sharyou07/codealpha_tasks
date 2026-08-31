import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { eventService } from '../../services/eventService';
import { useToast } from '../../hooks/useToast';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import {
  Edit,
  ArrowLeft,
  Calendar,
  Save,
  AlertCircle
} from 'lucide-react';
import { EventStatus } from '../../types';

const CATEGORIES = [
  'Technology',
  'Hackathon',
  'Workshop',
  'Cultural',
  'Sports',
  'Conference',
  'Seminar',
  'Bootcamp'
];

export const EditEventPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<string>('Technology');
  const [date, setDate] = useState<string>('');
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('17:00');
  const [venue, setVenue] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [capacity, setCapacity] = useState<number | string>(100);
  const [image, setImage] = useState<string>('');
  const [status, setStatus] = useState<EventStatus>('UPCOMING');
  const [registrationCount, setRegistrationCount] = useState<number>(0);

  const fetchEvent = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const event = await eventService.getEvent(id);
      setTitle(event.title);
      setDescription(event.description);
      setCategory(event.category);
      setDate(event.date);
      setStartTime(event.startTime);
      setEndTime(event.endTime);
      setVenue(event.venue);
      setLocation(event.location);
      setCapacity(event.capacity);
      setImage(event.image || '');
      setStatus(event.status);
      setRegistrationCount(event.registrationCount || 0);
    } catch (err: any) {
      console.error('Failed to load event for editing:', err);
      setError(
        err.response?.data?.message || 'Event not found or unauthorized to edit.'
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setError(null);

    if (Number(capacity) < registrationCount) {
      setError(
        `Capacity cannot be reduced below the current number of registered attendees (${registrationCount}).`
      );
      return;
    }

    setSaving(true);
    try {
      await eventService.updateEvent(id, {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        date,
        startTime,
        endTime,
        venue: venue.trim(),
        location: location.trim(),
        capacity: Number(capacity),
        image: image.trim() || undefined,
        status
      });

      showToast('Event updated successfully!', 'success');
      // Spec redirect requirement: After successful event update -> /organizer/events
      navigate('/organizer/events');
    } catch (err: any) {
      console.error('Failed to update event:', err);
      setError(
        err.response?.data?.message || 'Failed to update event details.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage message="Loading event details..." />;
  }

  if (error && !title) {
    return (
      <div style={{ maxWidth: '800px', margin: '2rem auto' }}>
        <ErrorMessage message={error} onRetry={fetchEvent} />
        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <Link to="/organizer/events" className="btn btn-secondary">
            <ArrowLeft size={16} /> Back to Manage Events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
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

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
          <Edit size={28} style={{ color: 'var(--primary)' }} />
          <h1 style={{ fontSize: '2.2rem' }}>Edit Event</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
          Update schedule, venue, capacity limits, or status for this event.
        </p>
      </div>

      {/* Form Card */}
      <div className="card" style={{ padding: '2rem' }}>
        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#F87171',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              marginBottom: '1.5rem'
            }}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} id="form-edit-event">
          {/* Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="input-edit-title">
              Event Title *
            </label>
            <input
              type="text"
              id="input-edit-title"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="input-edit-desc">
              Description *
            </label>
            <textarea
              id="input-edit-desc"
              className="form-textarea"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Category, Status & Capacity Row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem'
            }}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="select-edit-cat">
                Category *
              </label>
              <select
                id="select-edit-cat"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="select-edit-status">
                Event Status *
              </label>
              <select
                id="select-edit-status"
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as EventStatus)}
                required
              >
                <option value="UPCOMING">UPCOMING</option>
                <option value="ONGOING">ONGOING (Live)</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="input-edit-capacity">
                Capacity (Seats) *
              </label>
              <input
                type="number"
                id="input-edit-capacity"
                className="form-input"
                min={registrationCount}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Min: {registrationCount} (current attendees)
              </span>
            </div>
          </div>

          {/* Date, Start Time & End Time */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1rem'
            }}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="input-edit-date">
                Event Date *
              </label>
              <input
                type="date"
                id="input-edit-date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="input-edit-start-time">
                Start Time *
              </label>
              <input
                type="time"
                id="input-edit-start-time"
                className="form-input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="input-edit-end-time">
                End Time *
              </label>
              <input
                type="time"
                id="input-edit-end-time"
                className="form-input"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Venue & Location */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1rem'
            }}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="input-edit-venue">
                Venue Name *
              </label>
              <input
                type="text"
                id="input-edit-venue"
                className="form-input"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="input-edit-location">
                City / Location *
              </label>
              <input
                type="text"
                id="input-edit-location"
                className="form-input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Image URL */}
          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label" htmlFor="input-edit-image">
              Cover Image URL
            </label>
            <input
              type="url"
              id="input-edit-image"
              className="form-input"
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Link to="/organizer/events" className="btn btn-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary btn-lg"
              id="btn-submit-edit-event"
            >
              <Save size={18} />
              <span>{saving ? 'Saving Changes...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
