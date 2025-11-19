// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";

import LandingPage from "./pages/LandingPage.jsx";
import UserLogin from "./pages/UserLogin.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AmbulanceAvailability from "./pages/AmbulanceAvailability.jsx";
import PrivateRoute from "./PrivateRoute.jsx";
import ReportHistory from "./ui/ReportHistory.jsx";
import ChangePasswordPage from "./ui/ChangePasswordPage.jsx";
import Profile from "./ui/Profile.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";
import DoctorDashboard from "./pages/DoctorDashboard.jsx";

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/user/login" element={<UserLogin />} />

      {/* Emergency is public by design */}
      <Route path="/emergency" element={<Dashboard emergencyMode={true} />} />

      {/* ambulance page (public) */}
      <Route path="/ambulance-availability" element={<AmbulanceAvailability />} />

      {/* Protected */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard emergencyMode={false} />
          </PrivateRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <PrivateRoute>
            {user?.role === "admin" ? <Navigate to="/admin-panel" /> : <Profile />}
          </PrivateRoute>
        }
      />

      <Route
        path="/reports"
        element={
          <PrivateRoute>
            <ReportHistory />
          </PrivateRoute>
        }
      />

      <Route
        path="/change-password"
        element={
          <PrivateRoute>
            <ChangePasswordPage />
          </PrivateRoute>
        }
      />

      <Route
        path="/doctor-dashboard"
        element={
          <PrivateRoute>
            <DoctorDashboard />
          </PrivateRoute>
        }
      />

      <Route
        path="/admin-panel"
        element={
          <PrivateRoute>
            <AdminPanel />
          </PrivateRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
