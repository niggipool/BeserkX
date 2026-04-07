import React, { useState } from "react";
import Background from "../Components/Background";
import { Link } from "react-router-dom";

const Signin = () => {
  const [form, setForm] = useState({ email: "", password: "" });

  const submitHandler = (e) => {
    console.log("submmited", form);
    e.preventDefault();
  };

  return (
    <div>
      <Background />
      <div className="h-screen flex justify-center bg-black text-[#d4c8c8]">
        <div className="flex flex-col justify-center p-10 relative">
          <h1 className=" font-semibold text-white text-xl ">
            ENTER THE BRAND
          </h1>

          <form
            className="mt-3"
            onSubmit={(e) => {
              submitHandler(e);
            }}
          >
            <div>
              <div className="mt-3">
                <h1 className=" mb-0.5 text-sm">MARK OF IDENTITY</h1>
                <input
                  className="border border-zinc-600 px-3 py-2.5 rounded-xl outline-none w-55 text-shadow-amber-50"
                  value={form.email}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                  }}
                  type="email"
                  placeholder="Email"
                />
              </div>
              <div className="mt-3">
                <h1 className=" mb-0.5 text-sm">HIDDEN OATH</h1>
                <input
                  className="border border-zinc-600 px-3 py-2.5 rounded-xl outline-none w-55 text-shadow-amber-50"
                  type="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) => {
                    setForm({ ...form, password: e.target.value });
                  }}
                />
              </div>

              <button
                className="bg-[#7a0000] relative px-2 py-2 rounded-lg  mt-4  text-sm w-full mb-1 berserk-font"
                onClick={() => {
                  console.log(form);
                }}
              >
                BREAK THROUGH
              </button>
            </div>
            <div className="flex justify-center">
              <h4 className="text-xs mt-1.5 mr-1 ">Sacrifise </h4>
              <Link to="/signup">
                <button className="text-[#7a0000] rounded-lg underline font-semibold hover:font-bold">
                  HERE
                </button>{" "}
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signin;
