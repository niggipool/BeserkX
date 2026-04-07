import React from "react";
import Background from "../Components/Background";
import { Link } from "react-router-dom";

const Signup = () => {
  return (
    <div>
      <Background />
      <div className="h-screen flex justify-center bg-black text-[#d4c8c8]">
        <div className="flex flex-col justify-center p-10 relative">
          <h1 className=" font-semibold text-white text-xl">BEAR THE BRAND</h1>
          <form className="mt-3">
            <div>
              <div className="mt-3">
                <h1 className=" mb-0.5 text-sm">YOUR NAME WARRIOR</h1>
                <input
                  className="border border-zinc-600 px-3 py-2.5 rounded-xl outline-none w-55 text-shadow-amber-50"
                  type="name"
                  placeholder="Name"
                />
              </div>
              <div className="mt-3">
                <h1 className=" mb-0.5 text-sm">MESSENGER RAVEN</h1>
                <input
                  className="border border-zinc-600 px-3 py-2.5 rounded-xl outline-none w-55 text-shadow-amber-50"
                  type="email"
                  placeholder="Email"
                />
              </div>
              <div className="mt-3">
                <h1 className=" mb-0.5 text-sm">CREATE YOUR OATH</h1>
                <input
                  className="border border-zinc-600 px-3 py-2.5 rounded-xl outline-none w-55 text-shadow-amber-50 "
                  type="password"
                  placeholder="Password"
                />
              </div>
              <Link to="/dashboard" >
              <button className="bg-[#7a0000] relative px-2 py-2 rounded-lg  mt-4 font-bold text-sm w-full mb-1 berserk-font ">
                S A C R I F I C E
              </button> </Link>
            </div>
            <div className="flex justify-center">
              <h4 className="text-xs mt-1.5 mr-1 ">Already Sacrifised</h4>
              <Link to="/signin">
                <button className="text-[#7a0000] rounded-lg underline font-semibold hover:font-bold">
                  SIGN IN
                </button>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signup;
