import API from "../api/axios";
import { useState } from "react";
import { useEffect } from "react";
import { createContext } from "react";
import { useContext } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loaduser = async () => {
    try {
      const res = await API.get("/auth/me");
      setUser(res.data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loaduser();
  }, []);

  //signin

  const signin = async (FormData) => {
    try {
      const res = await API.post("/auth/signin", FormData);
      localStorage.setItem("BerserkX_token", res.data.token);
      setUser(res.data.user);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.msg || "LOGIN FAILED",
      };
    }
  };
  //signup
  const signup = async (FormData) => {
    try {
      const res = await API.post("/auth/signup", FormData);
      localStorage.setItem("BerserkX_token", res.data.token);
      setUser(res.data.user);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.error || "Signup failed",
      };
    }
  };

  const updateBodyStats = async (data) => {
    try {
      const res = await API.patch("/auth/body-stats", data);

      setUser(res.data.user);

      return {
        success: true,
        user: res.data.user,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.error || "Failed to update body stats",
      };
    }
  };

  //logout
  const logout = () => {
    localStorage.removeItem("BerserkX_token");
    setUser(null);
  };
  const updateProfile = async (data) => {
    try {
      const res = await API.put("/auth/update-profile", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setUser(res.data.user);

      return {
        success: true,
        user: res.data.user,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.error || "Profile update failed",
      };
    }
  };
  const changePassword = async (data) => {
    try {
      const res = await API.put("/auth/change-password", data);

      return {
        success: true,
        message: res.data.msg,
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.error || "Password change failed",
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signin,
        signup,
        logout,
        updateProfile,
        changePassword,
        updateBodyStats,
        loaduser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
