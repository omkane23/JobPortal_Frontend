import React, { useEffect, useState } from 'react';
import { jobApi, ApiError } from '../services/api';
import { useNavigate } from 'react-router-dom';

interface Job {
  id: number;
  api_job_id: string;
  website_id: string;
  job_title: string;
  job_role: string;
  job_description: string;
  organization_name: string;
  category: string;
  job_type: string;
  job_status: string;
  location: string;
  qualification: string;
  age_limit: string;
  total_vacancies: string;
  start_date: string;
  last_date: string;
  apply_link: string;
  source_website: string;
}

// ── Status colour map ──────────────────────────────────────
const STATUS_COLORS: Record<string, { bg: string; color: string; dot: string }> = {
  active:   { bg: '#dcfce7', color: '#166534', dot: '#16a34a' },
  open:     { bg: '#dcfce7', color: '#166534', dot: '#16a34a' },
  closed:   { bg: '#fee2e2', color: '#991b1b', dot: '#dc2626' },
  expired:  { bg: '#fee2e2', color: '#991b1b', dot: '#dc2626' },
  upcoming: { bg: '#fef9c3', color: '#854d0e', dot: '#ca8a04' },
  default:  { bg: '#e0f2fe', color: '#075985', dot: '#0284c7' },
};

const getStatusStyle = (status: string) =>
  STATUS_COLORS[status?.toLowerCase() ?? ''] ?? STATUS_COLORS.default;

const formatDate = (dateStr: string): string => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

