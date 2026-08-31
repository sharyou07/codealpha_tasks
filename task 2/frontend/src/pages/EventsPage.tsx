import React, { useState, useEffect, useCallback } from 'react';
import { EventItem } from '../types';
import { eventService } from '../services/eventService';
import { EventCard } from '../components/events/EventCard';
import { SearchBar } from '../components/events/SearchBar';
import { FilterPanel } from '../components/events/FilterPanel';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { Calendar, Search } from 'lucide-react';

const CATEGORIES = [
  'All',
  'Technology',
  'Hackathon',
  'Workshop',
  'Cultural',
  'Sports',
  'Conference'
];

export const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('date');

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await eventService.getEvents({
        search: searchQuery.trim() || undefined,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        date: selectedDate || undefined,
        status: selectedStatus !== 'All' ? selectedStatus : undefined,
        sortBy
      });
      setEvents(data.events || []);
    } catch (err: any) {
      console.error('Error fetching events:', err);
      setError(err.response?.data?.message || 'Failed to fetch events from the server.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, selectedDate, selectedStatus, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchEvents]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDate('');
    setSelectedStatus('All');
    setSortBy('date');
  };

  return (
    <div>
      {/* Header Banner */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
          <Calendar size={28} style={{ color: 'var(--primary)' }} />
          <h1 style={{ fontSize: '2.2rem' }}>Explore Available Events</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
          Find, filter, and register for university competitions, workshops, conferences, and meetups.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div style={{ marginBottom: '1.25rem' }}>
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={() => setSearchQuery('')}
        />
      </div>

      {/* Filter Options */}
      <FilterPanel
        categories={CATEGORIES}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        selectedStatus={selectedStatus}
        onSelectStatus={setSelectedStatus}
        sortBy={sortBy}
        onSelectSortBy={setSortBy}
        onReset={handleResetFilters}
      />

      {/* Results Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem',
          color: 'var(--text-secondary)',
          fontSize: '0.9rem'
        }}
      >
        <span>
          Showing <strong style={{ color: 'var(--text-primary)' }}>{events.length}</strong> event{events.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Content State */}
      {loading ? (
        <LoadingSpinner message="Fetching events from database..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchEvents} />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events match your criteria"
          description="Try adjusting your search keywords, clearing your date filter, or selecting another category."
          icon={<Search size={28} />}
          action={
            <button onClick={handleResetFilters} className="btn btn-secondary btn-sm">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
};
