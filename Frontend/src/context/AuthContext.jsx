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
      console.log("signin hit");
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

  //logout
  const logout = () => {
    localStorage.removeItem("BerserkX_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signin, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
