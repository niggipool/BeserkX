import React, { useContext, useState } from "react";
import Background from "../Components/Background";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { Eye, EyeOff } from "lucide-react";

const Signup = () => {
  const { signup } = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.password) {
      alert("Fill all fields");
      return;
    }

    const res = await signup(form);

    if (res.success) {
      navigate("/dashboard");
    } else {
      alert(res.message);
    }
  };

  return (
    <>
      <div>
        <div className="h-screen flex justify-center bg-black text-[#d4c8c8]">
          <div className="flex flex-col justify-center p-10 relative">
            <h1 className="font-semibold text-white text-xl">BEAR THE BRAND</h1>

            <form className="mt-3" onSubmit={submitHandler}>
              <div>
                <div className="mt-3">
                  <h1 className="mb-0.5 text-sm">YOUR NAME WARRIOR</h1>

                  <input
                    className="border border-zinc-600 px-3 py-2.5 rounded-xl outline-none w-55"
                    type="text"
                    placeholder="Name"
                    value={form.name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="mt-3">
                  <h1 className="mb-0.5 text-sm">MESSENGER RAVEN</h1>

                  <input
                    className="border border-zinc-600 px-3 py-2.5 rounded-xl outline-none w-55"
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        email: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="mt-3">
                  <h1 className="mb-0.5 text-sm">CREATE YOUR OATH</h1>

                  <div className="relative w-55">
                    <input
                      className="
      border
      border-zinc-600
      px-3
      py-2.5
      rounded-xl
      outline-none
      w-full
      bg-transparent
      text-white
    "
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={form.password}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          password: e.target.value,
                        })
                      }
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="
      absolute
      right-3
      top-1/2
      -translate-y-1/2
      text-zinc-500
      hover:text-white
      transition
    "
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button className="bg-[#7a0000] px-2 py-2 rounded-lg mt-4 font-bold text-sm w-full mb-1 berserk-font">
                  S A C R I F I C E
                </button>
              </div>

              <div className="flex justify-center">
                <h4 className="text-xs mt-1.5 mr-1">Already Sacrificed</h4>

                <Link to="/signin">
                  <button className="text-[#7a0000] underline font-semibold hover:font-bold">
                    SIGN IN
                  </button>
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default Signup;
