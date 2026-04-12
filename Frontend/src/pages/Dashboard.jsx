import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import AuthSkeleton from "../Components/AuthSkeleton";
import Background from "../Components/Background";

const Dashboard = () => {
  return (
    <div>
      <div className=" h-screen flex justify-center bg-black/89 text-[#d4c8c8] outline outline-red-500"></div>
    </div>
  );
};

export default Dashboard;
