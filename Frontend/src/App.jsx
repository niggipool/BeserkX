import React from "react";
import Background from "./Components/Background";
import { Route, Routes, Navigate } from "react-router-dom";
import Signup from "./pages/Signup";
import Signin from "./pages/Signin";
import Dashboard from "./pages/Dashboard";
import { useAuth } from "./context/AuthContext";
import AuthSkeleton from "./Components/AuthSkeleton";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <AuthSkeleton />;

  return user ? children : <Navigate to="/signin" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <AuthSkeleton />;

  return user ? <Navigate to="/dashboard" replace /> : children;
}

const App = () => {
  return (
    <div>
      <Routes>
        <Route
          path="/signup"
          element={
            <PublicRoute>
              <Signup />
            </PublicRoute>
          }
        />

        <Route
          path="/signin"
          element={
            <PublicRoute>
              <Signin />
            </PublicRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
};

export default App;
