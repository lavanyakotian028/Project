// src/PrivateRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";

export default function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>; // show spinner if your auth is async

  if (!user) {
    return <Navigate to="/user/login" replace />;
  }

  return children;
}
