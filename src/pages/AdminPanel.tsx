import React from 'react';
import { useNavigate } from 'react-router-dom';
import JobForm from '../components/JobForm';
import { tokenHelper } from '../services/api';
import '../index.css';

const AdminPanel: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout    = (): void => { tokenHelper.remove(); navigate('/login'); };
  const handleViewJobs  = (): void => { navigate('/jobs'); };

  return (
    <div className="admin-wrapper">

      {/* ── HEADER ── */}
      <header className="admin-header">
        <div className="header-brand">
          <h1>GOVJOB <span>ADMIN PANEL</span></h1>
          <p>Manual Database Management System</p>
        </div>

        <nav className="header-nav">
          <button className="logout-btn btn-blue" onClick={handleViewJobs}>
            📋 View All Jobs
          </button>
          <button className="logout-btn btn-red" onClick={handleLogout}>
            🔓 Logout
          </button>
        </nav>
      </header>

      {/* ── MAIN ── */}
      <main className="admin-container">
        <JobForm />
      </main>

    </div>
  );
};

export default AdminPanel;
