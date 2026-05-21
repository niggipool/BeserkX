import React from "react";

const AuthSkeleton = () => {
  return (
    <div className="h-screen bg-black flex justify-center items-center animate-pulse overflow-hidden">
      {/* RED GLOW */}
      <div className="absolute w-[400px] h-[400px] bg-red-900/10 blur-[120px] rounded-full"></div>

      {/* CARD */}
      <div
        className="
          relative
          z-10
          flex
          flex-col
          justify-center
          p-10
          rounded-3xl
          border
          border-red-900/20
          bg-[#0b0b0f]
          shadow-[0_0_40px_rgba(120,0,0,0.08)]
        "
      >
        {/* TITLE */}
        <div className="w-40 h-5 bg-[#141418] rounded mb-8"></div>

        {/* INPUTS */}
        <div className="space-y-4">
          <div className="w-64 h-12 bg-[#121216] rounded-2xl"></div>

          <div className="w-64 h-12 bg-[#121216] rounded-2xl"></div>

          <div className="w-64 h-12 bg-[#121216] rounded-2xl"></div>
        </div>

        {/* BUTTON */}
        <div className="w-full h-12 bg-[#220606] rounded-2xl mt-8"></div>
      </div>
    </div>
  );
};

export default AuthSkeleton;
