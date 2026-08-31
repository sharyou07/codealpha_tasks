import React from 'react';
import { Link } from 'react-router-dom';
import { EventItem } from '../../types';
import { Badge, BadgeVariant } from '../common/Badge';
import { Calendar, Clock, MapPin, Users, ArrowRight } from 'lucide-react';

interface EventCardProps {
  event: EventItem;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'UPCOMING':
        return <Badge variant="primary">Upcoming</Badge>;
      case 'ONGOING':
        return <Badge variant="success">Live Now</Badge>;
      case 'COMPLETED':
        return <Badge variant="neutral">Completed</Badge>;
      case 'CANCELLED':
        return <Badge variant="danger">Cancelled</Badge>;
      default:
        return <Badge variant="primary">{status}</Badge>;
    }
  };

  const availableSeats =
    event.availableSeats !== undefined
      ? event.availableSeats
      : Math.max(0, event.capacity - (event.registrationCount || 0));

  const isFull = availableSeats <= 0;

  return (
    <article className="event-card" id={`event-card-${event._id}`}>
      {/* Visual Thumbnail */}
      <div className="event-card-img-wrapper">
        <img
          src={
            event.image ||
            'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80'
          }
          alt={event.title}
          className="event-card-img"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80';
          }}
        />
        <div className="event-card-badge-pos">{getStatusBadge(event.status)}</div>
      </div>

      {/* Card Content */}
      <div className="event-card-body">
        <span className="event-card-category">{event.category}</span>
        <h3 className="event-card-title" title={event.title}>
          {event.title}
        </h3>

        <div className="event-card-meta">
          <div className="event-meta-item">
            <Calendar size={15} style={{ color: '#818CF8' }} />
            <span>
              {new Date(event.date).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
            </span>
          </div>

          <div className="event-meta-item">
            <Clock size={15} style={{ color: '#38BDF8' }} />
            <span>
              {event.startTime} - {event.endTime}
            </span>
          </div>

          <div className="event-meta-item">
            <MapPin size={15} style={{ color: '#34D399' }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {event.venue}, {event.location}
            </span>
          </div>
        </div>
      </div>

      {/* Card Footer with Availability & CTA */}
      <div className="event-card-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.825rem' }}>
          <Users size={15} style={{ color: isFull ? '#EF4444' : 'var(--text-secondary)' }} />
          <span style={{ color: isFull ? '#F87171' : 'var(--text-secondary)', fontWeight: 600 }}>
            {isFull ? 'Event Full' : `${availableSeats} seats left`}
          </span>
        </div>

        <Link
          to={`/events/${event._id}`}
          className="btn btn-secondary btn-sm"
          id={`btn-view-event-${event._id}`}
          style={{ gap: '0.35rem' }}
        >
          <span>View Details</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
};
