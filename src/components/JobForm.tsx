import React, { useState, FormEvent, ChangeEvent } from 'react';
import { jobApi, ApiError } from '../services/api';
import Toast from './Toast';
import { useToast } from '../hooks/useToast';
import type { JobFormData } from '../types';

// ── Initial state ──────────────────────────────────────────
const INIT: JobFormData = {
  website_id: '', job_title: '', job_role: '', job_description: '',
  organization_name: '', category: '', job_type: '', job_status: 'Active',
  location: '', qualification: '', age_limit: '', total_vacancies: '',
  start_date: '', last_date: '', apply_url: '', source_url: '',
  notification_pdf_url: '',
};

// ── Validation ─────────────────────────────────────────────
const validate = (d: JobFormData): string[] => {
  const e: string[] = [];
  if (!d.website_id || parseInt(d.website_id) <= 0) e.push('Valid Website ID is required');
  if (!d.organization_name.trim()) e.push('Organization Name is required');
  if (!d.job_title.trim())         e.push('Job Title is required');
  if (d.apply_url && !isUrl(d.apply_url))   e.push('Apply Link must be a valid URL');
  if (d.source_url && !isUrl(d.source_url)) e.push('Source Website must be a valid URL');
  return e;
};

const isUrl = (u: string): boolean => { try { new URL(u); return true; } catch { return false; } };

