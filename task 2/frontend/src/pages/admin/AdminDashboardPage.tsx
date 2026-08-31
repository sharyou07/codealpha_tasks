import React, { useEffect, useState } from 'react';
import { organizerService } from '../../services/organizerService';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { Badge } from '../../components/common/Badge';
import { ShieldCheck, Users, Calendar, Ticket, ShieldAlert } from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAdminStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await organizerService.getAdminDashboard();
        setData(res);
      } catch (err: any) {
        console.error('Failed to load admin stats:', err);
        setError(
          err.response?.data?.message || 'Failed to load administrator metrics.'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  if (loading) {
    return <LoadingSpinner fullPage message="Loading platform admin telemetry..." />;
  }

  if (error || !data) {
    return (
      <div style={{ maxWidth: '800px', margin: '2rem auto' }}>
        <ErrorMessage message={error || 'Admin panel error'} />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
          <ShieldAlert size={28} style={{ color: '#EF4444' }} />
          <h1 style={{ fontSize: '2.2rem' }}>Administrator System Control</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
          Global metrics across all organizers, attendees, events, and database registrations.
        </p>
      </div>

      {/* KPI Stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2.5rem'
        }}
      >
        {/* Total Users */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Registered Users
            </span>
            <Users size={18} style={{ color: '#818CF8' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800 }}>{data.users?.total || 0}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            {data.users?.byRole?.users || 0} Standard | {data.users?.byRole?.organizers || 0} Organizers | {data.users?.byRole?.admins || 0} Admins
          </div>
        </div>

        {/* Total Events */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Published Events
            </span>
            <Calendar size={18} style={{ color: '#38BDF8' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800 }}>{data.events?.total || 0}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            {data.events?.upcoming || 0} Upcoming | {data.events?.completed || 0} Completed | {data.events?.cancelled || 0} Cancelled
          </div>
        </div>

        {/* Registrations */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Total Registrations
            </span>
            <Ticket size={18} style={{ color: '#34D399' }} />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#34D399' }}>
            {data.registrations?.active || 0} Active
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            {data.registrations?.cancelled || 0} Cancelled ({data.registrations?.total || 0} Total Volume)
          </div>
        </div>
      </div>

      {/* Recent Users List */}
      <div className="card" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Platform User Directory</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Name</th>
                <th style={{ padding: '0.75rem 1rem' }}>Email</th>
                <th style={{ padding: '0.75rem 1rem' }}>Role</th>
                <th style={{ padding: '0.75rem 1rem' }}>Member Since</th>
              </tr>
            </thead>
            <tbody>
              {data.users?.recent?.map((u: any) => (
                <tr key={u._id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{u.name}</td>
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <Badge variant={u.role === 'ADMIN' ? 'danger' : u.role === 'ORGANIZER' ? 'warning' : 'primary'}>
                      {u.role}
                    </Badge>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)' }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
