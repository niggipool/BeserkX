import React from "react";

const Background = () => {
  return (
    <div>
      <div className="absolute h-screen w-full">
        <img
          src="/bg-black-beserk.jpg"
          alt=""
          className="absolute top-1/2 left-1/2 w-full h-full object-cover -translate-x-[50.5%] -translate-y-1/2 opacity-20"
        />
      </div>
    </div>
  );
};

export default Background;
