import React, { useEffect } from "react";
import Background from "./Components/Background";
import { Route, Routes, Navigate } from "react-router-dom";
import Signup from "./pages/Signup";
import Signin from "./pages/Signin";
import Dashboard from "./pages/Dashboard";
import { useAuth } from "./context/AuthContext";
import AuthSkeleton from "./Components/AuthSkeleton";
import Workouts from "./pages/Workouts";
import Layout from "./Components/Layout";
import Profile from "./pages/Profile";

import Builder from "./pages/Builder";
import MuscleBuilder from "./pages/MuscleBuilder";
import Progress from "./pages/Progress";
import { registerSW } from "./serviceWorker";
import Macros from "./pages/Macros";
import Settings from "./pages/Settings";
import InstallGuide from "./pages/InstallGuide";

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
  useEffect(() => {
    registerSW();
  }, []);
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone;

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (!isStandalone && isMobile) {
    return <InstallGuide />;
  }
  return (
    <div>
      <Background />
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
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/workouts"
            element={
              <ProtectedRoute>
                <Workouts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/builder"
            element={
              <ProtectedRoute>
                <Builder />
              </ProtectedRoute>
            }
          />

          <Route
            path="/builder/:id"
            element={
              <ProtectedRoute>
                <MuscleBuilder />
              </ProtectedRoute>
            }
          />

          <Route
            path="/progress"
            element={
              <ProtectedRoute>
                <Progress />
              </ProtectedRoute>
            }
          />

          <Route
            path="/macros"
            element={
              <ProtectedRoute>
                <Macros />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </div>
  );
};

export default App;