// ── Component ──────────────────────────────────────────────
const JobsPage: React.FC = () => {
  const [jobs, setJobs]                 = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [rowsToShow, setRowsToShow]     = useState(10);
  const [currentPage, setCurrentPage]   = useState(1);
  const [search, setSearch]             = useState('');
  const [hoveredRow, setHoveredRow]     = useState<number | null>(null);

  const navigate = useNavigate();

  useEffect(() => { loadJobs(); }, []);
  useEffect(() => { filterJobs(); }, [search, jobs]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadJobs = async (): Promise<void> => {
    try {
      setLoading(true);
      const response = await jobApi.getJobs();
      const sorted = [...response.data].sort((a, b) => a.id - b.id);
      setJobs(sorted);
      setFilteredJobs(sorted);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const filterJobs = (): void => {
    const q = search.toLowerCase();
    const filtered = jobs.filter(job =>
      job.job_title?.toLowerCase().includes(q) ||
      job.organization_name?.toLowerCase().includes(q) ||
      job.location?.toLowerCase().includes(q) ||
      job.api_job_id?.toLowerCase().includes(q)
    );
    setFilteredJobs(filtered);
    setCurrentPage(1);
  };

  const sortedJobs   = [...filteredJobs].sort((a, b) => a.id - b.id);
  const indexOfLast  = currentPage * rowsToShow;
  const indexOfFirst = indexOfLast - rowsToShow;
  const currentJobs  = sortedJobs.slice(indexOfFirst, indexOfLast);
  const totalPages   = Math.ceil(sortedJobs.length / rowsToShow);

  const scrollTop    = () => { const c = document.getElementById('tableContainer'); if (c) c.scrollTop = 0; };
  const scrollBottom = () => { const c = document.getElementById('tableContainer'); if (c) c.scrollTop = c.scrollHeight; };
// Updated Delete Handler
  const handleDelete = async (id: number): Promise<void> => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    
    try {
      // 1. Call the API (Uses the service you provided)
      await jobApi.deleteJob(id);
      
      // 2. Update local state only if API succeeds (Optimistic UI)
      setJobs(prevJobs => prevJobs.filter(j => j.id !== id));
      
      alert('Job deleted successfully');
    } catch (err) {
      console.error(err);
      alert('Delete failed. Please try again.');
    }
  };

  const handleEdit = (job: Job): void => navigate(`/edit-job/${job.id}`, { state: job });

  const exportCSV = (): void => {
    if (!jobs.length) return;
    const sorted  = [...jobs].sort((a, b) => a.id - b.id);
    const headers = Object.keys(sorted[0]).join(',');
    const rows    = sorted.map(job => Object.values(job).map(v => `"${v ?? ''}"`).join(','));
    const blob    = new Blob([[headers, ...rows].join('\n')], { type: 'text/csv' });
    const url     = window.URL.createObjectURL(blob);
    const a       = document.createElement('a');
    a.href = url; a.download = 'jobs.csv'; a.click();
    window.URL.revokeObjectURL(url);
  };

  // ── Loading / error states ─────────────────────────────
  if (loading) return (
    <div className="page-loader">
      <div className="loader-spinner" />
      <p>Loading job listings…</p>
    </div>
  );

  if (error) return (
    <div className="page-loader">
      <p className="loader-error">⚠ {error}</p>
    </div>
  );

  const startEntry = sortedJobs.length === 0 ? 0 : indexOfFirst + 1;
  const endEntry   = Math.min(indexOfLast, sortedJobs.length);

  return (
    <div className="admin-wrapper">

      {/* ── HEADER ── */}
      <header className="admin-header">
        <div className="header-brand">
          <h1>All Job Listings</h1>
          <p>Manage, search, and export all published government jobs</p>
        </div>
        <nav className="header-nav">
          <button className="logout-btn" onClick={() => navigate('/')}>← Back</button>
          <button className="logout-btn btn-cyan export-btn" onClick={exportCSV}>⬇ Export CSV</button>
        </nav>
      </header>

      <div className="admin-container">

        {/* ── TOOLBAR ── */}
        <div className="table-toolbar">
          <div className="toolbar-left">
            <label className="rows-label">
              Show
              <select
                className="rows-select"
                value={rowsToShow}
                onChange={e => { setRowsToShow(Number(e.target.value)); setCurrentPage(1); }}
              >
                {[5, 10, 25, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              entries
            </label>
          </div>

          <div className="toolbar-center">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input
                className="search-input"
                placeholder="Search by title, org, location, ID…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
            </div>
          </div>

          <div className="toolbar-right">
            <button className="scroll-btn" onClick={scrollTop}>↑ Top</button>
            <button className="scroll-btn" onClick={scrollBottom}>↓ Bottom</button>
          </div>
        </div>

        {/* ── META BAR ── */}
        <div className="table-meta">
          <span>
            Showing <strong>{startEntry}–{endEntry}</strong> of <strong>{sortedJobs.length}</strong> jobs
            {search && <span className="meta-filter"> · filtered by "<em>{search}</em>"</span>}
          </span>
          <span className="meta-page">Page {currentPage} / {totalPages || 1}</span>
        </div>

        {/* ── TABLE ── */}
        <div className="table-card">
          <div id="tableContainer" className="table-scroll">
            <table className="jobs-table">

              <thead>
                <tr>
                  <th className="col-id">ID</th>
                  <th className="col-api">API ID</th>
                  <th className="col-site">Website</th>
                  <th className="col-org">Organisation</th>
                  <th className="col-title">Job Title</th>
                  <th className="col-role">Role</th>
                  <th className="col-cat">Category</th>
                  <th className="col-type">Type</th>
                  <th className="col-status">Status</th>
                  <th className="col-loc">Location</th>
                  <th className="col-qual">Qualification</th>
                  <th className="col-age">Age</th>
                  <th className="col-vac">Vacancies</th>
                  <th className="col-start">Start Date</th>
                  <th className="col-last">Last Date</th>
                  <th className="col-apply">Apply</th>
                  <th className="col-src">Source</th>
                  <th className="col-desc">Description</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>

              <tbody>
                {currentJobs.length === 0 ? (
                  <tr>
                    <td colSpan={19} className="empty-state">
                      <span>📭</span>
                      <p>No jobs found{search ? ` matching "${search}"` : ''}.</p>
                    </td>
                  </tr>
                ) : currentJobs.map((job, idx) => {
                  const ss = getStatusStyle(job.job_status);
                  return (
                    <tr
                      key={job.id}
                      className={`job-row ${idx % 2 === 0 ? 'row-even' : 'row-odd'} ${hoveredRow === job.id ? 'row-hovered' : ''}`}
                      onMouseEnter={() => setHoveredRow(job.id)}
                      onMouseLeave={() => setHoveredRow(null)}
                    >
                      <td className="td-id"><span className="id-badge">{job.id}</span></td>
                      <td className="td-mono" title={job.api_job_id}>{job.api_job_id || '—'}</td>
                      <td title={job.website_id}>{job.website_id || '—'}</td>
                      <td title={job.organization_name}><span className="org-name">{job.organization_name || '—'}</span></td>
                      <td title={job.job_title}><span className="job-title-text">{job.job_title || '—'}</span></td>
                      <td title={job.job_role}>{job.job_role || '—'}</td>
                      <td>{job.category  ? <span className="tag tag-cat">{job.category}</span>  : '—'}</td>
                      <td>{job.job_type  ? <span className="tag tag-type">{job.job_type}</span>  : '—'}</td>
                      <td>
                        {job.job_status ? (
                          <span className="status-pill" style={{ background: ss.bg, color: ss.color }}>
                            <span className="status-dot" style={{ background: ss.dot }} />
                            {job.job_status}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="td-location" title={job.location}>
                        {job.location ? <><span className="loc-icon">📍</span>{job.location}</> : '—'}
                      </td>
                      <td className="td-clamp" title={job.qualification}>{job.qualification || '—'}</td>
                      <td className="td-center">{job.age_limit || '—'}</td>
                      <td className="td-center">
                        {job.total_vacancies ? <span className="vac-badge">{job.total_vacancies}</span> : '—'}
                      </td>
                      <td className="td-date">{formatDate(job.start_date)}</td>
                      <td className="td-date td-lastdate">{formatDate(job.last_date)}</td>
                      <td>
                        {job.apply_link
                          ? <a href={job.apply_link} target="_blank" rel="noreferrer" className="apply-link">Apply ↗</a>
                          : '—'}
                      </td>
                      <td className="td-clamp" title={job.source_website}>{job.source_website || '—'}</td>
                      <td className="td-desc" title={job.job_description}>{job.job_description || '—'}</td>
                      <td className="td-actions">
                        <button className="action-btn btn-edit"   onClick={() => handleEdit(job)}>✏ Edit</button>
                        <button className="action-btn btn-delete" onClick={() => handleDelete(job.id)}>🗑 Del</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        </div>

        {/* ── PAGINATION ── */}
        {totalPages > 1 && (
          <div className="pagination">
            <button className="page-btn page-nav" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
              ‹ Prev
            </button>
            {[...Array(totalPages)].map((_, i) => {
              const page = i + 1;
              const show = page === 1 || page === totalPages || Math.abs(page - currentPage) <= 2;
              const ellipsisBefore = page === currentPage - 3 && page > 2;
              const ellipsisAfter  = page === currentPage + 3 && page < totalPages - 1;
              if (!show && !ellipsisBefore && !ellipsisAfter) return null;
              if (ellipsisBefore || ellipsisAfter) return <span key={page} className="page-ellipsis">…</span>;
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`page-btn ${currentPage === page ? 'page-active' : ''}`}
                >
                  {page}
                </button>
              );
            })}
            <button className="page-btn page-nav" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
              Next ›
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default JobsPage;
