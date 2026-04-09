import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import AuthSkeleton from "../Components/AuthSkeleton";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate("/signin");
  };

  return (
    <div>
      <h1 className="bg-blue-400">DASHBOARD</h1>
      <button
        onClick={handleLogout}
        className=" m-2 border gap-3 px-3 py-2 rounded-lg text-sm
              transition-colors hover:bg-red-500/10 hover:text-red-400"
      >
        Signout
      </button>
    </div>
  );
};

export default Dashboard;
