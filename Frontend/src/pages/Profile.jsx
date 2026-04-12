import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="flex justify-center  min-h-screen text-[#d4c8c8] overflow-hidden outline outline-red-500">
      <div className=" relative bg-[#0a0a0a] border border-red-900 rounded-xl px-75 py-5 h-fit mt-6">

        {/* PROFILE */}
        <div className="flex flex-col items-center relative z-10">
          <img
            src={user?.profilePic}
            alt="dp"
            className="w-36 h-36 rounded-full border-2 border-red-800 shadow-[0_0_15px_rgba(120,0,0,0.6)]"
          />

          <h1 className="mt-4 text-lg tracking-wide">{user?.email}</h1>

          <p className="text-sm text-red-700 mt-1 berserk-font italic ">"Branded by fate."</p>
        </div>

        {/* STATS */}
        <div className="flex justify-center gap-12 mt-8 relative z-10 text-center">
          <div>
            <h2 className="text-red-700 text-sm">Oaths Taken</h2>
            <p className="text-lg font-bold">0</p>
          </div>

          <div>
            <h2 className="text-red-700 text-sm">Allies</h2>
            <p className="text-lg font-bold">0</p>
          </div>

          <div>
            <h2 className="text-red-700 text-sm">Battles Fought</h2>
            <p className="text-lg font-bold">0</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
