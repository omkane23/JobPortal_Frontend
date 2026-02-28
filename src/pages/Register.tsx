import React, { useState, FormEvent, ChangeEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi, ApiError } from '../services/api';
import type { RegisterFormState } from '../types';

const Register: React.FC = () => {
  const [formData, setFormData] = useState<RegisterFormState>({
    username: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleInputChange = (field: keyof RegisterFormState) => (
    e: ChangeEvent<HTMLInputElement>
  ): void => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleRegister = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await authApi.register(formData);

      alert('✅ Account created successfully! Please log in.');
      navigate('/login');
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.statusCode === 0) {
          setError('🔴 Server is offline. Please start your Python API backend!');
        } else {
          setError(error.detail || 'Registration failed. Please try again.');
        }
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        width: '100%',
        maxWidth: '900px',
        borderRadius: '1.25rem',
        overflow: 'hidden',
        boxShadow: '0 25px 50px rgba(0,0,0,0.15)',
      }}>

        {/* ── LEFT PANEL: Branding ── */}
        <div style={{
          flex: '1',
          background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)',
          padding: '3rem 2.5rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1.5rem',
          minWidth: '0',
        }}>
          <div style={{ fontSize: '4rem' }}>🏛️</div>

          <div style={{ textAlign: 'center', color: '#fff' }}>
            <h1 style={{
              fontSize: '1.6rem',
              fontWeight: '700',
              margin: '0 0 0.5rem',
              letterSpacing: '-0.5px',
            }}>
              GovJob Portal
            </h1>
            <p style={{
              fontSize: '0.9rem',
              opacity: 0.8,
              margin: 0,
              lineHeight: 1.6,
            }}>
              Manual Entry &amp; Administration<br />Platform for Government Jobs
            </p>
          </div>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            width: '100%',
            marginTop: '1rem',
          }}>
            {[
              { icon: '🔒', text: 'Secure Registration' },
              { icon: '🏢', text: 'Enterprise-grade Portal' },
              { icon: '🚀', text: 'Quick Account Setup' },
            ].map((item) => (
              <div key={item.text} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                background: 'rgba(255,255,255,0.12)',
                borderRadius: '0.6rem',
                padding: '0.55rem 0.85rem',
                color: '#fff',
                fontSize: '0.825rem',
                fontWeight: '500',
              }}>
                <span>{item.icon}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT PANEL: Form ── */}
        <div style={{
          flex: '1',
          background: '#ffffff',
          padding: '3rem 2.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          minWidth: '0',
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: '700',
            color: '#0f172a',
            margin: '0 0 0.35rem',
          }}>
            Create Admin
          </h2>
          <p className="auth-subtitle" style={{ marginBottom: '1.5rem' }}>
            Add new credentials for manual job entry
          </p>

          {error && <div className="error-box">{error}</div>}

          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            {/* Username */}
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '14px', color: '#0f1419', fontWeight: '600' }}>
                USERNAME
              </label>
              <input
                type="text"
                placeholder="Enter your username"
                value={formData.username}
                onChange={handleInputChange('username')}
                disabled={isLoading}
                autoComplete="username"
                required
                style={{
                  paddingLeft: '2.75rem',
                  backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' fill=\'%238899a6\' viewBox=\'0 0 16 16\'%3E%3Cpath d=\'M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4zm-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664h10z\'/%3E%3C/svg%3E")',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: '1rem center',
                }}
              />
            </div>

            {/* Email */}
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '14px', color: '#0f1419', fontWeight: '600' }}>
                EMAIL ADDRESS
              </label>
              <input
                type="email"
                placeholder="admin@example.com"
                value={formData.email}
                onChange={handleInputChange('email')}
                disabled={isLoading}
                autoComplete="email"
                required
                style={{
                  paddingLeft: '2.75rem',
                  backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' fill=\'%238899a6\' viewBox=\'0 0 16 16\'%3E%3Cpath d=\'M.05 3.555A2 2 0 0 1 2 2h12a2 2 0 0 1 1.95 1.555L8 8.414.05 3.555ZM0 4.697v7.104l5.803-3.558L0 4.697ZM6.761 8.83l-6.57 4.027A2 2 0 0 0 2 14h12a2 2 0 0 0 1.808-1.144l-6.57-4.027L8 9.586l-1.239-.757Zm3.436-.586L16 11.801V4.697l-5.803 3.546Z\'/%3E%3C/svg%3E")',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: '1rem center',
                }}
              />
            </div>

            {/* Password */}
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '14px', color: '#0f1419', fontWeight: '600' }}>
                PASSWORD
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleInputChange('password')}
                  disabled={isLoading}
                  autoComplete="new-password"
                  required
                  style={{
                    paddingLeft: '2.75rem',
                    paddingRight: '2.75rem',
                    backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' fill=\'%238899a6\' viewBox=\'0 0 16 16\'%3E%3Cpath d=\'M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z\'/%3E%3C/svg%3E")',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: '1rem center',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '1rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.25rem',
                    padding: '0',
                    opacity: 0.6,
                    transition: 'opacity 0.2s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = '0.6'}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn-primary"
              disabled={isLoading}
              style={{ marginTop: '0.25rem' }}
            >
              {isLoading ? (
                <>
                  <span>Creating Account</span>
                  <span style={{
                    display: 'inline-block',
                    animation: 'ellipsis 1.5s infinite',
                  }}>...</span>
                </>
              ) : (
                '🚀 Register Account'
              )}
            </button>
          </form>

          <div className="auth-link" style={{ marginTop: '1.25rem' }}>
            Already have an account? <Link to="/login">Log In</Link>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes ellipsis {
          0%, 20% { content: '.'; }
          40%      { content: '..'; }
          60%, 100%{ content: '...'; }
        }

        /* Stack to vertical on small screens */
        @media (max-width: 640px) {
          div[style*="flex-direction: row"] {
            flex-direction: column !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Register;