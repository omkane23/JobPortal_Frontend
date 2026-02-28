import React, { useEffect, useState } from 'react';
import { jobApi, ApiError } from '../services/api';

interface Job {
  id: number;
  api_job_id: string;
  job_title: string;
  organization_name: string;
  location: string;
  job_type: string;
  last_date: string;
}

const formatDate = (dateStr: string): string => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const JobList: React.FC = () => {
  const [jobs, setJobs]       = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async (): Promise<void> => {
    try {
      const response = await jobApi.getJobs();
      setJobs(response.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={{ padding: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-2)', fontWeight: 600, fontSize: '0.9rem' }}>
      <div className="loader-spinner" style={{ width: '24px', height: '24px', borderWidth: '3px' }} />
      Loading jobs…
    </div>
  );

  if (error) return (
    <div className="error-box" style={{ marginTop: '1.5rem' }}>⚠ {error}</div>
  );

  if (jobs.length === 0) return (
    <div className="empty-state" style={{ padding: '2.5rem 1.5rem' }}>
      <span>📭</span>
      <p>No jobs published yet. Use the form above to add one!</p>
    </div>
  );

  return (
    <div className="joblist-wrapper">
      <h3 className="joblist-title">📋 Published Jobs <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-2)', marginLeft: '0.5rem' }}>({jobs.length})</span></h3>

      <div className="joblist-card">
        <div style={{ overflowX: 'auto' }}>
          <table className="joblist-table">
            <thead>
              <tr>
                <th>API ID</th>
                <th>Job Title</th>
                <th>Organization</th>
                <th>Location</th>
                <th>Type</th>
                <th>Last Date</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map(job => (
                <tr key={job.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-2)' }}>
                    {job.api_job_id || '—'}
                  </td>
                  <td style={{ fontWeight: 700 }}>{job.job_title || '—'}</td>
                  <td>{job.organization_name || '—'}</td>
                  <td>{job.location ? <><span style={{ fontSize: '0.7rem' }}>📍</span> {job.location}</> : '—'}</td>
                  <td>
                    {job.job_type
                      ? <span className="tag tag-type">{job.job_type}</span>
                      : '—'}
                  </td>
                  <td style={{ fontWeight: 600, color: '#b45309', fontSize: '0.82rem' }}>
                    {formatDate(job.last_date)}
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

export default JobList;
