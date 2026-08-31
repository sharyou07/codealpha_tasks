import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { RoleProtectedRoute } from './components/auth/RoleProtectedRoute';

// Public Pages
import { HomePage } from './pages/HomePage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Protected User Pages
import { MyRegistrationsPage } from './pages/MyRegistrationsPage';

// Organizer Pages
import { OrganizerDashboardPage } from './pages/organizer/OrganizerDashboardPage';
import { ManageEventsPage } from './pages/organizer/ManageEventsPage';
import { CreateEventPage } from './pages/organizer/CreateEventPage';
import { EditEventPage } from './pages/organizer/EditEventPage';
import { EventRegistrationsPage } from './pages/organizer/EventRegistrationsPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

export const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <div className="app-container">
            <Navbar />
            <main className="main-content">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/events/:id" element={<EventDetailsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Protected User Routes */}
                <Route
                  path="/my-registrations"
                  element={
                    <ProtectedRoute>
                      <MyRegistrationsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Organizer & Admin Routes */}
                <Route
                  path="/organizer"
                  element={
                    <RoleProtectedRoute allowedRoles={['ORGANIZER', 'ADMIN']}>
                      <OrganizerDashboardPage />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/organizer/events"
                  element={
                    <RoleProtectedRoute allowedRoles={['ORGANIZER', 'ADMIN']}>
                      <ManageEventsPage />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/organizer/events/create"
                  element={
                    <RoleProtectedRoute allowedRoles={['ORGANIZER', 'ADMIN']}>
                      <CreateEventPage />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/organizer/events/:id/edit"
                  element={
                    <RoleProtectedRoute allowedRoles={['ORGANIZER', 'ADMIN']}>
                      <EditEventPage />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path="/organizer/events/:id/registrations"
                  element={
                    <RoleProtectedRoute allowedRoles={['ORGANIZER', 'ADMIN']}>
                      <EventRegistrationsPage />
                    </RoleProtectedRoute>
                  }
                />

                {/* Admin Only Route */}
                <Route
                  path="/admin"
                  element={
                    <RoleProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminDashboardPage />
                    </RoleProtectedRoute>
                  }
                />

                {/* 404 Catch-All */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
