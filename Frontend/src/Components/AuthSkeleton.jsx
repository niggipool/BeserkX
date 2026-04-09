import React from "react";

const AuthSkeleton = () => {
  return (
    <div>
      <div className="h-screen flex justify-center bg-black text-[#d4c8c8] animate-pulse">
        <div className="flex flex-col justify-center p-10">
          <div className="w-40 h-5 bg-zinc-700 rounded mb-6"></div>

          <div className="space-y-4">
            <div className="w-56 h-10 bg-zinc-800 rounded-xl"></div>
            <div className="w-56 h-10 bg-zinc-800 rounded-xl"></div>
            <div className="w-56 h-10 bg-zinc-800 rounded-xl"></div>
          </div>

          <div className="w-full h-10 bg-[#7a0000]/40 rounded-lg mt-6"></div>
        </div>
      </div>
    </div>
  );
};

export default AuthSkeleton;
