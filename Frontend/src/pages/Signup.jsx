import React, { useContext, useState } from "react";
import Background from "../Components/Background";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import API from "../api/axios";
import { Eye, EyeOff } from "lucide-react";

const Signup = () => {
  const { signup } = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState("");

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.password) {
      alert("Fill all fields");
      return;
    }
    try {
      await API.post("/auth/send-otp", {
        email: form.email,
      });
      setShowOtpModal(true);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to send OTP");
    }
  };

  const verifyOtp = async () => {
    try {
      const res = await signup({
        ...form,
        otp,
      });
      if (res.success) {
        navigate("/dashboard");
      } else {
        alert(res.message);
      }
    } catch (err) {
      alert("Invalid Otp");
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

      {showOtpModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-[3px] flex items-center justify-center z-50 px-6 text-white">
          {/* GLOW */}
          <div className="absolute h-72 w-72 rounded-full bg-red-900/10 blur-3xl"></div>

          {/* MODAL */}
          <div
            className="
        relative
        z-10
        bg-[#0b0b0f]
        p-7
        rounded-3xl
        border border-red-900/30
        w-full
        max-w-sm
        shadow-[0_0_40px_rgba(120,0,0,0.2)]
      "
          >
            {/* TITLE */}
            <div className="mb-6">
              <p className="text-[11px] tracking-[0.35em] uppercase text-red-700 mb-2">
                Ritual Verification
              </p>

              <h1 className="font-semibold text-white text-xl">
                ENTER THE BRAND
              </h1>

              <p className="text-gray-500 text-sm mt-3">
                Prove your resolve and continue the struggle.
              </p>
            </div>

            {/* INPUT */}
            <input
              type="text"
              placeholder="Enter the mark..."
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="
          w-full
          px-4
          py-3
          rounded-xl
          bg-black/40
          border border-red-900/30
          outline-none
          focus:border-red-700
          focus:ring-1
          focus:ring-red-900
          tracking-[0.3em]
          text-center
          text-lg
        "
            />

            {/* BUTTON */}
            <button
              onClick={verifyOtp}
              className="
          mt-5
          w-full
          py-3
          rounded-xl
          bg-red-900/90
          hover:bg-red-800
          transition
          font-semibold
          tracking-wide
          shadow-[0_0_20px_rgba(120,0,0,0.35)]
        "
            >
              SEAL THE OATH
            </button>

            {/* FOOTER */}
            <p className="text-center text-xs text-gray-600 mt-5 italic">
              The Brand remembers every sacrifice.
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default Signup;
