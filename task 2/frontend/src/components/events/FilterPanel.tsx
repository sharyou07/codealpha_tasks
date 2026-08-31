import React from 'react';
import { Filter, Calendar as CalendarIcon, RotateCcw } from 'lucide-react';

interface FilterPanelProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  selectedStatus: string;
  onSelectStatus: (status: string) => void;
  sortBy: string;
  onSelectSortBy: (sort: string) => void;
  onReset: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  selectedDate,
  onSelectDate,
  selectedStatus,
  onSelectStatus,
  sortBy,
  onSelectSortBy,
  onReset
}) => {
  const hasActiveFilters =
    selectedCategory !== 'All' || selectedDate !== '' || selectedStatus !== 'All' || sortBy !== 'date';

  return (
    <div
      className="card"
      style={{
        padding: '1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem'
      }}
    >
      {/* Category Pills */}
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.65rem'
          }}
        >
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Filter by Category:
          </span>
          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="btn btn-ghost btn-sm"
              id="btn-reset-filters"
              style={{ color: '#F87171', fontSize: '0.8rem', padding: '0.2rem 0.5rem', gap: '0.25rem' }}
            >
              <RotateCcw size={12} />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                id={`filter-cat-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                style={{
                  padding: '0.35rem 0.85rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.825rem',
                  fontWeight: 600,
                  border: isActive
                    ? '1px solid #6366F1'
                    : '1px solid rgba(255, 255, 255, 0.08)',
                  background: isActive ? 'var(--primary-light)' : 'rgba(255, 255, 255, 0.03)',
                  color: isActive ? '#A5B4FC' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Date, Status, and Sorting Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          paddingTop: '1rem'
        }}
      >
        {/* Date Filter */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="filter-date">
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <CalendarIcon size={14} /> Date
            </span>
          </label>
          <input
            type="date"
            id="filter-date"
            value={selectedDate}
            onChange={(e) => onSelectDate(e.target.value)}
            className="form-input"
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
          />
        </div>

        {/* Status Filter */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="filter-status">
            <span>Status</span>
          </label>
          <select
            id="filter-status"
            value={selectedStatus}
            onChange={(e) => onSelectStatus(e.target.value)}
            className="form-select"
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
          >
            <option value="All">All Statuses</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="ONGOING">Live / Ongoing</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* Sort By */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="filter-sort">
            <span>Sort By</span>
          </label>
          <select
            id="filter-sort"
            value={sortBy}
            onChange={(e) => onSelectSortBy(e.target.value)}
            className="form-select"
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }}
          >
            <option value="date">Event Date (Chronological)</option>
            <option value="title">Title (Alphabetical)</option>
            <option value="capacity">Capacity</option>
          </select>
        </div>
      </div>
    </div>
  );
};
