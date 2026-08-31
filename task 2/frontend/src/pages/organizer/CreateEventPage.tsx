import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { eventService } from '../../services/eventService';
import { useToast } from '../../hooks/useToast';
import {
  PlusCircle,
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  FileText,
  Users,
  Image as ImageIcon,
  AlertCircle
} from 'lucide-react';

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

export const CreateEventPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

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

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !title.trim() ||
      !description.trim() ||
      !category.trim() ||
      !date ||
      !startTime ||
      !endTime ||
      !venue.trim() ||
      !location.trim() ||
      !capacity
    ) {
      setError('Please fill in all mandatory event fields.');
      return;
    }

    if (Number(capacity) < 1) {
      setError('Capacity must be at least 1 attendee.');
      return;
    }

    setLoading(true);
    try {
      await eventService.createEvent({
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
        status: 'UPCOMING'
      });

      showToast('🎉 Event created successfully!', 'success');
      // Spec redirect requirement: After successful event creation -> /organizer/events
      navigate('/organizer/events');
    } catch (err: any) {
      console.error('Failed to create event:', err);
      setError(
        err.response?.data?.message || 'Failed to create event. Please check inputs.'
      );
    } finally {
      setLoading(false);
    }
  };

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
          <PlusCircle size={28} style={{ color: 'var(--primary)' }} />
          <h1 style={{ fontSize: '2.2rem' }}>Create New Event</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
          Fill out the details below to publish your event to the public directory.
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

        <form onSubmit={handleSubmit} id="form-create-event">
          {/* Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="input-event-title">
              Event Title *
            </label>
            <input
              type="text"
              id="input-event-title"
              className="form-input"
              placeholder="e.g. AI & Cloud Architecture Summit 2026"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="input-event-desc">
              Description *
            </label>
            <textarea
              id="input-event-desc"
              className="form-textarea"
              rows={4}
              placeholder="Comprehensive description of the event, agenda, speakers, requirements, etc."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Category & Capacity Row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1rem'
            }}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="select-event-cat">
                Category *
              </label>
              <select
                id="select-event-cat"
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
              <label className="form-label" htmlFor="input-event-capacity">
                Total Capacity (Seats) *
              </label>
              <input
                type="number"
                id="input-event-capacity"
                className="form-input"
                min="1"
                placeholder="100"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
              />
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
              <label className="form-label" htmlFor="input-event-date">
                Event Date *
              </label>
              <input
                type="date"
                id="input-event-date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="input-event-start-time">
                Start Time *
              </label>
              <input
                type="time"
                id="input-event-start-time"
                className="form-input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="input-event-end-time">
                End Time *
              </label>
              <input
                type="time"
                id="input-event-end-time"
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
              <label className="form-label" htmlFor="input-event-venue">
                Venue Name *
              </label>
              <input
                type="text"
                id="input-event-venue"
                className="form-input"
                placeholder="e.g. Auditorium Hall A"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="input-event-location">
                City / Campus Location *
              </label>
              <input
                type="text"
                id="input-event-location"
                className="form-input"
                placeholder="e.g. Science Park, Tech City"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Image URL */}
          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label" htmlFor="input-event-image">
              Cover Image URL (Optional)
            </label>
            <input
              type="url"
              id="input-event-image"
              className="form-input"
              placeholder="https://images.unsplash.com/photo-..."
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
              disabled={loading}
              className="btn btn-primary btn-lg"
              id="btn-submit-create-event"
            >
              <PlusCircle size={18} />
              <span>{loading ? 'Publishing Event...' : 'Publish Event'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
