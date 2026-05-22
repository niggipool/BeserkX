import React, { useEffect, useState } from "react";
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
import SplashScreen from "./pages/SplashScreen";

import Builder from "./pages/Builder";
import MuscleBuilder from "./pages/MuscleBuilder";
import Progress from "./pages/Progress";
import { registerSW } from "./serviceWorker";
import Macros from "./pages/Macros";
import Settings from "./pages/Settings";
import InstallGuide from "./pages/InstallGuide";
import { SpeedInsights } from "@vercel/speed-insights/react";

function ProtectedRoute({ children, splashActive }) {
  const { user, loading } = useAuth();
  if (loading && !splashActive) return <AuthSkeleton />;

  return user ? children : <Navigate to="/signin" replace />;
}

function PublicRoute({ children, splashActive }) {
  const { user, loading } = useAuth();
  if (loading && !splashActive) return <AuthSkeleton />;

  return user ? <Navigate to="/dashboard" replace /> : children;
}

const App = () => {
  const [showSplash, setShowSplash] = useState(() => {
    return !sessionStorage.getItem("splashShown");
  });
  useEffect(() => {
    registerSW();
  }, []);

  useEffect(() => {
    if (!showSplash) return;

    const timer = setTimeout(() => {
      sessionStorage.setItem("splashShown", "true");
      setShowSplash(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [showSplash]);

  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone;

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (showSplash) {
    return (
      <div className="fixed inset-0 bg-black z-[9999]">
        <SplashScreen />
      </div>
    );
  }

  if (!isStandalone && isMobile) {
    return <InstallGuide />;
  }
  return (
    <div>
      <Background />
      <SpeedInsights />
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
