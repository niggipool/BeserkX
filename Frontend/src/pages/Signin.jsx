import React, { useState, useContext } from "react";
import Background from "../Components/Background";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Signin = () => {
  const { signin } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      alert("Fill all fields");
      return;
    }

    const res = await signin(form);
    if (res.success) {
      navigate("/dashboard");
    } else {
      alert(res.message);
    }
  };

  return (
    <div>
      <Background />
      <div className="h-screen flex justify-center bg-black text-[#d4c8c8]">
        <div className="flex flex-col justify-center p-10 relative">
          <h1 className="font-semibold text-white text-xl">ENTER THE BRAND</h1>

          <form className="mt-3" onSubmit={submitHandler}>
            <div className="mt-3">
              <h1 className="mb-0.5 text-sm">MARK OF IDENTITY</h1>
              <input
                className="border border-zinc-600 px-3 py-2.5 rounded-xl outline-none w-55"
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="mt-3">
              <h1 className="mb-0.5 text-sm">HIDDEN OATH</h1>
              <input
                className="border border-zinc-600 px-3 py-2.5 rounded-xl outline-none w-55"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="bg-[#7a0000] px-2 py-2 rounded-lg mt-4 text-sm w-full mb-1 berserk-font"
            >
              BREAK THROUGH
            </button>

            <div className="flex justify-center">
              <h4 className="text-xs mt-1.5 mr-1">Sacrifice</h4>
              <Link to="/signup">
                <span className="text-[#7a0000] underline font-semibold hover:font-bold">
                  HERE
                </span>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signin;
