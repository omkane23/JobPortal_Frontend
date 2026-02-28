import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import AdminPanel from './pages/AdminPanel';
import JobsPage from './pages/JobsPage';

import { tokenHelper } from './services/api';
import type { PrivateRouteProps } from './types';

// ============================================
// PRIVATE ROUTE COMPONENT
// ============================================

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {

  const isAuthenticated = tokenHelper.exists();

  return isAuthenticated
    ? <>{children}</>
    : <Navigate to="/login" replace />;
};

// ============================================
// APP COMPONENT
// ============================================

const App: React.FC = () => {

  return (

    <BrowserRouter>

      <Routes>

        {/* PUBLIC ROUTES */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* PRIVATE ROUTES */}

        <Route
          path="/"
          element={
            <PrivateRoute>
              <AdminPanel />
            </PrivateRoute>
          }
        />

        <Route
          path="/jobs"
          element={
            <PrivateRoute>
              <JobsPage />
            </PrivateRoute>
          }
        />

        {/* OPTIONAL: Redirect unknown routes */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </BrowserRouter>

  );

};

export default App;
