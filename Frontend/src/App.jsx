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
import Landing from "./pages/Landing";
import Builder from "./pages/Builder";
import MuscleBuilder from "./pages/MuscleBuilder";
import Progress from "./pages/Progress";
import { registerSW } from "./serviceWorker";
import Macros from "./pages/Macros";
import Settings from "./pages/Settings";
import InstallGuide from "./pages/InstallGuide";
import { MacroProvider } from "./context/MacroContext";
import { DiscoverUsers, PublicProfile } from "./pages/Social";
import Routines from "./pages/Routines";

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

  return (
    <div className="app-shell">
      <Background />

      <Routes>
        <Route
          path="/"
          element={
            isStandalone ? (
              <ProtectedRoute>
                <Navigate to="/dashboard" replace />
              </ProtectedRoute>
            ) : (
              <Landing />
            )
          }
        />
        <Route path="/install" element={<InstallGuide />} />
        <Route
          path="/signup"
          element={
            isMobile && !isStandalone ? (
              <Navigate to="/install" replace />
            ) : (
              <PublicRoute>
                <Signup />
              </PublicRoute>
            )
          }
        />
        <Route
          path="/signin"
          element={
            isMobile && !isStandalone ? (
              <Navigate to="/install" replace />
            ) : (
              <PublicRoute>
                <Signin />
              </PublicRoute>
            )
          }
        />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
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
          <Route path="/profile/:username" element={<PublicProfile />} />
          <Route path="/people" element={<DiscoverUsers />} />
          <Route path="/routines" element={<Routines />} />
          <Route path="/social-settings" element={<Navigate to="/profile" replace />} />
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
