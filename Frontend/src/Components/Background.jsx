import React from "react";

const Background = () => {
  return (
    <div>
      <div className=" fixed top-0 left-0 w-screen h-screen">
        <img
          src="/bg-black-beserk.jpg"
          alt=""
          className="absolute top-1/2 left-1/2 w-full h-full object-cover -translate-x-[50.5%] -translate-y-1/2 opacity-15 );"
        />
      </div>
    </div>
  );
};

export default Background;