// ── Component ──────────────────────────────────────────────
const JobForm: React.FC = () => {
  const [loading, setLoading]   = useState(false);
  const [formData, setFormData] = useState<JobFormData>(INIT);
  const [errors, setErrors]     = useState<string[]>([]);
  const { toasts, removeToast, success, error: showError, warning } = useToast();

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>): void => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors.length > 0) setErrors([]);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    const errs = validate(formData);
    if (errs.length > 0) { setErrors(errs); warning('Please fix validation errors'); return; }
    setLoading(true); setErrors([]);
    try {
      const data = await jobApi.saveJob(formData);
      success(`🎉 Job Published! ID: ${data.api_id}`);
      setFormData({ ...INIT, website_id: formData.website_id, job_status: 'Active' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof ApiError) { showError(`Failed: ${err.detail}`); setErrors([err.detail]); }
      else { showError('An unexpected error occurred'); setErrors(['Network error or server is down']); }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = (): void => {
    if (window.confirm('Clear the entire form?')) {
      setFormData(INIT); setErrors([]); warning('Form cleared');
    }
  };

  return (
    <>
      {toasts.map(t => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
      ))}

      <form onSubmit={handleSubmit} className="form-grid">

        {/* ── Header ── */}
        <div className="form-header full-row">
          <h2>New Job Entry</h2>
          <div className="form-status-bar">
            <span>✓ Website ID autosaved</span>
            <span>🔒 Secure API</span>
            <span>⚡ Live Validation</span>
          </div>
        </div>

        {/* ── Errors ── */}
        {errors.length > 0 && (
          <div className="full-row error-box">
            <p style={{ fontWeight: 700, marginBottom: '0.3rem' }}>⚠ Please fix the following:</p>
            <ul style={{ marginLeft: '1.2rem', listStyle: 'disc' }}>
              {errors.map((err, i) => <li key={i}>{err}</li>)}
            </ul>
          </div>
        )}

        {/* ── §1 Primary ── */}
        <h4 className="full-row section-tag">📋 Primary Information</h4>

        <div className="input-group">
          <label>Website ID *</label>
          <input type="number" name="website_id" value={formData.website_id}
            onChange={handleChange} placeholder="e.g. 101" min="1" required />
        </div>

        <div className="input-group">
          <label>Job Category</label>
          <input name="category" value={formData.category}
            onChange={handleChange} placeholder="e.g. Railway, SSC, Banking" />
        </div>

        <div className="input-group">
          <label>Job Type</label>
          <select name="job_type" value={formData.job_type} onChange={handleChange}>
            <option value="">Select Type</option>
            <option value="Full-time">Full-time</option>
            <option value="Contract">Contract</option>
            <option value="Part-time">Part-time</option>
          </select>
        </div>

        <div className="input-group">
          <label>Job Status</label>
          <select name="job_status" value={formData.job_status} onChange={handleChange}>
            <option value="Active">Active</option>
            <option value="Expired">Expired</option>
            <option value="Upcoming">Upcoming</option>
          </select>
        </div>

        {/* ── §2 Job Details ── */}
        <h4 className="full-row section-tag">💼 Job Details</h4>

        <div className="input-group">
          <label>Organization Name *</label>
          <input name="organization_name" value={formData.organization_name}
            onChange={handleChange} placeholder="e.g. ISRO" required />
        </div>

        <div className="input-group">
          <label>Job Title *</label>
          <input name="job_title" value={formData.job_title}
            onChange={handleChange} placeholder="e.g. Scientist / Engineer 'SC'" required />
        </div>

        <div className="input-group">
          <label>Specific Job Role</label>
          <input name="job_role" value={formData.job_role}
            onChange={handleChange} placeholder="e.g. Mechanical Design" />
        </div>

        <div className="input-group">
          <label>Location</label>
          <input name="location" value={formData.location}
            onChange={handleChange} placeholder="e.g. Bangalore / PAN India" />
        </div>

        {/* ── §3 Requirements ── */}
        <h4 className="full-row section-tag">✅ Requirements & Eligibility</h4>

        <div className="input-group">
          <label>Qualification</label>
          <input name="qualification" value={formData.qualification}
            onChange={handleChange} placeholder="e.g. B.E / B.Tech in Electronics" />
        </div>

        <div className="input-group">
          <label>Age Limit</label>
          <input name="age_limit" value={formData.age_limit}
            onChange={handleChange} placeholder="e.g. 18 – 35 Years" />
        </div>

        <div className="input-group">
          <label>Total Vacancies</label>
          <input name="total_vacancies" value={formData.total_vacancies}
            onChange={handleChange} placeholder="e.g. 450 Posts" />
        </div>

        {/* Invisible spacer to keep 2-column alignment */}
        <div className="input-group" style={{ visibility: 'hidden' }} aria-hidden="true" />

        <div className="input-group full-row">
          <label>Job Description</label>
          <textarea name="job_description" rows={4} value={formData.job_description}
            onChange={handleChange}
            placeholder="Enter full job description, requirements, and other details…" />
        </div>

        {/* ── §4 Dates & URLs ── */}
        <h4 className="full-row section-tag">📅 Important Dates & URLs</h4>

        <div className="input-group">
          <label>Start Date</label>
          <input type="date" name="start_date" value={formData.start_date} onChange={handleChange} />
        </div>

        <div className="input-group">
          <label>Last Date</label>
          <input type="date" name="last_date" value={formData.last_date} onChange={handleChange} />
        </div>

        <div className="input-group">
          <label>Apply Link</label>
          <input type="url" name="apply_url" value={formData.apply_url}
            onChange={handleChange} placeholder="https://external-site.com/apply" />
        </div>

        <div className="input-group">
          <label>Source Website</label>
          <input name="source_url" value={formData.source_url}
            onChange={handleChange} placeholder="e.g. www.isro.gov.in" />
        </div>

        <div className="input-group full-row">
          <label>Notification PDF URL</label>
          <input type="url" name="notification_pdf_url" value={formData.notification_pdf_url}
            onChange={handleChange} placeholder="Paste direct PDF link here" />
        </div>

        {/* ── Actions ── */}
        <div className="form-actions full-row">
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? '💾 Saving to Database…' : '🚀 Publish Job Posting'}
          </button>
          <button type="button" className="btn-reset" onClick={handleReset} disabled={loading}>
            🗑 Clear Form
          </button>
        </div>

      </form>
    </>
  );
};

export default JobForm;
