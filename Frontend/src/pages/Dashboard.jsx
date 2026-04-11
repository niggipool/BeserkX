import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import AuthSkeleton from "../Components/AuthSkeleton";
import Background from "../Components/Background";

const Dashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate("/signin");
  };

  return (
    <div>
      
      <div className=" h-screen flex justify-center bg-black text-[#d4c8c8] ">
        
        
        
        
        <div className=" relative">
          <button
            onClick={handleLogout}
            className=" m-2 border gap-3 px-3 py-2 rounded-lg text-sm
              transition-colors hover:bg-red-500/10 hover:text-red-400"
          >
            Signout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
