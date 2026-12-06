import React from "react";

const Background = () => {
  return (
    <div className="pointer-events-none fixed top-0 left-0 w-screen h-screen ">
      <img
        src="/bg-black-beserk.jpg"
        alt=""
        draggable="false"
        className="theme-background absolute top-1/2 left-1/2 w-full h-full object-cover -translate-x-1/2 -translate-y-1/2 opacity-15"
      />
    </div>
  );
};

export default Background;
