// src/App.tsx
import React, { ReactNode } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { AuthProvider, useAuth } from './lib/auth';
import Layout from './components/Layout';

// Pages – make sure these paths match your files in src/pages
import Auth from './components/Auth';
import Onboarding from './pages/Onboarding';
import LearningStyleQuiz from './pages/LearningStyleQuiz';
import Dashboard from './pages/Dashboard';
import CareerRecommendations from './pages/CareerRecommendations';
import Roadmap from './pages/Roadmap';
import Badges from './pages/Badges';
import Profile from './pages/Profile';

type PrivateRouteProps = {
  children: ReactNode;
};

function PrivateRoute({ children }: PrivateRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
}

function AuthRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Auth />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Auth page (no sidebar) */}
      <Route path="/auth" element={<AuthRoute />} />

      {/* Pages WITHOUT sidebar */}
      <Route
        path="/onboarding"
        element={
          <PrivateRoute>
            <Onboarding />
          </PrivateRoute>
        }
      />
      <Route
        path="/quiz"
        element={
          <PrivateRoute>
            <LearningStyleQuiz />
          </PrivateRoute>
        }
      />

      {/* Pages WITH sidebar layout */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/careers"
        element={
          <PrivateRoute>
            <Layout>
              <CareerRecommendations />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/roadmap"
        element={
          <PrivateRoute>
            <Layout>
              <Roadmap />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/badges"
        element={
          <PrivateRoute>
            <Layout>
              <Badges />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <Layout>
              <Profile />
            </Layout>
          </PrivateRoute>
        }
      />

      {/* Default route */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      {/* Fallback for unknown routes */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
